export type Point = { x: number, y: number }

// The west approach meets the loop at the fork. The lower bridge, east
// bank, upper bridge and bamboo grove run counterclockwise from there.
const fork = 1
const bridgeNodes = [
  [18, 892], [284, 885], [382, 882], [536, 872], [710, 881], [840, 891],
  [930, 875], [1010, 840], [1100, 773], [1160, 706], [1190, 625],
  [1192, 550], [1174, 451], [1142, 345], [1104, 279], [1022, 213],
  [931, 169], [849, 151], [783, 162], [714, 198], [640, 191],
  [531, 185], [408, 198], [337, 198], [278, 221], [236, 264],
  [229, 313], [265, 390], [294, 471], [290, 537], [255, 616],
  [220, 689], [225, 761], [249, 818],
].map(([x, y]) => ({ x, y }))

export const start = { x: 126, y: 889 }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// The two trails share a west entrance and a closed loop. A side path
// can connect one loop vertex to an extra destination such as the deck.
export function makeLoop(loop: Point[], branches: { a: Point, b: Point }[] = [], join = fork, radius = 16) {
  const edges = loop.map((a, i) => ({ a, b: loop[i + 1] ?? loop[join] }))
  const nodes = [...loop]
  for (const spur of branches) {
    edges.push(spur)
    nodes.push(spur.b)
  }

  function closest(p: Point, from?: Point) {
    let best = Infinity
    let point = nodes[0]
    let edge = edges[0]
    for (const segment of edges) {
      const { a, b } = segment
      const dx = b.x - a.x, dy = b.y - a.y
      if (from) {
        const u = Math.max(0, Math.min(1, ((from.x - a.x) * dx + (from.y - a.y) * dy) / (dx * dx + dy * dy)))
        if (Math.hypot(from.x - a.x - u * dx, from.y - a.y - u * dy) > radius + 1e-8) continue
      }
      const dot = (p.x - a.x) * dx + (p.y - a.y) * dy
      const t = Math.max(0, Math.min(1, dot / (dx * dx + dy * dy)))
      const projection = { x: a.x + t * dx, y: a.y + t * dy }
      const gap = distance(p, projection)
      if (gap < best) {
        best = gap
        point = projection
        edge = segment
      }
    }
    return { point, edge, gap: best }
  }

  // Keep feet inside a narrow corridor. Projecting the excess movement
  // onto its boundary lets a held direction follow gentle bends.
  function steer(from: Point, dx: number, dy: number, stride: number) {
    const length = Math.hypot(dx, dy)
    if (!length) return from
    const next = { x: from.x + stride * dx / length, y: from.y + stride * dy / length }
    // Only project onto corridors containing the starting feet. Each is
    // convex, so sliding along its edge cannot extend the stride at a fork.
    const { point, gap } = closest(next, from)
    if (gap <= radius) return next
    return { x: point.x + (next.x - point.x) * radius / gap, y: point.y + (next.y - point.y) * radius / gap }
  }

  // Attach both points to their trail segments, then choose the shorter way
  // around the loop. Taps on water and deep foliage do nothing.
  function route(from: Point, tap: Point): Point[] {
    const source = closest(from), target = closest(tap)
    if (target.gap > 48) return []
    if (source.edge === target.edge) return [target.point]
    const costs = new Map<Point, number>()
    const previous = new Map<Point, Point>()
    for (const node of [source.edge.a, source.edge.b]) costs.set(node, distance(from, node))
    const cost = (node: Point) => costs.get(node) ?? Infinity
    const remaining = new Set(nodes)
    while (remaining.size) {
      const current = [...remaining].reduce((a, b) => cost(a) < cost(b) ? a : b)
      remaining.delete(current)
      for (const { a, b } of edges) {
        if (a !== current && b !== current) continue
        const next = a === current ? b : a
        const total = cost(current) + distance(current, next)
        if (total < cost(next)) {
          costs.set(next, total)
          previous.set(next, current)
        }
      }
    }
    const { a, b } = target.edge
    const via = (node: Point) => cost(node) + distance(node, target.point)
    const path = [target.point]
    let node: Point | undefined = via(a) < via(b) ? a : b
    while (node) {
      path.unshift(node)
      node = previous.get(node)
    }
    return path
  }

  return { closest, steer, route }
}

const { steer, route, closest } = makeLoop(bridgeNodes)
export { steer, route }

const shore = [
  [18, 744], [300, 708], [440, 754], [650, 760], [772, 760],
  [1010, 757], [1148, 747], [1240, 712], [1300, 653], [1338, 560],
  [1346, 470], [1324, 371], [1280, 302], [1220, 253], [1140, 225],
  [1030, 208], [685, 217], [478, 207], [410, 220], [351, 264],
  [297, 340], [258, 451], [248, 532], [268, 627],
].map(([x, y]) => ({ x, y }))

export const savannaFork = shore[fork]

export const overlooks = [
  { name: 'Watering Hole', x: 772, y: 678 },
  { name: 'Baobab Bend', x: 351, y: 264 },
  { name: 'Lion’s Rock', x: 1220, y: 253 },
]
export const waterhole = makeLoop(shore, [{ a: shore[4], b: overlooks[0] }])

// Percentage coordinates on zoo-map.webp, one for each vertex of the loop.
const guideNodes = [
  [55, 68], [59, 67], [65, 70], [76, 70], [82, 70], [87, 70],
  [91, 68], [94, 64], [95, 59], [94, 53], [94, 47],
  [96, 40], [96, 32], [95, 26], [93, 21], [90, 18],
  [87, 17], [84, 17], [82, 18], [80, 18], [78, 18],
  [76, 18], [71, 18], [67, 18], [64, 19], [61, 23],
  [60, 29], [59, 34], [59, 39], [59, 45], [60, 51],
  [60, 56], [59, 60], [59, 64],
]

export function bridgePosition(player: Point) {
  const { edge, point } = closest(player)
  const t = distance(edge.a, point) / distance(edge.a, edge.b)
  const [x1, y1] = guideNodes[bridgeNodes.indexOf(edge.a)]
  const [x2, y2] = guideNodes[bridgeNodes.indexOf(edge.b)]
  return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }
}
