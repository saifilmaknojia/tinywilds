import { expect, test } from '@playwright/test'

test('the explorer faces all five bridge friends without motion and looks straight up under Mango', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#bridges')
  for (const [name, left] of [['Moss', true], ['Sunny', false], ['Tiko', true], ['Bean', false], ['Mango', false]]) {
    await page.locator('#zoo-map').click()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).click()
    await expect(page.locator('#actions')).toHaveAccessibleName(name + ' activities')
    expect(await page.evaluate(() => {
      const p = window.river.bridges.explorer
      return [p.flipX, p.texture.key, p.anims.isPlaying]
    })).toEqual([left, 'explorer', false])
    await page.locator('#done').click()
  }
  await page.evaluate(() => { window.river.bridges.explorer.x = 602 })
  await expect.poll(() => page.evaluate(() => window.river.bridges.explorer.frame.name)).toBe('north0')
  expect(await page.pageErrors()).toEqual([])
})

test('reaction poses stay planted, face the animal and give way to walking', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#bridges')
  await page.locator('#zoo-map').click()
  await page.getByRole('button', { name: /Walk to Moss/ }).click()
  await expect(page.locator('#actions')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // Always select the first eligible trick. If the visit already picked a
  // snack, tap through play first so the next eligible trick is a snack.
  const replay = () => page.evaluate(() => {
    const original = Math.random
    try {
      Math.random = () => 0
      document.querySelector('[aria-label="Meet Moss the Sloth"]').click()
    } finally { Math.random = original }
  })
  if (await page.evaluate(() => window.river.bridges.wildlife.action === 'snack')) await replay()
  await replay()
  // Sample at render cadence so the brief laugh cannot fall between polls.
  const pose = async frame => (await page.waitForFunction(expected => {
    const p = window.river.bridges.explorer
    if (p.texture.key === 'expressions' && p.frame.name === expected) return [p.x, p.y, p.flipX]
  }, frame, { timeout: 5000 })).jsonValue()
  expect(await pose(2)).toEqual([294, 471, true])
  expect(await pose(3)).toEqual([294, 471, true])
  await replay()
  await page.waitForFunction(() => window.river.bridges.explorer.frame.name === 1)
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(() => window.river.bridges.explorer.y < 460)
  await page.keyboard.up('ArrowUp')
  await expect(page.locator('#actions')).toBeHidden()
  await expect.poll(() => page.evaluate(() => window.river.bridges.explorer.texture.key)).toBe('explorer')
  expect(await page.pageErrors()).toEqual([])
})

test('the river explorer greets Fern from either side and reacts to a discovery', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#markers button')).toHaveCount(3)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.nearby === 0)
  await page.keyboard.up('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.texture.key === 'expressions')
  expect(await page.evaluate(() => window.river.explorer.flipX)).toBe(false)
  await page.locator('#boop').click()
  await page.waitForFunction(() => window.river.explorer.frame.name === 2)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.x > 365)
  await page.keyboard.up('ArrowRight')
  await expect.poll(() => page.evaluate(() => window.river.explorer.flipX)).toBe(true)
  expect(await page.pageErrors()).toEqual([])
})

test('walking to Mango preserves the arrival gesture and rewards a correct snack', async ({ page }) => {
  await page.goto('/#bridges')
  await page.locator('#zoo-map').click()
  await page.getByRole('button', { name: /Walk to Mango/ }).click()
  await page.waitForFunction(() => {
    const { explorer, wildlife } = window.river.bridges
    return wildlife.focus?.name === 'Mango' && explorer.texture.key === 'expressions'
  }, null, { timeout: 15000 })
  await page.locator('#discover').click()
  const pose = frame => page.waitForFunction(expected => {
    const p = window.river.bridges.explorer
    return p.texture.key === 'expressions' && p.frame.name === expected
  }, frame, { timeout: 5000 })
  await pose(5)
  await page.locator('#feed').click()
  await page.getByRole('button', { name: /Berries/ }).click()
  await pose(6)
  await pose(7)
})
