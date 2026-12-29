import type Phaser from 'phaser'

export type Reaction = 'snack' | 'play' | 'sparkles'

export function surprise(last?: Reaction): Reaction {
  const choices: Reaction[] = ['snack', 'play', 'sparkles']
  const available = choices.filter(choice => choice !== last)
  return available[Math.floor(Math.random() * available.length)]
}

// All positions are relative to the perch. Progress is normalized so a
// paused scene can resume without skipping the catch or the landing.
export function perform(g: Phaser.GameObjects.Graphics, sprite: Phaser.GameObjects.Image,
  animal: { id: string, frame: number }, action: Reaction, t: number) {
  const { id, frame } = animal
  const frog = id === 'frog'
  const fixed = id === 'sloth' || id === 'crocodile'
  const play = action === 'play'
  const snack = action === 'snack'
  const hop = fixed ? 0 : play ? (frog ? 29 : 10) * Math.abs(Math.sin(3 * Math.PI * t))
    : snack && frog ? 30 * Math.max(0, 1 - ((t - 0.49) / 0.28) ** 2) : 0
  sprite.y -= hop
  sprite.rotation = fixed ? 0 : play ? 0.1 * Math.sin(6 * Math.PI * t) : snack && !frog ? 0.18 * Math.sin(Math.PI * t) : 0
  // Keep the branch and riverbank anchored while the animal moves.
  let open = t > 0.2 && t < 0.72
  if (play) {
    if (id === 'sloth') open = t % 0.5 < 0.32
    else if (id === 'crocodile') open = t > 0.12 && t < 0.88
    else open = t % (1 / 3) < 0.22
  }
  sprite.setFrame(frame + Number(open))
  g.setPosition(sprite.x, sprite.y + hop)

  if (snack && t < 0.61) {
    const progress = t / 0.61
    if (frog) {
      const mouth = -hop - 45
      const reach = Math.max(0, Math.min(1, (t - 0.39) / 0.1, (0.61 - t) / 0.12))
      const ratio = t < 0.49 ? 1 : reach
      const x = (58 + 8 * Math.cos(progress * 9)) * ratio
      const y = mouth + (-88 + 6 * Math.sin(progress * 13) - mouth) * ratio
      if (reach) g.lineStyle(4, 0xff6383).lineBetween(0, mouth, x * reach / ratio, mouth + (y - mouth) * reach / ratio)
      g.fillStyle(0xeaffff).fillEllipse(x - 5, y - 5, 10, 8).fillEllipse(x + 5, y - 5, 10, 8)
      g.fillStyle(0x143328).fillCircle(x, y, 5)
    } else if (id === 'sloth') {
      const x = 76 - progress * 65, y = -18 - 45 * progress
      g.fillStyle(0x39771a).fillEllipse(x, y, 29, 16)
      g.fillStyle(0xaae443).fillEllipse(x, y - 2, 27, 13)
      g.lineStyle(2, 0x5c9420).lineBetween(x - 14, y, x + 14, y)
    } else if (id === 'crocodile') {
      const x = -99 + progress * 62, y = -12 - 54 * progress - 97 * progress * (1 - progress)
      g.fillStyle(0x38c7e5).fillTriangle(x - 8, y, x - 19, y - 9, x - 19, y + 9)
      g.fillStyle(0x9eeaff).fillEllipse(x, y, 25, 14)
      g.fillStyle(0x163558).fillCircle(x + 6, y - 2, 2)
    } else {
      const x = id === 'monkey' ? 80 - 62 * progress : -88 + 66 * progress
      const y = -48 - 13 * progress - 172 * progress * (1 - progress)
      g.fillStyle(0xaa1949).fillCircle(x, y, 10)
      g.fillStyle(0xff4257).fillCircle(x - 1, y - 2, 8)
      g.fillStyle(0xffebc8).fillCircle(x - 4, y - 5, 2)
      g.fillStyle(0x78c637).fillEllipse(x + 4, y - 10, 12, 6)
    }
  }

  const burst = action === 'sparkles' ? t : (t - 0.61) / 0.39
  if (burst <= 0) return
  for (let i = 0; i < (action === 'sparkles' ? 14 : 6); i++) {
    const x = Math.sin(i * 2.4) * (34 + burst * 39)
    const y = -54 + Math.cos(i * 2.4) * 32 - burst * 26
    const r = 7 * Math.sin(Math.PI * burst)
    if (action === 'sparkles' && i % 2 === 0) {
      g.fillStyle(0xff426d).fillCircle(x - r / 2, y, r / 2).fillCircle(x + r / 2, y, r / 2)
      g.fillTriangle(x - r, y, x + r, y, x, y + r * 1.25)
    } else {
      g.fillStyle(i % 2 ? 0xffdc46 : 0xffffff).fillEllipse(x, y, r * 2, r * 0.55).fillEllipse(x, y, r * 0.55, r * 2)
    }
  }
}
