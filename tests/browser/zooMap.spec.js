import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 720 } })

test('all five pins lead to activities, native ranges and a return to the river', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  for (const [name, range] of [['Bean', 'Mexico'], ['Sunny', 'Florida'], ['Tiko', 'Panama'], ['Moss', 'Honduras'], ['Mango', 'Brazil']]) {
    await page.locator('#zoo-map').tap()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toHaveAccessibleName(name + ' activities')
    await expect(page.locator('#actions button')).toHaveText(['Play & Learn', 'Animal Facts', 'Done'])
    await page.locator('#discover').tap()
    await expect(page.locator('#friend')).toHaveText(name)
    await page.locator('#read').tap()
    await expect(page.locator('#animal-name')).toHaveText(name)
    await page.locator('summary').tap()
    await expect(page.locator('#wild')).toContainText(range)
    await expect(page.locator('#region')).toHaveAttribute('d', /^M/)
    await page.getByLabel('Close profile').tap()
  }
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: /Walk to Pip/ }).tap()
  await page.locator('#about').tap()
  await expect(page.locator('#profile')).toBeVisible()
  await expect(page.locator('#animal-name')).toHaveText('Pip')
  expect(await page.pageErrors()).toEqual([])
})

test('map walk, camera close-up, different second trick and walking away', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/#bridges')
  await page.locator('#zoo-map').tap()
  await page.keyboard.press('Escape')
  await expect(page.locator('#back')).toBeVisible()
  const zoom = () => page.evaluate(() => window.river.cameras.main.zoom)
  const original = await zoom()
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: /Walk to Sunny/ }).tap()
  const action = () => page.evaluate(() => window.river.bridges.wildlife.action)
  await expect.poll(action, { timeout: 15000 }).toBeTruthy()
  const first = await action()
  await expect(page.locator('#actions')).toBeHidden()
  await expect(page.locator('#actions')).toBeVisible({ timeout: 10000 })
  expect(await zoom()).toBeGreaterThan(original)
  await page.getByRole('button', { name: /Meet Sunny/ }).tap()
  await expect.poll(action).not.toBe(first)
  await page.keyboard.down('ArrowDown')
  await expect(page.locator('#actions')).toBeHidden()
  await page.keyboard.up('ArrowDown')
  await expect.poll(zoom).toBeCloseTo(original, 2)
  expect(await page.pageErrors()).toEqual([])
})

test('bottom-right map tracks the explorer across areas and pauses an active walk', async ({ page }) => {
  await page.goto('/#river')
  const map = page.getByRole('button', { name: 'Zoo map' })
  const spot = page.locator('#here')
  const open = async () => {
    const box = await map.boundingBox()
    expect(box.x).toBeGreaterThan(300)
    expect(box.y).toBeGreaterThan(625)
    await map.tap()
    await expect(spot).toBeInViewport()
    return spot.evaluate(el => parseFloat(el.style.left))
  }
  const start = await open()
  await expect(page.locator('#area')).toHaveText('Tropical River')
  await page.getByLabel('Close map').tap()
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.x > 320)
  expect(await open()).toBeGreaterThan(start)
  const position = () => page.evaluate(() => window.river.explorer.x)
  const stopped = await position()
  await page.waitForTimeout(250)
  expect(await position()).toBe(stopped)
  await page.keyboard.up('ArrowRight')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('button', { name: /Walk to Tiko/ }).tap()
  await expect(page.locator('#actions')).toBeVisible()
  expect(await open()).toBeGreaterThan(90)
  await expect(page.locator('#area')).toHaveText('Twin Bridges')
})

test('every resident offers the same choices and a different trick on the next tap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  for (const name of ['Moss', 'Pip', 'Sky', 'Bean', 'Sunny', 'Tiko', 'Mango', 'Fern']) {
    await page.locator('#zoo-map').tap()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    const menu = page.locator('#actions')
    await expect(menu).toHaveAccessibleName(name + ' activities')
    await expect(menu.locator('button')).toHaveText(['Play & Learn', 'Animal Facts', 'Done'])
    await expect(page.locator('#profile')).toBeHidden()
    const reaction = () => page.evaluate(() => {
      const { bridges, activity } = window.river
      return bridges.active ? bridges.wildlife.action : activity.current
    })
    const first = await reaction()
    expect(first).toBeTruthy()
    await page.getByRole('button', { name: new RegExp('^(Visit|Meet) ' + name) }).tap()
    expect(await reaction()).not.toBe(first)
    await menu.getByText('Play & Learn').tap()
    await expect(page.locator('#friend')).toHaveText(name)
    await page.locator('#leave').tap()
  }
  await page.getByTitle('Fern the Turtle').tap()
  await page.locator('#done').tap()
  await expect(page.locator('#actions')).toBeHidden()
  await expect(page.getByTitle('Fern the Turtle')).toBeFocused()
  expect(await page.pageErrors()).toEqual([])
})

test('compact reduced-motion visits leave room for feet and reset idle poses after Done', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  for (const [index, name] of ['Fern', 'Pip'].entries()) {
    await page.locator('#zoo-map').tap()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toBeVisible()
    const feet = await page.evaluate(() => {
      const { explorer, cameras } = window.river
      return (explorer.y - cameras.main.worldView.top) * cameras.main.zoom
    })
    expect(feet).toBeLessThan((await page.locator('#actions').boundingBox()).y)
    await page.locator('#done').tap()
    await expect.poll(() => page.evaluate(i => window.river.residents[i].frame.name, index)).toBe(index * 3)
  }
})
