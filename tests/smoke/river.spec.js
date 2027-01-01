import { test, expect } from '@playwright/test'

test('walk past three greetings and read all three profiles in the published game', async ({ page, baseURL }) => {
  // Observe the frames actually drawn on the game canvas. The production
  // build has no reference to the Phaser scene on window.
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage
    window.reactions = []
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      const result = draw.call(this, image, ...args)
      if (this.canvas.parentElement?.id === 'scene' && image.width === 720 && image.height === 720) {
        // One row per resident. Column two is exclusive to greetings.
        const [x, y, width, height] = args
        const row = y / height
        if (x === 2 * width && !window.reactions.includes(row)) window.reactions.push(row)
      }
      return result
    }
  })
  const response = await page.goto(baseURL)
  expect(response?.ok()).toBe(true)
  await page.getByRole('button', { name: /Enter Tiny Wilds/ }).click()
  await page.getByRole('button', { name: 'Walk through Tropical River gate' }).click()
  await expect(page.locator('#scene canvas')).toBeVisible({ timeout: 20000 })
  await expect(page.locator('#markers button')).toHaveCount(3)
  expect(await page.evaluate(() => 'river' in window)).toBe(false)

  await test.step('Pass Fern, Pip and Sky with the right arrow', async () => {
    await page.keyboard.down('ArrowRight')
    try {
      await expect.poll(() => page.evaluate(() => window.reactions), { timeout: 30000 })
        .toEqual([0, 1, 2])
    } finally {
      await page.keyboard.up('ArrowRight')
    }
  })

  // Return to the wide view between visits so each animal is on screen.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const name of ['Fern', 'Pip', 'Sky']) {
    await test.step('Open and close ' + name + '’s profile', async () => {
      await page.locator('#home').click()
      await page.getByRole('button', { name: 'Visit ' + name, exact: false }).click()
      await page.locator('#about').click({ timeout: 25000 })
      const card = page.getByRole('dialog', { name })
      await expect(card).toBeVisible()
      await expect(card.locator('footer').getByRole('link')).toHaveCount(2)
      await card.getByRole('button', { name: 'Close profile' }).click()
      await expect(card).toBeHidden()
      await expect(page.locator('#home')).toContainText(name)
    })
  }
  expect(await page.pageErrors()).toEqual([])
})
