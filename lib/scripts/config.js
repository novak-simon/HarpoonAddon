export const harpoonConfig = {
    itemId: "novaksim_ha:harpoon",
    projectileEntityId: "novaksim_ha:harpoon_projectile",
    anchorEntityId: "novaksim_ha:harpoon_anchor",
    projectile: {
        launchSpeed: 1.8,
        gravity: 0.035,
        airInertia: 0.99,
        liquidInertia: 0.8,
        spawnOffset: 0.55,
        maxFlightTicks: 120,
        maxRange: 48,
    },
    pull: {
        acceleration: 0.09,
        maximumVelocity: 0.72,
        stopDistance: 1.5,
        gravityCompensation: 0.08,
        mantleForwardImpulse: 0.55,
        mantleUpwardImpulse: 0.72,
        playerAnchorHeight: 0.9,
    },
    rope: {
        particleId: "novaksim_ha:rope",
        maximumPoints: 48,
        updateIntervalTicks: 4,
        spacing: 0.75,
    },
};
//# sourceMappingURL=config.js.map