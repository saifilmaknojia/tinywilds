import { Plaza } from './plaza'
import { setupAmbience } from './ambience'
import { Idle } from './idle'
import { RiverLife } from './riverLife'
import { profile, showProfile } from './profiles'
import { Encounter } from './encounter'
import Phaser from 'phaser'
import { trail, trailHeight, walkStep, nearbyIndex } from './trail'
import {
  ChevronLeft, ChevronRight, CircleQuestionMark, Map,
  Maximize, Minimize, Lightbulb, X, BookOpen, createIcons, createElement,
} from 'lucide'
import '@fontsource/lilita-one/latin-400.css'
import './style.css'

createIcons({ icons: { Lightbulb, X, BookOpen, ChevronLeft, ChevronRight, CircleHelp: CircleQuestionMark, Map, Maximize } })

setupAmbience()

const help = document.querySelector('dialog')!
document.getElementById('help')!.onclick = () => help.showModal()
const fullscreen = document.getElementById('fullscreen')!
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.onclick = () => document.fullscreenElement
  ? document.exitFullscreen()
  : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  const active = Boolean(document.fullscreenElement)
  fullscreen.replaceChildren(createElement(active ? Minimize : Maximize))
  fullscreen.ariaLabel = active ? 'Exit fullscreen' : 'Enter fullscreen'
}

const animals = [
  {
    id: 'turtle', name: 'Fern', species: 'Turtle', x: 324, y: 664, size: 136, frame: 0, feet: 0.83, approach: 410,
    greeting: [1, 2, 2, 2, 2, 1, 0], fps: 6,
  },
  {
    id: 'otter', name: 'Pip', species: 'Otter', x: 853, y: 610, size: 106, frame: 3, feet: 0.91, approach: 950,
    greeting: [4, 5, 4, 5, 4, 5, 4, 3], fps: 7,
  },
  {
    id: 'kingfisher', name: 'Sky', species: 'Kingfisher', x: 1390, y: 481, size: 110, frame: 6, feet: 0.87, approach: 1310,
    greeting: [7, 8, 7, 8, 7, 8, 7, 8, 7, 6], fps: 10,
  },
] as const
const stops = [
  { name: 'Tropical River', x: trail[0][0], y: trail[0][1], approach: trail[0][0] },
  ...animals,
]

class River extends Phaser.Scene {
  private life!: RiverLife
  private idles: Idle[] = []
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  private residents: Phaser.GameObjects.Sprite[] = []
  private nearby = -1
  private encounter = new Encounter(
    () => this.react(this.nearby),
    () => this.markers[this.nearby].click(),
  )
  private pendingProfile: number | null = null
  private selected = 0
  private explorer!: Phaser.GameObjects.Sprite
  private shadow!: Phaser.GameObjects.Ellipse
  private plaza!: Plaza
  private keys!: Record<string, Phaser.Input.Keyboard.Key>
  private held: { pointer: number, direction: number } | null = null
  private exitHold = 0
  private destination = trail[0][0]
  private bank!: Phaser.GameObjects.Image
  private clearance = 0
  private view = { x: 836, y: 518, zoom: 1 }
  private markers: HTMLButtonElement[] = []

  preload() {
    this.load.image('plaza', '/plaza.webp')
    this.load.image('vertical', '/vertical.webp')
    this.load.spritesheet('explorer', '/explorer.webp', { frameWidth: 216, frameHeight: 288 })
    this.load.spritesheet('animals', '/animals.webp', { frameWidth: 240, frameHeight: 240 })
    this.load.image('river', '/river.webp')
  }

  create() {
    if (import.meta.env.MODE === 'e2e') Object.assign(window, { river: this })
    this.add.image(0, 0, 'river').setOrigin(0)
    // Continue the foreground below the trail for short touch screens.
    this.textures.get('river').add('bank', 0, 0, 845, 1672, 96)
    this.bank = this.add.image(0, 845, 'river', 'bank').setOrigin(0)
    this.life = new RiverLife(this)
    this.residents = animals.map(animal => {
      const { x, y, size, frame, feet } = animal
      this.add.ellipse(x, y, size * 0.74, 16, 0x462510, 0.32)
      const sprite = this.add.sprite(x, y, 'animals', frame).setOrigin(0.5, feet).setDisplaySize(size, size)
      sprite.anims.create({
        key: animal.id,
        frames: this.anims.generateFrameNumbers('animals', { frames: [...animal.greeting] }),
        frameRate: animal.fps,
      })
      return sprite
    })
    this.idles = this.residents.map((sprite, i) => new Idle(sprite, animals[i]))
    const keyboard = this.input.keyboard!
    this.keys = Object.fromEntries(['LEFT', 'RIGHT', 'UP', 'DOWN', 'W', 'A', 'S', 'D'].map(key =>
      [key, keyboard.addKey(key, false)]))
    this.shadow = this.add.ellipse(0, 0, 82, 17, 0x472410, 0.3)
    this.explorer = this.add.sprite(trail[0][0], trail[0][1], 'explorer').setOrigin(0.5, 0.97).setScale(0.5)
    this.anims.create({
      key: 'walk', frameRate: 9, repeat: -1,
      frames: this.anims.generateFrameNumbers('explorer', { frames: [1, 2, 3, 0] }),
    })
    this.markers = animals.map(({ name, species }, index) => {
      const button = document.createElement('button')
      button.title = name + ' the ' + species
      button.ariaLabel = 'Visit ' + button.title
      button.onclick = () => {
        this.visit(index + 1)
        this.pendingProfile = index
      }
      document.getElementById('markers')!.append(button)
      return button
    })
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const { x, y } = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
      if (this.plaza.active) return this.plaza.go({ x, y })
      if (Math.abs(y - trailHeight(x)) < 45) this.moveTo(x)
    })
    this.bindWalkingControls()
    document.getElementById('prev')!.onclick = () => this.step(-1)
    document.getElementById('next')!.onclick = () => this.step(1)
    document.getElementById('home')!.onclick = () => this.visit(0)
    window.addEventListener('keydown', event => {
      if (this.plaza.active || help.open || profile.open || event.repeat) return
      if (event.key === 'Escape' && !this.encounter.dismiss()) this.visit(0)
    })
    this.scale.on('resize', () => this.visit(this.selected, false))
    // Rotation can finish laying out the container after the window resize event.
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width !== this.scale.width || height !== this.scale.height) {
        this.scale.setParentSize(width, height)
      }
    })
    observer.observe(document.getElementById('scene')!)
    this.events.once('shutdown', () => observer.disconnect())
    this.plaza = new Plaza(this, () => {
      this.explorer.stop().setFrame(0).setFlipX(false).setPosition(trail[0][0], trail[0][1])
      this.destination = this.explorer.x
      this.visit(0, false)
    })
    document.getElementById('gate')!.onclick = () => this.returnToPlaza()
    help.addEventListener('focusin', () => this.plaza.release())
    this.visit(0, false)
    document.body.classList.remove('loading')
    if (location.hash !== '#river') this.plaza.open(true)
  }

  private bindWalkingControls() {
    const controller = new AbortController()
    const { signal } = controller
    const stop = () => { this.held = null }
    document.querySelectorAll<HTMLButtonElement>('#walk button').forEach((button, index) => {
      const direction = index === 0 ? -1 : 1
      button.onpointerdown = event => {
        if (event.button !== 0 || this.held) return
        button.setPointerCapture(event.pointerId)
        this.pendingProfile = null
        this.destination = this.explorer.x
        this.held = { pointer: event.pointerId, direction }
      }
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = event => {
        if (this.held?.pointer === event.pointerId) stop()
      }
      button.oncontextmenu = event => event.preventDefault()
      // Keyboard and assistive technology activations take a single short step.
      button.onclick = event => {
        if (event.detail === 0) this.moveTo(this.explorer.x + direction * 40)
      }
    })
    // A rotated screen moves the arrows away from the finger.
    const portrait = matchMedia('(orientation: portrait)')
    portrait.addEventListener('change', stop, { signal })
    window.addEventListener('blur', stop, { signal })
    document.addEventListener('visibilitychange', stop, { signal })
    help.addEventListener('focusin', stop, { signal })
    this.events.once('shutdown', () => controller.abort())
  }

  private returnToPlaza() {
    this.exitHold = 0
    this.pendingProfile = null
    this.nearby = -1
    this.encounter.reset()
    this.held = null
    this.plaza.open(false)
  }

  private step(delta: number) {
    this.visit(Phaser.Math.Wrap(this.selected + delta, 0, stops.length))
  }

  private moveTo(x: number) {
    this.pendingProfile = null
    this.destination = Phaser.Math.Clamp(x, trail[0][0], trail[trail.length - 1][0])
    if (this.reducedMotion.matches) {
      this.explorer.stop().setFrame(0).setPosition(this.destination, trailHeight(this.destination))
    }
  }

  private walk(delta: number) {
    const left = this.keys.LEFT.isDown || this.keys.A.isDown
    const right = this.keys.RIGHT.isDown || this.keys.D.isDown
    const player = this.explorer
    // A short pause at the boundary lets a visitor stop at the river entrance.
    const leaving = player.x === trail[0][0] && (left || this.held?.direction === -1) && !right
    this.exitHold = leaving && !help.open ? this.exitHold + delta : 0
    if (this.exitHold >= 500) return this.returnToPlaza()
    const step = walkStep(player.x, this.destination, delta,
      left || this.held?.direction === -1, right || this.held?.direction === 1)
    if (!help.open) {
      if (left || right || this.held) this.pendingProfile = null
      this.destination = step.destination
    }
    if (help.open || step.x === player.x) {
      player.stop().setFrame(0)
      const nearby = animals.find(animal => Math.abs(animal.approach - player.x) < 40)
      if (nearby) player.setFlipX(nearby.x < player.x)
    } else {
      player.setFlipX(step.x < player.x).play('walk', true)
      player.x = step.x
      player.y = trailHeight(player.x)
    }
    this.shadow.setPosition(player.x, player.y)
  }

  private greetOnApproach() {
    const index = nearbyIndex(this.explorer.x, this.residents, this.nearby)
    if (index === this.nearby) return
    this.encounter.reset()
    this.nearby = index
    if (index !== -1) this.react(index)
  }

  private react(index: number) {
    const animal = animals[index]
    const sprite = this.residents[index]
    sprite.play(animal.id)
    if (animal.id !== 'kingfisher') return
    this.tweens.killTweensOf(sprite)
    sprite.y = animal.y
    if (!this.reducedMotion.matches) {
      this.tweens.add({
        targets: sprite, y: animal.y - 50,
        duration: 460, yoyo: true, ease: 'Sine.easeOut',
      })
    }
  }

  private visit(index: number, animate = true) {
    this.selected = index
    const stop = stops[index]
    if (animate) this.moveTo(stop.approach)
    document.querySelector('#home span')!.textContent = index ? this.markers[index - 1].title : stop.name
    const { width, height } = this.scale
    const smallScreen = Math.min(width, height) <= 640
    const playerScale = smallScreen ? 0.35 : 0.5
    this.explorer.setScale(playerScale)
    this.shadow.setScale(playerScale / 0.5)
    const controls = document.getElementById('walk')!.getBoundingClientRect()
    this.clearance = controls.height ? height - controls.top + 10 : 0
    const scale = Math.max(width / 1672, height / 941)
    const tablet = !smallScreen && matchMedia('(pointer: coarse)').matches
    const lookoutZoom = tablet ? Math.min(width / 920, height / 640) : Math.min(width / 760, height / 530)
    const zoom = index ? Math.max(scale, lookoutZoom) : scale
    const narrow = width / scale < 1470
    const target = {
      x: index || narrow ? stop.x : 836,
      y: index ? stop.y - 100 : Math.max(518, 870 - height / (2 * zoom)),
      zoom,
    }
    this.tweens.killTweensOf(this.view)
    if (animate && !this.reducedMotion.matches) {
      this.tweens.add({ targets: this.view, ...target, duration: 650, ease: 'Sine.easeInOut' })
    } else {
      Object.assign(this.view, target)
    }
  }

  private updateVisit(delta: number) {
    this.walk(Math.min(delta, 50))
    if (this.plaza.active) return
    this.greetOnApproach()
    const index = this.pendingProfile
    if (index !== null && !help.open && !this.explorer.anims.isPlaying &&
        this.explorer.x === animals[index].approach &&
        !this.residents[index].anims.isPlaying && !this.tweens.isTweening(this.view)) {
      this.pendingProfile = null
      showProfile(animals[index])
    }
  }

  update(_time: number, delta: number) {
    if (this.plaza.active) {
      const k = this.keys
      if (!help.open) this.plaza.update(delta,
        Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown),
        Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown))
      if (this.plaza.active) return
    }
    this.life.update(delta, this.reducedMotion.matches, profile.open || help.open)
    if (!profile.open) this.updateVisit(delta)
    if (this.plaza.active) return
    const seconds = profile.open || help.open ? 0 : Math.min(delta, 80) / 1000
    this.idles.forEach((idle, i) => idle.update(seconds, this.nearby === i, this.reducedMotion.matches))

    const { width, height } = this.scale
    const { x, y, zoom } = this.view
    // Keep the explorer in frame while walking away from a zoomed lookout.
    const margin = Math.min(width / 3, 120 * zoom)
    const cameraX = Phaser.Math.Clamp(x * zoom - width / 2,
      this.explorer.x * zoom - width + margin, this.explorer.x * zoom - margin)
    const cameraY = Phaser.Math.Clamp(y * zoom - height / 2,
      this.explorer.y * zoom - height + 95, (this.explorer.y - 150) * zoom)
    const left = Phaser.Math.Clamp(cameraX, 0, 1672 * zoom - width)
    const bank = Math.max(941 * zoom, trail[0][1] * zoom + this.clearance)
    const top = Phaser.Math.Clamp(cameraY, 0, bank - height)
    const extra = Math.max(0, (top + height) / zoom - 941)
    this.bank.visible = extra > 0
    this.bank.scaleY = 1 + extra / this.bank.height
    this.cameras.main.setZoom(zoom).centerOn((left + width / 2) / zoom, (top + height / 2) / zoom)
    this.markers.forEach((button, index) => {
      const { x: worldX, y: worldY, size } = animals[index]
      const px = worldX * zoom - left
      const py = worldY * zoom - top
      const targetSize = animals[index].id === 'otter' ? 128 : size
      const hitWidth = Math.max(44, targetSize * zoom)
      const hitHeight = Math.max(44, targetSize * zoom * 0.85)
      button.style.width = hitWidth + 'px'
      button.style.height = hitHeight + 'px'
      // The anchor is at the bottom center of the target.
      button.hidden = px + hitWidth / 2 <= 0 || px - hitWidth / 2 >= width ||
        py <= 0 || py - hitHeight >= height
      button.style.left = px + 'px'
      button.style.top = py + 'px'
      if (index === this.nearby) {
        this.encounter.update(animals[index], button, px, py - hitHeight, hitWidth, width,
          button.hidden || help.open || profile.open || this.pendingProfile !== null,
          this.residents[index].anims.isPlaying)
      }
    })
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'scene',
  scale: { mode: Phaser.Scale.RESIZE },
  backgroundColor: '#124633',
  scene: River,
})
