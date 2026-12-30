import { herd } from './waterhole'
import Phaser from 'phaser'
import { bridgePosition, waterhole, overlooks, savannaFork, distance, route, start, steer, type Point } from './bridgePath'
import { BridgeWildlife } from './bridgeWildlife'
import type { Encounter } from './encounter'

export class Bridges {
  private riverWildlife: BridgeWildlife
  private plainsWildlife?: BridgeWildlife
  get wildlife() { return this.savanna ? this.plainsWildlife! : this.riverWildlife }
  private layer: Phaser.GameObjects.Container
  private riverLayer: Phaser.GameObjects.Container
  private rails: Phaser.GameObjects.Container
  private plains?: Phaser.GameObjects.Container
  private savanna = false
  private explorer: Phaser.GameObjects.Sprite
  private shadow: Phaser.GameObjects.Ellipse
  private water: Phaser.GameObjects.Graphics
  private target: Point[] = []
  private destination = ''
  private status = document.querySelector('#crossings [role=status]')!
  private fork = document.getElementById('fork')!
  private facing = 'walk'
  private center = { ...start }
  private closeUp = 0
  private elapsed = 0
  private reduced = matchMedia('(prefers-reduced-motion: reduce)')

  constructor(private scene: Phaser.Scene, private encounter: Encounter, private leave: (walked: boolean) => void) {
    document.getElementById('grasslands')!.onclick = () => this.close()
    document.getElementById('baobab')!.onclick = () => this.go(overlooks[1], overlooks[1].name)
    document.getElementById('deck')!.onclick = () => this.go(overlooks[0], overlooks[0].name)
    document.getElementById('lower')!.onclick = () => this.savanna ? this.go(overlooks[0], overlooks[0].name) : this.go({ x: 536, y: 872 }, 'Lower bridge')
    document.getElementById('upper')!.onclick = () => this.savanna ? this.go(overlooks[1], overlooks[1].name) : this.go({ x: 531, y: 185 }, 'Upper bridge')
    const background = scene.add.image(0, 0, 'bridges').setOrigin(0)
    // Extend the canopy so the header never covers the upstream path.
    scene.textures.get('bridges').add('canopy', 0, 0, 0, 1254, 86)
    const canopy = scene.add.image(0, -118, 'bridges', 'canopy').setOrigin(0).setDisplaySize(1254, 204)
    this.water = scene.add.graphics()
    this.shadow = scene.add.ellipse(0, 0, 58, 11, 0x492c15, 0.28)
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
    this.explorer = scene.add.sprite(0, 0, 'explorer').setOrigin(0.5, 0.97)
    // Paint the near posts and rope in front of the walker's shoes.
    const upper = scene.add.image(0, 0, 'bridges').setOrigin(0).setCrop(371, 201, 339, 55)
    const lower = scene.add.image(0, 0, 'bridges').setOrigin(0).setCrop(348, 892, 393, 69)
    this.riverLayer = scene.add.container(0, 0, [background, canopy])
    // The animals perch on the far rail. The explorer passes between the rails.
    this.riverWildlife = new BridgeWildlife(scene, this.riverLayer, encounter, point => this.go(point))
    this.rails = scene.add.container(0, 0, [upper, lower])
    this.layer = scene.add.container(0, 0, [this.riverLayer, this.water, this.shadow, this.explorer, this.rails])
      .setDepth(1).setVisible(false)
  }

  get mapPosition() {
    return this.savanna ? { x: this.explorer.x / 15.36, y: this.explorer.y / 10.24 } : bridgePosition(this.explorer)
  }

  get active() { return this.layer.visible }

  get position() { return { x: this.explorer.x, y: this.explorer.y } }

  open(position?: Point, savanna = false) {
    this.savanna = savanna
    if (savanna && !this.plains) {
      // The top 140 pixels extend above the path coordinates to clear the phone header.
      const background = this.scene.add.image(0, -140, 'waterhole').setOrigin(0)
      this.plains = this.scene.add.container(0, 0, [background])
      this.plainsWildlife = new BridgeWildlife(this.scene, this.plains, this.encounter, point => this.go(point), herd)
      this.layer.addAt(this.plains, 0)
    }
    this.plains?.setVisible(savanna)
    this.riverLayer.setVisible(!savanna)
    this.rails.setVisible(!savanna)
    position ??= savanna ? { x: 148, y: 727 } : start
    document.getElementById('crossings')!.ariaLabel = savanna ? 'Waterhole destinations' : 'Bridge destinations'
    document.getElementById('lower')!.textContent = savanna ? overlooks[0].name : 'Lower bridge'
    document.getElementById('upper')!.textContent = savanna ? overlooks[1].name : 'Upper bridge'
    document.getElementById('back')!.lastChild!.textContent = savanna ? ' Grasslands' : ' Tropical River'
    this.status.textContent = this.destination = ''
    this.closeUp = 0
    this.layer.visible = true
    document.body.classList.add('bridges')
    this.target = []
    this.facing = 'walk'
    this.explorer.stop().setFlipX(false).setPosition(position.x, position.y)
    this.update(0, 0, 0)
  }

  close(walked = false) {
    const restoreFocus = document.activeElement?.closest('#actions, #boop, #encounter, #wildlife, #crossings, #fork, #back')
    this.fork.hidden = true
    this.wildlife.hide()
    this.pause()
    this.layer.visible = false
    document.body.classList.remove('bridges')
    this.leave(walked)
    if (restoreFocus) document.getElementById('cross')!.focus({ preventScroll: true })
  }

  pause() { this.explorer.stop() }

  go(point: Point, label = '') {
    const path = (this.savanna ? waterhole.route : route)(this.explorer, point)
    if (!path.length) return
    this.wildlife.cancelVisit()
    this.target = path
    this.destination = label
    this.status.textContent = label ? `Walking to ${label}` : ''
  }

  update(delta: number, dx: number, dy: number) {
    const player = this.explorer
    const { x, y } = player
    const stride = 220 * Math.min(delta, 50) / 1000
    if (dx || dy) {
      this.wildlife.cancelVisit()
      if (this.status.textContent) this.status.textContent = this.destination = ''
      this.target = []
      const next = (this.savanna ? waterhole.steer : steer)(player, dx, dy, stride)
      player.setPosition(next.x, next.y)
    } else if (this.target.length) {
      const next = this.target[0]
      const length = distance(player, next)
      if (this.reduced.matches) {
        const end = this.target.at(-1)!
        player.setPosition(end.x, end.y)
        this.target = []
      } else if (length <= stride) {
        player.setPosition(next.x, next.y)
        this.target.shift()
      } else {
        player.setPosition(x + (next.x - x) * stride / length, y + (next.y - y) * stride / length)
      }
    }
    if (!this.target.length && this.destination) {
      this.status.textContent = `Arrived at ${this.destination}`
      this.destination = ''
    }
    if (player.x <= 28) return this.close(true)
    this.fork.hidden = !this.savanna || this.target.length > 0 || distance(player, savannaFork) > 55
    const moving = distance(player, { x, y }) > 0.05 && !this.reduced.matches
    if (moving) {
      this.facing = Math.abs(player.x - x) > Math.abs(player.y - y) ? 'walk' : player.y > y ? 'south' : 'north'
      player.play(this.facing, true)
      player.setFlipX(this.facing === 'walk' ? player.x < x : player.anims.currentFrame!.index >= 4)
    } else if (this.facing === 'walk') player.stop().setTexture('explorer', 0)
    else player.stop().setFlipX(false).setTexture('vertical', this.facing + '0')

    const { width, height } = this.scene.scale
    const focus = this.wildlife.focus
    const amount = this.reduced.matches ? 1 : 1 - Math.exp(-delta / 260)
    this.closeUp += ((focus && !this.reduced.matches ? 1 : 0) - this.closeUp) * amount
    const worldWidth = this.savanna ? 1536 : 1254
    const worldHeight = this.savanna ? 1024 : 1254
    const baseZoom = Math.max(width / worldWidth, height / worldHeight, Math.min(width / 565, height / 625))
    const zoom = baseZoom + this.closeUp * Math.max(0, Math.min(baseZoom * 0.6, height / 355 - baseZoom, width / 285 - baseZoom))
    const scale = Math.min(width, height) <= 640 ? 0.31 : 0.36
    this.shadow.setPosition(player.x, player.y).setScale(scale / 0.36)
    const follow = this.reduced.matches || !delta ? 1 : 1 - Math.exp(-delta / 90)
    const look = focus && !this.reduced.matches ? this.closeUp : 0
    const aimX = player.x + ((focus?.x ?? player.x) - player.x) * look * 0.58
    const aimY = player.y - 48 + ((focus?.y ?? player.y) - player.y + 32) * look
    this.center.x += (aimX - this.center.x) * follow
    this.center.y += (aimY - this.center.y) * follow
    const w = width / zoom / 2, h = height / zoom / 2
    const center = {
      x: Phaser.Math.Clamp(this.center.x, w, worldWidth - w),
      y: Phaser.Math.Clamp(this.center.y, h - (this.savanna ? 140 : 118), worldHeight - h),
    }
    this.scene.cameras.main.setZoom(zoom).centerOn(center.x, center.y)
    this.wildlife.update(player, center, width, height, zoom, delta, this.reduced.matches)
    this.wildlife.faceResident(player, delta, this.reduced.matches, moving)
    player.setScale(scale * (player.texture.key === 'vertical' ? 1.06 : 1))
    this.animateWater(delta)
  }

  private animateWater(delta: number) {
    const g = this.water.clear()
    if (this.reduced.matches) return
    this.elapsed += Math.min(delta, 80) / 1000
    if (this.savanna) {
      for (const [x, y] of [[475, 470], [645, 344], [840, 540], [1020, 395], [688, 574], [1160, 444]]) {
        const wave = (this.elapsed * 0.45 + x / 73) % 1
        g.lineStyle(2, 0xfffbe0, 0.7 * Math.sin(Math.PI * wave)).strokeEllipse(x, y, 12 + 58 * wave, 4 + 18 * wave)
      }
      return
    }
    for (let i = 0; i < 24; i++) {
      const phase = (i * 0.618 + this.elapsed * 1.35) % 1
      const x = 425 + i * 3 - phase * 30
      const y = 411 + phase * phase * 99
      g.lineStyle(2, 0xffffff, 0.55 * Math.sin(Math.PI * phase)).lineBetween(x, y, x - 2, y + 10)
    }
    for (const [x, y] of [[497, 358], [405, 563], [346, 713], [510, 758], [579, 975], [602, 84]]) {
      const wave = (this.elapsed * 0.6 + x / 73) % 1
      g.lineStyle(2, 0xc8ffff, 0.7 * Math.sin(Math.PI * wave)).strokeEllipse(x, y, 15 + 53 * wave, 4 + 14 * wave)
    }
  }
}
