# Tiny Wilds

**A little world full of wonder.**

Tiny Wilds is a cozy, interactive virtual zoo that combines exploration, playful animal interactions, and wildlife education. Wander through different habitats, meet adorable animals, and learn about the natural world at your own pace.

## Features

Planned features include:

- A playable character to explore the virtual zoo.
- Unique habitats with different animal species.
- Cute, species-specific animations and interactions.
- Interactive animal profiles with interesting facts.
- Information about diet, behavior, and natural habitats.
- Geographic distribution maps.
- Animal sounds and ambient audio.
- Conservation and endangered species awareness.

## The Experience

Choose a character, wander through the zoo, and discover its inhabitants. Animals react to your presence through playful animations and sounds. Interact with them to learn more about their lives and natural environments.

There are no timers, scores, or competitive objectives — just exploration, curiosity, and discovery.

## Roadmap

See the [engineering learning roadmap](docs/engineering-roadmap.md) for how each feature connects to the tools, workflow and architecture decisions.

- [ ] Basic explorable environment
- [ ] Character movement and controls
- [ ] First animal habitat
- [ ] Animal animations and interactions
- [ ] Interactive animal information cards
- [ ] Additional animals and habitats
- [ ] Animal sounds and ambient music
- [ ] Geographic distribution maps
- [ ] Character customization

## Project Philosophy

- Keep it simple and fun.
- Make learning feel like discovery.
- Prioritize charm over complexity.
- Build incrementally, one habitat at a time.

Tiny Wilds is a passion project built for creativity, learning, and the joy of exploring the natural world.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Click the sandy path to move the paw marker.
Select binoculars to visit a deck, or use the left and right arrows to cycle
through the stops. Select the map or press Escape to return to the entrance.

## Build for deployment

```sh
npm run build
npm run preview
```

The build type-checks the TypeScript and bundles the Phaser scene into
`dist/`. Preview serves that folder locally. For Cloudflare Workers Static
Assets, use `npm run build` as the build command and `./dist` as the assets directory.
