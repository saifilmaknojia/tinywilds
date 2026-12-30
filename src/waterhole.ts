import type Phaser from 'phaser'
import type { Reaction } from './bridgeReactions'

// Feet and waterlines in waterhole.webp. Approach points sit on vertices
// of the walking loop, offset so the explorer can watch from the side.
export const herd = [
  { id: 'lion', name: 'Rafi', species: 'Lion', prompt: 'High paw!', sheet: 'giants', frame: 0, x: 1320, y: 142, size: 154, approach: { x: 1220, y: 253 } },
  { id: 'hippo', name: 'Bibi', species: 'Hippo', prompt: 'Bubble hello!', sheet: 'giants', frame: 3, x: 696, y: 555, size: 158, approach: { x: 772, y: 678 } },
  { id: 'rhino', name: 'Kito', species: 'White Rhino', prompt: 'Horn check!', sheet: 'giants', frame: 6, x: 786, y: 166, size: 154, approach: { x: 685, y: 217 } },
  { id: 'warthog', name: 'Tamu', species: 'Warthog', prompt: 'Dig with me!', sheet: 'small', frame: 0, x: 147, y: 531, size: 132, approach: { x: 248, y: 532 } },
  { id: 'secretary', name: 'Zola', species: 'Secretary Bird', prompt: 'Stomp along!', sheet: 'small', frame: 3, x: 1440, y: 496, size: 126, approach: { x: 1338, y: 560 } },
  { id: 'fox', name: 'Lumi', species: 'Bat-eared Fox', prompt: 'All ears!', sheet: 'small', frame: 6, x: 161, y: 295, size: 114, approach: { x: 297, y: 340 } },
] as const

export function performAtWaterhole(g: Phaser.GameObjects.Graphics, sprite: Phaser.GameObjects.Image,
  animal: typeof herd[number], action: Reaction, t: number) {
  const { id, frame, x, y, size } = animal
  const playing = action === 'play'
  const beat = Math.sin(Math.PI * t)
  const pose = playing ? (Math.sin(t * Math.PI * 4) > 0 ? 1 : 2) : action === 'snack' ? 2 : 1
  // Rafi keeps his head still. A wave, slow blink or sparkling paw salute
  // each plays once. Bibi dips below the surface instead of yawning on repeat.
  if (id === 'lion') {
    const blink = action === 'snack'
    const raised = blink ? t > 0.29 && t < 0.51 : t > 0.19 && t < 0.76
    sprite.setFrame(frame + (raised ? (blink ? 1 : 2) : 0))
  } else if (id === 'hippo') {
    const dive = t > 0.2 && t < 0.66
    sprite.setFrame(frame + (dive ? (playing ? 1 : 2) : 0))
  } else sprite.setFrame(frame + (t < 0.1 || t > 0.9 ? 0 : pose))
  g.setPosition(x, y)
  if (id === 'hippo') {
    for (let i = 0; i < 9; i++) {
      const rise = (i / 9 + t * 2) % 1
      g.lineStyle(2, 0xd6ffff, 1 - rise).strokeCircle((i % 2 ? 1 : -1) * (60 + i * 3), -125 * rise, 3 + rise * 8)
    }
  } else if (id === 'secretary' && playing) {
    sprite.y -= 13 * Math.max(0, Math.sin(t * Math.PI * 4))
  } else if (id === 'rhino' || id === 'warthog') {
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + t * 2) % 1
      g.fillStyle(0xf5c374, (1 - u) * 0.7).fillCircle((0.4 + u * 0.25) * size, -u * (i + 4) * 3, 3 + u * 6)
    }
  }
  if (action === 'sparkles') {
    for (let i = 0; i < 10; i++) {
      const px = Math.cos(i * 2.4) * size * 0.57
      const py = (Math.sin(i * 2.4) * 0.32 - 0.35 - t * 0.34) * size
      g.fillStyle(i % 2 ? 0xffd337 : 0xfffbe5).fillEllipse(px, py, 4, beat * 18).fillEllipse(px, py, beat * 18, 4)
    }
  }
}
