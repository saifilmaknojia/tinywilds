import Phaser from 'phaser'
import {
  Binoculars, ChevronLeft, ChevronRight, CircleQuestionMark, Map,
  Maximize, Minimize, PawPrint, createIcons, createElement,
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
  [1555, 458], [1570, 369], [1650, 299],
]
const stops = [
  { name: 'Tropical River', x: trail[0][0], y: trail[0][1] },
  { name: 'Palm Cove', x: trail[2][0], y: 665 },
  { name: 'Waterfall Deck', x: trail[5][0], y: 605 },
  { name: 'Bamboo Bend', x: trail[8][0], y: 474 },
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
  private selected = 0
  private position = { x: trail[0][0] }
  private view = { x: 836, y: 518, zoom: 1 }
  private markers: HTMLButtonElement[] = []

  preload() {
    this.load.image('river', '/river.webp')
  }

  create() {
    this.add.image(0, 0, 'river').setOrigin(0)
    this.markers = stops.map(({ name }, index) => {
      const button = document.createElement('button')
      button.ariaLabel = index ? 'Visit ' + name : 'Return to trail entrance'
      button.append(createElement(index ? Binoculars : PawPrint))
      button.onclick = () => this.visit(index)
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
      if (event.key === 'ArrowRight') this.step(1)
      if (event.key === 'ArrowLeft') this.step(-1)
    })
    this.scale.on('resize', () => this.visit(this.selected, false))
    this.visit(0, false)
  }

  private step(delta: number) {
    this.visit(Phaser.Math.Wrap(this.selected + delta, 0, stops.length))
  }

  private moveTo(x: number) {
    const destination = Phaser.Math.Clamp(x, trail[0][0], trail[trail.length - 1][0])
    this.tweens.killTweensOf(this.position)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.position.x = destination
      return
    }
    this.tweens.add({
      targets: this.position, x: destination, ease: 'Sine.easeInOut',
      duration: Math.min(950, Math.abs(this.position.x - destination) * 2),
    })
  }

  private visit(index: number, animate = true) {
    this.selected = index
    const stop = stops[index]
    if (animate) this.moveTo(stop.x)
    document.querySelector('#home span')!.textContent = stop.name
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

  update() {
    const { width, height } = this.scale
    const { x, y, zoom } = this.view
    const left = Phaser.Math.Clamp(x * zoom - width / 2, 0, 1672 * zoom - width)
    const top = Phaser.Math.Clamp(y * zoom - height / 2, 0, 941 * zoom - height)
    this.cameras.main.setZoom(zoom).centerOn((left + width / 2) / zoom, (top + height / 2) / zoom)
    this.markers.forEach((button, index) => {
      const worldX = index ? stops[index].x : this.position.x
      const worldY = index ? stops[index].y : trailHeight(worldX)
      const px = worldX * zoom - left
      const py = worldY * zoom - top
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
