import { expect, test } from '@playwright/test'

test('continue past Sky, cross the lower bridge and return to the animal trail', async ({ page }) => {
  await page.goto('/#river')
  await page.locator('#cross').click()
  await page.keyboard.down('d')
  await page.waitForFunction(() => window.river.bridges.explorer.x > 580)
  await page.keyboard.up('d')
  await page.keyboard.down('w')
  await page.waitForTimeout(300)
  await page.keyboard.up('w')
  expect(await page.evaluate(() => window.river.bridges.explorer.y)).toBeGreaterThan(850)
  await page.keyboard.press('Escape')
  await expect(page.locator('#home')).toBeVisible()
  expect(await page.evaluate(() => window.river.explorer.x)).toBe(135)
  await page.locator('#cross').click()
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#home')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
  expect(await page.evaluate(() => window.river.explorer.x)).toBeGreaterThan(1500)
  await page.keyboard.down('ArrowRight')
  await expect(page.locator('#back')).toBeVisible()
  await page.keyboard.up('ArrowRight')
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#home')).toBeVisible()
  await page.keyboard.up('ArrowLeft')
  expect(await page.pageErrors()).toEqual([])
})

test('tap the bamboo path and upper bridge, pause with help and return', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#bridges')
  await expect(page.locator('#back')).toBeVisible()
  for (const [x, y] of [[223, 702], [294, 471], [232, 313], [531, 185]]) {
    const point = await page.evaluate(([x, y]) => {
      const cam = window.river.cameras.main
      return [(x - cam.worldView.x) * cam.zoom, (y - cam.worldView.y) * cam.zoom]
    }, [x, y])
    await page.mouse.click(...point)
    await page.waitForFunction(([x, y]) => {
      const p = window.river.bridges.explorer
      return Math.hypot(p.x - x, p.y - y) < 10
    }, [x, y], { timeout: 5000 })
  }
  await page.locator('#help').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('#back')).toBeVisible()
  await page.locator('#back').click()
  await expect(page.locator('#cross')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test.describe('bridge joystick', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
  test('one drag takes the bamboo fork and stops on release', async ({ page }) => {
    await page.goto('/#bridges')
    await expect(page.locator('#back')).toBeVisible()
    const client = await page.context().newCDPSession(page)
    const box = await page.locator('#stick').boundingBox()
    const drag = (type, x, y) => client.send('Input.dispatchTouchEvent', {
      type, touchPoints: [{ x: box.x + box.width * x, y: box.y + box.height * y }],
    })
    await drag('touchStart', 0.85, 0.5)
    await page.waitForFunction(() => window.river.bridges.explorer.x >= 273)
    await drag('touchMove', 0.5, 0.15)
    await page.waitForFunction(() => window.river.bridges.explorer.y < 670)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    const y = await page.evaluate(() => window.river.bridges.explorer.y)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.river.bridges.explorer.y)).toBe(y)
    expect(await page.pageErrors()).toEqual([])
  })
})

test('accessible destinations reach and announce both bridges without dragging', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#bridges')
  const group = page.getByRole('group', { name: 'Bridge destinations' })
  for (const [name, y] of [['Upper bridge', 185], ['Lower bridge', 872]]) {
    await group.getByRole('button', { name }).press('Enter')
    await expect(group.getByRole('status')).toHaveText('Arrived at ' + name)
    expect(await page.evaluate(() => window.river.bridges.explorer.y)).toBe(y)
  }
  await page.locator('#back').click()
  await expect(group).toBeHidden()
})

test('crossings keep the old frame over the new scenery and respect reduced motion', async ({ page }) => {
  await page.goto('/#river')
  await page.locator('#cross').waitFor()
  await page.evaluate(() => {
    window.blends = []
    const draw = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (this.canvas.parentElement?.id === 'scene' && source instanceof HTMLCanvasElement &&
          source.width === this.canvas.width && source.height === this.canvas.height && this.globalAlpha < 1) {
        window.blends.push(this.globalAlpha)
      }
      return draw.call(this, source, ...args)
    }
  })
  const count = () => page.evaluate(() => window.blends.length)
  await page.locator('#cross').click()
  await expect.poll(count).toBeGreaterThan(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('#back').click()
  await expect(page.locator('#cross')).toBeVisible()
  const before = await count()
  await page.locator('#cross').click()
  await expect(page.locator('#back')).toBeVisible()
  await page.waitForTimeout(400)
  expect(await count()).toBe(before)
})
