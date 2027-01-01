import { Entrance } from './entrance'
import { distance, makeLoop, type Point } from './bridgePath'

export type Destination = 'river' | 'savanna' | 'polar' | 'reef'

// Artwork coordinates in plaza.webp. The ring stays outside the flower beds.
const ring = [
  [526, 375], [639, 345], [770, 323], [904, 345], [1010, 375],
  [1018, 474], [1030, 593], [900, 643], [765, 670], [620, 646],
  [509, 592], [509, 476],
].map(([x, y]) => ({ x, y }))

const gates = [
  { id: 'river', name: 'Tropical River', a: ring[0], b: { x: 260, y: 253 } },
  { id: 'savanna', name: 'African Savanna', a: ring[4], b: { x: 1274, y: 250 } },
  { id: 'polar', name: 'Polar Coast', a: ring[6], b: { x: 1365, y: 712 } },
  { id: 'reef', name: 'Coral Reef', a: ring[10], b: { x: 166, y: 712 } },
] as const
const south = { x: 768, y: 958 }
const paths = makeLoop(ring, [...gates, { a: ring[8], b: south }], 0, 32)

function position(element: HTMLElement, point: Point) {
  element.style.left = point.x / 15.36 + '%'
  element.style.top = point.y / 10.24 + '%'
}

export class Plaza {
  private root = document.getElementById('plaza')!
  private walker = document.getElementById('walker')!
  private reload = document.getElementById('retry-plaza')!
  private back = document.getElementById('leave-plaza')!
  readonly status = document.getElementById('plaza-status')!
  private point = ring[8]
  private route: Point[] = []
  private elapsed = 0
  private waiting = false
  private waitForRelease = false
  private previousTitle = document.title
  private origin?: Destination
  private entrance = new Entrance(() => {
    document.title = 'Tiny Wilds · Fountain Plaza'
    this.point = { x: 768, y: 860 }
    this.route = [ring[8]]
    this.waitForRelease = false
    this.status.textContent = 'Choose a habitat'
    position(this.walker, this.point)
    document.getElementById('main-gate')!.focus({ preventScroll: true })
  })
  get active() { return !this.root.hidden && !this.root.inert }

  constructor(private enter: (place: Destination) => void, private leave: (hide: () => void) => void) {
    const square = document.getElementById('square')!
    this.reload.onclick = () => this.showSquare()
    this.back.onclick = () => this.close()
    document.getElementById('main-gate')!.onclick = () => this.walk(south)
    for (const gate of gates) {
      const button = document.createElement('button')
      button.textContent = gate.name
      button.ariaLabel = 'Walk through ' + gate.name + ' gate'
      position(button, { x: Math.max(216, Math.min(1320, gate.b.x)), y: gate.b.y - 172 })
      button.onclick = () => this.walk(gate.b)
      square.append(button)
    }
    square.onclick = event => {
      if (event.target !== square) return
      const box = square.getBoundingClientRect()
      const tap = { x: (event.clientX - box.left) * 1536 / box.width, y: (event.clientY - box.top) * 1024 / box.height }
      const gate = gates.find(g => distance(g.b, tap) < 120)
      this.walk(gate?.b ?? tap)
    }
  }

  private walk(point: Point) {
    if (this.waiting) return
    this.route = paths.route(this.point, point)
    this.status.textContent = ''
  }

  start() {
    this.root.hidden = false
    this.back.hidden = true
    document.body.classList.add('in-plaza')
    this.entrance.open(false)
  }

  dismiss() {
    if (this.entrance.root.hidden && !this.waiting && !this.origin) this.walk(south)
    else if (this.origin) this.close()
  }

  open(origin: Destination) {
    this.previousTitle = document.title
    document.title = 'Tiny Wilds · Fountain Plaza'
    this.root.inert = false
    this.back.hidden = false
    this.waitForRelease = true
    this.origin = origin
    this.root.hidden = false
    document.body.classList.add('in-plaza')
    this.back.focus({ preventScroll: true })
    this.showSquare()
  }

  private async showSquare() {
    this.reload.hidden = true
    if (!this.entrance.plazaReady) {
      this.waiting = true
      this.root.classList.add('loading-square')
      this.status.textContent = 'Opening plaza…'
      await this.entrance.loadPlaza()
      if (!this.active) return
      if (!this.entrance.plazaReady) {
        this.status.textContent = 'Could not load the plaza'
        this.reload.hidden = false
        this.reload.focus({ preventScroll: true })
        return
      }
      this.root.classList.remove('loading-square')
      this.back.focus({ preventScroll: true })
    }
    this.status.textContent = 'Walk to a gate or tap its name'
    this.retry()
  }

  retry() {
    this.waiting = false
    this.route = []
    if (!this.origin) {
      this.point = ring[8]
      position(this.walker, this.point)
      return
    }
    const gate = gates.find(g => g.id === this.origin)!
    this.point = { x: (gate.a.x + gate.b.x) / 2, y: (gate.a.y + gate.b.y) / 2 }
    position(this.walker, this.point)
    this.walker.style.scale = gate.b.x < 768 ? '1 1' : '-1 1'
  }

  close() {
    document.title = this.previousTitle
    // Stop taking input now, but cover the canvas until the habitat has rendered.
    this.root.inert = true
    this.leave(() => {
      if (!this.root.inert) return
      this.entrance.root.hidden = true
      this.root.classList.remove('loading-square')
      this.reload.hidden = true
      this.root.hidden = true
      document.body.classList.remove('in-plaza')
    })
  }

  update(delta: number, dx: number, dy: number, reduced: boolean) {
    if (!this.entrance.root.hidden) return this.entrance.update(delta, dy, reduced)
    if (this.waiting) return
    if (this.waitForRelease) {
      if (dx || dy) return
      this.waitForRelease = false
    }
    const previous = this.point
    const stride = Math.min(delta, 50) * 0.36
    if (dx || dy) {
      this.status.textContent = ''
      this.route = []
      this.point = paths.steer(previous, dx, dy, stride)
    } else if (this.route.length) {
      const next = this.route[0]
      const length = distance(previous, next)
      if (reduced) {
        this.point = this.route.at(-1)!
        this.route = []
      } else if (length <= stride) this.point = this.route.shift()!
      else this.point = {
        x: previous.x + stride * (next.x - previous.x) / length,
        y: previous.y + stride * (next.y - previous.y) / length,
      }
    }
    const moving = distance(previous, this.point) > 0.05
    this.elapsed = moving && !reduced ? this.elapsed + delta : 0
    this.walker.style.backgroundPositionX = Math.floor(this.elapsed / 110) % 4 * 100 / 3 + '%'
    if (!moving) return
    position(this.walker, this.point)
    if (this.point.x !== previous.x) this.walker.style.scale = this.point.x < previous.x ? '-1 1' : '1 1'
    if (distance(this.point, south) < 42) {
      this.route = []
      this.entrance.open(true)
      return
    }
    const gate = gates.find(g => distance(this.point, g.b) < 46)
    if (!gate) return
    this.waiting = true
    if (gate.id === this.origin) this.close()
    else this.enter(gate.id)
  }
}
