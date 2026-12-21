import { harpoonConfig } from "../config";
import { add, distance, scale, subtract } from "../utils/Vector3";
export function getRopeOrigin(player) {
    return {
        x: player.location.x,
        y: player.location.y + harpoonConfig.pull.playerAnchorHeight,
        z: player.location.z,
    };
}
export function renderRope(dimension, start, end) {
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
//# sourceMappingURL=RopeRenderer.js.map