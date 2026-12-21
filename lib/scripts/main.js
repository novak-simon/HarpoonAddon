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
    system.run(() => {
        if (player.isValid) {
            harpoonManager.handleUse(player, variant);
        }
    });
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