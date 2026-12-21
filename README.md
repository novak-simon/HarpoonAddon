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

- Use the harpoon to throw it in the direction you are looking.
- After it attaches to a block, use the harpoon again to start the winch.
- Use it once more while being pulled to cancel and retrieve it.
- The harpoon remains in your inventory after use.
- While winching, movement is guided directly toward the anchor; the script clears current velocity and applies a gravity-compensating pull. The stable API cannot disable player gravity itself.
- On arrival, the player receives a configurable forward-and-upward mantle impulse to help get onto the ledge.

## In-game testing

Export the add-on, then open the generated `.mcaddon` to import it into Minecraft. Create a test world and enable both packs. The current projectile definition does not use `isolated_physics`, the projectile property documented as requiring the **Custom Projectiles** experiment, so leave creator experiments off for this test. The harpoon is available in the creative Equipment category or with `/give @s novaksim_ha:harpoon 1`.

Test block hits, rope visibility and endpoint tracking, winch acceleration and vertical movement, arrival stopping, cancellation, and reuse. This prototype has only been build- and pack-validated; gameplay and compatibility with Bedrock 26.71 still need in-game verification.
