import type { Reaction } from './bridgeReactions'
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
    private animal: { id: Species, frame: number, y: number },
  ) {
    this.props = sprite.scene.add.graphics({ x: sprite.x, y: sprite.y })
  }

  destroy() { this.props.destroy() }

  update(seconds: number, nearby: boolean, reduced: boolean) {
    const { sprite, animal, props } = this
    const { start, period, duration } = rhythms[animal.id]
    const interrupted = sprite.anims.isPlaying || reduced
    this.elapsed = interrupted ? 0 : this.elapsed + seconds
    const t = (this.elapsed - (nearby ? period : start)) % period
    props.clear()
    sprite.angle = 0
    // Phaser exclusively controls frames during an approach or boop.
    if (sprite.anims.isPlaying) return

    sprite.y = animal.y
    if (!reduced && t >= 0 && t < duration) this.trick(t, duration)
    else sprite.setFrame(animal.frame)
  }

  perform(action: Reaction, t: number) {
    const { sprite, animal, props } = this
    this.elapsed = 0
    const arc = Math.sin(Math.PI * t)
    const beat = Math.sin(6 * Math.PI * t)
    if (action === 'play') {
      // Stretch, wave or lift off, following each resident's painted poses.
      const frame = animal.id === 'turtle' ? (arc > 0.55 ? 2 : 1) : (beat > 0 ? 2 : 1)
      sprite.setFrame(animal.frame + frame)
      if (animal.id === 'kingfisher') sprite.y -= 54 * arc
      else sprite.angle = (animal.id === 'otter' ? 6 : -3) * beat
    } else if (action === (animal.id === 'kingfisher' ? 'sparkles' : 'snack')) {
      // Reuse the river's wing stretch, leaf bites and pebble toss.
      const duration = rhythms[animal.id].duration
      this.trick(t * duration, duration)
    } else if (animal.id === 'kingfisher') {
      sprite.setFrame(animal.frame + (beat > 0 ? 2 : 1))
      sprite.y -= 22 * arc
      if (t < 0.61) {
        const u = t / 0.61
        const x = -115 + 73 * u, y = -14 - 67 * u - 145 * u * (1 - u)
        props.fillStyle(0x197b94).fillTriangle(x - 7, y, x - 18, y - 8, x - 18, y + 8)
        props.fillStyle(0x99edff).fillEllipse(x, y, 24, 13)
        props.fillStyle(0x153f35).fillCircle(x + 6, y - 1, 2)
      }
    } else {
      // Pip bounces with delight. Fern peeks up through the glints.
      sprite.setFrame(animal.frame + (arc > 0.55 ? 2 : 1))
      if (animal.id === 'otter') sprite.y -= 17 * Math.abs(beat) * arc
      for (let i = 0; i < 7; i++) {
        const x = Math.cos(i * 2.4) * (50 + 22 * t)
        const y = Math.sin(i * 2.4) * 27 - 55 - 42 * t
        const r = arc * 11
        props.fillStyle(i % 2 ? 0xffde42 : 0xffffff).fillEllipse(x, y, r, 3).fillEllipse(x, y, 3, r)
      }
    }
  }

  private trick(t: number, duration: number) {
    const { sprite, animal, props } = this
    let pose = animal.frame
    if (animal.id === 'turtle') {
      // Keep the open-mouth pose. Draw from the lip in sprite coordinates,
      // pulling the leaf inward in three bites instead of jumping between poses.
      pose++
      const x = (198 - 120) * sprite.scaleX
      const y = (83 - sprite.displayOriginY) * sprite.scaleY
      const bite = t / 0.8
      const chew = 0.5 - 0.5 * Math.cos(2 * Math.PI * (bite % 1))
      const length = 28 * (1 - (Math.floor(bite) + Math.min(1, (bite % 1) * 1.7)) / 3)
      if (length > 1) {
        props.save().translateCanvas(x, y).rotateCanvas(0.26 + 0.3 * chew)
        props.scaleCanvas(length / 28, Math.sqrt(length / 28))
        props.fillStyle(0x32631e).fillEllipse(14, 0, 28, 14)
        props.fillStyle(0x96cf34).fillEllipse(14, -1, 25, 10)
        props.lineStyle(1.8, 0x488223).lineBetween(0, 0, 24, -1)
        props.restore()
      }
    } else if (animal.id === 'otter') {
      pose++
      // Two parabolic flights from the raised paw, with a short catch.
      const flight = Math.min(1, (t % 1.1) / 0.86)
      const x = 0.3 * sprite.displayWidth + 5 * Math.sin(flight * Math.PI)
      const y = -0.51 * sprite.displayHeight - 4 * 45 * flight * (1 - flight)
      props.fillStyle(0x362b26).fillEllipse(x, y, 15, 12)
      props.fillStyle(0x9b8373).fillEllipse(x, y - 1, 12, 9)
      props.fillStyle(0xedd9be).fillEllipse(x - 2, y - 3, 5, 2)
    } else {
      // Look down at the water, then stretch one wing on the perch.
      sprite.angle = -9 * Math.sin(Math.PI * t / duration)
      if (t > 0.65 && t < 1.28) pose++
    }
    if (Number(sprite.frame.name) !== pose) sprite.setFrame(pose)
  }
}
