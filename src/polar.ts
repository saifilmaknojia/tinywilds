import Phaser from 'phaser'
import { BridgeWildlife } from './bridgeWildlife'
import type { Encounter } from './encounter'
import { walkStep } from './trail'

const deck = 574
const path = [[210, deck], [2047, deck]]
export const coast = ([
  { id: 'penguin', name: 'Pogo', species: 'Emperor Penguin', prompt: 'Waddle with me!', sheet: 'ice', frame: 0, x: 232, y: 387, size: 124 },
  { id: 'petrel', name: 'Flurry', species: 'Snow Petrel', prompt: 'Wing wave!', sheet: 'ice', frame: 6, x: 450, y: 327, size: 93 },
  { id: 'orca', name: 'Echo', species: 'Orca', prompt: 'Click click!', sheet: 'ocean', frame: 0, x: 731, y: 466, size: 214 },
  { id: 'albatross', name: 'Gale', species: 'Wandering Albatross', prompt: 'Glide along!', sheet: 'deep', frame: 0, x: 979, y: 365, size: 167 },
  { id: 'humpback', name: 'Cove', species: 'Humpback Whale', prompt: 'Fin five!', sheet: 'ocean', frame: 3, x: 1226, y: 440, size: 246 },
  { id: 'krill', name: 'Dot', species: 'Antarctic Krill', prompt: 'Zoom in!', sheet: 'ocean', frame: 6, x: 1506, y: 439, size: 90 },
  { id: 'toothfish', name: 'Finn', species: 'Antarctic Toothfish', prompt: 'Dive deep!', sheet: 'deep', frame: 3, x: 1750, y: 437, size: 125 },
  { id: 'seal', name: 'Pebble', species: 'Weddell Seal', prompt: 'Flipper wave!', sheet: 'ice', frame: 3, x: 2035, y: 378, size: 165 },
] as const).map(a => ({ ...a, approach: { x: a.x + (a.x > 1800 ? -30 : 38), y: deck } }))

export class PolarCoast {
  private layer: Phaser.GameObjects.Container
  private player: Phaser.GameObjects.Sprite
  private edges: Phaser.GameObjects.Image[]
  private foreground: Phaser.GameObjects.Container
  private menu = document.getElementById('actions')!
  private shadow: Phaser.GameObjects.Ellipse
  private water: Phaser.GameObjects.Graphics
  private time = 0
  private target = 225
  readonly wildlife: BridgeWildlife

  constructor(private scene: Phaser.Scene, encounter: Encounter) {
    const shore = scene.add.image(0, 0, 'polar').setOrigin(0)
    // Continue the boardwalk to either side on ultrawide windows. Keep the
    // residents inside the original panorama and preserve their proportions.
    const wings = [-2172, 2172].map(x => scene.add.image(x, 0, 'polar').setOrigin(0).setFlipX(true))
    scene.textures.get('polar').add('snow', 0, 0, 646, 2172, 78)
    const [snow, ...snowWings] = [shore, ...wings].map(image =>
      scene.add.image(image.x, 0, 'polar', 'snow').setOrigin(0).setFlipX(image.flipX))
    this.foreground = scene.add.container(0, 646, [snow, ...snowWings])
    this.edges = [...wings, ...snowWings]
    const windows = coast
      .filter(a => a.id === 'krill' || a.id === 'toothfish')
      .map(a => scene.add.circle(a.x, 408, 73, 0x085984, 0.78).setStrokeStyle(5, 0xffedb1))
    this.layer = scene.add.container(0, 0, [shore, ...wings, this.foreground, ...windows]).setDepth(2)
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
    const normalZoom = Math.max(height / 724, Math.min(height / 465, Math.max(0.76, width / 920)))
    const clearance = this.menu.hidden ? 0 : height - this.menu.getBoundingClientRect().top + 10
    // Reserve the full flight above the floe even when the menu takes up
    // most of the lower third of a short landscape screen.
    const focus = this.wildlife.focus
    const flying = focus?.id === 'petrel' || focus?.id === 'albatross'
    let zoom = normalZoom
    if (flying && clearance) {
      const flight = deck - focus.y + 46
      const available = height - clearance - 8
      // Fit the bird and the minimum 44px tap target, whichever is taller.
      zoom = Math.min(zoom, Math.max(1, available) / (flight + focus.size),
        Math.max(1, available - 44) / flight)
    }
    // Stretch only the mirrored scenery outside the playable panorama.
    const halfView = width / (2 * zoom)
    const half = Math.min(1086, halfView)
    const edgeWidth = Math.max(2172, Math.ceil(halfView - half))
    for (const edge of this.edges) {
      edge.displayWidth = edgeWidth
      if (edge.x < 0) edge.x = -edgeWidth
    }
    const bottom = Math.max(Math.min(724, (height < 360 ? 396 : 435) + height / (2 * zoom)),
      deck + clearance / zoom)
    this.foreground.scaleY = Math.max(1, (bottom - 646) / 78)
    const center = { x: Phaser.Math.Clamp(this.x, half, 2172 - half), y: bottom - height / (2 * zoom) }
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
