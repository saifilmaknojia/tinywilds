import Phaser from 'phaser'
import { advance, distance, entry, exit, route, type Point } from './paths'

export class Plaza {
  private layer: Phaser.GameObjects.Container
  private explorer: Phaser.GameObjects.Sprite
  private shadow: Phaser.GameObjects.Ellipse
  private stick = document.getElementById('stick')!
  private pointer?: number
  private direction = { x: 0, y: 0 }
  private target: Point[] = []
  private entering = false
  private facing = 'south'
  private center = { x: 830, y: 320 }
  private reduced = matchMedia('(prefers-reduced-motion: reduce)')

  constructor(private scene: Phaser.Scene, private leave: () => void) {
    const background = scene.add.image(0, 0, 'plaza').setOrigin(0)
    this.shadow = scene.add.ellipse(0, 0, 68, 13, 0x492c15, 0.28)
    const sheet = scene.textures.get('vertical')
    for (const [row, key] of ['south', 'north'].entries()) {
      // Align the feet and centers of the individually painted poses.
      const frames = [122, 327, 536, 751].map((center, i) => {
        const frame = key + i
        sheet.add(frame, 0, center - 74, row * 288 + 3, 148, 270)
        return { key: 'vertical', frame }
      })
      scene.anims.create({ key, frames: [frames[1], frames[0], frames[2], frames[3], frames[0], frames[2]], frameRate: 10, repeat: -1 })
    }
    this.explorer = scene.add.sprite(0, 0, 'vertical', 'south0').setOrigin(0.5, 0.97)
    // Redraw the wooden sign over the explorer as she passes under the arch.
    const arch = scene.add.image(0, 0, 'plaza').setOrigin(0).setCrop(504, 720, 245, 162)
    this.layer = scene.add.container(0, 0, [background, this.shadow, this.explorer, arch]).setVisible(false)
    this.bindStick()
    document.getElementById('to-river')!.onclick = () => this.go(exit)
  }

  get active() { return this.layer.visible }

  open(first: boolean) {
    this.layer.visible = true
    this.explorer.stop()
    document.body.classList.add('plaza')
    this.entering = first && !this.reduced.matches
    this.target = []
    this.facing = first ? 'north' : 'walk'
    const position = first ? entry : { x: 1102, y: 262 }
    this.explorer.setPosition(position.x, this.entering ? 1210 : position.y).setFlipX(!first)
    this.center = { x: position.x, y: this.explorer.y - 85 }
    this.update(0, 0, 0)
  }

  private bindStick() {
    const stick = this.stick
    const steer = (event: PointerEvent) => {
      if (this.pointer !== event.pointerId) return
      const box = stick.getBoundingClientRect()
      const x = event.clientX - box.left - box.width / 2
      const y = event.clientY - box.top - box.height / 2
      const length = Math.hypot(x, y)
      const scale = Math.min(1, box.width * 0.3 / (length || 1))
      this.direction = length > 7 ? { x, y } : { x: 0, y: 0 }
      stick.style.setProperty('--dx', x * scale + 'px')
      stick.style.setProperty('--dy', y * scale + 'px')
    }
    stick.onpointerdown = event => {
      if (this.pointer !== undefined) return
      stick.setPointerCapture(event.pointerId)
      this.pointer = event.pointerId
      steer(event)
    }
    stick.onpointermove = steer
    stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = event => {
      if (event.pointerId === this.pointer) this.release()
    }
    window.addEventListener('blur', () => this.release())
    window.addEventListener('resize', () => this.release())
    document.addEventListener('visibilitychange', () => this.release())
  }

  release() {
    this.explorer.stop()
    this.pointer = undefined
    this.direction = { x: 0, y: 0 }
    this.stick.style.removeProperty('--dx')
    this.stick.style.removeProperty('--dy')
  }

  go(point: Point) {
    const path = route(this.entering ? entry : this.explorer, point)
    if (path.length) this.target = path
  }

  update(delta: number, horizontal: number, vertical: number) {
    const player = this.explorer
    const { x, y } = player
    const stride = 240 * Math.min(delta, 50) / 1000
    const dx = horizontal || this.direction.x, dy = vertical || this.direction.y
    if (this.entering) {
      player.y = Math.max(entry.y, y - stride)
      this.entering = player.y > entry.y
    } else if (dx || dy) {
      this.target = []
      const next = advance(player, dx, dy, stride)
      player.setPosition(next.x, next.y)
    } else if (this.target.length) {
      const next = this.target[0]
      if (distance(player, next) <= stride || this.reduced.matches) {
        player.setPosition(next.x, next.y)
        this.target.shift()
      } else {
        const step = advance(player, next.x - x, next.y - y, stride)
        player.setPosition(step.x, step.y)
      }
    }
    if (player.x >= 1215) {
      this.release()
      player.stop()
      this.layer.visible = false
      document.body.classList.remove('plaza')
      this.leave()
      return
    }
    const moving = player.x !== x || player.y !== y
    if (moving) {
      this.facing = Math.abs(player.x - x) > Math.abs(player.y - y) * 0.8 ? 'walk' : player.y > y ? 'south' : 'north'
      player.play(this.facing, true)
      // Mirror the passing pose on the second half of a vertical stride.
      player.setFlipX(this.facing === 'walk' ? player.x < x : player.anims.currentFrame!.index >= 4)
    } else if (this.facing === 'walk') player.stop().setTexture('explorer', 0)
    else player.stop().setFlipX(false).setTexture('vertical', this.facing + '0')

    const { width, height } = this.scene.scale
    const zoom = Math.max(width / 1254, height / 1254, Math.min(width / 630, height / 645))
    const scale = Math.min(width, height) <= 640 ? 0.32 : 0.39
    player.setScale(scale * (this.facing === 'walk' ? 1 : 1.06))
    this.shadow.setPosition(player.x, player.y).setScale(scale / 0.47)
    const follow = this.reduced.matches ? 1 : 1 - Math.exp(-delta / 100)
    this.center.x += (player.x - this.center.x) * follow
    this.center.y += (player.y - 85 - this.center.y) * follow
    const w = width / zoom / 2, h = height / zoom / 2
    this.scene.cameras.main.setZoom(zoom).centerOn(
      Phaser.Math.Clamp(this.center.x, w, 1254 - w), Phaser.Math.Clamp(this.center.y, h, 1254 - h))
  }
}
