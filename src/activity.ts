import type { Encounter } from './encounter'
import { surprise, type Reaction } from './bridgeReactions'

const duration = 2200

// Each area owns a visit. Only the current visit binds the shared controls.
export class Activity {
  private menu = document.getElementById('actions')!
  private last = new Map<string, Reaction>()
  private elapsed = 0
  private marker?: HTMLButtonElement
  private action?: Reaction
  get current() { return this.action }

  start(name: string, marker: HTMLButtonElement, encounter: Encounter, read: () => void, stop: () => void) {
    this.marker = marker
    this.elapsed = 0
    this.action = surprise(this.last.get(name))
    this.last.set(name, this.action)
    this.menu.ariaLabel = name + ' activities'
    document.getElementById('discover')!.onclick = () => {
      stop()
      encounter.open()
    }
    document.getElementById('about')!.onclick = () => {
      stop()
      read()
    }
    document.getElementById('done')!.onclick = stop
    return this.action
  }

  stop() {
    if (!this.action) return
    if (this.menu.contains(document.activeElement)) this.marker?.focus({ preventScroll: true })
    this.menu.hidden = true
    this.action = undefined
  }

  update(delta: number, reduced: boolean, draw: (action: Reaction, progress: number) => void) {
    if (!this.action) return
    this.elapsed = reduced ? duration : this.elapsed + Math.min(delta, 80)
    if (reduced) draw(this.action, 0.48)
    if (this.elapsed < duration) {
      draw(this.action, this.elapsed / duration)
    } else if (this.menu.hidden) {
      this.menu.hidden = false
      document.getElementById('discover')!.focus({ preventScroll: true })
    }
  }
}
