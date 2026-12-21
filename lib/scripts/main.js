import { system, world } from "@minecraft/server";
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
system.runInterval(() => harpoonManager.tick(), 1);
//# sourceMappingURL=main.js.map