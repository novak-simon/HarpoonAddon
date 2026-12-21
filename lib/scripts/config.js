export const harpoonConfig = {
    projectileEntityId: "novaksim_ha:harpoon_projectile",
    anchorEntityId: "novaksim_ha:harpoon_anchor",
    projectile: {
        launchSpeed: 1.8,
        gravity: 0.035,
        airInertia: 0.99,
        liquidInertia: 0.8,
        spawnOffset: 0.55,
        maxFlightTicks: 120,
    },
    pull: {
        acceleration: 0.09,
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
export const harpoonVariants = [
    {
        itemId: "novaksim_ha:harpoon_netherite",
        maxRange: 64,
        maximumVelocity: 0.9,
    },
    {
        itemId: "novaksim_ha:harpoon",
        maxRange: 48,
        maximumVelocity: 0.72,
    },
    {
        itemId: "novaksim_ha:harpoon_iron",
        maxRange: 36,
        maximumVelocity: 0.62,
    },
    {
        itemId: "novaksim_ha:harpoon_gold",
        maxRange: 30,
        maximumVelocity: 0.78,
    },
    {
        itemId: "novaksim_ha:harpoon_copper",
        maxRange: 24,
        maximumVelocity: 0.52,
    },
    {
        itemId: "novaksim_ha:harpoon_stone",
        maxRange: 14,
        maximumVelocity: 0.42,
    },
    {
        itemId: "novaksim_ha:harpoon_wood",
        maxRange: 6,
        maximumVelocity: 0.32,
    },
];
export function getHarpoonVariant(itemId) {
    return harpoonVariants.find((variant) => variant.itemId === itemId);
}
//# sourceMappingURL=config.js.map