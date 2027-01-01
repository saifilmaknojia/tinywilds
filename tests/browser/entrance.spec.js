import { test, expect } from '@playwright/test'

test('start outside, stop mid-walk and continue through the arch', async ({ page }) => {
  await page.goto('/')
  const visitor = page.locator('#visitor')
  await expect(visitor).toBeVisible({ timeout: 18000 })
  await expect(page.locator('#zoo-map')).toBeHidden()
  const y = () => visitor.evaluate(el => parseFloat(el.style.top))
  expect(await y()).toBeGreaterThan(80)
  await page.keyboard.down('ArrowUp')
  await expect.poll(y).toBeLessThan(70)
  await page.keyboard.up('ArrowUp')
  await page.waitForTimeout(150)
  const paused = await y()
  await page.waitForTimeout(200)
  expect(await y()).toBe(paused)
  await page.keyboard.down('ArrowUp')
  await expect(page.locator('#square')).toBeVisible({ timeout: 18000 })
  await page.keyboard.up('ArrowUp')
  await page.getByRole('button', { name: /Walk through Tropical/ }).click()
  await expect(page.locator('#zoo-map')).toBeVisible({ timeout: 18000 })
})

test.describe('phone entrance', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: 'reduce' })

  test('walk out of the plaza and re-enter', async ({ page }) => {
    await page.goto('/')
    const visitor = page.locator('#visitor')
    await expect(visitor).toBeVisible({ timeout: 18000 })
    const box = await visitor.boundingBox()
    expect(box.x + box.width / 2).toBeCloseTo(160, 0)
    await page.locator('#enter-zoo').tap()
    await page.locator('#main-gate').tap()
    await expect(visitor).toBeVisible({ timeout: 18000 })
    await expect.poll(() => visitor.evaluate(el => parseFloat(el.style.top))).toBeGreaterThan(80)
    await page.locator('#approach').tap()
    await expect(page.locator('#square')).toBeVisible({ timeout: 18000 })
  })
})

test('the arch stays up until the plaza image is ready, even after a failed request', async ({ page }) => {
  let release
  const slow = new Promise(resolve => { release = resolve })
  let first = true
  await page.route('**/plaza.webp', async route => {
    if (first) {
      first = false
      await slow
      return route.abort()
    }
    return route.continue()
  })
  await page.goto('/')
  await page.locator('#enter-zoo').click()
  await expect(page.locator('#enter-zoo')).toHaveText('Entering…', { timeout: 15000 })
  await expect(page.locator('#approach')).toBeVisible()
  release()
  await page.getByRole('button', { name: 'Retry plaza' }).click()
  await expect(page.locator('#square > img')).toBeVisible()
  expect(await page.locator('#square > img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('#entrance')).toBeHidden()
})

test('gate and plaza switch directly without a screen wipe or fade', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    window.effects = []
    const record = event => {
      if (['entrance', 'plaza', 'square'].includes(event.target.id)) {
        window.effects.push(event.animationName || event.propertyName)
      }
    }
    document.addEventListener('animationstart', record)
    document.addEventListener('transitionstart', record)
  })
  await page.locator('#enter-zoo').click()
  await page.getByRole('button', { name: /Walk through Tropical/ }).click()
  await expect(page.locator('#plaza')).toBeHidden({ timeout: 18000 })
  await expect(page.locator('#scene canvas')).toBeVisible()
  expect(await page.evaluate(() => window.effects)).toEqual([])
})

test('a stalled plaza download offers another attempt', async ({ page }) => {
  let release
  const stalled = new Promise(resolve => { release = resolve })
  await page.route('**/plaza.webp', async route => {
    await stalled
    await route.abort()
  }, { times: 1 })
  await page.goto('/')
  await page.locator('#enter-zoo').click()
  try {
    await expect(page.locator('#enter-zoo')).toHaveText('Retry plaza', { timeout: 30000 })
    await expect(page.locator('#approach')).toBeVisible()
  } finally {
    release()
  }
  await page.locator('#enter-zoo').click()
  await expect(page.locator('#square > img')).toBeVisible()
})
