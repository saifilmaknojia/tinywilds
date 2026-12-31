# Tiny Wilds local playtest

## Pass 1 — four habitat circuit

Chromium on Linux with touch emulation. Opened the plaza from the river, followed the gates through Savanna, Reef, Polar and back to Tropical River, then re-entered Savanna. Confirmed all four titles. The first version clipped the Coral Reef button by 5.36 CSS pixels on a 320 × 568 screen. Moved both lower labels inward and reduced padding on very narrow screens. The first layout also left large empty margins in portrait. Extended the scenery behind the board.

## Earlier checks

The compact map circuit passed with all four destinations visible. Three profile tests accidentally measured the hidden Pacific copy of the SVG. They passed after targeting the actual land outline. Local resource sizes were about 2.15 MB of startup artwork plus 357 KB compressed JavaScript. No startup speed target or performance changes requested in the glitch pass.

The next circuit passed all four gates. The left edge of the Coral Reef button was 10.7 CSS pixels inside the 320-pixel viewport. I also tested walking out of the river, interrupting a walk with the keyboard, returning with Escape and retrying a failed reef request.

## Pass 2 — local map and reef

I went through Reef, Polar, Savanna and River at each of five sizes, opened the map, selected a resident and closed the activity. I measured the visible button rectangles, flagging intersections greater than three pixels in both directions. I also compared the dialog height with its content height.

| Viewport | First pass | Repeat after fixes |
| --- | --- | --- |
| 320 × 568 | Kite and Prism overlapped. Waterhole needed 54 px of vertical scrolling. | Clear |
| 390 × 720 | Kite and Prism overlapped. | Clear |
| 640 × 250 | Kite and Prism, Flurry and Pogo, Lumi and Baobab Bend, Rafi and Lion’s Rock overlapped. | Clear |
| 844 × 390 | No overlaps detected. | Clear |
| 1024 × 768 | Kite and Prism overlapped. | Clear |

I separated the affected pins and moved the short phone map hint out of the way. The compact view still allows horizontal panning for small screens. The check covers visible button rectangles, not every possible swipe position or device font setting.

The clownfish bobbed in place over a patch of grass. Zest now swims a small oval over the water and the interaction target follows the sprite. The helmet’s orange band crossed the explorer’s torso on the phone. I moved the seal up and added a rim, valve, reflection and smaller trail of bubbles. The screenshot shows the revised fit in portrait.

![Zest and the explorer on the reef](reef-phone.jpg)

## Limits and follow-up

These checks used local Chromium with simulated touch and viewport sizes. Physical phone and tablet testing, Safari and a network trace from a real cold start are still useful. Before v1.0, check the species ranges and conservation data tracked in [#55](https://github.com/saifilmaknojia/tinywilds/issues/55).
