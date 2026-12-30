import { expect, test } from 'vitest'
import { bridgePosition, distance, route, start, steer, waterhole, overlooks } from '../../src/bridgePath'

test('take the near bank to each bridge and ignore the water and treehouse', () => {
  const lower = route(start, { x: 545, y: 868 })
  const upper = route(start, { x: 545, y: 186 })
  expect(lower.every(p => p.y > 840)).toBe(true)
  expect(upper).toContainEqual({ x: 220, y: 689 })
  expect(upper.at(-1)?.y).toBeLessThan(200)
  expect(route(start, { x: 407, y: 515 })).toEqual([])
  expect(route(start, { x: 946, y: 469 })).toEqual([])
})

test('both sides of the loop meet and manual movement stops at the bridge rail', () => {
  const path = route({ x: 1010, y: 840 }, { x: 1022, y: 213 })
  expect(path).toContainEqual({ x: 1192, y: 550 })
  let point = { x: 536, y: 872 }
  for (let i = 0; i < 25; i++) {
    const next = steer(point, 0, -1, 11)
    expect(distance(point, next)).toBeLessThanOrEqual(11.001)
    expect(next.y).toBeGreaterThanOrEqual(856)
    point = next
  }
})

test('a diagonal step at the bamboo fork cannot snap to the approach', () => {
  const from = { x: 250, y: 853 }
  const next = steer(from, -1, 1, 11)
  expect(distance(from, next)).toBeGreaterThan(0)
  expect(distance(from, next)).toBeLessThanOrEqual(11.001)
})

test('the guide follows both bridges and the return path through the fork', () => {
  expect(bridgePosition({ x: 536, y: 872 })).toEqual({ x: 76, y: 70 })
  expect(bridgePosition({ x: 531, y: 185 })).toEqual({ x: 76, y: 18 })
  expect(bridgePosition({ x: 266.5, y: 851.5 })).toEqual({ x: 59, y: 65.5 })
})

test('the two shores connect at the rocks, with a separate spur to the deck', () => {
  const west = { x: 148, y: 727 }
  const [deck, tree, rock] = overlooks
  expect(waterhole.route(west, tree)).toContainEqual({ x: 248, y: 532 })
  expect(waterhole.route(tree, rock)).toContainEqual({ x: 685, y: 217 })
  expect(waterhole.route(rock, deck)).toContainEqual({ x: 1346, y: 470 })
  expect(waterhole.route(deck, west)).toContainEqual({ x: 772, y: 760 })
  expect(waterhole.route(deck, { x: 750, y: 430 })).toEqual([])
})
