import type Phaser from 'phaser'
import { distance, type Point } from './bridgePath'
import type { Encounter } from './encounter'
import { showProfile } from './profiles'

const residents = [
  { id: 'toucan', name: 'Mango', species: 'Toucan', prompt: 'Bill boop!', frame: 0, x: 601, y: 814, size: 75, approach: { x: 536, y: 872 } },
  { id: 'frog', name: 'Bean', species: 'Tree Frog', prompt: 'High five!', frame: 3, x: 487, y: 145, size: 48, approach: { x: 531, y: 185 } },
] as const

export class BridgeWildlife {
  private nearby = -1
  private pending = -1
  private greeting = 0
  private sprites: Phaser.GameObjects.Image[] = []
  private markers: HTMLButtonElement[] = []

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Container,
    private encounter: Encounter, walk: (point: Point) => void) {
    residents.forEach((animal, i) => {
      const { x, y, size, frame } = animal
      const sprite = scene.add.image(x, y, 'crossings', frame)
        .setOrigin(0.5, 0.92).setDisplaySize(size, size)
      layer.add(sprite)
      this.sprites.push(sprite)
      const marker = document.createElement('button')
      marker.ariaLabel = 'Meet ' + animal.name + ' the ' + animal.species
      marker.onclick = () => {
        this.reset()
        walk(animal.approach)
        this.pending = i
      }
      document.getElementById('wildlife')!.append(marker)
      this.markers.push(marker)
    })
  }

  reset() {
    this.encounter.reset()
    this.nearby = this.pending = -1
    this.greeting = 0
  }

  cancelVisit() { this.pending = -1 }
  react() { this.greeting = 900 }
  read() { showProfile(residents[this.nearby]) }

  update(player: Point, center: Point, width: number, height: number, zoom: number, delta: number, reduced: boolean) {
    const near = residents.findIndex(a => distance(a.approach, player) < 104)
    if (near !== this.nearby) {
      this.encounter.reset()
      this.nearby = near
      this.react()
    }
    this.greeting = reduced ? 0 : Math.max(0, this.greeting - Math.min(50, delta))
    residents.forEach((animal, i) => {
      const { x, y, size, frame } = animal
      const greeting = i === near && this.greeting > 0
      const wave = greeting && this.greeting % 450 > 120
      this.sprites[i].setFrame(frame + Number(wave))
      const px = width / 2 + (x - center.x) * zoom
      const py = height / 2 + (y - center.y) * zoom
      const hit = Math.max(44, size * zoom)
      const marker = this.markers[i]
      marker.hidden = px + hit / 2 <= 0 || px - hit / 2 >= width || py <= 0 || py - hit >= height
      Object.assign(marker.style, { left: px + 'px', top: py + 'px', width: hit + 'px', height: hit + 'px' })
      if (i !== near) return
      if (this.pending === i && !greeting && distance(player, animal.approach) < 1) {
        this.cancelVisit()
        marker.focus({ preventScroll: true })
        this.read()
        return
      }
      this.encounter.update(animal, marker, px, py - hit, hit, width, marker.hidden || this.pending >= 0, greeting)
    })
  }
}
