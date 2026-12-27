import { expect, test } from 'vitest'
import { advance, entry, exit, onPath, route } from '../../src/paths'

test('the fountain, fence and benches block movement', () => {
  expect(onPath(entry)).toBe(true)
  for (const p of [{x:830,y:550},{x:300,y:710},{x:640,y:312}]) {
    expect(onPath(p)).toBe(false)
    expect(route(entry, p)).toEqual([])
  }
  expect(advance({x:830,y:410},0,1,12).y).toBe(410)
  const step = advance(entry, -1, 1, 12)
  expect(Math.hypot(step.x-entry.x, step.y-entry.y)).toBeCloseTo(12)
})

test('the gate, both routes and the east exit are connected around the fountain', () => {
  for (const start of [entry, {x:375,y:531}, {x:823,y:751}, exit]) {
    for (const target of [entry, exit, {x:405,y:630}]) {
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
