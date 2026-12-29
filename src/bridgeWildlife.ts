import { ExplorerReaction, type EncounterMood } from './explorerReaction'
import type Phaser from 'phaser'
import { distance, type Point } from './bridgePath'
import type { Encounter } from './encounter'
import { showProfile } from './profiles'

import { lilyPad } from './lilyPad'
import { perform, surprise, type Reaction } from './bridgeReactions'

export const residents = [
  { id: 'toucan', name: 'Mango', species: 'Toucan', prompt: 'Bill boop!', frame: 0, snack: 'Berry toss', play: 'Wave!', x: 602, y: 761, size: 94, approach: { x: 536, y: 872 } },
  { id: 'frog', name: 'Bean', species: 'Tree Frog', prompt: 'High five!', frame: 3, snack: 'Catch a fly', play: 'Hop!', x: 553, y: 80, size: 85, approach: { x: 470, y: 191.45 } },
  { id: 'sloth', name: 'Moss', species: 'Sloth', prompt: 'Hang out!', frame: 0, snack: 'Leaf time', play: 'Slow wave', x: 162, y: 432, size: 140, approach: { x: 294, y: 471 } },
  { id: 'monkey', name: 'Tiko', species: 'Capuchin', prompt: 'Clap along!', frame: 3, snack: 'Fruit toss', play: 'Clap!', x: 963, y: 478, size: 125, approach: { x: 1192, y: 550 } },
  { id: 'crocodile', name: 'Sunny', species: 'Crocodile', prompt: 'Big yawn!', frame: 6, snack: 'Fish time', play: 'Yawn!', x: 363, y: 717, size: 141, approach: { x: 220, y: 689 } },
] as const

export class BridgeWildlife {
  private reaction = new ExplorerReaction()
  private menu = document.getElementById('actions')!
  private effects: Phaser.GameObjects.Graphics
  private last = new Map<number, Reaction>()
  private action?: Reaction
  private elapsed = 0
  private nearby = -1
  private pending = -1
  private greeting = 0
  private sprites: Phaser.GameObjects.Image[] = []
  private markers: HTMLButtonElement[] = []

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Container,
    private encounter: Encounter, walk: (point: Point) => void) {
    // Sample vertical timber from a bridge post so the raised perches match the rails.
    scene.textures.get('bridges').add('timber', 0, 387, 156, 19, 19)
    residents.forEach((animal, i) => {
      const { x, y, size, frame, id } = animal
      const light = scene.textures.createCanvas(id + '-light', 160, 160)!
      const ctx = light.context
      const glow = ctx.createRadialGradient(80, 80, 0, 80, 80, 80)
      glow.addColorStop(0, id === 'frog' ? '#173449' : '#ffdc68')
      glow.addColorStop(0.46, id === 'frog' ? '#184459ed' : '#fff3a9bd')
      glow.addColorStop(1, id === 'frog' ? '#17698000' : '#ffdc6800')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, 160, 160)
      light.refresh()
      layer.add(scene.add.image(x, y - size * 0.42, light.key).setDisplaySize(size * 1.8, size * 1.8))
      if (id === 'frog') layer.add(lilyPad(scene, x, y))
      else if (id === 'toucan') layer.add([
        scene.add.image(x, y, 'bridges', 'timber').setOrigin(0.5, 0).setDisplaySize(18, 55),
        scene.add.ellipse(x, y + 6, 60, 20, 0x763712),
        scene.add.ellipse(x, y + 3, 61, 19, 0xce772b),
        scene.add.ellipse(x, y, 60, 17, 0xffda87).setStrokeStyle(2, 0xfff3be),
        scene.add.ellipse(x, y, 42, 10, 0x683516, 0.45),
      ])
      const sprite = scene.add.image(x, y, id === 'frog' || id === 'toucan' ? 'crossings' : 'neighbors', frame)
        .setOrigin(0.5, id === 'frog' || id === 'toucan' ? 0.92 : 0.82).setDisplaySize(size, size)
      layer.add(sprite)
      this.sprites.push(sprite)
      const marker = document.createElement('button')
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
    document.getElementById('snack-show')!.onclick = () => this.play('snack')
    document.getElementById('play-show')!.onclick = () => this.play('play')
    document.getElementById('discover')!.onclick = () => {
      this.cancelVisit()
      this.encounter.open()
    }
    document.getElementById('about')!.onclick = () => {
      this.cancelVisit()
      this.read()
    }
    document.getElementById('done')!.onclick = () => this.cancelVisit()
  }

  visit(i: number) { this.markers[i].click() }

  get focus() { return this.action ? residents[this.nearby] : undefined }

  private play(action = surprise(this.last.get(this.nearby))) {
    this.reaction.start(residents[this.nearby], action)
    this.action = action
    this.last.set(this.nearby, action)
    this.elapsed = this.greeting = 0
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
    if (this.menu.contains(document.activeElement)) this.markers[this.nearby].focus({ preventScroll: true })
    this.menu.hidden = true
    this.action = undefined
    this.reaction.interrupt()
    this.effects.clear()
    this.encounter.resume()
  }
  react(mood: EncounterMood) {
    this.reaction.start(residents[this.nearby], mood)
    this.greeting = 900
  }

  faceResident(player: Phaser.GameObjects.Sprite, delta: number, reduced: boolean, moving: boolean) {
    // Arrival can start an activity on the last walking frame. Steering cancels it first.
    if (moving && !this.action) this.reaction.interrupt()
    else this.reaction.face(player, residents[this.nearby], delta, reduced)
  }
  read() { showProfile(residents[this.nearby]) }

  update(player: Point, center: Point, width: number, height: number, zoom: number, delta: number, reduced: boolean) {
    const near = residents.findIndex(a => distance(a.approach, player) < 104)
    if (near !== this.nearby) {
      if (this.action) this.cancelVisit()
      this.encounter.reset()
      this.nearby = near
      this.reaction.clear()
      this.greeting = 900
    }
    if (near >= 0 && this.pending === near && distance(player, residents[near].approach) < 1) {
      this.pending = -1
      this.play()
    }
    this.effects.clear()
    this.greeting = reduced ? 0 : Math.max(0, this.greeting - Math.min(50, delta))
    residents.forEach((animal, i) => {
      const { x, y, size, frame } = animal
      const greeting = i === near && this.greeting > 0
      const wave = greeting && this.greeting % 450 > 120
      const sprite = this.sprites[i].setY(y).setRotation(0).setFrame(frame + Number(wave))
      if (i === near && this.action) {
        this.elapsed += Math.min(delta, 80)
        if (!reduced && this.elapsed < 1800) {
          perform(this.effects, sprite, animal, this.action, this.elapsed / 1800)
        } else if (this.menu.hidden) {
          const snack = document.getElementById('snack-show')!
          snack.textContent = animal.snack
          document.getElementById('play-show')!.textContent = animal.play
          this.menu.ariaLabel = animal.name + ' activities'
          this.menu.hidden = false
          snack.focus({ preventScroll: true })
        }
        if (reduced) perform(this.effects, sprite, animal, this.action, 0.48)
      }
      const px = width / 2 + (x - center.x) * zoom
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
