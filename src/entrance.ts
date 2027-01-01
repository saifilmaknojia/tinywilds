// Coordinates in entrance.webp. The arch crosses the path at y = 530.
const outside = 843
const inside = 285 // Disappear under the sign before the plaza walker takes over.
const frames = [122, 327, 536, 751]

export class Entrance {
  readonly root = document.getElementById('entrance')!
  private visitor = document.getElementById('visitor')!
  private button = document.getElementById('enter-zoo')!
  private scenery = new Image()
  private state: 'idle' | 'loading' | 'ready' | 'failed' = 'idle'
  private y = outside
  private target = outside
  private elapsed = 0
  private north = true

  constructor(private arrive: () => void) {
    this.root.onanimationend = event => {
      if (event.target === this.root) this.root.classList.remove('leaving')
    }
    this.button.onclick = () => {
      if (this.state === 'failed') this.loadPlaza()
      this.target = inside
    }
    document.getElementById('approach')!.onclick = event => {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
      const tap = (event.clientY - rect.top) * 1010 / rect.height
      this.target = tap < this.y ? inside : outside
    }
  }

  private async loadPlaza() {
    this.state = 'loading'
    this.button.textContent = 'Enter Tiny Wilds ↑'
    this.scenery.src = '/plaza.webp'
    try {
      await this.scenery.decode()
      this.scenery.alt = ''
      document.getElementById('square')!.prepend(this.scenery)
      this.state = 'ready'
    } catch {
      this.state = 'failed'
      this.button.textContent = 'Retry plaza'
    }
  }

  open(returning: boolean) {
    this.root.classList.remove('leaving')
    if (this.state === 'idle' || this.state === 'failed') void this.loadPlaza()
    document.title = 'Tiny Wilds · Main Gate'
    this.root.hidden = false
    this.y = returning ? inside : outside
    this.north = !returning
    this.target = outside
    this.elapsed = 0
    this.draw()
    this.button.focus({ preventScroll: true })
  }

  update(delta: number, dy: number, reduced: boolean) {
    const before = this.y
    const stride = Math.min(delta, 50) * 0.36
    if (dy) {
      this.y = Math.max(inside, Math.min(outside, before + Math.sign(dy) * stride))
      this.target = this.y
    } else if (before !== this.target) {
      this.y = reduced ? this.target : before + Math.sign(this.target - before) * Math.min(stride, Math.abs(this.target - before))
    }
    if (this.y !== before) this.north = this.y < before
    if (this.north && this.y === inside) {
      if (this.state === 'ready') {
        // Keep the arch over the moving plaza for the first few frames.
        this.root.hidden = true
        if (!reduced) this.root.classList.add('leaving')
        this.arrive()
        return
      }
      if (this.state === 'loading' && this.button.textContent !== 'Entering…') this.button.textContent = 'Entering…'
    } else if (this.button.textContent === 'Entering…') {
      this.button.textContent = 'Enter Tiny Wilds ↑'
    }
    this.elapsed = reduced || this.y === before ? 0 : this.elapsed + delta
    this.draw()
  }

  private draw() {
    const frame = Math.floor(this.elapsed / 110) % 4
    this.visitor.style.top = this.y / 10.1 + '%'
    this.visitor.style.backgroundPosition = (frames[frame] - 74) / (864 - 148) * 100 + '% ' + (this.north ? '100%' : '0%')
    this.visitor.style.zIndex = this.y < 530 ? '0' : '2'
  }
}
