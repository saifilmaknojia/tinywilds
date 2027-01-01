import type { reef } from './reef'
import type { coast } from './coastalTrail'
import { herd, performAtWaterhole } from './waterhole'
import { Activity } from './activity'
import { ExplorerReaction, type EncounterMood } from './explorerReaction'
import type Phaser from 'phaser'
import { distance, type Point } from './bridgePath'
import type { Encounter } from './encounter'
import { showProfile } from './profiles'

import { lilyPad } from './lilyPad'
import { perform } from './bridgeReactions'

export const residents = [
  { id: 'toucan', name: 'Mango', species: 'Toucan', prompt: 'Bill boop!', frame: 0, x: 602, y: 761, size: 94, approach: { x: 536, y: 872 } },
  { id: 'frog', name: 'Bean', species: 'Tree Frog', prompt: 'High five!', frame: 3, x: 553, y: 80, size: 85, approach: { x: 470, y: 191.45 } },
  { id: 'sloth', name: 'Moss', species: 'Sloth', prompt: 'Hang out!', frame: 0, x: 162, y: 432, size: 140, approach: { x: 294, y: 471 } },
  { id: 'monkey', name: 'Tiko', species: 'Capuchin', prompt: 'Clap along!', frame: 3, x: 963, y: 478, size: 125, approach: { x: 1192, y: 550 } },
  { id: 'crocodile', name: 'Sunny', species: 'Crocodile', prompt: 'Big yawn!', frame: 6, x: 363, y: 717, size: 141, approach: { x: 220, y: 689 } },
] as const

export class BridgeWildlife {
  private reaction = new ExplorerReaction()
  private activity = new Activity()
  get action() { return this.activity.current }
  private effects: Phaser.GameObjects.Graphics
  private idleTime = 0
  private nearby = -1
  private pending = -1
  private greeting = 0
  private sprites: Phaser.GameObjects.Image[] = []
  private markers: HTMLButtonElement[] = []

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Container,
    private encounter: Encounter, walk: (point: Point) => void,
    private animals: typeof residents | typeof herd | typeof coast | typeof reef = residents) {
    // Sample vertical timber from a bridge post so the raised perches match the rails.
    if (animals === residents) scene.textures.get('bridges').add('timber', 0, 387, 156, 19, 19)
    this.animals.forEach((animal, i) => {
      const { x, y, size, frame, id } = animal
      const west = id === 'fox' || id === 'warthog'
      const cool = id === 'frog' || id === 'seahorse'
      if (west || cool || id === 'wrasse' || !('sheet' in animal)) {
        const light = scene.textures.createCanvas(id + '-light', 160, 160)!
        const ctx = light.context
        const glow = ctx.createRadialGradient(80, 80, 0, 80, 80, 80)
        glow.addColorStop(0, west ? '#fffce0' : cool ? '#173449' : '#ffdc68')
        glow.addColorStop(0.46, west ? '#fff5bce8' : cool ? '#184459ed' : '#fff3a9bd')
        glow.addColorStop(1, cool ? '#17698000' : '#ffdc6800')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, 160, 160)
        light.refresh()
        layer.add(scene.add.image(x, y - size * 0.42, light.key).setDisplaySize(size * 1.8, size * 1.8))
      }
      if ('sheet' in animal) {
        const grounded = 'underwater' in animal ? id === 'clam'
          : id !== 'hippo' && animal.sheet !== 'ocean' && animal.sheet !== 'deep'
        if (grounded) layer.add(scene.add.ellipse(x, y, size * 0.72, 14, 0x542606, 0.32))
      } else {
        if (id === 'frog') layer.add(lilyPad(scene, x, y))
        else if (id === 'toucan') layer.add([
          scene.add.image(x, y, 'bridges', 'timber').setOrigin(0.5, 0).setDisplaySize(18, 55),
          scene.add.ellipse(x, y + 6, 60, 20, 0x763712),
          scene.add.ellipse(x, y + 3, 61, 19, 0xce772b),
          scene.add.ellipse(x, y, 60, 17, 0xffda87).setStrokeStyle(2, 0xfff3be),
          scene.add.ellipse(x, y, 42, 10, 0x683516, 0.45),
        ])
      }
      const riverPerch = id === 'frog' || id === 'toucan'
      const sheet = 'sheet' in animal ? animal.sheet : riverPerch ? 'crossings' : 'neighbors'
      const sprite = scene.add.image(x, y, sheet, frame)
        .setOrigin(0.5, 'sheet' in animal ? 0.97 : riverPerch ? 0.92 : 0.82).setDisplaySize(size, size)
      if (id === 'secretary' || id === 'clownfish' || id === 'wrasse' || id === 'shrimp') sprite.setFlipX(true)
      layer.add(sprite)
      this.sprites.push(sprite)
      const marker = document.createElement('button')
      marker.hidden = true
      marker.ariaLabel = 'Meet ' + animal.name + ' the ' + animal.species
      marker.onclick = () => {
        if (this.action && this.nearby === i) {
          this.play()
          return
        }
        this.reset()
        walk(animal.approach)
        this.pending = i
      }
      document.getElementById('wildlife')!.append(marker)
      this.markers.push(marker)
    })
    this.effects = scene.add.graphics()
    layer.add(this.effects)
  }

  visit(i: number) { this.markers[i].click() }

  get focus() { return this.action ? this.animals[this.nearby] : undefined }

  private play() {
    const animal = this.animals[this.nearby]
    const action = this.activity.start(animal.name, this.markers[this.nearby], this.encounter,
      () => this.read(), () => this.cancelVisit())
    this.reaction.start(animal, action)
    this.greeting = 0
  }

  hide() {
    this.reset()
    this.markers.forEach(marker => { marker.hidden = true })
  }

  reset() {
    this.cancelVisit()
    this.encounter.reset()
    this.reaction.clear()
    this.nearby = this.pending = -1
    this.greeting = 0
  }

  cancelVisit() {
    this.pending = -1
    if (!this.action) return
    this.activity.stop()
    this.reaction.interrupt()
    this.effects.clear()
    this.encounter.resume()
  }
  react(mood: EncounterMood) {
    this.reaction.start(this.animals[this.nearby], mood)
    this.greeting = 900
  }

  faceResident(player: Phaser.GameObjects.Sprite, delta: number, reduced: boolean, moving: boolean) {
    // Arrival can start an activity on the last walking frame. Steering cancels it first.
    if (moving && !this.action) this.reaction.interrupt()
    else this.reaction.face(player, this.animals[this.nearby], delta, reduced)
  }
  read() { showProfile(this.animals[this.nearby]) }

  update(player: Point, center: Point, width: number, height: number, zoom: number, delta: number, reduced: boolean) {
    const near = this.animals.findIndex(a => distance(a.approach, player) < 104)
    if (near !== this.nearby) {
      if (this.action) this.cancelVisit()
      this.encounter.reset()
      this.nearby = near
      this.reaction.clear()
      this.greeting = 900
    }
    if (near >= 0 && this.pending === near && distance(player, this.animals[near].approach) < 1) {
      this.pending = -1
      this.play()
    }
    this.effects.clear()
    this.greeting = reduced ? 0 : Math.max(0, this.greeting - Math.min(50, delta))
    this.idleTime += Math.min(delta, 80)
    this.animals.forEach((animal, i) => {
      const { x, y, size, frame } = animal
      const greeting = i === near && this.greeting > 0
      const idle = !reduced && !greeting && !this.action && (this.idleTime + i * 1630) % (7400 + i * 370) < 720
      const wave = idle || (greeting && this.greeting % 450 > 120)
      let pose = Number(wave)
      if (animal.id === 'lion') pose = greeting ? 2 : Number(idle && (this.idleTime % 7400) < 240)
      if (animal.id === 'hippo') pose = idle || greeting ? 2 : 0
      const sprite = this.sprites[i].setY(y).setRotation(0).setFrame(frame + pose)
      if ('underwater' in animal && animal.id !== 'clam' && !reduced) sprite.y += 7 * Math.sin(this.idleTime / 670 + i)
      if (animal.id === 'clownfish') {
        // Swim a small oval over open water. Ease into each turn, keeping
        // the touch target and speech bubble aligned with the moving fish.
        const phase = reduced ? 0 : this.idleTime / 1470
        const heading = Math.cos(phase)
        sprite.x = x - 48 * Math.sin(phase)
        sprite.y = y + 13 * (Math.cos(phase) - 1)
        sprite.setFlipX(heading >= 0)
        sprite.displayWidth = size * (0.5 + 0.5 * Math.min(1, Math.abs(heading) * 3))
        sprite.rotation = 0.08 * Math.sin(phase * 2)
      }
      if (i === near && this.action) {
        this.activity.update(delta, reduced, (action, t) => {
          if ('underwater' in animal) {
            const beat = Math.sin(Math.PI * t)
            const wave = Math.sin(4 * Math.PI * t)
            sprite.setFrame(frame + (beat < 0.15 ? 0 : wave > 0 ? 1 : 2))
            if (animal.id !== 'clam') {
              sprite.y -= (animal.id === 'manta' ? 34 : 16) * beat
              sprite.rotation = (animal.id === 'seahorse' ? 0.24 : 0.11) * wave
            }
            for (let j = -2; j <= 2; j++) {
              this.effects.lineStyle(3, action === 'sparkles' ? 0xffef86 : 0xcaffff, beat)
                .strokeCircle(sprite.x + j * 23, y - size * 0.62 - (120 - j * j * 11) * t, 6 * beat)
            }
          } else if ('stop' in animal) {
            const beat = Math.sin(Math.PI * t)
            const flap = Math.abs(Math.sin(Math.PI * 3 * t))
            sprite.setFrame(frame + (beat < 0.2 ? 0 : action === 'play' && flap > 0.5 ? 1 : 2))
            if (animal.id === 'petrel' || animal.id === 'albatross') sprite.y -= 46 * beat
            if (animal.id === 'penguin') sprite.rotation = 0.12 * Math.sin(6 * Math.PI * t)
            if (animal.id === 'krill') sprite.y -= 15 * flap
            if (action === 'sparkles') {
              for (let j = -2; j <= 2; j++) this.effects.fillStyle(0xffef86, beat)
                .fillCircle(x + j * 27, y - size * 0.65 - (60 - j * j * 8) * beat, 5 * beat)
            }
          } else if ('sheet' in animal) performAtWaterhole(this.effects, sprite, animal, action, t)
          else perform(this.effects, sprite, animal, action, t)
        })
      }
      const px = width / 2 + (sprite.x - center.x) * zoom
      const py = height / 2 + (sprite.y - center.y) * zoom
      const hit = Math.max(44, size * zoom)
      const marker = this.markers[i]
      marker.hidden = px + hit / 2 <= 0 || px - hit / 2 >= width || py <= 0 || py - hit >= height
      Object.assign(marker.style, { left: px + 'px', top: py + 'px', width: hit + 'px', height: hit + 'px' })
      if (i !== near) return
      this.encounter.update(animal, marker, px, py - hit, hit, width, marker.hidden || this.pending >= 0, greeting, Boolean(this.action))
    })
  }
}
