import type Phaser from 'phaser'
import type { Reaction } from './bridgeReactions'

export const savannaTrail = [
  [135, 684], [310, 699], [577, 676], [865, 705],
  [1030, 697], [1220, 675], [1440, 666], [1605, 648],
]

export const savannaAnimals = [
  {
    id: 'giraffe', name: 'Zuri', prompt: 'A tall hello!', species: 'Giraffe',
    x: 324, y: 575, size: 226, frame: 0, feet: 0.97, approach: 429,
    greeting: [1, 2, 2, 2, 1, 0], fps: 5,
  },
  {
    id: 'elephant', name: 'Tembo', prompt: 'Trunk bump!', species: 'Elephant',
    x: 854, y: 582, size: 197, frame: 3, feet: 0.97, approach: 962,
    greeting: [4, 5, 5, 4, 5, 4, 3], fps: 6,
  },
  {
    id: 'zebra', name: 'Doti', prompt: 'Hoof five!', species: 'Zebra',
    x: 1384, y: 533, size: 164, frame: 6, feet: 0.96, approach: 1280,
    greeting: [7, 8, 8, 7, 6, 7, 6], fps: 7,
  },
] as const

type Animal = typeof savannaAnimals[number]

export class SavannaIdle {
  private elapsed = 0
  private effects: Phaser.GameObjects.Graphics

  constructor(private sprite: Phaser.GameObjects.Sprite, private animal: Animal) {
    this.effects = sprite.scene.add.graphics({ x: animal.x, y: animal.y })
  }

  destroy() { this.effects.destroy() }

  update(seconds: number, nearby: boolean, reduced: boolean) {
    this.effects.clear()
    if (this.sprite.anims.isPlaying) {
      this.elapsed = 0
      return
    }
    this.elapsed += seconds
    const period = 7 + this.animal.frame / 2
    const t = (this.elapsed + (nearby ? 0 : 4)) % period
    this.sprite.setFrame(this.animal.frame + Number(!reduced && t > period - 0.8))
  }

  perform(action: Reaction, t: number) {
    this.elapsed = 0
    const { id, frame, size } = this.animal
    const g = this.effects
    const wave = Math.sin(Math.PI * t)
    const lift = action === 'play' ? Math.abs(Math.sin(t * Math.PI * 2)) : wave
    const pose = lift < 0.18 ? 0 : lift < 0.66 ? 1 : 2
    this.sprite.setFrame(frame + pose)
    if (action === 'sparkles') {
      for (let i = 0; i < 9; i++) {
        const x = Math.sin(i * 2.4) * size * 0.47
        const y = size * (Math.cos(i * 2.4) * 0.27 - 0.39 - 0.34 * t)
        g.fillStyle(i % 2 ? 0xffde48 : 0xfffbe2).fillEllipse(x, y, 4, wave * 20).fillEllipse(x, y, wave * 20, 4)
      }
    } else if (action === 'snack' && id === 'elephant' && pose === 2) {
      // A spray of water arcs out from the raised trunk.
      for (let i = 0; i < 14; i++) {
        const u = (2 * t + i / 14) % 1
        g.fillStyle(i % 2 ? 0x66dfff : 0xe2ffff, 1 - u).fillCircle(78 + 62 * u, -150 - 180 * u * (1 - u) + 80 * u * u + (i % 3) * 4, 4)
      }
    } else if (action === 'snack' && id !== 'elephant' && t < 0.61) {
      const x = id === 'giraffe' ? 80 : -53
      const y = id === 'giraffe' ? -32 : -106
      for (let i = -1; i <= 1; i++) {
        g.fillStyle(i ? 0x38772b : 0x88c836).fillEllipse(x + i * 9, y + 16 - t * 20, 10, 21)
      }
    }
  }
}
