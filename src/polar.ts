import Phaser from 'phaser'
import { BridgeWildlife } from './bridgeWildlife'
import type { Encounter } from './encounter'
import { walkStep } from './trail'

const deck = 574
const path = [[175, deck], [2047, deck]]
export const coast = ([
  { id: 'penguin', name: 'Pogo', species: 'Emperor Penguin', prompt: 'Waddle with me!', sheet: 'ice', frame: 0, x: 232, y: 387, size: 124 },
  { id: 'orca', name: 'Echo', species: 'Orca', prompt: 'Click click!', sheet: 'ocean', frame: 0, x: 478, y: 463, size: 214 },
  { id: 'petrel', name: 'Flurry', species: 'Snow Petrel', prompt: 'Wing wave!', sheet: 'ice', frame: 6, x: 738, y: 455, size: 93 },
  { id: 'krill', name: 'Dot', species: 'Antarctic Krill', prompt: 'Zoom in!', sheet: 'ocean', frame: 6, x: 985, y: 439, size: 90 },
  { id: 'albatross', name: 'Gale', species: 'Wandering Albatross', prompt: 'Glide along!', sheet: 'deep', frame: 0, x: 1240, y: 365, size: 167 },
  { id: 'humpback', name: 'Cove', species: 'Humpback Whale', prompt: 'Fin five!', sheet: 'ocean', frame: 3, x: 1500, y: 466, size: 246 },
  { id: 'toothfish', name: 'Finn', species: 'Antarctic Toothfish', prompt: 'Dive deep!', sheet: 'deep', frame: 3, x: 1750, y: 437, size: 125 },
  { id: 'seal', name: 'Pebble', species: 'Weddell Seal', prompt: 'Flipper wave!', sheet: 'ice', frame: 3, x: 2035, y: 378, size: 165 },
] as const).map(a => ({ ...a, approach: { x: a.x + (a.x > 1800 ? -30 : 38), y: deck } }))

export class PolarCoast {
  private layer: Phaser.GameObjects.Container
  private player: Phaser.GameObjects.Sprite
  private shadow: Phaser.GameObjects.Ellipse
  private water: Phaser.GameObjects.Graphics
  private time = 0
  private target = 190
  readonly wildlife: BridgeWildlife

  constructor(private scene: Phaser.Scene, encounter: Encounter) {
    const shore = scene.add.image(0, 0, 'polar').setOrigin(0)
    // Reuse the small distant floe as a landing spot for Flurry.
    scene.textures.get('polar').add('floe', 0, 377, 307, 149, 43)
    const floe = scene.add.image(738, 456, 'polar', 'floe')
    const windows = [985, 1750].map(x =>
      scene.add.circle(x, 408, 73, 0x085984, 0.78).setStrokeStyle(5, 0xffedb1))
    this.layer = scene.add.container(0, 0, [shore, floe, ...windows]).setDepth(2)
    this.wildlife = new BridgeWildlife(scene, this.layer, encounter, p => this.go(p.x), coast)
    this.water = scene.add.graphics()
    this.player = scene.add.sprite(this.target, deck, 'explorer').setOrigin(0.5, 0.97)
    this.shadow = scene.add.ellipse(this.target, deck, 56, 11, 0x452510, 0.32)
    this.layer.add([this.water, this.shadow, this.player])
  }

  get active() { return this.layer.visible }
  get x() { return this.player.x }

  show(visible: boolean) {
    this.wildlife.hide()
    this.layer.visible = visible
    this.player.stop()
    this.target = this.x
  }

  go(x: number) {
    this.wildlife.cancelVisit()
    this.target = Phaser.Math.Clamp(x, path[0][0], path[1][0])
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.player.x = this.target
  }

  update(delta: number, left: boolean, right: boolean, reduced: boolean) {
    delta = Math.min(delta, 50)
    if (left || right) this.wildlife.cancelVisit()
    const step = walkStep(this.x, this.target, delta, left, right, path)
    const moving = this.x !== step.x && !reduced
    if (moving) this.player.setFlipX(step.x < this.x).play('walk', true)
    else this.player.stop().setTexture('explorer', 0)
    this.player.x = step.x
    this.target = step.destination
    this.shadow.x = step.x
    const { width, height } = this.scene.scale
    const zoom = Math.max(Math.min(0.76, height / 395), width / 2172, height / 724, Math.min(width / 920, height / 510))
    const center = { x: Phaser.Math.Clamp(this.x, width / (2 * zoom), 2172 - width / (2 * zoom)),
      y: Math.min(724 - height / (2 * zoom), 435) }
    this.scene.cameras.main.setZoom(zoom).centerOn(center.x, center.y)
    this.wildlife.update(this.player, center, width, height, zoom, delta, reduced)
    this.wildlife.faceResident(this.player, delta, reduced, moving)
    this.player.setScale(Math.min(width, height) <= 640 ? 0.32 : 0.38)
    this.ripples(reduced ? 0 : delta)
  }

  private ripples(delta: number) {
    this.time += delta
    const g = this.water.clear()
    for (const a of coast) {
      if (a.sheet !== 'ocean' || a.id === 'krill') continue
      g.fillStyle(0x04aabd, 0.78).fillEllipse(a.x, a.y - 20, a.size, 51)
      for (let i = 0; i < 7; i++) {
        const t = this.time / 560 + i * 4
        g.fillStyle(0xe4ffff, 0.72).fillEllipse(a.x + (i - 3) * 30 + 8 * Math.sin(t),
          a.y - 28 + 10 * Math.cos(t), 32, 3)
      }
    }
  }
}
