# Harpoon Add-on Prototype

A Minecraft Bedrock add-on prototype built with TypeScript and the stable Script API.

## Development

Requires Node.js 22 or later.

```powershell
npm ci
npm run build
npm run lint
```

The TypeScript sources are in `scripts/`; the build emits the behavior-pack script to `dist/`.

## Validate and package

Minecraft Creator Tools validates the pack definitions and exports an `.mcaddon`:

```powershell
npx --yes @minecraft/creator-tools@0.23.1 validate -i .
npx --yes @minecraft/creator-tools@0.23.1 export addon -i . -o .\dist\packages
```

## Prototype controls

- Right-click/use the harpoon to throw it in the direction you are looking.
- After it attaches to a block, use the harpoon again to start the winch.
- Use it once more while being pulled to cancel and retrieve it.
- On touch-screen devices, use the on-screen Pull button when targeting the attached harpoon.
- The harpoon remains in your inventory after use.
- A successful throw consumes one durability point on variants that have durability configured (currently Diamond and Netherite).
- Flying projectiles and placed anchors ignore incoming damage, including cactus contact.
- While winching, movement is guided directly toward the anchor; the script clears current velocity and applies a gravity-compensating pull. The stable API cannot disable player gravity itself.
- On arrival, the player receives a configurable forward-and-upward mantle impulse to help get onto the ledge.

## Harpoon variants

| Variant | Maximum range | Maximum pull speed |
| --- | ---: | ---: |
| Netherite | 64 blocks | 0.90 |
| Diamond | 48 blocks | 0.72 |
| Iron | 36 blocks | 0.62 |
| Gold | 30 blocks | 0.78 |
| Copper | 24 blocks | 0.52 |
| Stone | 14 blocks | 0.42 |
| Wood | 6 blocks | 0.32 |

Diamond, Iron, Gold, Copper, Stone, and Wooden Harpoons use the same shaped recipe: the material goes in the top-middle and middle-left/middle-right slots; String goes in the middle-middle and bottom-middle slots. Use Diamonds, Iron Ingots, Gold Ingots, Copper Ingots, Cobblestone, and Oak Planks respectively. Upgrade a Diamond Harpoon to Netherite in a Smithing Table with a Netherite Upgrade Smithing Template and a Netherite Ingot. Each tier has its own hotbar icon, held-item attachable, projectile, and anchor texture.

## Models and textures

The Blockbench export is `resource_packs/novaksim_ha/models/entity/harpoon.geo.json`. The held-item and in-flight geometry files are derived from it: `harpoon_item.geo.json` uses the 1.16 geometry format for hand-slot binding, with an animation that scales and offsets it for the hand; `harpoon_projectile.geo.json` puts the tip at the origin and aligns its long axis with the projectile's forward axis. If you re-export changed geometry from Blockbench, update those two derived files as well. Tier textures are in `textures/entity/`; hotbar icons are in `textures/items/`.

## Custom sounds

Put the three sound assets in `resource_packs/novaksim_ha/sounds/` as `harpoon_throw.ogg`, `harpoon_attach.ogg`, and `harpoon_pull.ogg`. Bedrock resource packs use OGG audio for custom sounds, so convert the supplied MP3 files to OGG before adding them. The sound definitions are in `resource_packs/novaksim_ha/sounds/sound_definitions.json`; throw plays when launched, attach plays at the impact point and for the harpoon user, and the short pull sound repeats at the player's current position until the pull ends or is cancelled.

The anchor tip uses the projectile's world-space hit location, offset outward along its incoming path to avoid clipping into solid blocks. The distance is configurable in `scripts/config.ts`.

Item names are localized in `resource_packs/novaksim_ha/texts/`: English is the fallback (`en_US`) and Czech names are used for `cs_CZ`.

## In-game testing

Export the add-on, then open the generated `.mcaddon` to import it into Minecraft. Create a test world and enable both packs. The current projectile definition does not use `isolated_physics`, the projectile property documented as requiring the **Custom Projectiles** experiment, so leave creator experiments off for this test. All variants are in the creative Equipment category. Use `/give @s novaksim_ha:harpoon_<tier> 1` for the non-diamond variants; the Diamond Harpoon ID is `novaksim_ha:harpoon`.

Test the hotbar icons and held model in first and third person, projectile orientation while throwing upward/downward/sideways, tier-specific projectile/anchor textures, block hits, rope visibility and endpoint tracking, winch acceleration and vertical movement, arrival stopping, cancellation, and reuse. This prototype has only been build- and pack-validated; gameplay and compatibility with Bedrock 26.71 still need in-game verification.
