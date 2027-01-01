// Coordinates in entrance.webp. The arch crosses the path at y = 530.
const outside = 843
const inside = 150
const frames = [122, 327, 536, 751]

export class Entrance {
  readonly root = document.getElementById('entrance')!
  private visitor = document.getElementById('visitor')!
  private button = document.getElementById('enter-zoo')!
  private y = outside
  private target = outside
  private elapsed = 0
  private north = true

  constructor(private arrive: () => void) {
    this.button.onclick = () => { this.target = inside }
    document.getElementById('approach')!.onclick = event => {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
      const tap = (event.clientY - rect.top) * 1010 / rect.height
      this.target = tap < this.y ? inside : outside
    }
  }

  open(returning: boolean) {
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
    if (this.y !== before) {
      this.north = this.y < before
      if (this.north && this.y === inside) {
        this.root.hidden = true
        this.arrive()
        return
      }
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
