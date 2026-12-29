import type { EncounterMood } from './explorerReaction'
import { profiles, portraitSheet } from './profiles'

const snacks = {
  sloth: { food: 'Leaves', icon: '🌿', hint: 'Find something green on a branch.', why: 'My stomach takes a long time to digest leaves.' },
  monkey: { food: 'Mango', icon: '🥭', hint: 'Find a juicy fruit.', why: 'I eat fruit and help spread seeds through the forest.' },
  crocodile: { food: 'Fish', icon: '🐟', hint: 'Find something with fins.', why: 'I catch fish in the water with my jaws.' },
  toucan: { food: 'Berries', icon: '🫐', hint: 'Look for tiny round fruits.', why: 'My long bill reaches berries on thin twigs.' },
  frog: { food: 'Cricket', icon: '🦗', hint: 'Find the snack that hops.', why: 'I hunt insects like crickets after dark.' },
  turtle: { food: 'Fruit', icon: '🍎', hint: 'Look for something that grows on a tree.', why: 'Fruit is on my menu, along with seeds and water plants.' },
  kingfisher: { food: 'Fish', icon: '🐟', hint: 'Look for a snack with fins.', why: 'I dive headfirst to catch small fish in the water.' },
  otter: { food: 'Crab', icon: '🦀', hint: 'Look for a snack with pincers.', why: 'I feel for crabs with my sensitive paws.' },
}
type Resident = { id: keyof typeof profiles, name: string, frame: number, prompt?: string }

export class Encounter {
  private cloud = document.getElementById('boop')!
  private panel = document.getElementById('encounter')!
  private message = document.getElementById('discovery')!
  private snacks = document.getElementById('snacks')!
  private more = document.getElementById('another')!
  private feed = document.getElementById('feed')!
  private friend?: Resident
  private marker?: HTMLButtonElement
  private title = document.getElementById('friend')!
  private dismissed = false
  private next = new Map<string, number>()

  constructor(private react: (mood: EncounterMood) => void, openProfile: () => void) {
    this.cloud.onclick = () => this.open()
    this.more.onclick = () => this.discover()
    this.feed.onclick = () => this.chooseSnack()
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

  private discover() {
    const { id } = this.friend!
    const facts = profiles[id].facts
    const index = this.next.get(id) ?? 0
    this.next.set(id, (index + 1) % facts.length)
    this.snacks.hidden = true
    this.message.textContent = facts[index]
    this.panel.scrollTop = 0
    this.react('discovery')
  }

  private chooseSnack() {
    const snack = snacks[this.friend!.id]
    this.message.textContent = 'Which pretend snack would I eat?'
    this.snacks.replaceChildren()
    this.snacks.hidden = false
    this.panel.scrollTop = 0
    const choices = [snack, { food: 'Bread', icon: '🍞' }]
    if (this.friend!.id === 'otter') choices.reverse()
    for (const item of choices) {
      const button = document.createElement('button')
      button.textContent = item.icon + ' ' + item.food
      button.onclick = () => {
        if (item !== snack) {
          this.message.textContent = snack.hint
          return
        }
        this.message.textContent = snack.icon + ' ' + snack.why
        this.panel.scrollTop = 0
        this.snacks.hidden = true
        this.more.focus({ preventScroll: true })
        this.react('correct')
      }
      this.snacks.append(button)
    }
    this.snacks.querySelector('button')!.focus()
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
    const above = top > 148
    const center = above ? x : x + (x > width / 2 ? -1 : 1) * (size / 2 + 70)
    this.cloud.style.left = Math.max(66, Math.min(center, width - 66)) + 'px'
    this.cloud.style.top = Math.max(80, top - 66) + 'px'
  }
}
