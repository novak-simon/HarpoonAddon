// scripts/main.ts
import { system as system2, world } from "@minecraft/server";

// scripts/config.ts
var harpoonConfig = {
  projectile: {
    launchSpeed: 1.8,
    gravity: 0.035,
    airInertia: 0.99,
    liquidInertia: 0.8,
    spawnOffset: 0.55,
    maxFlightTicks: 120,
    anchorSurfaceOffset: 1 / 16
  },
  pull: {
    acceleration: 0.09,
    stopDistance: 1.5,
    gravityCompensation: 0.08,
    mantleForwardImpulse: 0.55,
    mantleUpwardImpulse: 0.72,
    playerAnchorHeight: 0.9
  },
  rope: {
    particleId: "novaksim_ha:rope",
    maximumPoints: 48,
    updateIntervalTicks: 4,
    spacing: 0.75
  }
};
var harpoonVariants = [
  {
    itemId: "novaksim_ha:harpoon_netherite",
    projectileEntityId: "novaksim_ha:harpoon_projectile_netherite",
    anchorEntityId: "novaksim_ha:harpoon_anchor_netherite",
    maxRange: 64,
    maximumVelocity: 0.9
  },
  {
    itemId: "novaksim_ha:harpoon",
    projectileEntityId: "novaksim_ha:harpoon_projectile",
    anchorEntityId: "novaksim_ha:harpoon_anchor",
    maxRange: 48,
    maximumVelocity: 0.72
  },
  {
    itemId: "novaksim_ha:harpoon_iron",
    projectileEntityId: "novaksim_ha:harpoon_projectile_iron",
    anchorEntityId: "novaksim_ha:harpoon_anchor_iron",
    maxRange: 36,
    maximumVelocity: 0.62
  },
  {
    itemId: "novaksim_ha:harpoon_gold",
    projectileEntityId: "novaksim_ha:harpoon_projectile_gold",
    anchorEntityId: "novaksim_ha:harpoon_anchor_gold",
    maxRange: 30,
    maximumVelocity: 0.78
  },
  {
    itemId: "novaksim_ha:harpoon_copper",
    projectileEntityId: "novaksim_ha:harpoon_projectile_copper",
    anchorEntityId: "novaksim_ha:harpoon_anchor_copper",
    maxRange: 24,
    maximumVelocity: 0.52
  },
  {
    itemId: "novaksim_ha:harpoon_stone",
    projectileEntityId: "novaksim_ha:harpoon_projectile_stone",
    anchorEntityId: "novaksim_ha:harpoon_anchor_stone",
    maxRange: 14,
    maximumVelocity: 0.42
  },
  {
    itemId: "novaksim_ha:harpoon_wood",
    projectileEntityId: "novaksim_ha:harpoon_projectile_wood",
    anchorEntityId: "novaksim_ha:harpoon_anchor_wood",
    maxRange: 6,
    maximumVelocity: 0.32
  }
];
function getHarpoonVariant(itemId) {
  return harpoonVariants.find((variant) => variant.itemId === itemId);
}

// scripts/harpoon/HarpoonManager.ts
import {
  EntityComponentTypes,
  ItemComponentTypes,
  system
} from "@minecraft/server";

// scripts/utils/Vector3.ts
function add(a, b) {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z
  };
}
function scale(vector, factor) {
  return {
    x: vector.x * factor,
    y: vector.y * factor,
    z: vector.z * factor
  };
}
function normalize(vector) {
  const magnitude2 = Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
  if (magnitude2 === 0) {
    return { x: 0, y: 0, z: 0 };
  }
  return scale(vector, 1 / magnitude2);
}
function subtract(a, b) {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z
  };
}
function magnitude(vector) {
  return Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
}
function distance(a, b) {
  return magnitude(subtract(a, b));
}

// scripts/harpoon/Projectile.ts
function launchHarpoon(player, projectileEntityId) {
  const direction = normalize(player.getViewDirection());
  const spawnLocation = add(player.getHeadLocation(), scale(direction, harpoonConfig.projectile.spawnOffset));
  const projectile = player.dimension.spawnEntity(projectileEntityId, spawnLocation);
  const projectileComponent = projectile.getComponent("minecraft:projectile");
  if (!projectileComponent) {
    projectile.remove();
    throw new Error("Harpoon projectile is missing minecraft:projectile.");
  }
  projectileComponent.owner = player;
  projectileComponent.gravity = harpoonConfig.projectile.gravity;
  projectileComponent.airInertia = harpoonConfig.projectile.airInertia;
  projectileComponent.liquidInertia = harpoonConfig.projectile.liquidInertia;
  try {
    projectileComponent.shoot(scale(direction, harpoonConfig.projectile.launchSpeed));
    orientHarpoon(projectile);
  } catch (error) {
    projectile.remove();
    throw error;
  }
  return projectile;
}
function createHarpoonAnchor(dimension, location, anchorEntityId, rotation) {
  const anchor = dimension.spawnEntity(anchorEntityId, location);
  anchor.setRotation(rotation);
  return anchor;
}
function orientHarpoon(projectile) {
  const velocity = projectile.getVelocity();
  const horizontalSpeed = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
  if (horizontalSpeed === 0 && velocity.y === 0) {
    return;
  }
  const degrees = 180 / Math.PI;
  projectile.setRotation({
    x: -Math.atan2(velocity.y, horizontalSpeed) * degrees,
    y: Math.atan2(-velocity.x, velocity.z) * degrees
  });
}
function getHarpoonDirection(rotation) {
  const radians = Math.PI / 180;
  const pitch = rotation.x * radians;
  const yaw = rotation.y * radians;
  const horizontalScale = Math.cos(pitch);
  return {
    x: -Math.sin(yaw) * horizontalScale,
    y: -Math.sin(pitch),
    z: Math.cos(yaw) * horizontalScale
  };
}

// scripts/harpoon/PullMechanic.ts
function applyPull(player, target, elapsedTicks, maximumVelocity) {
  const playerOrigin = {
    x: player.location.x,
    y: player.location.y + harpoonConfig.pull.playerAnchorHeight,
    z: player.location.z
  };
  const distanceToTarget = magnitude(subtract(target, playerOrigin));
  if (distanceToTarget <= harpoonConfig.pull.stopDistance) {
    player.clearVelocity();
    const horizontalDirection = normalize({
      x: target.x - player.location.x,
      y: 0,
      z: target.z - player.location.z
    });
    const viewDirection = player.getViewDirection();
    const mantleDirection = horizontalDirection.x === 0 && horizontalDirection.z === 0 ? normalize({
      x: viewDirection.x,
      y: 0,
      z: viewDirection.z
    }) : horizontalDirection;
    player.applyImpulse({
      x: mantleDirection.x * harpoonConfig.pull.mantleForwardImpulse,
      y: harpoonConfig.pull.mantleUpwardImpulse,
      z: mantleDirection.z * harpoonConfig.pull.mantleForwardImpulse
    });
    return true;
  }
  const direction = normalize(subtract(target, playerOrigin));
  const speed = Math.min(harpoonConfig.pull.acceleration * elapsedTicks, maximumVelocity);
  const pullImpulse = scale(direction, speed);
  player.clearVelocity();
  player.applyImpulse({
    x: pullImpulse.x,
    y: pullImpulse.y + harpoonConfig.pull.gravityCompensation,
    z: pullImpulse.z
  });
  return false;
}

// scripts/harpoon/RopeRenderer.ts
function getRopeOrigin(player) {
  return {
    x: player.location.x,
    y: player.location.y + harpoonConfig.pull.playerAnchorHeight,
    z: player.location.z
  };
}
function renderRope(dimension, start, end) {
  const ropeVector = subtract(end, start);
  const ropeLength = distance(start, end);
  if (ropeLength === 0) {
    return;
  }
  const pointCount = Math.min(harpoonConfig.rope.maximumPoints, Math.ceil(ropeLength / harpoonConfig.rope.spacing));
  for (let pointIndex = 1; pointIndex < pointCount; pointIndex++) {
    const fraction = pointIndex / pointCount;
    dimension.spawnParticle(harpoonConfig.rope.particleId, add(start, scale(ropeVector, fraction)));
  }
}

// scripts/harpoon/HarpoonManager.ts
var HARPOON_THROW_SOUND = "novaksim_ha.harpoon_throw";
var HARPOON_ATTACH_SOUND = "novaksim_ha.harpoon_attach";
var HARPOON_PULL_SOUND = "novaksim_ha.harpoon_pull";
var PULL_SOUND_INTERVAL_TICKS = 8;
function playPullSoundAtPlayer(player) {
  player.playSound(HARPOON_PULL_SOUND, {
    location: { ...player.location },
    volume: 1.25
  });
}
var HarpoonManager = class {
  constructor() {
    this.activeHarpoons = /* @__PURE__ */ new Map();
    this.projectileOwners = /* @__PURE__ */ new Map();
  }
  handleUse(player, variant, selectedSlotIndex) {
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
  handleAnchorInteraction(player, anchor) {
    const active = this.activeHarpoons.get(player.id);
    if (active?.phase === "ATTACHED" && active.anchor.id === anchor.id) {
      this.startPulling(player.id, active);
    }
  }
  handleBlockHit(event) {
    const ownerId = this.projectileOwners.get(event.projectile.id);
    const active = ownerId ? this.activeHarpoons.get(ownerId) : void 0;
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
    const offsetDirection = hitDirection.x === 0 && hitDirection.y === 0 && hitDirection.z === 0 ? getHarpoonDirection(rotation) : hitDirection;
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
      variant: active.variant
    });
    event.dimension.playSound(HARPOON_ATTACH_SOUND, location, { volume: 2 });
    active.player.playSound(HARPOON_ATTACH_SOUND, { volume: 2 });
  }
  handleEntityHit(event) {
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
  handlePlayerDeath(entity) {
    if (entity.typeId !== "minecraft:player") {
      return;
    }
    const active = this.activeHarpoons.get(entity.id);
    if (active) {
      this.finish(entity.id, active);
    }
  }
  tick() {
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
        const rangeExceeded = active.projectile.isValid && distance(active.launchLocation, active.projectile.location) > active.variant.maxRange;
        if (!active.projectile.isValid || flightExpired || rangeExceeded) {
          this.finish(ownerId, active);
        }
      } else if (!active.anchor.isValid) {
        this.finish(ownerId, active);
      } else {
        if (active.phase === "PULLING" && applyPull(
          active.player,
          active.location,
          system.currentTick - active.startedAtTick + 1,
          active.variant.maximumVelocity
        )) {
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
  throwHarpoon(player, variant) {
    const projectile = launchHarpoon(player, variant.projectileEntityId);
    this.activeHarpoons.set(player.id, {
      phase: "FLYING",
      player,
      projectile,
      variant,
      launchLocation: { ...projectile.location },
      dimensionId: player.dimension.id,
      startedAtTick: system.currentTick
    });
    this.projectileOwners.set(projectile.id, player.id);
    player.dimension.playSound(HARPOON_THROW_SOUND, projectile.location);
  }
  damageItemOnThrow(player, itemId, slotIndex) {
    const inventory = player.getComponent(EntityComponentTypes.Inventory);
    const container = inventory?.container;
    if (!container) {
      throw new Error("Harpoon user inventory is unavailable.");
    }
    const itemStack = container.getItem(slotIndex);
    if (!itemStack || itemStack.typeId !== itemId) {
      return;
    }
    const durability = itemStack.getComponent(ItemComponentTypes.Durability);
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
  startPulling(ownerId, active) {
    playPullSoundAtPlayer(active.player);
    this.activeHarpoons.set(ownerId, {
      ...active,
      phase: "PULLING",
      startedAtTick: system.currentTick,
      nextPullSoundTick: system.currentTick + PULL_SOUND_INTERVAL_TICKS
    });
  }
  finish(ownerId, active) {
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
  removeProjectile(projectile) {
    if (projectile.isValid) {
      projectile.remove();
    }
  }
};

// scripts/main.ts
var harpoonManager = new HarpoonManager();
world.beforeEvents.itemUse.subscribe((event) => {
  const variant = getHarpoonVariant(event.itemStack.typeId);
  if (!variant) {
    return;
  }
  event.cancel = true;
  const player = event.source;
  const selectedSlotIndex = player.selectedSlotIndex;
  system2.run(() => {
    if (player.isValid) {
      harpoonManager.handleUse(player, variant, selectedSlotIndex);
    }
  });
});
world.afterEvents.playerInteractWithEntity.subscribe((event) => {
  harpoonManager.handleAnchorInteraction(event.player, event.target);
});
world.afterEvents.projectileHitBlock.subscribe((event) => {
  harpoonManager.handleBlockHit(event);
});
world.afterEvents.projectileHitEntity.subscribe((event) => {
  harpoonManager.handleEntityHit(event);
});
world.afterEvents.entityDie.subscribe((event) => {
  harpoonManager.handlePlayerDeath(event.deadEntity);
});
system2.runInterval(() => harpoonManager.tick(), 1);

//# sourceMappingURL=../debug/main.js.map
