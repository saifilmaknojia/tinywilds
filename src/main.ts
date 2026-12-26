import Phaser from 'phaser'
import {
  ChevronLeft, ChevronRight, CircleQuestionMark, Map,
  Maximize, Minimize, createIcons, createElement,
} from 'lucide'
import '@fontsource/lilita-one/latin-400.css'
import './style.css'

createIcons({ icons: { ChevronLeft, ChevronRight, CircleHelp: CircleQuestionMark, Map, Maximize } })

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

// Coordinates in the original 1672 × 941 artwork. Each deck joins the path
// at the corresponding x coordinate, with a short walk up to the railing.
const trail = [
  [135, 837], [243, 795], [364, 766], [542, 730], [706, 714],
  [904, 710], [1050, 681], [1190, 614], [1350, 565], [1460, 537],
  [1555, 458], [1570, 369], [1605, 327],
]
const animals = [
  {
    id: 'turtle', name: 'Fern', species: 'Turtle', x: 324, y: 664, size: 136, frame: 0, feet: 0.83, approach: 410,
    greeting: [1, 2, 2, 2, 2, 1, 0], fps: 6,
  },
  {
    id: 'otter', name: 'Pip', species: 'Otter', x: 853, y: 610, size: 128, frame: 3, feet: 0.91, approach: 950,
    greeting: [4, 5, 4, 5, 4, 5, 4, 3], fps: 7,
  },
  {
    id: 'kingfisher', name: 'Sky', species: 'Kingfisher', x: 1390, y: 481, size: 110, frame: 6, feet: 0.87, approach: 1310,
    greeting: [7, 8, 7, 8, 7, 8, 7, 8, 7, 6], fps: 10,
  },
]
const stops = [
  { name: 'Tropical River', x: trail[0][0], y: trail[0][1], approach: trail[0][0] },
  ...animals,
]

function trailHeight(x: number) {
  for (let i = 1; i < trail.length; i++) {
    const [endX, endY] = trail[i]
    if (x <= endX) {
      const [startX, startY] = trail[i - 1]
      return Phaser.Math.Linear(startY, endY, (x - startX) / (endX - startX))
    }
  }
  return trail[trail.length - 1][1]
}

class River extends Phaser.Scene {
  private residents: Phaser.GameObjects.Sprite[] = []
  private nearby?: Phaser.GameObjects.Sprite
  private selected = 0
  private explorer!: Phaser.GameObjects.Sprite
  private shadow!: Phaser.GameObjects.Ellipse
  private keys!: Phaser.Types.Input.Keyboard.CursorKeys
  private destination = trail[0][0]
  private view = { x: 836, y: 518, zoom: 1 }
  private markers: HTMLButtonElement[] = []

  preload() {
    this.load.spritesheet('explorer', '/explorer.webp', { frameWidth: 216, frameHeight: 288 })
    this.load.spritesheet('animals', '/animals.webp', { frameWidth: 240, frameHeight: 240 })
    this.load.image('river', '/river.webp')
  }

  create() {
    this.add.image(0, 0, 'river').setOrigin(0)
    this.residents = animals.map(animal => {
      const { x, y, size, frame, feet } = animal
      this.add.ellipse(x, y, size * 0.74, 16, 0x462510, 0.32)
      const sprite = this.add.sprite(x, y, 'animals', frame).setOrigin(0.5, feet).setDisplaySize(size, size)
      sprite.anims.create({
        key: animal.id,
        frames: this.anims.generateFrameNumbers('animals', { frames: animal.greeting }),
        frameRate: animal.fps,
      })
      return sprite
    })
    this.keys = this.input.keyboard!.createCursorKeys()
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
      button.onclick = () => this.visit(index + 1)
      document.getElementById('markers')!.append(button)
      return button
    })
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const { x, y } = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
      if (Math.abs(y - trailHeight(x)) < 45) this.moveTo(x)
    })
    document.getElementById('prev')!.onclick = () => this.step(-1)
    document.getElementById('next')!.onclick = () => this.step(1)
    document.getElementById('home')!.onclick = () => this.visit(0)
    window.addEventListener('keydown', event => {
      if (help.open || event.repeat) return
      if (event.key === 'Escape') this.visit(0)
    })
    this.scale.on('resize', () => this.visit(this.selected, false))
    this.visit(0, false)
  }

  private step(delta: number) {
    this.visit(Phaser.Math.Wrap(this.selected + delta, 0, stops.length))
  }

  private moveTo(x: number) {
    this.destination = Phaser.Math.Clamp(x, trail[0][0], trail[trail.length - 1][0])
  }

  private walk(delta: number) {
    const { left, right } = this.keys
    const player = this.explorer
    if (left.isDown || right.isDown) {
      const direction = Number(right.isDown) - Number(left.isDown)
      this.moveTo(player.x + direction * delta * 0.24)
    }
    const distance = this.destination - player.x
    if (help.open || !distance) {
      player.stop().setFrame(0)
      const nearby = animals.find(animal => Math.abs(animal.approach - player.x) < 40)
      if (nearby) player.setFlipX(nearby.x < player.x)
    } else {
      player.setFlipX(distance < 0).play('walk', true)
      const stride = Math.min(Math.abs(distance), delta * 0.24)
      player.x += Math.sign(distance) * stride
      player.y = trailHeight(player.x)
    }
    this.shadow.setPosition(player.x, player.y)
  }

  private greetOnApproach() {
    // A wider exit radius keeps small steps at the boundary from replaying a greeting.
    const distance = (sprite: Phaser.GameObjects.Sprite) => Math.abs(sprite.x - this.explorer.x)
    if (this.nearby && distance(this.nearby) <= 150) return
    const index = this.residents.findIndex(sprite => distance(sprite) <= 115)
    this.nearby = this.residents[index]
    if (!this.nearby) return

    const animal = animals[index]
    this.nearby.play(animal.id)
    if (animal.id === 'kingfisher' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({
        targets: this.nearby, y: animal.y - 50,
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
    const scale = Math.max(width / 1672, height / 941)
    const zoom = index ? Math.max(scale, Math.min(width / 760, height / 530)) : scale
    const narrow = width / scale < 1470
    const target = {
      x: index || narrow ? stop.x : 836,
      y: index ? stop.y - 100 : Math.max(518, 870 - height / (2 * zoom)),
      zoom,
    }
    this.tweens.killTweensOf(this.view)
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({ targets: this.view, ...target, duration: 650, ease: 'Sine.easeInOut' })
    } else {
      Object.assign(this.view, target)
    }
  }

  update(_time: number, delta: number) {
    this.walk(Math.min(delta, 50))
    this.greetOnApproach()
    const { width, height } = this.scale
    const { x, y, zoom } = this.view
    // Keep the explorer in frame while walking away from a zoomed lookout.
    const margin = Math.min(width / 3, 120 * zoom)
    const cameraX = Phaser.Math.Clamp(x * zoom - width / 2,
      this.explorer.x * zoom - width + margin, this.explorer.x * zoom - margin)
    const cameraY = Phaser.Math.Clamp(y * zoom - height / 2,
      this.explorer.y * zoom - height + 95, (this.explorer.y - 150) * zoom)
    const left = Phaser.Math.Clamp(cameraX, 0, 1672 * zoom - width)
    const top = Phaser.Math.Clamp(cameraY, 0, 941 * zoom - height)
    this.cameras.main.setZoom(zoom).centerOn((left + width / 2) / zoom, (top + height / 2) / zoom)
    this.markers.forEach((button, index) => {
      const { x: worldX, y: worldY, size } = animals[index]
      const px = worldX * zoom - left
      const py = worldY * zoom - top
      button.style.width = Math.max(44, size * zoom) + 'px'
      button.style.height = Math.max(44, size * zoom * 0.85) + 'px'
      button.hidden = px < 0 || px > width || py < 0 || py > height
      button.style.left = px + 'px'
      button.style.top = py + 'px'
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
