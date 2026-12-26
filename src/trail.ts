// Coordinates in the original 1672 × 941 artwork. Each deck joins the path
// at the corresponding x coordinate, with a short walk up to the railing.
export const trail = [
  [135, 837], [243, 795], [364, 766], [542, 730], [706, 714],
  [904, 710], [1050, 681], [1190, 614], [1350, 565], [1460, 537],
  [1555, 458], [1570, 369], [1605, 327],
]

export function trailHeight(x: number) {
  for (let i = 1; i < trail.length; i++) {
    const [endX, endY] = trail[i]
    if (x <= endX) {
      const [startX, startY] = trail[i - 1]
      return startY + (endY - startY) * (x - startX) / (endX - startX)
    }
  }
  return trail[trail.length - 1][1]
}

export function walkStep(x: number, destination: number, deltaMs: number, left: boolean, right: boolean) {
  const stride = 240 * deltaMs / 1000
  if (left || right) destination = x + (Number(right) - Number(left)) * stride
  destination = Math.max(trail[0][0], Math.min(trail[trail.length - 1][0], destination))
  const nextX = Math.max(x - stride, Math.min(x + stride, destination))
  return { x: nextX, destination }
}

// Allow small steps around the entry boundary without replaying the greeting.
export function nearbyIndex(x: number, residents: readonly { x: number }[], current: number) {
  if (current >= 0 && Math.abs(residents[current].x - x) <= 150) return current
  return residents.findIndex(animal => Math.abs(animal.x - x) <= 115)
}
