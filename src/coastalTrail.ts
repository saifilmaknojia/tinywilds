import { reef, reefPath } from './reef'
import Phaser from 'phaser'
import { BridgeWildlife } from './bridgeWildlife'
import type { Encounter } from './encounter'
import { walkStep, trailHeight } from './trail'
import { polarPath, coastHeight, coastWidth } from './polarPath'

export const coast = ([
  { id: 'penguin', name: 'Pogo', species: 'Emperor Penguin', prompt: 'Waddle with me!', sheet: 'ice', frame: 0, x: 184, y: 696, size: 140, stop: 312 },
  { id: 'petrel', name: 'Flurry', species: 'Snow Petrel', prompt: 'Wing wave!', sheet: 'ice', frame: 6, x: 532, y: 500, size: 114, stop: 696 },
  { id: 'orca', name: 'Echo', species: 'Orca', prompt: 'Click click!', sheet: 'ocean', frame: 0, x: 1160, y: 698, size: 253, stop: 1216 },
  { id: 'albatross', name: 'Gale', species: 'Wandering Albatross', prompt: 'Glide along!', sheet: 'deep', frame: 0, x: 1720, y: 636, size: 198, stop: 1552 },
  { id: 'humpback', name: 'Cove', species: 'Humpback Whale', prompt: 'Fin five!', sheet: 'ocean', frame: 3, x: 2032, y: 1030, size: 258, stop: 1896 },
  { id: 'krill', name: 'Dot', species: 'Antarctic Krill', prompt: 'Zoom in!', sheet: 'ocean', frame: 6, x: 2704, y: 955, size: 116, stop: 2420 },
  { id: 'toothfish', name: 'Finn', species: 'Antarctic Toothfish', prompt: 'Dive deep!', sheet: 'deep', frame: 3, x: 3472, y: 695, size: 145, stop: 3324 },
  { id: 'seal', name: 'Pebble', species: 'Weddell Seal', prompt: 'Flipper wave!', sheet: 'ice', frame: 3, x: 4232, y: 1072, size: 188, stop: 4056 },
] as const).map(a => ({ ...a, approach: { x: a.stop, y: trailHeight(a.stop, polarPath) } }))

export class CoastalTrail {
  private layer: Phaser.GameObjects.Container
  private player: Phaser.GameObjects.Sprite
  private edges: Phaser.GameObjects.Image[]
  private menu = document.getElementById('actions')!
  private shadow: Phaser.GameObjects.Ellipse
  private water: Phaser.GameObjects.Graphics
  private time = 0
  private target: number
  private animals: typeof coast | typeof reef
  private path: number[][]
  readonly wildlife: BridgeWildlife

  constructor(private scene: Phaser.Scene, encounter: Encounter, readonly kind: 'polar' | 'reef') {
    this.animals = kind === 'reef' ? reef : coast
    this.path = kind === 'reef' ? reefPath : polarPath
    this.target = this.animals[0].stop
    const shore = scene.add.image(0, 0, kind).setOrigin(0).setDisplaySize(coastWidth, coastHeight)
    this.edges = [-coastWidth, coastWidth].map(x => scene.add.image(x, 0, kind)
      .setOrigin(0).setDisplaySize(coastWidth, coastHeight).setFlipX(true))
    const windows = kind === 'reef' ? [] : coast
      .filter(a => a.id === 'krill' || a.id === 'toothfish')
      .map(a => scene.add.circle(a.x, a.y - 39, 88, 0x085984, 0.78).setStrokeStyle(5, 0xffedb1))
    this.layer = scene.add.container(0, 0, [shore, ...this.edges, ...windows]).setDepth(2)
    this.wildlife = new BridgeWildlife(scene, this.layer, encounter, p => this.go(p.x), this.animals)
    this.water = scene.add.graphics()
    this.player = scene.add.sprite(this.target, this.animals[0].approach.y, 'explorer').setOrigin(0.5, 0.97)
    this.shadow = scene.add.ellipse(this.target, this.animals[0].approach.y, 56, 11, 0x452510, 0.32)
    this.layer.add(kind === 'reef' ? [this.shadow, this.player, this.water] : [this.water, this.shadow, this.player])
  }

  enter() {
    const [x, y] = this.path[0]
    this.target = x
    this.player.stop().setFlipX(false).setPosition(x, y)
  }

  get atStart() { return this.x === this.path[0][0] }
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
    this.target = Phaser.Math.Clamp(x, this.path[0][0], this.path[this.path.length - 1][0])
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.player.x = this.target
  }

  update(delta: number, left: boolean, right: boolean, reduced: boolean) {
    delta = Math.min(delta, 50)
    if (left || right) this.wildlife.cancelVisit()
    const step = walkStep(this.x, this.target, delta, left, right, this.path)
    const moving = this.x !== step.x && !reduced
    const y = trailHeight(step.x, this.path)
    if (moving) {
      const steep = Math.abs(y - this.player.y) > Math.abs(step.x - this.x)
      this.player.play(steep ? (y < this.player.y ? 'north' : 'south') : 'walk', true)
      this.player.setFlipX(steep ? this.player.anims.currentFrame!.index >= 4 : step.x < this.x)
    } else this.player.stop().setTexture('explorer', 0)
    this.player.setPosition(step.x, y)
    this.shadow.setPosition(step.x, y)
    this.target = step.destination
    const { width, height } = this.scene.scale
    const clearance = this.menu.hidden ? Math.min(94, height * 0.24) : height - this.menu.getBoundingClientRect().top + 10

    // Ease the framing toward the viewing side of each bend. On the far
    // bank an animal can be below the explorer as well as above her.
    const stop = this.animals.find(a => Math.abs(a.stop - this.x) < 180)
    const weight = stop ? Phaser.Math.Clamp((180 - Math.abs(stop.stop - this.x)) / 76, 0, 1) : 0
    const lift = stop?.id === 'petrel' || stop?.id === 'albatross' ? 46 : 0
    const upper = Math.min(y - 130, stop ? stop.y - stop.size - lift : y)
    const lower = Math.max(y, stop?.y ?? y)
    const headroom = this.menu.hidden ? Math.min(92, height * 0.24) : 12
    const available = Math.max(1, height - clearance - headroom)
    const normal = Math.max(height / 1050, Math.min(height / 700, Math.max(0.78, width / 1160)))
    const fit = Math.min(normal, available / (lower - upper),
      (width - 32) / (Math.abs((stop?.x ?? this.x) - this.x) + (stop?.size ?? 0) / 2 + 40))
    const zoom = Math.max(height / coastHeight, Phaser.Math.Linear(normal, fit, weight))
    const halfView = width / (2 * zoom)
    const half = Math.min(coastWidth / 2, halfView)
    for (const edge of this.edges) {
      edge.displayWidth = Math.max(coastWidth, Math.ceil(halfView - half))
      if (edge.x < 0) edge.x = -edge.displayWidth
    }
    const aim = this.x + ((stop?.x ?? this.x) - this.x) * weight * 0.55
    const middle = (upper + lower) / 2 + (clearance - headroom) / (2 * zoom)
    const halfHeight = height / (2 * zoom)
    const center = {
      x: Phaser.Math.Clamp(aim, half, coastWidth - half),
      y: Phaser.Math.Clamp(Phaser.Math.Linear(y - 84, middle, weight), halfHeight, coastHeight - halfHeight),
    }
    this.scene.cameras.main.setZoom(zoom).centerOn(center.x, center.y)
    this.wildlife.update(this.player, center, width, height, zoom, delta, reduced)
    this.wildlife.faceResident(this.player, delta, reduced, moving)
    this.player.setScale(Math.min(width, height) <= 640 ? 0.32 : 0.38)
    this.time += reduced ? 0 : delta
    if (this.kind === 'reef') this.dive()
    else this.ripples()
  }

  private dive() {
    const g = this.water.clear()
    const { x, y, scaleY: scale } = this.player
    const cy = y - 202 * scale
    const r = 94 * scale
    g.fillStyle(0x66edff, 0.15).fillCircle(x, cy, r)
    g.lineStyle(5, 0x125664).strokeCircle(x, cy, r)
    g.lineStyle(2, 0xc3ffff).strokeCircle(x, cy, r)
    g.fillStyle(0xffffff, 0.8).fillEllipse(x - r * 0.52, cy - r * 0.56, 9, 5)
    g.fillStyle(0xffba39).fillRoundedRect(x - r * 0.56, cy + r * 0.83, r * 1.12, 7, 3)
    for (let i = 0; i < 12; i++) {
      const t = (i / 12 + this.time / 4200) % 1
      const bx = x + r + 15 * Math.sin(t * 16)
      const by = cy - t * 360
      g.lineStyle(2, 0xe0ffff, 0.8 * (1 - t)).strokeCircle(bx, by, 3 + i % 4)
    }
  }

  private ripples() {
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
