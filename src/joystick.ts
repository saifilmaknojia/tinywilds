// One pointer capture spans the bridges and the river, even during a crossing.
export class Joystick {
  private stick = document.getElementById('stick')!
  private pointer?: number
  direction = { x: 0, y: 0 }

  get alongTrail() {
    const { x, y } = this.direction
    return Math.sign(Math.abs(x) >= Math.abs(y) ? x : -y)
  }

  constructor() {
    const stick = this.stick
    const steer = (event: PointerEvent) => {
      if (this.pointer !== event.pointerId) return
      const box = stick.getBoundingClientRect()
      const x = event.clientX - box.left - box.width / 2
      const y = event.clientY - box.top - box.height / 2
      const length = Math.hypot(x, y)
      const scale = Math.min(1, box.width * 0.3 / (length || 1))
      this.direction = length > 7 ? { x, y } : { x: 0, y: 0 }
      stick.style.setProperty('--dx', x * scale + 'px')
      stick.style.setProperty('--dy', y * scale + 'px')
    }
    stick.onpointerdown = event => {
      if (this.pointer !== undefined) return
      stick.setPointerCapture(event.pointerId)
      this.pointer = event.pointerId
      steer(event)
    }
    stick.onpointermove = steer
    stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = event => {
      if (event.pointerId === this.pointer) this.release()
    }
    window.addEventListener('blur', () => this.release())
    window.addEventListener('resize', () => this.release())
    document.addEventListener('visibilitychange', () => this.release())
  }

  release() {
    this.pointer = undefined
    this.direction = { x: 0, y: 0 }
    this.stick.style.removeProperty('--dx')
    this.stick.style.removeProperty('--dy')
  }
}
