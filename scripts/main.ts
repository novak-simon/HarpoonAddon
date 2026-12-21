import { EntitySwingSource, system, world } from "@minecraft/server";
import { getHarpoonVariant } from "./config";
import { HarpoonManager } from "./harpoon/HarpoonManager";

const harpoonManager = new HarpoonManager();

world.beforeEvents.itemUse.subscribe((event) => {
  const variant = getHarpoonVariant(event.itemStack.typeId);

  if (!variant) {
    return;
  }

  event.cancel = true;
  const player = event.source;
  const selectedSlotIndex = player.selectedSlotIndex;

  system.run(() => {
    if (player.isValid) {
      harpoonManager.handleRightClick(player, variant, selectedSlotIndex);
    }
  });
});

world.afterEvents.playerSwingStart.subscribe((event) => {
  if (event.swingSource !== EntitySwingSource.Attack && event.swingSource !== EntitySwingSource.Mine) {
    return;
  }

  const variant = getHarpoonVariant(event.heldItemStack?.typeId ?? "");
  if (variant) {
    harpoonManager.handleLeftClick(event.player);
  }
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

system.runInterval(() => harpoonManager.tick(), 1);
