import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 720 } })

test('map pins leave room for one another across the four habitats', async ({ page }) => {
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  for (const target of ['reef', 'polar', 'savanna', 'river']) {
    await page.locator(`#destinations [data-place="${target}"]`).tap()
    await expect(page.locator('#guide')).toBeHidden()
    await page.locator('#zoo-map').tap()
    for (const [width, height] of [[320, 568], [390, 720], [640, 250], [844, 390], [1024, 768]]) {
      await page.setViewportSize({ width, height })
      const collisions = await page.locator('#park button:visible').evaluateAll(pins => {
        const pairs = []
        pins.forEach((pin, i) => {
          const a = pin.getBoundingClientRect()
          for (const other of pins.slice(i + 1)) {
            const b = other.getBoundingClientRect()
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
            if (Math.min(overlapX, overlapY) > 3) pairs.push([pin.textContent, other.textContent])
          }
        })
        return pairs
      })
      expect(collisions, target + ' at ' + width).toEqual([])
    }
  }
})

test('Zest swims sideways and the hit target follows, including after motion is reduced', async ({ page }) => {
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  await page.locator('#reef-travel').tap()
  const marker = page.getByRole('button', { name: /Meet Zest/ })
  await expect(marker).toBeVisible()
  const position = () => page.evaluate(() => {
    const { polar, cameras } = window.river
    const fish = polar.wildlife.sprites[0]
    const camera = cameras.main
    const box = polar.wildlife.markers[0].getBoundingClientRect()
    return { x: fish.x, offset: Math.abs(box.x + box.width / 2 - (fish.x - camera.worldView.x) * camera.zoom) }
  })
  const start = await position()
  await expect.poll(async () => Math.abs((await position()).x - start.x)).toBeGreaterThan(10)
  expect((await position()).offset).toBeLessThan(2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(async () => (await position()).x).toBe(818)
  await marker.tap()
  await expect(page.locator('#actions')).toHaveAccessibleName('Zest activities')
  await expect(page.locator('#actions')).toBeVisible()
})

test('Waterhole needs no vertical scroll on a 320 × 568 phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  await page.locator('#travel').tap()
  await expect(page.locator('#guide')).toBeHidden()
  await page.locator('#zoo-map').tap()
  await expect(page.locator('#area')).toHaveText('Waterhole Trail')
  await page.evaluate(() => document.fonts.ready)
  const guide = page.locator('#guide')
  expect(await guide.evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0)
  const controls = guide.locator('#destinations button, #loop-link, [aria-label="Close map"]')
  await expect(controls).toHaveCount(6)
  for (const button of await controls.all()) await expect(button).toBeInViewport({ ratio: 1 })
})
