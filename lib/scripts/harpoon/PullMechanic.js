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
        const horizontalDirection = normalize({
            x: target.x - player.location.x,
            y: 0,
            z: target.z - player.location.z,
        });
        const viewDirection = player.getViewDirection();
        const mantleDirection = horizontalDirection.x === 0 && horizontalDirection.z === 0
            ? normalize({
                x: viewDirection.x,
                y: 0,
                z: viewDirection.z,
            })
            : horizontalDirection;
        player.applyImpulse({
            x: mantleDirection.x * harpoonConfig.pull.mantleForwardImpulse,
            y: harpoonConfig.pull.mantleUpwardImpulse,
            z: mantleDirection.z * harpoonConfig.pull.mantleForwardImpulse,
        });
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