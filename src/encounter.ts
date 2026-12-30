import type { EncounterMood } from './explorerReaction'
import { profiles, portraitSheet } from './profiles'

type Resident = { id: keyof typeof profiles, name: string, frame: number, prompt?: string }

export class Encounter {
  private cloud = document.getElementById('boop')!
  private panel = document.getElementById('encounter')!
  private message = document.getElementById('discovery')!
  private more = document.getElementById('another')!
  private friend?: Resident
  private marker?: HTMLButtonElement
  private title = document.getElementById('friend')!
  private dismissed = false
  private next = new Map<string, number>()

  constructor(private react: (mood: EncounterMood) => void, openProfile: () => void) {
    this.cloud.onclick = () => this.open()
    this.more.onclick = () => this.discover('another')
    document.getElementById('read')!.onclick = () => {
      this.dismiss()
      openProfile()
    }
    document.getElementById('leave')!.onclick = () => this.dismiss()
  }

  open() {
    this.cloud.hidden = true
    this.panel.hidden = false
    this.discover()
    this.more.focus({ preventScroll: true })
  }

  resume() {
    if (this.friend && this.panel.hidden) this.cloud.hidden = false
  }

  reset() {
    const focus = document.activeElement
    if (this.panel.contains(focus) || focus === this.cloud) {
      const target = this.marker && !this.marker.hidden ? this.marker : document.getElementById('home')!
      target.focus({ preventScroll: true })
    }
    this.marker = undefined
    this.dismissed = false
    this.friend = undefined
    this.panel.hidden = this.cloud.hidden = true
  }

  dismiss() {
    if (this.panel.hidden && this.cloud.hidden) return false
    this.reset()
    this.dismissed = true
    return true
  }

  private discover(mood: EncounterMood = 'discovery') {
    const { id } = this.friend!
    const facts = profiles[id].facts
    const index = this.next.get(id) ?? 0
    this.next.set(id, (index + 1) % facts.length)
    this.message.textContent = facts[index]
    this.panel.scrollTop = 0
    this.react(mood)
  }

  update(animal: Resident, marker: HTMLButtonElement, x: number, top: number, size: number, width: number, blocked: boolean, greeting: boolean, activities = false) {
    if (this.dismissed) return
    if (blocked) {
      if (this.friend) this.reset()
      return
    }
    if (!this.friend) {
      if (greeting) return
      this.friend = animal
      this.marker = marker
      this.cloud.textContent = animal.prompt ?? 'Boop me!'
      this.cloud.ariaLabel = this.cloud.textContent + ' Learn about ' + animal.name
      this.title.style.setProperty('--sheet', portraitSheet(animal.id))
      this.title.textContent = animal.name
      this.title.style.setProperty('--row', -44 * Math.floor(animal.frame / 3) + 'px')
      this.cloud.hidden = activities
    }
    if (!this.panel.hidden) {
      this.panel.classList.toggle('on-left', x >= width / 2)
      return
    }
    // Side placement on the straight boardwalk can cover the next resident.
    const coast = document.body.classList.contains('polar')
    // Flurry sits on a high floe with clear water beside it on short screens.
    const above = coast ? animal.id !== 'petrel' || top >= 66 : top > 148
    const center = above ? x : x + (x > width / 2 ? -1 : 1) * (size / 2 + 70)
    this.cloud.style.left = Math.max(66, Math.min(center, width - 66)) + 'px'
    this.cloud.style.top = Math.max(coast ? 12 : 80, top - 66) + 'px'
  }
}
