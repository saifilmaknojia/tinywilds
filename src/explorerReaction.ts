import type Phaser from 'phaser'
import type { Reaction } from './bridgeReactions'

export type EncounterMood = 'discovery' | 'correct'
type Mood = Reaction | 'hello' | EncounterMood

// Frame order on expressions.webp. Each step ends at the given elapsed time.
const hand = 0, wave = 1, surprise = 2, laugh = 3, scout = 4, think = 5
const thumbsUp = 6, cheer = 7, open = 8, clap = 9
const gestures: Record<Mood, [until: number, frame: number][]> = {
  hello: [[164, hand], [328, wave], [492, hand], [656, wave], [820, hand], [1530, scout]],
  play: [[180, hand], [520, wave], [720, open], [920, clap], [1120, open], [1320, clap], [1690, laugh]],
  snack: [[1100, surprise], [1640, laugh]],
  sparkles: [[470, surprise], [1520, cheer]],
  discovery: [[520, surprise], [1550, think]],
  correct: [[980, thumbsUp], [1620, cheer]],
}

export function expression(mood: Mood, ms: number) {
  return gestures[mood].find(([until]) => ms < until)?.[1] ?? null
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
