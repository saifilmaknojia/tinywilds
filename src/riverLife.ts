import type Phaser from 'phaser'

// Landmarks in the original 1672 × 941 painting. This layer sits behind
// the residents so the water and insects never intercept a visit.
const falls = [
  // center, lip, width, drop, stream count
  [890, 132, 142, 183, 31], [768, 167, 42, 61, 8],
  [628, 266, 52, 73, 10], [1160, 221, 36, 70, 7],
]
const pools = [[418, 435], [535, 558], [812, 480], [950, 394], [1190, 432], [1280, 337]]
// Center, swimming radius, depth, starting phase and color in open water.
const fish = [
  [908, 431, 62, 10, 0, 0xffa043],
  [869, 464, 66, 9, 1.6, 0xffdc6c],
  [1179, 348, 72, 8, 4, 0xff8059],
  [526, 534, 37, 6, 2, 0xffc05e],
]
const sprigs = [[32, 620, 1], [623, 931, -1], [1230, 824, 1], [1650, 191, -1]]
const { sin, cos, PI } = Math

export class RiverLife {
  private readonly art: Phaser.GameObjects.Graphics
  private elapsed = 0
  private lastDraw = -1

  constructor(scene: Phaser.Scene) {
    this.art = scene.add.graphics()
  }

  update(delta: number, reduced: boolean, paused: boolean) {
    this.art.visible = !reduced
    if (reduced || paused) return
    this.elapsed += Math.min(delta, 80) / 1000
    if (this.elapsed - this.lastDraw < 1 / 30) return
    const t = this.lastDraw = this.elapsed
    const g = this.art.clear()
    for (const [x, y, width, height, count] of falls) {
      for (let i = 0; i < count; i++) {
        const phase = (i * 0.618 + t * (1.25 + i % 4 * 0.12)) % 1
        const u = x + width * ((i + 0.5) / count - 0.5) + 2 * sin(i + t * 3)
        const v = y + height * phase * phase
        const end = Math.min(y + height, v + height * (0.08 + phase * 0.19))
        g.lineStyle(1.5 + i % 3, 0xedffff, 0.5 * sin(phase * PI))
        g.lineBetween(u, v, u + sin(i) * 2, end)
      }
      for (let i = 0; i < count; i++) {
        const phase = (i * 0.72 + t * 1.6) % 1
        const u = x + width * (i / count - 0.5) * 1.25 + phase * 14 * sin(i)
        const v = y + height + 12 - sin(phase * PI) * (7 + i % 6 * 4)
        g.fillStyle(0xf4ffff, 0.8 * (1 - phase)).fillCircle(u, v, 1 + i % 4)
      }
    }

    for (const [x, y, radius, depth, phase, color] of fish) {
      const angle = t * 0.64 + phase
      const tail = 4 * sin(10 * t + phase)
      const facing = Math.tanh(5 * cos(angle))
      g.save().translateCanvas(x + radius * sin(angle), y + depth * cos(angle))
      g.scaleCanvas(facing, 1)
      g.fillStyle(0x065465, 0.36).fillEllipse(0, 6, 31, 11)
      g.fillStyle(color, 0.86).fillTriangle(-9, 0, -23, tail - 7, -23, tail + 7)
      g.fillEllipse(0, 0, 30, 13)
      g.fillStyle(0xfff4cf, 0.75).fillEllipse(2, -2, 15, 3)
      g.fillStyle(0x173936).fillCircle(10, -1, 1.8)
      g.restore()
    }

    pools.forEach(([x, y], index) => {
      const wave = (index * 0.47 + t * 0.38) % 1
      g.lineStyle(2, 0xc4ffff, 0.48 * sin(wave * PI))
      g.strokeEllipse(x, y, 12 + 72 * wave, 3 + 18 * wave, 24)
      const shine = Math.max(0, sin(t * 2.4 + index * 5)) ** 4
      const u = x + 35 + sin(t + index) * 7
      g.lineStyle(2, 0xffffed, shine)
      g.lineBetween(u - 10 * shine, y, u + 10 * shine, y)
      g.lineBetween(u, y - 6 * shine, u, y + 6 * shine)
    })

    for (const [x, y, side] of sprigs) {
      const wind = 0.09 * sin(t * 1.6 + x) + 0.035 * sin(t * 3 + y)
      for (let i = 0; i < 6; i++) {
        const a = side * (i * 0.32 - 0.6) + wind
        const length = 48 + 31 * sin(i * 0.65)
        const tipX = x + length * sin(a)
        const tipY = y - length * cos(a)
        const midX = (x + tipX) / 2 + 5 * side
        const midY = (y + tipY) / 2
        const dx = 9 * cos(a)
        const dy = 9 * sin(a)
        g.fillStyle(i % 2 ? 0x51952d : 0x33823a).fillTriangle(x, y, midX - dx, midY - dy, tipX, tipY)
        g.fillStyle(i % 2 ? 0xa8d943 : 0x81ba32).fillTriangle(x, y, midX + dx, midY + dy, tipX, tipY)
      }
    }

    for (const [x, y, color] of [[365, 409, 0xffaf24], [1130, 372, 0xff75ab]]) {
      const u = x + sin(t * 0.66 + x) * 108 + sin(t * 2) * 19
      const v = y + cos(t * 1.32 + x) * 40 + sin(t * 4) * 5
      const span = 0.22 + Math.abs(sin(t * 13 + x)) * 0.78
      for (const side of [-span, span]) {
        g.fillStyle(0x442438).fillEllipse(u + 8 * side, v - 5, 17 * span, 15)
        g.fillEllipse(u + 6 * side, v + 5, 12 * span, 11)
        g.fillStyle(color).fillEllipse(u + 7 * side, v - 4, 13 * span, 11)
        g.fillEllipse(u + 5 * side, v + 4, 9 * span, 8)
        g.fillStyle(0xfffbd9).fillCircle(u + 12 * side, v - 8, 1.6)
      }
      g.fillStyle(0x442438).fillEllipse(u, v, 4, 16)
    }
  }
}
