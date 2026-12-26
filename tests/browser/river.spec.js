import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#markers button')).toHaveCount(3)
  await page.evaluate(() => {
    window.greetings = []
    for (const sprite of window.river.residents) {
      sprite.on('animationstart', animation => window.greetings.push(animation.key))
    }
  })
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('walk both ways, stop on release and revisit each animal', async ({ page }) => {
  const position = () => page.evaluate(() => window.river.explorer.x)
  expect(await position()).toBe(135)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.x > 300)
  await page.keyboard.up('ArrowRight')
  await page.waitForFunction(() => !window.river.explorer.anims.isPlaying)
  const stopped = await position()
  await page.waitForFunction(() => !window.river.residents[0].anims.isPlaying)
  expect(await position()).toBe(stopped)
  expect(await page.evaluate(() => window.greetings)).toEqual(['turtle'])

  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.x === 1605)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => window.river.explorer.x === 135)
  await page.keyboard.up('ArrowLeft')
  expect(await page.evaluate(() => window.greetings)).toEqual([
    'turtle', 'otter', 'kingfisher', 'kingfisher', 'otter', 'turtle',
  ])

  await page.mouse.click(385, 562)
  await page.waitForFunction(() => window.river.explorer.x > 490)
})

test.describe('touch navigation', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })

  test('visit all three lookouts and return home', async ({ page }) => {
    const names = ['Fern the Turtle', 'Pip the Otter', 'Sky the Kingfisher']
    const approaches = [410, 950, 1310]
    for (const [index, name] of names.entries()) {
      const marker = page.getByRole('button', { name: 'Visit ' + name })
      if (index === 0) await marker.tap()
      else await page.locator('#next').tap()
      await expect(page.locator('#home')).toHaveText(name)
      await page.waitForFunction(({ index, x }) => {
        const { explorer, residents } = window.river
        return explorer.x === x && !explorer.anims.isPlaying && !residents[index].anims.isPlaying
      }, { index, x: approaches[index] })
      await expect(marker).toBeInViewport()
      expect(await page.evaluate(() => window.river.explorer.flipX)).toBe(index < 2)
      expect(await page.evaluate(i => window.river.residents[i].frame.name, index)).toBe(index * 3)
    }
    expect(await page.evaluate(() => window.greetings)).toEqual(['turtle', 'otter', 'kingfisher'])
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.getByTitle('Sky the Kingfisher')).toBeInViewport()
    await page.locator('#home').tap()
    await page.waitForFunction(() => window.river.explorer.x === 135)
    await expect(page.locator('#home')).toHaveText('Tropical River')
  })
})

test('help and fullscreen controls return to the game', async ({ page }) => {
  await page.locator('#help').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByText('Got it').click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.locator('#fullscreen').click()
  await page.waitForFunction(() => !!document.fullscreenElement)
  await page.locator('#fullscreen').click()
  await page.waitForFunction(() => !document.fullscreenElement)
})
