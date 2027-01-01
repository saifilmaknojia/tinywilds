import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 720 }, reducedMotion: 'reduce' })

async function travel(page, label) {
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: label }).tap()
  await expect(page.locator('#guide')).toBeHidden()
}

test('all eight coastal stops have discoveries, profiles, maps and quizzes', async ({ page }) => {
  await page.goto('/#river')
  await travel(page, 'Visit Polar Coast')
  let previousX = 0
  for (const [name, species, answer] of [
    ['Pogo', 'Emperor penguin', 'On his feet'],
    ['Flurry', 'Snow petrel', 'Between rocks'],
    ['Echo', 'Orca', 'Dolphins'],
    ['Gale', 'Wandering albatross', 'Ocean winds'],
    ['Cove', 'Humpback whale', 'Baleen'],
    ['Dot', 'Antarctic krill', 'With my legs'],
    ['Finn', 'Antarctic toothfish', 'Antifreeze proteins'],
    ['Pebble', 'Weddell seal', 'My teeth'],
  ]) {
    await page.locator('#zoo-map').tap()
    await expect(page.locator('#area')).toHaveText('Polar Coast')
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
    await expect(page.locator('#profile footer a').first()).toHaveAttribute('href', /^https:/)
    await page.getByLabel('Close profile').tap()
  }
  expect(await page.pageErrors()).toEqual([])
})

test('walk the deck, return to both loops and remember the coast', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/#river')
  await page.locator('#cross').tap()
  await page.locator('#upper').press('Enter')
  await expect(page.locator('#boop')).toHaveAccessibleName(/Bean/)
  await travel(page, 'Visit Polar Coast')
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.polar.x > 1010)
  await page.keyboard.up('ArrowRight')
  await page.getByRole('button', { name: /Meet Echo/ }).tap()
  await page.locator('#done').tap()
  await travel(page, 'Return to Tropical River')
  await expect(page.locator('#boop')).toHaveAccessibleName(/Bean/)
  await travel(page, 'Visit Polar Coast')
  await expect(page.locator('#boop')).toHaveAccessibleName(/Echo/)
  await travel(page, 'Visit African Savanna')
  await expect(page.locator('#fork')).toBeVisible()
  await travel(page, 'Visit Polar Coast')
  await travel(page, 'Visit African Savanna')
  await expect(page.locator('#fork')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('coast artwork loads on demand and retries a failed sheet', async ({ page }) => {
  let requests = 0
  await page.route('**/ocean.webp', route => ++requests === 1 ? route.abort() : route.continue())
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  expect(requests).toBe(0)
  await page.locator('#polar-travel').tap()
  await expect(page.locator('#travel-status')).toContainText('retry')
  await page.locator('#polar-travel').tap()
  await expect(page).toHaveTitle(/Polar Coast/)
  expect(requests).toBe(2)
})

test('compact landscape keeps the map and prompt clear of nearby animals', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 250 })
  await page.goto('/#river')
  await travel(page, 'Visit Polar Coast')
  const prompt = page.locator('#boop')
  await expect(prompt).toHaveAccessibleName(/Pogo/)
  const bubble = await prompt.boundingBox()
  const petrel = await page.getByRole('button', { name: /Meet Flurry/ }).boundingBox()
  expect(bubble.x + bubble.width).toBeLessThan(petrel.x)
  const flurry = page.getByRole('button', { name: /Meet Flurry/ })
  await flurry.tap()
  await page.locator('#done').tap()
  await expect(prompt).toHaveAccessibleName(/Flurry/)
  await expect.poll(async () => {
    const bird = await flurry.boundingBox()
    const cloud = await prompt.boundingBox()
    return cloud.x >= bird.x + bird.width || cloud.x + cloud.width <= bird.x ||
      cloud.y + cloud.height <= bird.y
  }).toBe(true)
  await page.locator('#zoo-map').tap()
  await expect(page.locator('#here')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Close map' })).toBeInViewport({ ratio: 1 })
})

for (const [width, height] of [[320, 568], [2560, 300]]) {
  test(`coastal activities keep the explorer above controls at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#river')
    await travel(page, 'Visit Polar Coast')
    await page.getByRole('button', { name: /Meet Pogo/ }).tap()
    await expect(page.locator('#actions')).toBeVisible()
    await expect.poll(() => page.evaluate(() => {
      const { cameras, polar } = window.river
      const camera = cameras.main
      const feet = (polar.player.y - camera.worldView.top) * camera.zoom
      return feet > 0 && feet < document.querySelector('#actions').getBoundingClientRect().top
    })).toBe(true)
  })
}

test('Flurry stays visible and opens Play & Learn on a short landscape phone', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 240 })
  await page.goto('/#river')
  await travel(page, 'Visit Polar Coast')
  const bird = page.getByRole('button', { name: /Meet Flurry/ })
  await bird.tap()
  await expect(page.locator('#actions')).toBeVisible()
  await expect(bird).toBeInViewport({ ratio: 1 })
  await expect.poll(() => page.evaluate(() => {
    const camera = window.river.cameras.main
    const feet = (window.river.polar.player.y - camera.worldView.top) * camera.zoom
    return feet < document.querySelector('#actions').getBoundingClientRect().top
  })).toBe(true)
  await page.locator('#discover').tap()
  await expect(page.locator('#friend')).toHaveText('Flurry')
  await expect(page.locator('#discovery')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
})

test('the panorama edges cover wide windows when a bird visit resizes', async ({ page }) => {
  await page.goto('/#river')
  await travel(page, 'Visit Polar Coast')
  for (const name of ['Flurry', 'Gale']) {
    await page.setViewportSize({ width: 844, height: 390 })
    await page.locator('#zoo-map').tap()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toBeVisible()
    await page.setViewportSize({ width: 2560, height: 240 })
    await expect.poll(() => page.evaluate(() => {
      const { polar, cameras } = window.river
      const { left, right } = cameras.main.worldView
      return cameras.main.width === 2560 && left < 0 &&
        polar.edges.every(edge => edge.x < 0 ? edge.x <= left : edge.x + edge.displayWidth >= right)
    })).toBe(true)
    await expect(page.getByRole('button', { name: new RegExp('Meet ' + name) })).toBeInViewport({ ratio: 1 })
    await page.locator('#done').tap()
  }
})
