import { expect, test } from 'vitest'
import { surprise } from '../../src/bridgeReactions'

test('each animal can surprise again without repeating its last activity', () => {
  for (const last of ['snack', 'play', 'sparkles'] as const) {
    expect(surprise(last)).not.toBe(last)
  }
})
