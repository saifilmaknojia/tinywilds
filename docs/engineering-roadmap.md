# Learning engineering through Tiny Wilds

Build a zoo visitors can explore at their own pace. For each release, pick one thing a visitor can do and one engineering question the team can answer by shipping it.

## Follow one encounter

Take Pip’s wave. A visitor holds the right arrow or taps the path. Phaser updates the explorer’s position each frame. When the explorer enters Pip’s viewing area, the scene plays the wave once. Walking away makes another greeting possible. The animal ID connects that encounter to the planned educational card and, later, a [Wildlife Passport](https://github.com/saifilmaknojia/tinywilds/issues/16) entry.

A small step back and forth near the edge of the viewing area makes a good test. Pip should finish the wave and rest. Vitest can check the distance rules quickly. Playwright can check that a visitor can actually reach Pip on a phone-sized screen. A reviewer can judge whether the wave reads clearly at that size.

## How the pieces connect

```mermaid
flowchart LR
  Source[TypeScript and assets] --> Build[Type check and Vite build]
  Build --> Files[dist]
  Files --> Preview[Local preview]
  Files --> Host[Cloudflare Workers Static Assets]
  Host --> Browser[Browser]
  Preview --> Browser
  Browser --> Scene[Phaser scene]
  Browser --> UI[HTML and CSS controls]
  UI -->|Destination| Scene
  Scene -->|Selected animal| UI
```

Node.js runs the build tools. The game runs in the browser. Cloudflare is the planned destination for [the first deployment](https://github.com/saifilmaknojia/tinywilds/issues/6). The MVP can ship with animal facts and artwork in the static build.

## Suggested sequence

| Visitor experience | Engineering practice | Evidence to keep |
| --- | --- | --- |
| Explore [Tropical River](https://github.com/saifilmaknojia/tinywilds/issues/1) | Start with [GitHub Actions](https://github.com/saifilmaknojia/tinywilds/issues/19) to run the same build locally and on pull requests. | Link a passing run and explain one failure. |
| [Walk](https://github.com/saifilmaknojia/tinywilds/issues/2) up to [three animals](https://github.com/saifilmaknojia/tinywilds/issues/3) and see [greetings](https://github.com/saifilmaknojia/tinywilds/issues/4) | Add [Vitest rules](https://github.com/saifilmaknojia/tinywilds/issues/20) and [Playwright journeys](https://github.com/saifilmaknojia/tinywilds/issues/21) after the related gameplay lands. | A regression test for repeated waves and a browser trace. |
| Read a [sourced profile](https://github.com/saifilmaknojia/tinywilds/issues/5) on a phone | Connect a stable ID to local facts, then check focus, dismissal and [touch controls](https://github.com/saifilmaknojia/tinywilds/issues/13). | A visitor can return to the same point on the path. |
| Open the [published game](https://github.com/saifilmaknojia/tinywilds/issues/6) | Trace a release from Git commit to deployment. [Rehearse rollback](https://github.com/saifilmaknojia/tinywilds/issues/22) on a test deployment. | Record the URL, commit, deployment ID and recovery steps. |
| Discover [ranges](https://github.com/saifilmaknojia/tinywilds/issues/11), [calls](https://github.com/saifilmaknojia/tinywilds/issues/12) and [ambience](https://github.com/saifilmaknojia/tinywilds/issues/14) | Learn source attribution, browser audio permissions and asset loading. | Review one species from source to screen and test muted playback. |
| Reach three habitats and nine species | Try the [sprite workflow](https://github.com/saifilmaknojia/tinywilds/issues/23) with [African Savanna](https://github.com/saifilmaknojia/tinywilds/issues/15), then reuse it for [Polar Coast](https://github.com/saifilmaknojia/tinywilds/issues/18). | Keep one reproducible animation export and compare its download size. |
| Revisit discoveries and [customize an explorer](https://github.com/saifilmaknojia/tinywilds/issues/17) | Store passport entries and preferences locally. | Verify a reload restores choices and blocked storage still permits play. |

## From issue to release

1. Pick one issue and write down what a visitor should observe. Start a short branch from the latest main branch.
2. Run `npm ci` and `npm run dev`. Make one small change, then run `npm run build` and `npm run preview`. See the [local setup](../README.md#run-locally).
3. Open a PR linked to the issue. Include the check results, a screenshot or clip for visual work, and one thing learned. For a dependent PR, identify its base and check the diff again when retargeting to main.
4. After review and merge, test the release candidate on a phone and desktop. Tag playable releases and record which commit is live.

## Optional experiments

Choose an experiment when its question becomes interesting. Keep the production game playable independently.

- **Can editors update facts between releases?** Trace one profile request from the browser through a [Worker to a D1 query](https://github.com/saifilmaknojia/tinywilds/issues/24). Compare it with the local profile, including what happens offline.
- **When should audio live separately?** Use [R2 and static assets](https://github.com/saifilmaknojia/tinywilds/issues/25) to deliver the same licensed clip. Inspect repeat requests, cache headers and cost.
- **Does changing viewpoint help visitors see an animal’s behavior?** Compare [a Three.js lookout](https://github.com/saifilmaknojia/tinywilds/issues/26) and the Phaser version on the same device.

## Architecture decision records

### ADR 001 · Phaser for the first habitats

**Status** — Accepted for the MVP.

**Context** — Visitors need to see expressive animal reactions on a phone. The team wants to learn game development while keeping new habitats manageable.

**Decision** — Use TypeScript, Phaser, pre-rendered scenery and animated sprites. Use HTML and CSS for controls and educational cards.

**Trade-off** — Fixed viewpoints let the artist compose each encounter and reuse sprite animations. A camera that moves behind Pip would need new artwork or a real-time 3D model. Three.js supports that camera movement and adds modeling, animation and device testing work.

**Revisit when** — A specific interaction needs multiple viewing angles and the lookout experiment shows a benefit worth the production effort.

For the next significant choice, append a numbered entry with its status, context, options, decision, trade-offs and evidence that would change the decision. Link the relevant experiment or PR. Mark older decisions as superseded when the choice changes.
