import { expect, test } from 'vitest'
import { expression } from '../../src/explorerReaction'

test('the explorer lifts her hand twice and relaxes after a greeting', () => {
  expect([0, 180, 350, 510, 700, 850].map(t => expression('hello', t)))
    .toEqual([0, 1, 0, 1, 0, null])
})

test('a snack catch changes surprise to a laugh and every reaction settles', () => {
  expect(expression('snack', 1000)).toBe(2)
  expect(expression('snack', 1120)).toBe(3)
  for (const mood of ['hello', 'play', 'snack', 'sparkles', 'discovery'] as const) {
    expect(expression(mood, 1800)).toBeNull()
  }
})
