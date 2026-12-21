export const harpoonConfig = {
    projectile: {
        launchSpeed: 1.8,
        gravity: 0.035,
        airInertia: 0.99,
        liquidInertia: 0.8,
        spawnOffset: 0.55,
        maxFlightTicks: 120,
        // The exported model is 32 units long (two blocks); keep only its tip inside the hit block.
        anchorModelLength: 2,
        anchorTipInset: 0.08,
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
        projectileEntityId: "novaksim_ha:harpoon_projectile_netherite",
        anchorEntityId: "novaksim_ha:harpoon_anchor_netherite",
        maxRange: 64,
        maximumVelocity: 0.9,
    },
    {
        itemId: "novaksim_ha:harpoon",
        projectileEntityId: "novaksim_ha:harpoon_projectile",
        anchorEntityId: "novaksim_ha:harpoon_anchor",
        maxRange: 48,
        maximumVelocity: 0.72,
    },
    {
        itemId: "novaksim_ha:harpoon_iron",
        projectileEntityId: "novaksim_ha:harpoon_projectile_iron",
        anchorEntityId: "novaksim_ha:harpoon_anchor_iron",
        maxRange: 36,
        maximumVelocity: 0.62,
    },
    {
        itemId: "novaksim_ha:harpoon_gold",
        projectileEntityId: "novaksim_ha:harpoon_projectile_gold",
        anchorEntityId: "novaksim_ha:harpoon_anchor_gold",
        maxRange: 30,
        maximumVelocity: 0.78,
    },
    {
        itemId: "novaksim_ha:harpoon_copper",
        projectileEntityId: "novaksim_ha:harpoon_projectile_copper",
        anchorEntityId: "novaksim_ha:harpoon_anchor_copper",
        maxRange: 24,
        maximumVelocity: 0.52,
    },
    {
        itemId: "novaksim_ha:harpoon_stone",
        projectileEntityId: "novaksim_ha:harpoon_projectile_stone",
        anchorEntityId: "novaksim_ha:harpoon_anchor_stone",
        maxRange: 14,
        maximumVelocity: 0.42,
    },
    {
        itemId: "novaksim_ha:harpoon_wood",
        projectileEntityId: "novaksim_ha:harpoon_projectile_wood",
        anchorEntityId: "novaksim_ha:harpoon_anchor_wood",
        maxRange: 6,
        maximumVelocity: 0.32,
    },
];
export function getHarpoonVariant(itemId) {
    return harpoonVariants.find((variant) => variant.itemId === itemId);
}
//# sourceMappingURL=config.js.map