import { expect, test } from 'vitest'
import { expression } from '../../src/explorerReaction'

test('the explorer lifts her hand twice and relaxes after a greeting', () => {
  expect([0, 180, 350, 510, 700, 850, 1600].map(t => expression('hello', t)))
    .toEqual([0, 1, 0, 1, 0, 4, null])
})

test('a snack catch changes surprise to a laugh and every reaction settles', () => {
  expect(expression('snack', 1000)).toBe(2)
  expect(expression('snack', 1120)).toBe(3)
  for (const mood of ['hello', 'play', 'snack', 'sparkles', 'discovery', 'another'] as const) {
    expect(expression(mood, 1800)).toBeNull()
  }
})

test('tricks get two claps and learning has distinct thinking and celebration poses', () => {
  expect([600, 800, 1000, 1200].map(t => expression('play', t))).toEqual([8, 9, 8, 9])
  expect(expression('discovery', 800)).toBe(5)
  expect(expression('another', 800)).toBe(6)
  expect(expression('another', 1100)).toBe(7)
  expect(expression('sparkles', 800)).toBe(7)
})
