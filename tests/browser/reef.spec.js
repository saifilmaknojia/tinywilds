import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 720 }, reducedMotion: 'reduce' })

async function travel(page, label) {
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: label }).tap()
  await expect(page.locator('#guide')).toBeHidden()
}

test('all eight reef stops have discoveries, profiles, maps and quizzes', async ({ page }) => {
  await page.goto('/#river')
  await travel(page, 'Visit Coral Reef')
  let previousX = 0
  for (const [name, species, answer] of [
    ['Zest', 'Ocellaris clownfish', 'A sea anemone'],
    ['Kelp', 'Green sea turtle', 'To breathe air'],
    ['Opal', 'Giant clam', 'Sunlight'],
    ['Curl', 'Yellow seahorse', 'My tail'],
    ['Kite', 'Reef manta ray', 'Belly spots'],
    ['Prism', 'Peacock mantis shrimp', 'My clubs'],
    ['Bump', 'Humphead wrasse', 'In my throat'],
    ['Jet', 'Blacktip reef shark', 'Cartilage'],
  ]) {
    await page.locator('#zoo-map').tap()
    await expect(page.locator('#area')).toHaveText('Coral Reef')
    await expect(page.locator('#park button:visible')).toHaveCount(8)
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toBeVisible()
    const x = await page.evaluate(() => window.river.polar.x)
    expect(x).toBeGreaterThan(previousX)
    previousX = x
    await page.locator('#discover').tap()
    await expect(page.locator('#friend')).toHaveText(name)
    await page.locator('#read').tap()
    await expect(page.locator('#common')).toHaveText(species)
    await page.getByRole('button', { name: answer, exact: true }).tap()
    await expect(page.locator('#feedback')).toContainText('You got it!')
    await page.locator('summary').tap()
    await expect(page.locator('#region')).toHaveAttribute('mask', 'url(#sea)')
    await page.locator('#range-zoom').tap()
    const wrap = page.locator('#pacific-wrap')
    if (name === 'Kite') {
      await expect(wrap).toBeVisible()
      const coversHawaii = await wrap.evaluate(copy => {
        const box = copy.ownerSVGElement.viewBox.baseVal
        const offset = copy.x.baseVal.value
        return box.x <= offset - 161 && box.x + box.width >= offset - 154
      })
      expect(coversHawaii).toBe(true)
      await page.locator('#range-zoom').tap()
    }
    await expect(wrap).toBeHidden()
    await expect(page.locator('#profile footer a').first()).toHaveAttribute('href', /^https:/)
    await page.getByLabel('Close profile').tap()
  }
  expect(await page.pageErrors()).toEqual([])
})

test('reef assets load on demand and each coastal route keeps its position', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  const assets = []
  page.on('request', req => {
    if (/\/(reef|lagoon|coral|shallows)\.webp$/.test(req.url())) assets.push(req.url())
  })
  await page.goto('/#river')
  await travel(page, 'Visit Polar Coast')
  expect(assets).toHaveLength(0)
  await travel(page, 'Visit Coral Reef')
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: /Walk to Kite/ }).tap()
  await page.locator('#done').tap()
  await travel(page, 'Visit Polar Coast')
  await expect(page).toHaveTitle(/Polar Coast/)
  await travel(page, 'Visit Coral Reef')
  await expect(page.getByRole('button', { name: /Meet Kite/ })).toBeVisible()
  await travel(page, 'Visit African Savanna')
  await travel(page, 'Visit Coral Reef')
  await travel(page, 'Return to Tropical River')
  expect(new Set(assets).size).toBe(4)
  expect(await page.pageErrors()).toEqual([])
})
