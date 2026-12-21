import { harpoonConfig } from "../config";
import { add, normalize, scale } from "../utils/Vector3";
export function launchHarpoon(player, projectileEntityId) {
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
    }
    catch (error) {
        projectile.remove();
        throw error;
    }
    return projectile;
}
export function createHarpoonAnchor(dimension, location, anchorEntityId, rotation) {
    const anchor = dimension.spawnEntity(anchorEntityId, location);
    anchor.setRotation(rotation);
    return anchor;
}
export function orientHarpoon(projectile) {
    const velocity = projectile.getVelocity();
    const horizontalSpeed = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
    if (horizontalSpeed === 0 && velocity.y === 0) {
        return;
    }
    const degrees = 180 / Math.PI;
    projectile.setRotation({
        x: -Math.atan2(velocity.y, horizontalSpeed) * degrees,
        y: Math.atan2(-velocity.x, velocity.z) * degrees,
    });
}
export function getHarpoonDirection(rotation) {
    const radians = Math.PI / 180;
    const pitch = rotation.x * radians;
    const yaw = rotation.y * radians;
    const horizontalScale = Math.cos(pitch);
    return {
        x: -Math.sin(yaw) * horizontalScale,
        y: -Math.sin(pitch),
        z: Math.cos(yaw) * horizontalScale,
    };
}
//# sourceMappingURL=Projectile.js.map