import { expect, test } from '@playwright/test'

test('walk under the arch, steer with WASD, stop at the fountain and reach the river', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => window.river?.plaza?.entering)
  await page.waitForFunction(() => !window.river.plaza.entering)
  const position = () => page.evaluate(() => {
    const { x, y } = window.river.plaza.explorer
    return { x, y }
  })
  expect(await position()).toEqual({ x: 830, y: 389 })
  await page.keyboard.down('s')
  await page.waitForFunction(() => window.river.plaza.explorer.y > 400)
  await page.waitForTimeout(250)
  await page.keyboard.up('s')
  expect((await position()).y).toBeLessThan(414)
  await page.keyboard.down('a')
  await page.waitForFunction(() => window.river.plaza.explorer.x < 580)
  await page.keyboard.up('a')
  await page.locator('#to-river').click()
  await expect(page.locator('#to-river')).toBeHidden({ timeout: 25000 })
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#to-river')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
  await expect(page.locator('#to-river')).toBeVisible()
  expect((await position()).x).toBeGreaterThan(1300)
  expect(await page.pageErrors()).toEqual([])
})

test.describe('touch plaza', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  test('stick pans the camera and releases on cancellation', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(() => window.river?.plaza?.active)
    const box = await page.locator('#stick').boundingBox()
    const client = await page.context().newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{x:box.x+8,y:box.y+box.height/2}] })
    await page.waitForFunction(() => window.river.plaza.explorer.x < 630)
    await client.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] })
    const x = await page.evaluate(() => window.river.plaza.explorer.x)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.river.plaza.explorer.x)).toBe(x)
    expect(await page.evaluate(() => window.river.cameras.main.midPoint.x)).toBeCloseTo(x, 0)
    await page.locator('#to-river').tap()
    await expect(page.locator('#walk')).toBeVisible()
    expect(await page.pageErrors()).toEqual([])
  })
})
