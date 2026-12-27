// The extra samples continue the waveform after the last frame. Play that
// continuation at the start, fading into the original head at equal power.
export function blendLoop(samples: Float32Array, output: Float32Array) {
  const overlap = samples.length - output.length
  output.set(samples.subarray(0, output.length))
  for (let i = 0; i < overlap; i++) {
    const angle = Math.PI / 2 * i / (overlap - 1)
    output[i] = samples[output.length + i] * Math.cos(angle) + samples[i] * Math.sin(angle)
  }
}
