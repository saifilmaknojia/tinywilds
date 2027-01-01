import { expect, test } from '@playwright/test'

test('river sound waits for consent, ducks for Sky and reuses one loop', async ({ page }) => {
  await page.addInitScript(() => {
    window.loops = []
    const connect = AudioBufferSourceNode.prototype.connect
    AudioBufferSourceNode.prototype.connect = function (node, ...args) {
      if (this.loop && node instanceof GainNode) window.loops.push(node)
      return connect.call(this, node, ...args)
    }
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  const button = page.getByRole('button', { name: 'River sounds' })
  const count = () => page.evaluate(() => window.loops.length)
  const volume = () => page.evaluate(() => window.loops[0].gain.value)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  expect(await count()).toBe(0)
  await button.click()
  await expect.poll(volume).toBeGreaterThan(0.15)
  await page.getByTitle('Sky the Kingfisher').click()
  await page.locator('#about').click({ timeout: 25000 })
  await page.getByRole('button', { name: 'Play call' }).click()
  await expect.poll(volume).toBeLessThan(0.06)
  await page.keyboard.press('Escape')
  await expect.poll(volume).toBeGreaterThan(0.15)
  await button.click()
  await expect.poll(() => page.evaluate(() => window.loops[0].context.state)).toBe('suspended')
  await button.click()
  await expect.poll(volume).toBeGreaterThan(0.15)
  expect(await count()).toBe(1)
  await page.reload()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(await count()).toBe(0)
  await page.getByLabel('How to explore').click()
  await expect.poll(count).toBe(1)
  await page.keyboard.press('Escape')
  await button.click()
  await page.reload()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await page.setViewportSize({ width: 320, height: 568 })
  const logo = await page.locator('h1').boundingBox()
  expect(logo.x + logo.width).toBeLessThan((await button.boundingBox()).x)
  expect(await page.pageErrors()).toEqual([])
})

test('the sound toggle works without local storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError') },
    })
  })
  await page.goto('/#river')
  const button = page.getByRole('button', { name: 'River sounds' })
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  expect(await page.pageErrors()).toEqual([])
})
