import { test, expect } from '@playwright/test'

test.describe('Twin Bridges encounters', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' })
  for (const [crossing, name, prompt, food, hint, species, answer] of [
    ['lower', 'Mango', 'Bill boop!', 'Berries', 'round fruits', 'Toco toucan', 'My bill'],
    ['upper', 'Bean', 'High five!', 'Cricket', 'hops', 'Red-eyed tree frog', 'Sticky toe pads'],
  ]) {
    test(name + ' offers a snack challenge and a profile at the crossing', async ({ page }) => {
      await page.goto('/#bridges')
      await page.locator('#' + crossing).press('Enter')
      const cloud = page.locator('#boop')
      await expect(cloud).toHaveText(prompt)
      await cloud.tap()
      await expect(page.locator('#friend')).toHaveText(name)
      await page.locator('#feed').tap()
      await page.getByText(/Bread/).tap()
      await expect(page.locator('#discovery')).toContainText(hint)
      await page.getByText(new RegExp(food)).tap()
      await expect(page.locator('#snacks')).toBeHidden()
      await page.locator('#read').tap()
      await expect(page.locator('#common')).toHaveText(species)
      await page.getByText(answer, { exact: true }).tap()
      await expect(page.locator('#feedback')).toContainText('You got it!')
      await page.getByLabel('Close profile').tap()
      await page.getByRole('button', { name: new RegExp('Meet ' + name) }).tap()
      await expect(page.locator('#actions')).toBeVisible()
      await page.locator('#about').tap()
      await expect(page.locator('#profile')).toBeVisible()
      await page.getByLabel('Close profile').tap()
      await page.locator('#back').tap()
      await expect(page.locator('#wildlife')).toBeHidden()
      await expect(cloud).toBeHidden()
      expect(await page.pageErrors()).toEqual([])
    })
  }
})

test('steering away cancels a visit and returning triggers a greeting', async ({ page }) => {
  await page.goto('/#bridges')
  await page.getByRole('button', { name: /Meet Mango/ }).click()
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.bridges.explorer.x > 710)
  await page.keyboard.up('ArrowRight')
  await expect(page.locator('#profile')).toBeHidden()
  await page.locator('#lower').press('Enter')
  await expect(page.locator('#boop')).toHaveAccessibleName(/Mango/, { timeout: 10000 })
  await page.locator('#boop').press('Enter')
  await page.keyboard.down('ArrowLeft')
  await expect(page.locator('#encounter')).toBeHidden()
  await page.keyboard.up('ArrowLeft')
  expect(await page.pageErrors()).toEqual([])
})

test('Escape restores visible focus from bridge wildlife controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const cross = page.locator('#cross')
  for (const control of ['#boop', '#another', '#wildlife button:first-child']) {
    await cross.press('Enter')
    await page.locator('#lower').press('Enter')
    await expect(page.locator('#boop')).toBeVisible()
    if (control === '#another') await page.locator('#boop').press('Enter')
    await page.locator(control).press('Escape')
    await expect(cross).toBeFocused({ timeout: 1500 })
  }
})

test('portrait crossings keep the explorer in front and both perches clear of her head', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#bridges')
  for (const [crossing, name] of [['lower', 'Mango'], ['upper', 'Bean']]) {
    await page.locator('#' + crossing).press('Enter')
    const marker = page.getByRole('button', { name: new RegExp('Meet ' + name) })
    await expect(marker).toBeInViewport({ ratio: 1 })
    await page.evaluate(index => {
      const { explorer, wildlife } = window.river.bridges
      explorer.x = wildlife.sprites[index].x
    }, crossing === 'lower' ? 0 : 1)
    await expect.poll(async () => {
      const box = await marker.boundingBox()
      return Math.abs(box.x + box.width / 2 - 195)
    }).toBeLessThan(1)
    const { inFront, clearance } = await page.evaluate(() => {
      const { layer, explorer, wildlife } = window.river.bridges
      const animal = wildlife.sprites.find(sprite => sprite.x === explorer.x)
      return {
        inFront: layer.getIndex(explorer) > layer.getIndex(animal),
        clearance: explorer.getBounds().top - animal.getBounds().bottom,
      }
    })
    expect(inFront).toBe(true)
    expect(clearance).toBeGreaterThan(0)
    expect((await marker.boundingBox()).width).toBeGreaterThan(55)
    await marker.click()
    await page.locator('#about').click()
    await expect(page.locator('#animal-name')).toHaveText(name)
    await page.getByLabel('Close profile').click()
  }
})
