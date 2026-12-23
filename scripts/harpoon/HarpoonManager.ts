import {
  EntityComponentTypes,
  EntityInventoryComponent,
  Entity,
  ItemComponentTypes,
  ItemDurabilityComponent,
  Player,
  ProjectileHitBlockAfterEvent,
  ProjectileHitEntityAfterEvent,
  system,
  Vector3,
} from "@minecraft/server";
import { harpoonConfig } from "../config";
import type { HarpoonVariant } from "../config";
import { distance, normalize, scale, subtract } from "../utils/Vector3";
import { createHarpoonAnchor, getHarpoonDirection, launchHarpoon, orientHarpoon } from "./Projectile";
import { applyPull } from "./PullMechanic";
import { getRopeOrigin, renderRope } from "./RopeRenderer";

const HARPOON_THROW_SOUND = "novaksim_ha.harpoon_throw";
const HARPOON_ATTACH_SOUND = "novaksim_ha.harpoon_attach";
const HARPOON_PULL_SOUND = "novaksim_ha.harpoon_pull";
const PULL_SOUND_INTERVAL_TICKS = 8;

function playPullSoundAtPlayer(player: Player): void {
  player.playSound(HARPOON_PULL_SOUND, {
    location: { ...player.location },
    volume: 1.25,
  });
}

type FlyingHarpoon = {
  phase: "FLYING";
  player: Player;
  projectile: Entity;
  variant: HarpoonVariant;
  launchLocation: Vector3;
  dimensionId: string;
  startedAtTick: number;
};

type HarpoonConnection = {
  player: Player;
  anchor: Entity;
  location: Vector3;
  dimensionId: string;
  variant: HarpoonVariant;
};

type AttachedHarpoon = HarpoonConnection & {
  phase: "ATTACHED";
};

type PullingHarpoon = HarpoonConnection & {
  phase: "PULLING";
  startedAtTick: number;
  nextPullSoundTick: number;
};

type ActiveHarpoon = FlyingHarpoon | AttachedHarpoon | PullingHarpoon;

export class HarpoonManager {
  private readonly activeHarpoons = new Map<string, ActiveHarpoon>();
  private readonly projectileOwners = new Map<string, string>();

  handleUse(player: Player, variant: HarpoonVariant, selectedSlotIndex: number): void {
    const active = this.activeHarpoons.get(player.id);

    if (!active) {
      this.throwHarpoon(player, variant);
      this.damageItemOnThrow(player, variant.itemId, selectedSlotIndex);
      return;
    }

    if (active.phase === "ATTACHED") {
      this.startPulling(player.id, active);
    } else if (active.phase === "PULLING") {
      this.finish(player.id, active);
    }
  }

  handleAnchorInteraction(player: Player, anchor: Entity): void {
    const active = this.activeHarpoons.get(player.id);

    if (active?.phase === "ATTACHED" && active.anchor.id === anchor.id) {
      this.startPulling(player.id, active);
    }
  }

  handleBlockHit(event: ProjectileHitBlockAfterEvent): void {
    const ownerId = this.projectileOwners.get(event.projectile.id);
    const active = ownerId ? this.activeHarpoons.get(ownerId) : undefined;

    if (!ownerId || !active || active.phase !== "FLYING" || active.projectile.id !== event.projectile.id) {
      this.removeProjectile(event.projectile);
      return;
    }

    if (!active.player.isValid || active.player.dimension.id !== event.dimension.id) {
      this.finish(ownerId, active);
      this.removeProjectile(event.projectile);
      return;
    }

    const rotation = event.projectile.getRotation();
    const hitDirection = normalize(event.hitVector);
    const offsetDirection =
      hitDirection.x === 0 && hitDirection.y === 0 && hitDirection.z === 0
        ? getHarpoonDirection(rotation)
        : hitDirection;
    const location = subtract(event.location, scale(offsetDirection, harpoonConfig.projectile.anchorSurfaceOffset));
    this.removeProjectile(event.projectile);
    this.projectileOwners.delete(event.projectile.id);
    const anchor = createHarpoonAnchor(event.dimension, location, active.variant.anchorEntityId, rotation);
    this.activeHarpoons.set(ownerId, {
      phase: "ATTACHED",
      player: active.player,
      anchor,
      location,
      dimensionId: event.dimension.id,
      variant: active.variant,
    });
    event.dimension.playSound(HARPOON_ATTACH_SOUND, location, { volume: 2 });
    active.player.playSound(HARPOON_ATTACH_SOUND, { volume: 2 });
  }

  handleEntityHit(event: ProjectileHitEntityAfterEvent): void {
    const ownerId = this.projectileOwners.get(event.projectile.id);

    if (ownerId) {
      const active = this.activeHarpoons.get(ownerId);

      if (active?.phase === "FLYING") {
        this.activeHarpoons.delete(ownerId);
      }

      this.projectileOwners.delete(event.projectile.id);
    }

    this.removeProjectile(event.projectile);
  }

  handlePlayerDeath(entity: Entity): void {
    if (entity.typeId !== "minecraft:player") {
      return;
    }

    const active = this.activeHarpoons.get(entity.id);

    if (active) {
      this.finish(entity.id, active);
    }
  }

  tick(): void {
    for (const [ownerId, active] of this.activeHarpoons) {
      if (!active.player.isValid || active.player.dimension.id !== active.dimensionId) {
        this.finish(ownerId, active);
        continue;
      }

      if (active.phase === "FLYING") {
        if (active.projectile.isValid) {
          orientHarpoon(active.projectile);
        }

        const flightExpired = system.currentTick - active.startedAtTick > harpoonConfig.projectile.maxFlightTicks;
        const rangeExceeded =
          active.projectile.isValid &&
          distance(active.launchLocation, active.projectile.location) > active.variant.maxRange;

        if (!active.projectile.isValid || flightExpired || rangeExceeded) {
          this.finish(ownerId, active);
        }
      } else if (!active.anchor.isValid) {
        this.finish(ownerId, active);
      } else {
        if (
          active.phase === "PULLING" &&
          applyPull(
            active.player,
            active.location,
            system.currentTick - active.startedAtTick + 1,
            active.variant.maximumVelocity
          )
        ) {
          this.finish(ownerId, active);
          continue;
        }

        if (active.phase === "PULLING" && system.currentTick >= active.nextPullSoundTick) {
          playPullSoundAtPlayer(active.player);
          active.nextPullSoundTick = system.currentTick + PULL_SOUND_INTERVAL_TICKS;
        }

        if (system.currentTick % harpoonConfig.rope.updateIntervalTicks === 0) {
          renderRope(active.player.dimension, getRopeOrigin(active.player), active.location);
        }
      }
    }
  }

  private throwHarpoon(player: Player, variant: HarpoonVariant): void {
    const projectile = launchHarpoon(player, variant.projectileEntityId);

    this.activeHarpoons.set(player.id, {
      phase: "FLYING",
      player,
      projectile,
      variant,
      launchLocation: { ...projectile.location },
      dimensionId: player.dimension.id,
      startedAtTick: system.currentTick,
    });
    this.projectileOwners.set(projectile.id, player.id);
    player.dimension.playSound(HARPOON_THROW_SOUND, projectile.location);
  }

  private damageItemOnThrow(player: Player, itemId: string, slotIndex: number): void {
    const inventory = player.getComponent(EntityComponentTypes.Inventory) as EntityInventoryComponent | undefined;
    const container = inventory?.container;

    if (!container) {
      throw new Error("Harpoon user inventory is unavailable.");
    }

    const itemStack = container.getItem(slotIndex);
    if (!itemStack || itemStack.typeId !== itemId) {
      return;
    }

    const durability = itemStack.getComponent(ItemComponentTypes.Durability) as ItemDurabilityComponent | undefined;

    if (!durability || durability.unbreakable) {
      return;
    }

    const nextDamage = durability.damage + 1;
    if (nextDamage >= durability.maxDurability) {
      container.setItem(slotIndex);
      return;
    }

    durability.damage = nextDamage;
    container.setItem(slotIndex, itemStack);
  }

  private startPulling(ownerId: string, active: AttachedHarpoon): void {
    playPullSoundAtPlayer(active.player);

    this.activeHarpoons.set(ownerId, {
      ...active,
      phase: "PULLING",
      startedAtTick: system.currentTick,
      nextPullSoundTick: system.currentTick + PULL_SOUND_INTERVAL_TICKS,
    });
  }

  private finish(ownerId: string, active: ActiveHarpoon): void {
    if (active.phase === "FLYING") {
      this.projectileOwners.delete(active.projectile.id);
      this.removeProjectile(active.projectile);
    } else {
      if (active.anchor.isValid) {
        active.anchor.remove();
      }
    }

    this.activeHarpoons.delete(ownerId);
  }

  private removeProjectile(projectile: Entity): void {
    if (projectile.isValid) {
      projectile.remove();
    }
  }
}
