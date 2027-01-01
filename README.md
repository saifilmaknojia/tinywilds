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

- [x] Basic explorable environment
- [x] Character movement and controls
- [x] First animal habitat
- [x] Animal animations and interactions
- [x] Interactive animal information cards
- [x] Additional animals and habitats
- [ ] Animal sounds and ambient music
- [x] Geographic distribution maps
- [ ] Character customization

## Project Philosophy

- Keep it simple and fun.
- Make learning feel like discovery.
- Prioritize charm over complexity.
- Build incrementally, one habitat at a time.

Tiny Wilds is a passion project built for creativity, learning, and the joy of exploring the natural world.

See the [development workflow](AGENTS.md) for commit attribution, pull requests and Copilot review replies.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. You start outside the **Tiny Wilds** gate. Hold ↑ or W, push the joystick up, tap the arch or choose **Enter Tiny Wilds**. At the fountain, choose any of the four habitats. Follow the south path or choose **Main gate** to walk back out.

![The explorer facing the Tiny Wilds gate](docs/entrance.jpg)

To go straight to Tropical River or Twin Bridges, use `/#river` or `/#bridges`. On the river trail, hold the left or right arrow key to walk, or click a destination on the sandy path.
On touch screens, drag the joystick to walk and lift your finger to stop. Tap the path to walk there.
Select an animal to visit its deck, then choose Animal Facts to read its profile. Close the card or press Escape to stay at that deck. Desktop viewpoint buttons cycle through the stops. Select the Tropical River home button or press Escape to return to the river trailhead.

### Twin Bridges

Keep walking right past Sky or choose **Twin Bridges**. The trail splits near
the lower bridge. Head up through the bamboo or walk right toward the treehouse.
Look for Mango on the lower bridge perch, Bean on a flowering lily pad, Moss hanging beside the bamboo trail, Sunny on a riverbank rock and Tiko on the treehouse railing.
Both routes connect at the upper bridge. Steer with WASD, the arrow keys or
the joystick, or tap a visible path to take the shorter route.

Walk off the left edge to return beside Sky. **Tropical River** and Escape
return you to your previous spot. The direct link `/#bridges` opens the loop.

### Waterhole Trail

Your first trip to African Savanna starts at a fork on the Waterhole Trail. Head left to **Grasslands**, up to **Baobab Bend** or right along the shore to the **Deck**. The three sign buttons take you there too. Step up onto the wooden deck at **Watering Hole**. Both sides of the lake lead to **Lion’s Rock**.

![Savanna fork with three route choices](docs/savanna-fork.jpg)

Meet six residents on the loop. Follow the shore to Bibi the hippo, look for Zola the secretarybird in the grass, and head up to Rafi the lion and Kito the white rhino. On the western side, look for Lumi the bat-eared fox by the burrow and Tamu the warthog rooting near the bend. Select a portrait on the map to visit the animal or a place name to walk to the landmark.

![The explorer on the Watering Hole viewing deck](docs/waterhole.jpg)

Tap a path or select a landmark on the zoo map to walk there. Steer to interrupt a walk. Walk off the west edge to return near Doti, or choose **Grasslands** or Escape to return to your previous trail position. Switching habitats from the loop saves your spot, even when you also have a saved position on Twin Bridges.

### Polar Coast

Open **Zoo map** and choose **Polar Coast**. Follow the winding boardwalk with the joystick, arrow keys or A and D. Tap a resident or their map portrait to walk over. Start on the ice with Pogo and Flurry. Look for Echo and Cove in the open water and Gale gliding between them. The two windows show Dot the krill and Finn the toothfish up close. Follow the last bend to find Pebble on a snowbank beneath the ice arch. Animal sizes are illustrative.

![Explorer meeting Pogo on the Polar Coast boardwalk](docs/polar.jpg)

![Echo swimming inside a bend in the boardwalk](docs/polar-water.jpg)

![Habitat map on a phone](docs/polar-map.jpg)

### Coral Reef

Open **Zoo map** and choose **Coral Reef**. Follow the sand trail toward the shipwreck, or choose any of the eight portraits to walk straight to that animal. Try spotting the algae garden inside Opal the giant clam or learning how researchers tell manta rays apart with Kite. The reef artwork downloads on the first visit.

![An explorer in a bubble helmet meeting Zest on the reef](docs/reef.jpg)

![The winding sand trail and eight reef stops](docs/reef-map.jpg)

### Fountain plaza

Choose **Zoo map → Plaza** from any habitat. You can also hold left at the start of the river, grasslands, polar boardwalk or reef trail to leave on foot. Walk around the fountain with the joystick, WASD or arrow keys. Tap a sandy path to walk there, or choose the name above a gate to follow the shortest route to that habitat. Steering cancels an automatic walk.

Going through a different gate starts you at its trail entrance. Back, Escape and the gate you came from return to your spot. Map shortcuts still resume your saved position.

![Four gates around the plaza fountain](docs/plaza.jpg)

### Zoo map and activities

Open **Zoo map** at bottom right. The dotted trail connects all four habitats. A gold ring marks your current habitat and the red dot shows your position on its local map. Select another landscape to travel directly there. The full artwork for each additional habitat loads on its first visit. Each habitat remembers your spot until you reload the page.

![Four habitat stops beside Coral Reef on a landscape phone](docs/map-landscape.jpg)

Choose **African Savanna** to visit the fork. Choose **Grasslands** to meet Zuri the giraffe by the hanging feeder, Tembo the elephant at the cascade and Doti the zebra by the thatched shelter. Walk right past Doti to rejoin the Waterhole Trail. Choose **Tropical River** to resume your walk among the eight river residents.

![African Savanna trail and its three residents](docs/savanna.jpg)

Select any resident on the current habitat map to walk to them. Swipe across the illustrated trail on narrow screens. The map switches areas when needed and routes you to a viewing spot. Steer to interrupt the walk. The map pauses movement while open.

Tap any animal to walk closer and watch a 2.2-second surprise. Each resident has three reactions. Tap again to see a different one. Try spotting Pip’s pebble toss or Sky catching a fish. Reduced motion skips the wait and close-up and shows a still pose.

- **Play & Learn** shows a quick fact and lets you ask for another.
- **Animal Facts** opens a profile with a range map, quiz and any available recording.
- **Done** returns to exploration. Steering also cancels a visit.

The prompts above animals still take you directly to a fact. Keep your distance from wild animals.

### Trail encounters

Stop beside an animal and the explorer turns toward it. She waves and shades her eyes for a closer look, claps along with tricks and laughs at snack catches. A new fact makes her pause to think. Ask for another fact for a thumbs-up and a cheer. Walking interrupts the gesture. With reduced motion she faces the animal without playing a gesture.

Walk close to Fern, Pip or Sky and pause for a greeting. Select the speech cloud to
discover a fact. Walk away or close the panel to keep exploring.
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

### Wildlife range maps

Open **Life in the wild** in a profile. The labeled world map shows the approximate native range in orange. Choose **Zoom in** for a closer look and **World map** to see the continents again.
These hand-drawn sketches summarize the profile descriptions. The first three were reviewed
on 2026-12-27. They omit local gaps, seasonal movement and individual waterways.
They are unsuitable for identifying exact sightings or conservation boundaries.

| Resident | Species and profile reference | Region |
| --- | --- | --- |
| Fern | Yellow-spotted river turtle, [Podocnemis unifilis](https://animaldiversity.org/accounts/Podocnemis_unifilis/) | Amazon and Orinoco basins |
| Pip | Asian small-clawed otter, [Aonyx cinereus](https://animaldiversity.org/accounts/Amblonyx_cinereus/) (also Amblonyx cinereus) | South and Southeast Asia |
| Sky | Common kingfisher, [Alcedo atthis](https://animaldiversity.org/accounts/Alcedo_atthis/) | Europe, Asia and parts of North Africa |
| Mango | Toco toucan, [Ramphastos toco](https://animaldiversity.org/accounts/Ramphastos_toco/) | South America |
| Bean | Red-eyed tree frog, [Agalychnis callidryas](https://animaldiversity.org/accounts/Agalychnis_callidryas/) | Southern Mexico and Central America |
| Moss | Brown-throated three-toed sloth, [Bradypus variegatus](https://animaldiversity.org/accounts/Bradypus_variegatus/) | Central and South America |
| Tiko | Colombian white-faced capuchin, [Cebus capucinus](https://animaldiversity.org/accounts/Cebus_capucinus/) | Eastern Panama and northwestern Colombia |
| Sunny | American crocodile, [Crocodylus acutus](https://animaldiversity.org/accounts/Crocodylus_acutus/) | Southern Florida, Caribbean, Mexico, Central and South America |
| Zuri | Reticulated giraffe, [Giraffa reticulata](https://giraffeconservation.org/giraffe-species/reticulated-giraffe/) | East Africa |
| Tembo | African savanna elephant, [Loxodonta africana](https://www.worldwildlife.org/species/african-savanna-elephant) | Sub-Saharan Africa |
| Doti | Plains zebra, [Equus quagga](https://animals.sandiegozoo.org/animals/zebra) | Eastern and southern Africa |
| Rafi | Lion, [Panthera leo](https://animaldiversity.org/accounts/Panthera_leo/) | Sub-Saharan Africa and western India |
| Bibi | Common hippopotamus, [Hippopotamus amphibius](https://animaldiversity.org/accounts/Hippopotamus_amphibius/) | Sub-Saharan Africa |
| Kito | White rhinoceros, [Ceratotherium simum](https://animaldiversity.org/accounts/Ceratotherium_simum/) | Southern and eastern Africa |
| Tamu | Common warthog, [Phacochoerus africanus](https://animaldiversity.org/accounts/Phacochoerus_africanus/) | Sub-Saharan Africa |
| Zola | Secretarybird, [Sagittarius serpentarius](https://animaldiversity.org/accounts/Sagittarius_serpentarius/) | Sub-Saharan Africa |
| Lumi | Bat-eared fox, [Otocyon megalotis](https://animaldiversity.org/accounts/Otocyon_megalotis/) | Eastern and southern Africa |
| Pogo | Emperor penguin, [Aptenodytes forsteri](https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/) | Antarctic coast |
| Echo | Orca, [Orcinus orca](https://www.fisheries.noaa.gov/species/killer-whale) | Worldwide |
| Flurry | Snow petrel, [Pagodroma nivea](https://www.antarctica.gov.au/about-antarctica/animals/flying-birds/snow-petrel/) | Antarctic region |
| Dot | Antarctic krill, [Euphausia superba](https://www.antarctica.gov.au/about-antarctica/animals/krill/antarctic-krill/) | Southern Ocean |
| Gale | Wandering albatross, [Diomedea exulans](https://www.antarctica.gov.au/about-antarctica/animals/flying-birds/wandering-albatross/) | Southern oceans |
| Cove | Humpback whale, [Megaptera novaeangliae](https://www.fisheries.noaa.gov/species/humpback-whale) | Worldwide |
| Finn | Antarctic toothfish, [Dissostichus mawsoni](https://www.fishbase.se/summary/Dissostichus-mawsoni.html) | Southern Ocean |
| Pebble | Weddell seal, [Leptonychotes weddellii](https://www.antarctica.gov.au/about-antarctica/animals/seals/weddell-seal/) | Antarctic coast |
| Zest | Ocellaris clownfish, [Amphiprion ocellaris](https://www.fishbase.se/summary/Amphiprion-ocellaris.html) | Indo-Pacific |
| Kelp | Green sea turtle, [Chelonia mydas](https://www.fisheries.noaa.gov/species/green-turtle) | Warm oceans worldwide |
| Opal | Giant clam, [Tridacna gigas](https://www.fisheries.noaa.gov/species/giant-clams) | Indo-Pacific |
| Curl | Yellow seahorse, [Hippocampus kuda](https://www.fishbase.se/summary/Hippocampus-kuda.html) | Indo-Pacific |
| Kite | Reef manta ray, [Mobula alfredi](https://www.fishbase.se/summary/Mobula-alfredi.html) | Indo-Pacific |
| Prism | Peacock mantis shrimp, [Odontodactylus scyllarus](https://animaldiversity.org/accounts/Odontodactylus_scyllarus/) | Indo-Pacific |
| Bump | Humphead wrasse, [Cheilinus undulatus](https://www.fishbase.se/summary/Cheilinus-undulatus.html) | Indo-Pacific |
| Jet | Blacktip reef shark, [Carcharhinus melanopterus](https://www.fishbase.se/summary/Carcharhinus-melanopterus.html) | Indo-Pacific |

Reef cards shade broad ocean regions. Actual reef habitats are scattered across those regions. Range verification is tracked in [#55](https://github.com/saifilmaknojia/tinywilds/issues/55).

Polar cards highlight the southern waters where visitors might encounter each species. The text describes wider ranges, including the whales’ migrations.

Tiny Wilds drew the overlays in longitude and latitude. The public-domain
[Natural Earth land outline](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/)
comes from world-atlas 2.0.2 land-110m, converted to an SVG path at 0.1° precision.

### River sounds

Select the speaker to hear the waterfall and leaves. The browser creates one
stereo loop from filtered noise, with no extra downloads. The river quiets
during Sky’s call and fades back afterward. Muting the river leaves calls
available. Sound starts off. If you opt in, the next visit resumes on a click,
tap or key press. When storage is blocked the preference lasts for this visit.
