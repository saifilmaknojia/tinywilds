import { blendLoop } from './blendLoop'
import { Volume2, VolumeX, createElement } from 'lucide'

// One stereo loop. Smooth the noise for rushing water, then add short
// bursts of brighter noise for leaves moving in the breeze.
function riverLoop(context: AudioContext) {
  const rate = 22050
  const buffer = context.createBuffer(2, rate * 16, rate)
  for (let channel = 0; channel < 2; channel++) {
    const output = buffer.getChannelData(channel)
    const samples = new Float32Array(output.length + rate / 10)
    let water = 0
    for (let i = 0; i < samples.length; i++) {
      water += 0.12 * (Math.random() * 2 - 1 - water)
      samples[i] = water * (0.7 + 0.1 * Math.sin(4 * Math.PI * i / output.length))
    }
    for (let start = rate; start < samples.length - rate; start += Math.floor(rate * (1 + 3 * Math.random()))) {
      const length = Math.floor(rate * (0.25 + 0.7 * Math.random()))
      let breeze = 0
      for (let i = 0; i < length; i++) {
        const noise = Math.random() * 2 - 1
        breeze += 0.45 * (noise - breeze)
        samples[start + i] += (noise - breeze) * 0.24 * Math.sin(Math.PI * i / length) ** 2
      }
    }
    blendLoop(samples, output)
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const gain = context.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(context.destination)
  source.start()
  return gain.gain
}

export function setupAmbience() {
  const button = document.getElementById('ambience')!
  const call = document.querySelector<HTMLAudioElement>('#call audio')!
  const key = 'tinywilds.riverSound'
  let enabled = false
  try { enabled = localStorage.getItem(key) === 'on' } catch { /* Session only. */ }
  let context: AudioContext | undefined
  let level: AudioParam | undefined

  function render() {
    button.setAttribute('aria-pressed', String(enabled))
    button.replaceChildren(createElement(enabled ? Volume2 : VolumeX))
  }

  function mix() {
    if (!context || !level) return
    const volume = button.hidden || !enabled || document.hidden ? 0 : call.paused || call.ended || call.error ? 0.18 : 0.04
    level.setTargetAtTime(volume, context.currentTime, 0.05)
  }

  function toggle(on: boolean) {
    enabled = on
    try { localStorage.setItem(key, on ? 'on' : 'off') } catch { /* Session only. */ }
    render()
    mix()
    // Queue resume even if a previous suspension hasn't settled yet.
    if (on) start(true)
    else if (context) void context.suspend().catch(() => {})
  }

  function start(explicit = false) {
    if (!enabled || (!explicit && context?.state === 'running')) return
    try {
      context ??= new AudioContext()
      level ??= riverLoop(context)
      mix()
      void context.resume().catch(() => toggle(false))
    } catch {
      toggle(false)
    }
  }

  render()
  button.onclick = () => toggle(!enabled)
  // Browsers require a fresh user gesture even for returning visitors.
  document.addEventListener('click', event => {
    if (!button.contains(event.target as Node)) start()
  }, true)
  document.addEventListener('keydown', event => {
    if (event.target !== button && !event.repeat) start()
  })
  document.addEventListener('visibilitychange', mix)
  for (const event of ['playing', 'pause', 'ended', 'error', 'emptied']) call.addEventListener(event, mix)
  return (onRiver: boolean) => {
    button.hidden = !onRiver
    mix()
  }
}
