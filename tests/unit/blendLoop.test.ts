import { expect, test } from 'vitest'
import { blendLoop } from '../../src/blendLoop'

test('the river loop continues through the seam and blends back into its original head', () => {
  const output = new Float32Array(6)
  blendLoop(Float32Array.of(-1, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 0.75), output)
  expect(output[0] - output[5]).toBeCloseTo(0.25)
  expect(output[1]).toBeCloseTo(0.5 * Math.SQRT1_2)
  expect([...output.slice(2)]).toEqual([-0.25, 0, 0.25, 0.5])
})
