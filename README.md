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

Open the local URL printed by Vite. Hold the left or right arrow key to walk, or click a destination on the sandy path.
On touch screens, hold either bottom-left arrow to walk and lift your finger to stop. Tap the path to walk there.
Select an animal to visit a deck and read its profile after the greeting. Close the card or press Escape to stay at that deck. Desktop viewpoint buttons cycle through the stops. Select the map or press Escape to return to the entrance.

### Trail encounters

Walk close to Fern, Pip or Sky and pause for a greeting. Select the “Boop me!” cloud to
discover a fact or choose a pretend snack. Walk away or close the panel to keep exploring.
Select Profile for the full card. In the wild, give animals space and never feed or touch them.

### Animal recordings

Open Sky’s profile to hear a real common kingfisher flight call. Playback starts only on request and stops on dismissal. Only profiles with a matched recording show a player. See the [recording credits and license](public/calls/CREDITS.md).

## Build for deployment

```sh
npm run build
npm run preview
```

The build type-checks the TypeScript and bundles the Phaser scene into
`dist/`. Preview serves that folder locally. For Cloudflare Workers Static
Assets, use `npm run build` as the build command and `./dist` as the assets directory.

## Run the tests

After `npm ci`, run `npm test` for the Vitest movement and greeting checks.
For browser tests, install Chromium once and run Playwright.

```sh
npx playwright install chromium
npm run test:e2e
```

To use an existing Chromium installation, set `CHROMIUM_PATH` to the browser
executable instead of running the install command. The suite builds into
`dist-e2e/` and starts a local preview on port 4190. Only the E2E build exposes
the Phaser scene for assertions. To inspect a failed run, use
`npx playwright show-trace <path-to-trace.zip>` with the path printed by Playwright.

### Smoke-test a release

Run `npm run test:smoke` to build and test the production bundle locally on port 4191.
To test a deployed build, set `SMOKE_URL` to the Cloudflare preview URL or, after
the profiles have shipped, run the following command against production.

```sh
SMOKE_URL=https://tinywilds.novaloom.workers.dev npm run test:smoke
```

With a URL set, Playwright skips the local server. It holds the right arrow,
checks that the canvas draws each animal's greeting in order, then opens and
closes all three profiles. The greeting check assumes the current three-row
animal sprite sheet. Record the URL, commit, browser and results in
[issue #6](https://github.com/saifilmaknojia/tinywilds/issues/6).
