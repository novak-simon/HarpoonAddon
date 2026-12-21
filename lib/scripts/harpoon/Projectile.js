import { harpoonConfig } from "../config";
import { add, normalize, scale } from "../utils/Vector3";
export function launchHarpoon(player) {
    const direction = normalize(player.getViewDirection());
    const spawnLocation = add(player.getHeadLocation(), scale(direction, harpoonConfig.projectile.spawnOffset));
    const projectile = player.dimension.spawnEntity(harpoonConfig.projectileEntityId, spawnLocation);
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
    }
    catch (error) {
        projectile.remove();
        throw error;
    }
    return projectile;
}
export function createHarpoonAnchor(dimension, location) {
    return dimension.spawnEntity(harpoonConfig.anchorEntityId, location);
}
//# sourceMappingURL=Projectile.js.map