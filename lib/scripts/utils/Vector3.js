export function add(a, b) {
    return {
        x: a.x + b.x,
        y: a.y + b.y,
        z: a.z + b.z,
    };
}
export function scale(vector, factor) {
    return {
        x: vector.x * factor,
        y: vector.y * factor,
        z: vector.z * factor,
    };
}
export function normalize(vector) {
    const magnitude = Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
    if (magnitude === 0) {
        return { x: 0, y: 0, z: 0 };
    }
    return scale(vector, 1 / magnitude);
}
export function subtract(a, b) {
    return {
        x: a.x - b.x,
        y: a.y - b.y,
        z: a.z - b.z,
    };
}
export function magnitude(vector) {
    return Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
}
export function distance(a, b) {
    return magnitude(subtract(a, b));
}
//# sourceMappingURL=Vector3.js.map