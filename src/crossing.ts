import Phaser from 'phaser'

// The bridge and habitat scenery share one canvas. Capture only on a
// crossing, after input has picked the route but before Phaser clears it.
export function connectViews(scene: Phaser.Scene, view: () => string, reduced: MediaQueryList) {
  const { canvas, events } = scene.game
  const previous = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  let last = view()
  let remaining = 0
  const duration = 320

  function capture() {
    const next = view()
    if (last === next) return
    if (remaining) previous.width = 0
    remaining = 0
    if (!reduced.matches && last !== 'plaza' && next !== 'plaza') {
      previous.width = canvas.width
      previous.height = canvas.height
      previous.getContext('2d')!.drawImage(canvas, 0, 0)
      remaining = duration
    }
    last = next
  }

  function blend(_renderer: unknown, _time: number, delta: number) {
    if (!remaining) return
    if (reduced.matches) remaining = 0
    else {
      context.save()
      context.resetTransform()
      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = remaining / duration
      context.drawImage(previous, 0, 0, canvas.width, canvas.height)
      context.restore()
      remaining = Math.max(0, remaining - Math.min(delta, 50))
    }
    if (!remaining) previous.width = 0
  }

  events.on(Phaser.Core.Events.POST_STEP, capture)
  events.on(Phaser.Core.Events.POST_RENDER, blend)
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    events.off(Phaser.Core.Events.POST_STEP, capture)
    events.off(Phaser.Core.Events.POST_RENDER, blend)
  })
}
