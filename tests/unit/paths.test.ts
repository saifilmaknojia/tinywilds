import { expect, test } from 'vitest'
import { advance, approach, entry, exit, onPath, route } from '../../src/paths'

test('the fountain, fence and benches block movement', () => {
  expect(onPath(entry)).toBe(true)
  for (const p of [{x:625,y:284},{x:300,y:960},{x:240,y:395}]) {
    expect(onPath(p)).toBe(false)
    expect(route(entry, p)).toEqual([])
  }
  expect(advance({x:625,y:394},0,-1,12).y).toBe(394)
  const step = advance(entry, -1, 1, 12)
  expect(Math.hypot(step.x-entry.x, step.y-entry.y)).toBeCloseTo(12)
})

test('the gate, both routes and the east exit are connected around the fountain', () => {
  for (const start of [approach, entry, {x:320,y:302}, {x:810,y:625}, exit]) {
    for (const target of [approach, entry, exit, {x:625,y:140}]) {
      const waypoints = route(start, target)
      expect(waypoints.at(-1)).toEqual(target)
      let p = start
      for (const next of waypoints) {
        for (let i = 0; i <= 100; i++) {
          expect(onPath({x:p.x+(next.x-p.x)*i/100, y:p.y+(next.y-p.y)*i/100})).toBe(true)
        }
        p = next
      }
    }
  }
})

test('a shallow chord across the fountain requires a detour', () => {
  const path = route({ x: 595, y: 179.001 }, { x: 657, y: 179.001 })
  expect(path.length).toBeGreaterThan(1)
})

test('the approach and the plaza connect through the arch in both directions', () => {
  expect(approach.y).toBeGreaterThan(1360)
  for (let y = entry.y; y <= approach.y; y++) {
    expect(onPath({ x: entry.x, y })).toBe(true)
  }
  expect(onPath({ x: 405, y: 1000 })).toBe(false)
  expect(onPath({ x: 846, y: 1000 })).toBe(false)
})
