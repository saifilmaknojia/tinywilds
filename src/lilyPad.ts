import type Phaser from 'phaser'

// Draw once at double resolution so the veins stay crisp during a visit.
export function lilyPad(scene: Phaser.Scene, x: number, y: number) {
  const pad = scene.textures.createCanvas('bean-pad', 288, 130)!
  const c = pad.context
  c.scale(2, 2)
  c.translate(72, 30)
  function leaf(offset: number, color: string | CanvasGradient) {
    c.beginPath()
    c.moveTo(0, offset)
    c.ellipse(0, offset, 58, 21, 0, 0.8, 6.72)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  c.strokeStyle = '#abfff5bb'
  c.lineWidth = 1.6
  c.beginPath()
  c.ellipse(0, 7, 68, 25, 0, 0, Math.PI * 2)
  c.stroke()
  leaf(7, '#063e49bb')
  leaf(4, '#367228')
  leaf(2, '#ace436')
  const tint = c.createLinearGradient(0, -21, 0, 21)
  tint.addColorStop(0, '#e5f85e')
  tint.addColorStop(0.5, '#57af20')
  tint.addColorStop(1, '#9bda25')
  leaf(0, tint)
  c.strokeStyle = '#ecff9088'
  for (let a = 0.95; a < 6.65; a += 0.52) {
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(Math.cos(a) * 55, Math.sin(a) * 19)
    c.stroke()
  }
  c.fillStyle = '#18441d99'
  c.beginPath()
  c.ellipse(0, 1, 30, 7, 0, 0, Math.PI * 2)
  c.fill()
  c.translate(-44, -6)
  c.scale(1, 0.7)
  for (let i = 0; i < 10; i++) {
    c.rotate(Math.PI / 5)
    c.fillStyle = i % 2 ? '#ff74b1' : '#ffe3e9'
    c.beginPath()
    c.ellipse(0, 7, 4, 9, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#ffdc3d'
  c.beginPath()
  c.arc(0, 0, 5, 0, Math.PI * 2)
  c.fill()
  pad.refresh()
  return scene.add.image(x, y, pad.key).setOrigin(0.5, 30 / 65).setScale(0.5)
}
