import { harpoonConfig } from "../config";
import { magnitude, normalize, scale, subtract } from "../utils/Vector3";
export function applyPull(player, target, elapsedTicks) {
    const playerOrigin = {
        x: player.location.x,
        y: player.location.y + harpoonConfig.pull.playerAnchorHeight,
        z: player.location.z,
    };
    const distanceToTarget = magnitude(subtract(target, playerOrigin));
    if (distanceToTarget <= harpoonConfig.pull.stopDistance) {
        player.clearVelocity();
        return true;
    }
    const direction = normalize(subtract(target, playerOrigin));
    const speed = Math.min(harpoonConfig.pull.acceleration * elapsedTicks, harpoonConfig.pull.maximumVelocity);
    const pullImpulse = scale(direction, speed);
    player.clearVelocity();
    player.applyImpulse({
        x: pullImpulse.x,
        y: pullImpulse.y + harpoonConfig.pull.gravityCompensation,
        z: pullImpulse.z,
    });
    return false;
}
//# sourceMappingURL=PullMechanic.js.map