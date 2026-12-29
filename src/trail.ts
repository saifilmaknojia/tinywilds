// Coordinates in the original 1672 × 941 artwork. Each deck joins the path
// at the corresponding x coordinate, with a short walk up to the railing.
export const trail = [
  [135, 837], [243, 795], [364, 766], [542, 730], [706, 714],
  [904, 710], [1050, 681], [1190, 614], [1350, 565], [1460, 537],
  [1555, 458], [1570, 369], [1605, 327],
]

export function trailHeight(x: number, path = trail) {
  for (let i = 1; i < path.length; i++) {
    const [endX, endY] = path[i]
    if (x <= endX) {
      const [startX, startY] = path[i - 1]
      return startY + (endY - startY) * (x - startX) / (endX - startX)
    }
  }
  return path[path.length - 1][1]
}

export function walkStep(x: number, destination: number, deltaMs: number, left: boolean, right: boolean, path = trail) {
  const stride = 240 * deltaMs / 1000
  const manual = left || right
  const direction = manual ? Number(right) - Number(left) : Math.sign(destination - x)
  if (!direction) return { x, destination: x }

  // Spend the stride along the polyline, carrying spare distance across bends.
  const target = manual ? (right ? path[path.length - 1][0] : path[0][0])
    : Math.max(path[0][0], Math.min(path[path.length - 1][0], destination))
  let remaining = stride
  for (let i = direction > 0 ? 1 : path.length - 2; i >= 0 && i < path.length; i += direction) {
    const edge = path[i][0]
    if ((edge - x) * direction <= 0) continue
    const end = direction > 0 ? Math.min(edge, target) : Math.max(edge, target)
    const distance = Math.hypot(end - x, trailHeight(end, path) - trailHeight(x, path))
    if (remaining < distance) {
      x += (end - x) * remaining / distance
      break
    }
    remaining -= distance
    x = end
    if (x === target) break
  }
  return { x, destination: manual ? x : target }
}

// Allow small steps around the entry boundary without replaying the greeting.
export function nearbyIndex(x: number, residents: readonly { x: number }[], current: number) {
  if (current >= 0 && Math.abs(residents[current].x - x) <= 150) return current
  return residents.findIndex(animal => Math.abs(animal.x - x) <= 115)
}
