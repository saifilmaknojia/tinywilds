import { expect, test } from '@playwright/test'

test('walk under the arch, steer with WASD, stop at the fountain and reach the river', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => window.river?.plaza?.entering)
  await page.waitForFunction(() => window.river.plaza.explorer.y < 1100)
  await page.locator('#help').click()
  const paused = await page.evaluate(() => {
    const player = window.river.plaza.explorer
    return { y: player.y, moving: player.anims.isPlaying, frame: player.frame.name }
  })
  expect(paused.moving).toBe(false)
  expect(paused.frame).toMatch(/^north/)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !window.river.plaza.entering)
  const position = () => page.evaluate(() => {
    const { x, y } = window.river.plaza.explorer
    return { x, y }
  })
  expect(paused.y).toBeGreaterThan(435)
  expect(await position()).toEqual({ x: 626, y: 435 })
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.river.plaza.explorer.y < 410)
  await page.waitForTimeout(250)
  await page.keyboard.up('w')
  expect((await position()).y).toBeGreaterThan(389)
  await page.keyboard.down('a')
  await page.waitForFunction(() => window.river.plaza.explorer.x < 580)
  await page.keyboard.up('a')
  await page.locator('#to-river').click()
  await expect(page.locator('#to-river')).toBeHidden({ timeout: 25000 })
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#to-river')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
  await expect(page.locator('#to-river')).toBeVisible()
  expect((await position()).x).toBeGreaterThan(950)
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
    await page.waitForFunction(() => window.river.plaza.explorer.x < 530)
    await client.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] })
    const x = await page.evaluate(() => window.river.plaza.explorer.x)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.river.plaza.explorer.x)).toBe(x)
    expect(await page.evaluate(() => window.river.cameras.main.midPoint.x)).toBeCloseTo(x, 0)
    await page.locator('#to-river').tap()
    await expect(page.locator('#stick')).toBeVisible()
    await expect(page.locator('#gate')).toBeVisible()
    expect(await page.pageErrors()).toEqual([])
  })
})

test('walk back through the gate and tap to return to the plaza', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.waitForFunction(() => window.river?.plaza?.active)
  await page.keyboard.down('s')
  await page.waitForFunction(() => window.river.plaza.explorer.y > 1330)
  await page.keyboard.up('s')
  await page.locator('#to-river').click()
  await expect(page.locator('#gate')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test.describe('continuous joystick', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
  test('one touch crosses into the river, reverses back and stops on release', async ({ page }) => {
    await page.goto('/#river')
    await page.locator('#gate').tap()
    const box = await page.locator('#stick').boundingBox()
    const client = await page.context().newCDPSession(page)
    const drag = (type, direction) => client.send('Input.dispatchTouchEvent', {
      type, touchPoints: [{ x: box.x + box.width * direction, y: box.y + box.height / 2 }],
    })
    await drag('touchStart', 0.8)
    await page.waitForFunction(() => !window.river.plaza.active && window.river.explorer.x > 330)
    await drag('touchMove', 0.2)
    await page.waitForFunction(() => window.river.plaza.active && window.river.plaza.explorer.x < 1000)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    const x = await page.evaluate(() => window.river.plaza.explorer.x)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.river.plaza.explorer.x)).toBe(x)
    expect(await page.pageErrors()).toEqual([])
  })
})
