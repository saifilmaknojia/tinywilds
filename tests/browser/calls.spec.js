import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  await page.getByTitle('Sky the Kingfisher').click()
  await expect(page.locator('#call')).toBeVisible()
})

test('Sky’s real call plays on demand, stops, replays and closes with the profile', async ({ page }) => {
  const clip = page.locator('#call audio')
  const button = page.locator('#call button')
  await expect(clip).toHaveJSProperty('paused', true)
  await expect(page.locator('#call')).toContainText('XC476785')
  await expect(page.locator('#call')).toContainText('CC BY-SA 4.0')
  await button.click()
  await expect.poll(() => clip.evaluate(audio => audio.currentTime)).toBeGreaterThan(0)
  await button.click()
  await expect(clip).toHaveJSProperty('paused', true)
  await expect(clip).toHaveJSProperty('currentTime', 0)
  await button.click()
  await expect(button).toHaveText('Replay call', { timeout: 15000 })
  await button.press('Enter')
  await expect(clip).toHaveJSProperty('paused', false)
  await page.keyboard.press('Escape')
  await expect(clip).toHaveJSProperty('paused', true)
  await expect(clip).toHaveJSProperty('currentTime', 0)
  for (const name of ['Pip the Otter', 'Fern the Turtle']) {
    await page.locator('#home').click()
    await page.getByTitle(name).click()
    await expect(page.locator('#profile')).toBeVisible()
    await expect(page.locator('#call')).toBeHidden()
    await page.getByLabel('Close profile').click()
  }
  expect(await page.pageErrors()).toEqual([])
})

test('a failed recording request leaves an accessible retry', async ({ page }) => {
  await page.route('**/calls/*.mp3', route => route.abort())
  await page.getByRole('button', { name: 'Play call' }).click()
  await expect(page.locator('#call [aria-live]')).toContainText('try again')
  await expect(page.getByRole('button', { name: 'Play call' })).toBeEnabled()
  await page.unroute('**/calls/*.mp3')
  await page.getByRole('button', { name: 'Play call' }).click()
  await expect.poll(() => page.locator('#call audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0)
  await page.getByLabel('Close profile').click()
  await expect(page.locator('#call audio')).toHaveJSProperty('paused', true)
})
