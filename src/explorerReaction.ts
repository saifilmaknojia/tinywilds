import type Phaser from 'phaser'
import type { Reaction } from './bridgeReactions'

type Mood = Reaction | 'hello' | 'discovery'

// Frame order on expressions.webp: hand up, wave, surprise, laugh.
// Keep this separate from the walk animation so a gesture never counts as travel.
export function expression(mood: Mood, ms: number) {
  if (mood === 'hello' || mood === 'play') {
    if (ms < 820) return [0, 1, 0, 1, 0][Math.floor(ms / 164)]
    if (mood === 'play' && ms < 1470) return 3
  } else {
    const catchTime = mood === 'snack' ? 1100 : 520
    if (ms < catchTime) return 2
    if (ms < catchTime + 540) return 3
  }
  return null
}

type Friend = { x: number, y: number }

export class ExplorerReaction {
  private friend?: Friend
  private mood: Mood = 'hello'
  private elapsed = 0

  start(friend: Friend, mood: Mood) {
    this.friend = friend
    this.mood = mood
    this.elapsed = 0
  }

  clear() { this.friend = undefined }

  interrupt() { this.elapsed = Infinity }

  // Only called after movement resolves. Keep the actual sprite anchor and
  // shadow fixed, including when the explorer is directly below an animal.
  face(player: Phaser.GameObjects.Sprite, friend: Friend | undefined, delta: number, reduced: boolean) {
    if (!friend) {
      this.clear()
      return
    }
    if (this.friend !== friend) this.start(friend, 'hello')
    const dx = friend.x - player.x
    if (reduced) this.interrupt()
    const frame = expression(this.mood, this.elapsed)
    this.elapsed += Math.min(delta, 80)
    player.stop()
    if (Math.abs(dx) < 16) {
      player.setFlipX(false).setTexture('vertical', friend.y < player.y ? 'north0' : 'south0')
    } else {
      player.setFlipX(dx < 0)
      if (frame === null) player.setTexture('explorer', 0)
      else player.setTexture('expressions', frame)
    }
  }
}
