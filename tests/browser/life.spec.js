import { expect, test } from '@playwright/test'

test('water moves on its own, pauses for help and honors motion preferences', async ({ page }) => {
  await page.goto('/#river')
  await expect(page.locator('#markers button')).toHaveCount(3)
  const waterfall = () => page.evaluate(() => {
    const canvas = document.querySelector('#scene canvas')
    const pixels = canvas.getContext('2d').getImageData(655, 140, 40, 60).data
    return pixels.reduce((total, n) => total + n, 0)
  })
  const initial = await waterfall()
  await expect.poll(waterfall).not.toBe(initial)
  await page.locator('#help').click()
  const paused = await waterfall()
  const frames = () => page.evaluate(() => new Promise(resolve => {
    const start = window.river.game.loop.frame
    function tick() {
      if (window.river.game.loop.frame > start + 5) resolve()
      else requestAnimationFrame(tick)
    }
    tick()
  }))
  await frames()
  expect(await waterfall()).toBe(paused)
  await page.getByText('Got it').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await frames()
  const still = await waterfall()
  await frames()
  expect(await waterfall()).toBe(still)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(waterfall).not.toBe(still)
  expect(await page.pageErrors()).toEqual([])
})

test('each resident acts independently, yields to greetings and rests with reduced motion', async ({ page }) => {
  await page.goto('/#river')
  await expect(page.locator('#markers button')).toHaveCount(3)
  for (const index of [0, 1, 2]) {
    await page.waitForFunction(i => {
      const sprite = window.river.residents[i]
      return sprite.frame.name === i * 3 + 1 && !sprite.anims.isPlaying
    }, index, { timeout: 25000 })
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => window.river.residents.every((sprite, i) =>
    sprite.angle === 0 && sprite.frame.name === i * 3))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => window.river.residents[0].frame.name === 1)
  await page.evaluate(() => {
    const river = window.river
    river.explorer.x = river.destination = 310
  })
  await page.waitForFunction(() => window.river.residents[0].anims.isPlaying)
  await expect(page.locator('#boop')).toBeVisible()
  expect(await page.evaluate(() => window.river.residents[0].frame.name)).toBe(0)
  expect(await page.pageErrors()).toEqual([])
})
