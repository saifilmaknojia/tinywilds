import { polarPath } from '../../src/polarPath'
import { savannaAnimals, savannaTrail } from '../../src/savanna'
import { expect, test } from 'vitest'
import { nearbyIndex, trailHeight, walkStep } from '../../src/trail'

test('walking clamps to both ends and follows the slope', () => {
  expect(walkStep(137, 137, 30, true, false).x).toBe(135)
  expect(walkStep(1602, 1602, 30, false, true).x).toBe(1605)
  expect(trailHeight(189)).toBe(816)
})

test.each([30, 60, 120])('one second of walking at %i fps covers 240 pixels', fps => {
  let x = 135
  for (let frame = 0; frame < fps; frame++) {
    x = walkStep(x, x, 1000 / fps, false, true).x
  }
  const traveled = Math.hypot(108, 42) + Math.hypot(x - 243, trailHeight(x) - 795)
  expect(traveled).toBeCloseTo(240)
})

test('keyboard input cancels a click destination and release stops immediately', () => {
  const step = walkStep(300, 900, 25, true, false)
  expect(step.x).toBeLessThan(300)
  expect(walkStep(step.x, step.destination, 25, false, false).x).toBe(step.x)
})

test('click movement stops at a nearby destination without overshoot', () => {
  expect(walkStep(300, 301, 25, false, false).x).toBe(301)
})

test('only leaving the outer radius allows a new greeting', () => {
  const animals = [{ x: 324 }, { x: 853 }]
  let current = -1
  const visits = [208, 209, 209, 208, 209, 174, 173, 209, 853].map(x => {
    current = nearbyIndex(x, animals, current)
    return current
  })
  expect(visits).toEqual([-1, 0, 0, 0, 0, 0, -1, 0, 1])
})

test('the steep climb past Sky uses the same stride both ways, even across a bend', () => {
  const climb = walkStep(1555, 1555, 50, false, true)
  expect(Math.hypot(climb.x - 1555, trailHeight(climb.x) - 458)).toBeCloseTo(12)
  const end = walkStep(1551, 1605, 50, false, false)
  expect(end.x).toBeGreaterThan(1555)
  expect(walkStep(end.x, 135, 50, true, false).x).toBeCloseTo(1551)
})

test('a savanna walk follows every bend and stops within greeting distance', () => {
  let x = savannaTrail[0][0]
  for (const [i, animal] of savannaAnimals.entries()) {
    for (let n = 0; n < 100; n++) x = walkStep(x, animal.approach, 50, false, false, savannaTrail).x
    expect(x).toBe(animal.approach)
    expect(nearbyIndex(x, [...savannaAnimals], -1)).toBe(i)
    expect(trailHeight(x, savannaTrail)).toBeGreaterThan(animal.y + 90)
  }
})

test('the Polar Coast walk follows both bends in either direction', () => {
  const start = polarPath[0][0]
  const end = polarPath[polarPath.length - 1][0]
  let length = 0
  let turns = 0
  for (let i = 1; i < polarPath.length; i++) {
    const [x, y] = polarPath[i]
    const [prevX, prevY] = polarPath[i - 1]
    expect(x).toBeGreaterThan(prevX)
    length += Math.hypot(x - prevX, y - prevY)
    if (i > 1 && (y - prevY) * (prevY - polarPath[i - 2][1]) < 0) turns++
  }
  expect(turns).toBeGreaterThanOrEqual(4)
  expect(length).toBeGreaterThan(2 * 2172)
  const time = length / 240 * 1000
  expect(walkStep(start, end, time, false, false, polarPath).x).toBeCloseTo(end)
  expect(walkStep(end, start, time, false, false, polarPath).x).toBeCloseTo(start)
})
