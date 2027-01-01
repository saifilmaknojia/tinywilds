import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 720 } })

async function open(page) {
  await page.locator('#zoo-map').tap()
  await page.locator('#plaza-link').tap()
  await expect(page.locator('#square')).toBeVisible()
}

test('walk through all four gates and arrive at the start of each trail', async ({ page }) => {
  await page.goto('/#river')
  for (const [name, width, height] of [
    ['African Savanna', 1280, 800], ['Polar Coast', 640, 250],
    ['Coral Reef', 320, 568], ['Tropical River', 844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await open(page)
    const gate = page.getByRole('button', { name: 'Walk through ' + name + ' gate' })
    await expect(gate).toBeInViewport({ ratio: 1 })
    if (name === 'Tropical River') {
      await page.evaluate(() => {
        const plaza = document.querySelector('#plaza')
        const observer = new MutationObserver(() => {
          if (!plaza.hidden) return
          const { cameras, explorer } = window.river
          window.visibleAtArrival = cameras.main.worldView.contains(explorer.x, explorer.y)
          observer.disconnect()
        })
        observer.observe(plaza, { attributes: true, attributeFilter: ['hidden'] })
      })
    }
    await gate.tap()
    await expect(page.locator('#plaza')).toBeHidden({ timeout: 18000 })
    await expect(page).toHaveTitle('Tiny Wilds · ' + name)
    expect(await page.evaluate(() => {
      const r = window.river
      return r.polar?.active ? r.polar.atStart : !r.bridges.active && r.explorer.x === 135
    })).toBe(true)
  }
  expect(await page.evaluate(() => window.visibleAtArrival)).toBe(true)
  expect(await page.pageErrors()).toEqual([])
})

test('walk out of the river, interrupt a gate walk and return on Escape', async ({ page }) => {
  await page.goto('/#river')
  await expect(page.locator('#zoo-map')).toBeVisible()
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#square')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
  await page.getByRole('button', { name: 'Walk through Polar Coast gate' }).tap()
  const x = () => page.locator('#walker').evaluate(el => parseFloat(el.style.left))
  await expect.poll(x).toBeGreaterThan(37)
  await page.keyboard.down('a')
  await expect.poll(x).toBeLessThan(36)
  await page.keyboard.up('a')
  const stopped = await x()
  await page.waitForTimeout(300)
  expect(await x()).toBe(stopped)
  await page.keyboard.press('Escape')
  await expect(page.locator('#zoo-map')).toBeFocused()
})

test('reduced motion supports retrying a blocked gate', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/reef.webp', r => r.abort(), { times: 1 })
  await page.goto('/#river')
  await open(page)
  const gate = page.getByRole('button', { name: 'Walk through Coral Reef gate' })
  await gate.tap()
  await expect(page.locator('#plaza-status')).toContainText('retry')
  await gate.tap()
  await expect(page).toHaveTitle(/Coral Reef/)
})

test('a failed map request reused by a gate reports the error in the plaza', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let release
  const blocked = new Promise(resolve => { release = resolve })
  await page.route('**/reef.webp', async route => {
    await blocked
    await route.abort()
  }, { times: 1 })
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  await page.locator('#reef-travel').tap()
  await expect(page.locator('#travel-status')).toContainText('Opening')
  await page.locator('#plaza-link').tap()
  const gate = page.getByRole('button', { name: 'Walk through Coral Reef gate' })
  await gate.tap()
  await expect(page.locator('#plaza-status')).toContainText('Opening')
  release()
  await expect(page.locator('#plaza-status')).toContainText('retry')
  await gate.tap()
  await expect(page).toHaveTitle(/Coral Reef/)
})

test('opposing keys keep the explorer at the coastal entrance', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  await open(page)
  await page.getByRole('button', { name: 'Walk through Polar Coast gate' }).tap()
  await expect(page).toHaveTitle(/Polar Coast/)
  await page.keyboard.down('ArrowLeft')
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(1600)
  await expect(page.locator('#plaza')).toBeHidden()
  await page.keyboard.up('ArrowRight')
  await expect(page.locator('#plaza')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
})

test('a direct river visit keeps the trail visible until plaza scenery loads', async ({ page }) => {
  await page.route('**/plaza.webp', route => route.abort(), { times: 1 })
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  await page.locator('#plaza-link').tap()
  await expect(page.locator('#retry-plaza')).toBeVisible()
  await expect(page.locator('#scene canvas')).toBeVisible()
  await expect(page.locator('#square')).toBeHidden()
  await page.locator('#retry-plaza').tap()
  await expect(page.locator('#square > img')).toBeVisible()
  await expect(page.locator('#scene canvas')).toBeHidden()
})
