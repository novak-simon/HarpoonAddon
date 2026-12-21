import type { Vector3 } from "@minecraft/server";

export function add(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z,
  };
}

export function scale(vector: Vector3, factor: number): Vector3 {
  return {
    x: vector.x * factor,
    y: vector.y * factor,
    z: vector.z * factor,
  };
}

export function normalize(vector: Vector3): Vector3 {
  const magnitude = Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);

  if (magnitude === 0) {
    return { x: 0, y: 0, z: 0 };
  }

  return scale(vector, 1 / magnitude);
}

export function subtract(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  };
}

export function magnitude(vector: Vector3): number {
  return Math.sqrt(vector.x * vector.x + vector.y * vector.y + vector.z * vector.z);
}

export function distance(a: Vector3, b: Vector3): number {
  return magnitude(subtract(a, b));
}
