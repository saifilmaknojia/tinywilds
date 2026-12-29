import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#markers button')).toHaveCount(3)
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('walk up, wait for the greeting, boop by keyboard and leave for a new discovery', async ({ page }) => {
  const cloud = page.locator('#boop')
  const card = page.locator('#encounter')
  const fact = page.locator('#discovery')
  await expect(cloud).toBeHidden()
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.nearby === 0)
  await page.keyboard.up('ArrowRight')
  await expect(cloud).toBeHidden()
  await expect(cloud).toHaveAccessibleName(/Fern/)
  await cloud.press('Enter')
  await expect(card).toBeVisible()
  const first = await fact.innerText()
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => window.river.nearby === -1)
  await page.keyboard.up('ArrowLeft')
  await expect(card).toBeHidden()
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.nearby === 0)
  await page.keyboard.up('ArrowRight')
  await cloud.click()
  await expect(fact).not.toHaveText(first)
  await page.keyboard.press('Escape')
  await expect(page.getByTitle('Fern the Turtle')).toBeFocused()
  await expect(card).toBeHidden()
  await expect(cloud).toBeHidden()
  expect(await page.evaluate(() => window.river.destination)).toBeGreaterThan(135)
})

test.describe('Touch encounters', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' })
  for (const [name, food, why] of [
    ['Fern the Turtle', 'Fruit', 'seeds'],
    ['Pip the Otter', 'Crab', 'paws'],
    ['Sky the Kingfisher', 'Fish', 'dive'],
  ]) {
    test(name + ' plays, gives snack hints and opens a full profile', async ({ page }) => {
      const cloud = page.locator('#boop')
      const marker = page.getByTitle(name)
      await marker.tap()
      await page.locator('#about').click({ timeout: 25000 })
      await page.getByLabel('Close profile').tap()
      await expect(cloud).toBeInViewport({ ratio: 1 })
      const animal = await marker.boundingBox()
      const bubble = await cloud.boundingBox()
      expect(bubble.y + bubble.height < animal.y || bubble.x + bubble.width < animal.x ||
        bubble.x > animal.x + animal.width).toBe(true)
      await cloud.tap()
      const note = page.locator('#discovery')
      const first = await note.innerText()
      await page.getByText('New fact').tap()
      await expect(note).not.toHaveText(first)
      await page.getByText('Pick a snack').tap()
      await page.setViewportSize({ width: 390, height: 844 })
      await page.getByRole('button', { name: /Bread/ }).tap()
      await expect(note).toContainText('Look for')
      await page.getByRole('button', { name: new RegExp(food) }).tap()
      await expect(note).toContainText(why)
      await page.locator('#read').tap()
      await expect(page.locator('#profile')).toBeVisible()
      await expect(page.locator('#encounter')).toBeHidden()
      await expect(page.locator('#animal-name')).toHaveText(name.split(' ')[0])
    })
  }
})

test('closing an encounter returns focus without taking it from another control', async ({ page }) => {
  await page.locator('#next').click()
  const cloud = page.locator('#boop')
  await expect(cloud).toBeVisible()
  await cloud.press('Space')
  await page.locator('#leave').press('Enter')
  await expect(page.getByTitle('Fern the Turtle')).toBeFocused()
  await page.locator('#next').click()
  await expect(cloud).toHaveAccessibleName(/Pip/)
  await cloud.press('Enter')
  await page.locator('#home').focus()
  await page.keyboard.down('ArrowRight')
  await expect(page.locator('#encounter')).toBeHidden()
  await page.keyboard.up('ArrowRight')
  await expect(page.locator('#home')).toBeFocused()
})
