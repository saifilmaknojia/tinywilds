export type Point = { x: number, y: number }

// Foot positions on the 1672 × 941 plaza. Keep the two sides of the
// entrance and the east exit aligned with the stone curbs.
const edge = [
  [737, 284], [919, 284], [965, 365], [1190, 386], [1330, 425],
  [1430, 490], [1656, 465], [1656, 531], [1440, 550], [1360, 648],
  [1120, 738], [953, 774], [883, 824], [776, 824], [706, 779],
  [486, 724], [314, 657], [203, 570], [216, 500], [330, 431],
  [500, 391], [684, 367],
]

export const entry = { x: 830, y: 389 }
export const exit = { x: 1640, y: 502 }

export function onPath({ x, y }: Point) {
  if (Math.hypot((x - 830) / 278, (y - 552) / 139) <= 1) return false
  let inside = false
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const [a, b] = edge[i], [c, d] = edge[j]
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside
  }
  return inside
}

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

// Slide along a blocked axis. At 240 px/s and 50 ms maximum frame time,
// no single step can cross the garden or a wall.
export function advance(from: Point, dx: number, dy: number, stride: number) {
  const length = Math.hypot(dx, dy)
  if (!length) return from
  const x = from.x + stride * dx / length, y = from.y + stride * dy / length
  if (onPath({ x, y })) return { x, y }
  if (onPath({ x, y: from.y })) return { x, y: from.y }
  if (onPath({ x: from.x, y })) return { x: from.x, y }
  return from
}

function clear(a: Point, b: Point) {
  const steps = Math.ceil(distance(a, b) / 4)
  for (let i = 1; i < steps; i++) {
    if (!onPath({ x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps })) return false
  }
  return true
}

// Shortest visible route through a handful of junctions around the fountain.
const junctions = [entry, [655, 405], [452, 510], [561, 675], [830, 730],
  [1090, 681], [1200, 521], [1020, 414], [1400, 518]].map(p =>
    Array.isArray(p) ? { x: p[0], y: p[1] } : p)

export function route(start: Point, end: Point): Point[] {
  if (!onPath(end)) return []
  if (clear(start, end)) return [end]
  const nodes = [start, ...junctions, end]
  const costs = new Map<Point, number>([[start, 0]])
  const previous = new Map<Point, Point>()
  const remaining = new Set(nodes)
  const cost = (point: Point) => costs.get(point) ?? Infinity
  while (remaining.size) {
    const next = [...remaining].reduce((a, b) => cost(a) < cost(b) ? a : b)
    if (cost(next) === Infinity) return []
    if (next === end) break
    remaining.delete(next)
    for (const point of remaining) {
      const total = cost(next) + distance(next, point)
      if (total < cost(point) && clear(next, point)) {
        costs.set(point, total)
        previous.set(point, next)
      }
    }
  }
  const path = []
  for (let p = end; p !== start; p = previous.get(p)!) path.unshift(p)
  return path
}
