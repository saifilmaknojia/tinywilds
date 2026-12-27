import type Phaser from 'phaser'

type Species = 'turtle' | 'otter' | 'kingfisher'
const rhythms = {
  turtle: { start: 1, period: 7.5, duration: 2.4 },
  otter: { start: 3, period: 9, duration: 2.2 },
  kingfisher: { start: 5, period: 6.5, duration: 1.6 },
}

// Each sprite owns its own clock. A greeting interrupts the action and
// restarts the delay, so the resident never resumes halfway through a toss.
export class Idle {
  private elapsed = 0
  private props: Phaser.GameObjects.Graphics

  constructor(
    private sprite: Phaser.GameObjects.Sprite,
    private animal: { id: Species, frame: number },
  ) {
    this.props = sprite.scene.add.graphics({ x: sprite.x, y: sprite.y })
  }

  update(seconds: number, nearby: boolean, reduced: boolean) {
    const { sprite, animal, props } = this
    const { start, period, duration } = rhythms[animal.id]
    const interrupted = sprite.anims.isPlaying || nearby || reduced
    this.elapsed = interrupted ? 0 : this.elapsed + seconds
    const t = (this.elapsed - start) % period
    props.clear()
    sprite.angle = 0
    // Phaser exclusively controls frames during an approach or boop.
    if (sprite.anims.isPlaying) return

    let pose = animal.frame
    if (t >= 0 && t < duration) {
      if (animal.id === 'turtle') {
        const bite = t % 0.8
        if (bite < 0.38) pose++
        const x = 42
        const y = pose === animal.frame ? -42 : -62
        const length = 24 - Math.floor(t / 0.8) * 6
        props.fillStyle(0x285724).fillEllipse(x + length / 2, y, length + 3, 13)
        props.fillStyle(0xa5de42).fillEllipse(x + length / 2, y - 1, length, 10)
        props.lineStyle(2, 0x537d24).lineBetween(x, y, x + length, y - 2)
      } else if (animal.id === 'otter') {
        pose++
        // Two parabolic flights from the raised paw, with a short catch.
        const flight = Math.min(1, (t % 1.1) / 0.86)
        const x = 38 + 5 * Math.sin(flight * Math.PI)
        const y = -65 - 4 * 45 * flight * (1 - flight)
        props.fillStyle(0x362b26).fillEllipse(x, y, 15, 12)
        props.fillStyle(0x9b8373).fillEllipse(x, y - 1, 12, 9)
        props.fillStyle(0xedd9be).fillEllipse(x - 2, y - 3, 5, 2)
      } else {
        // Look down at the water, then stretch one wing on the perch.
        sprite.angle = -9 * Math.sin(Math.PI * t / duration)
        if (t > 0.65 && t < 1.28) pose++
      }
    }
    if (Number(sprite.frame.name) !== pose) sprite.setFrame(pose)
  }
}
