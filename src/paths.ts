export type Point = { x: number, y: number }

// Walkable foot positions on the 1254 × 1598 plaza, inside the stone curbs.
const edge = [
  [527, 130], [617, 110], [724, 133], [763, 162], [940, 191],
  [1075, 247], [1240, 243], [1240, 278], [1110, 285], [1040, 359],
  [899, 409], [770, 438], [735, 475], [763, 510], [941, 563],
  [1021, 645], [1037, 697], [775, 697], [745, 927],
  [750, 1135], [972, 1450], [296, 1450], [498, 1135], [505, 927],
  [475, 697], [212, 697], [241, 617], [317, 552],
  [488, 505], [510, 469], [469, 437], [334, 399], [164, 339],
  [138, 278], [203, 225], [326, 182], [487, 161],
]

export const approach = { x: 626, y: 1400 }
export const entry = { x: 626, y: 435 }
export const exit = { x: 1224, y: 261 }

// Normalize the fountain to a unit circle. Test the nearest point on the
// entire segment so even a short chord across the curb blocks a shortcut.
function hitsFountain(a: Point, b: Point) {
  const x = (a.x - 625) / 212, y = (a.y - 284) / 105
  const dx = (b.x - a.x) / 212, dy = (b.y - a.y) / 105
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared ? Math.max(0, Math.min(1, -(x * dx + y * dy) / lengthSquared)) : 0
  return Math.hypot(x + dx * t, y + dy * t) <= 1
}

export function onPath({ x, y }: Point) {
  if (hitsFountain({ x, y }, { x, y })) return false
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
  if (hitsFountain(a, b)) return false
  // Reject every crossing of the outer curb, including tiny shortcuts
  // through the inside corners where the plaza meets the gate.
  const dx = b.x - a.x, dy = b.y - a.y
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const [x, y] = edge[j]
    const ex = edge[i][0] - x, ey = edge[i][1] - y
    const det = dx * ey - dy * ex
    if (!det) continue
    const t = ((x - a.x) * ey - (y - a.y) * ex) / det
    const u = ((x - a.x) * dy - (y - a.y) * dx) / det
    if (t > 0 && t < 1 && u >= 0 && u <= 1) return false
  }
  return true
}

// Shortest visible route through a handful of junctions around the fountain.
const junctions = [entry, [471, 178], [317, 277], [413, 371], [625, 145],
  [835, 377], [948, 281], [797, 182], [1060, 265], [625, 560], [626, 665], [626, 1010], [626, 1175]].map(p =>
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
