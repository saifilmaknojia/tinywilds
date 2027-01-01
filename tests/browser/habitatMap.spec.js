import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, reducedMotion: 'reduce' })

test('the four connected stops stay in reach and highlight the current habitat', async ({ page }) => {
  const art = []
  page.on('request', req => {
    if (/\/(savanna|polar|reef|habitats)\.webp$/.test(req.url())) art.push(req.url().split('/').pop())
  })
  await page.goto('/#river')
  await expect(page.locator('#zoo-map')).toBeVisible()
  expect(art).toEqual([])
  const stops = page.locator('#destinations button')
  for (const [width, height, current, next] of [
    [1280, 800, 'river', 'savanna'], [640, 250, 'savanna', 'polar'],
    [390, 720, 'polar', 'reef'], [844, 390, 'reef', 'river'], [320, 568, 'river', 'reef'],
  ]) {
    await page.setViewportSize({ width, height })
    await page.locator('#zoo-map').tap()
    await expect(stops).toHaveCount(4)
    await expect(page.locator('#destinations [aria-current="location"]')).toHaveAttribute('data-place', current)
    await expect(page.locator('#destinations :disabled')).toHaveCount(1)
    for (const button of await stops.all()) await expect(button).toBeInViewport({ ratio: 1 })
    if (width === 1280) {
      expect((await page.locator('#guide').boundingBox()).width).toBeLessThanOrEqual(720)
      await expect.poll(() => art).toEqual(['habitats.webp'])
    }
    await page.locator(`#destinations [data-place="${next}"]`).tap()
    await expect(page.locator('#guide')).toBeHidden()
  }
  expect(await page.pageErrors()).toEqual([])
})
