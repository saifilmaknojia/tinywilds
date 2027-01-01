import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 1280, height: 800 } })

async function travel(page, savanna) {
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: savanna ? 'Visit African Savanna' : 'Return to Tropical River' }).tap()
  await expect(page.locator('#guide')).toBeHidden()
  await expect.poll(() => page.evaluate(() => window.river.savanna)).toBe(savanna)
  await expect.poll(() => page.evaluate(() => window.river.landscape.frame.width)).toBe(1672)
}

test('habitats load on demand and remember both trails and the bridge loop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const files = []
  page.on('request', r => { if (/\/(savanna|plains)\.webp/.test(r.url())) files.push(r.url()) })
  await page.goto('/#river')
  const x = () => page.evaluate(() => window.river.explorer.x)
  await page.getByTitle('Pip the Otter').tap()
  await page.locator('#done').tap()
  expect(files).toHaveLength(0)
  await travel(page, true)
  await page.locator('#grasslands').tap()
  expect(files.length).toBeGreaterThan(0)
  await expect(page.locator('#cross')).toHaveText('Waterhole Trail')
  await page.getByTitle('Doti the Zebra').tap()
  await page.locator('#done').tap()
  await travel(page, false)
  expect(await x()).toBe(950)
  await page.locator('#cross').tap()
  await page.locator('#upper').press('Enter')
  await expect(page.locator('#boop')).toHaveAccessibleName(/Bean/)
  await travel(page, true)
  expect(await x()).toBe(1280)
  await travel(page, false)
  await expect(page.locator('#boop')).toHaveAccessibleName(/Bean/)
  await page.locator('#back').tap()
  expect(await x()).toBe(950)
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => window.river.explorer.x < 880)
  await page.keyboard.up('ArrowLeft')
  const betweenStops = await x()
  await travel(page, true)
  await travel(page, false)
  expect(await x()).toBe(betweenStops)
  expect(await page.pageErrors()).toEqual([])
})

test('all three map visits offer discoveries, native ranges, sources and a quiz', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 720 })
  await page.goto('/#river')
  await travel(page, true)
  await page.locator('#grasslands').tap()
  for (const [name, species, answer, range] of [
    ['Zuri', 'Reticulated giraffe', 'With my tongue', 'Kenya'],
    ['Tembo', 'African savanna elephant', 'My ears', 'Sahara'],
    ['Doti', 'Plains zebra', 'Stripe patterns', 'Ethiopia'],
  ]) {
    await page.locator('#zoo-map').tap()
    await expect(page.locator('#area')).toHaveText('African Savanna')
    await expect(page.locator('#park button:visible')).toHaveCount(3)
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toHaveAccessibleName(name + ' activities')
    await page.locator('#discover').tap()
    await expect(page.locator('#friend')).toHaveText(name)
    await page.locator('#read').tap()
    await expect(page.locator('#common')).toHaveText(species)
    await page.getByRole('button', { name: answer, exact: true }).tap()
    await expect(page.locator('#feedback')).toContainText('You got it!')
    await page.locator('summary').tap()
    await expect(page.locator('#wild')).toContainText(range)
    await expect(page.locator('#profile footer a')).toHaveCount(2)
    await page.getByLabel('Close profile').tap()
  }
  expect(await page.pageErrors()).toEqual([])
})

test('the savanna walk greets each animal and continues onto the waterhole loop', async ({ page }) => {
  await page.goto('/#river')
  await travel(page, true)
  await page.locator('#grasslands').tap()
  await page.evaluate(() => {
    window.greetings = []
    for (const sprite of window.river.residents) sprite.on('animationstart', a => window.greetings.push(a.key))
  })
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.explorer.x === 1605)
  await expect(page.locator('body')).toHaveClass(/bridges/, { timeout: 6000 })
  await page.keyboard.up('ArrowRight')
  expect(await page.evaluate(() => window.greetings)).toEqual(['giraffe', 'elephant', 'zebra'])
  await page.locator('main').getByRole('button', { name: /Grasslands/ }).tap()
  await page.getByTitle('Doti the Zebra').tap()
  await expect(page.locator('#actions')).toBeVisible({ timeout: 12000 })
  await page.keyboard.down('a')
  await expect(page.locator('#actions')).toBeHidden()
  await page.keyboard.up('a')
  expect(await page.pageErrors()).toEqual([])
})

test('failed habitat downloads keep the river playable and allow retry', async ({ page }) => {
  await page.route('**/plains.webp', route => route.abort())
  await page.goto('/#river')
  await page.locator('#zoo-map').click()
  await page.locator('#travel').press('Enter')
  await expect(page.locator('#travel-status')).toContainText('retry')
  await page.unroute('**/plains.webp')
  await expect(page.locator('#travel')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.locator('#grasslands').click()
  await expect(page.getByTitle('Zuri the Giraffe')).toBeVisible()
})

test('a short screen can close the map and resume a pending download', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 250 })
  let downloads = 0
  let release
  const pending = new Promise(resolve => { release = resolve })
  await page.route('**/plains.webp', async route => {
    downloads++
    await pending
    await route.continue()
  }, { times: 1 })
  await page.goto('/#river')
  const map = page.locator('#zoo-map')
  const trip = page.locator('#travel')
  const close = page.getByRole('button', { name: 'Close map' })
  await map.tap()
  const box = await close.boundingBox()
  expect(box.y + box.height).toBeLessThanOrEqual((await trip.boundingBox()).y)
  await trip.tap()
  await expect.poll(() => downloads).toBe(1)
  await close.tap()
  await map.tap()
  await expect(trip).toBeEnabled()
  await trip.tap()
  await expect(trip).toBeDisabled()
  release()
  await expect(page.locator('#guide')).toBeHidden()
  await expect(page).toHaveTitle(/African Savanna/)
  await expect(page.getByRole('heading', { level: 1, name: 'Tiny Wilds' })).toHaveCount(1)
  await page.locator('#grasslands').tap()
  const zuri = page.getByTitle('Zuri the Giraffe')
  await zuri.tap()
  await expect(page.locator('#actions')).toBeVisible({ timeout: 12000 })
  expect((await zuri.boundingBox()).y).toBeGreaterThanOrEqual(0)
})

test('reduced motion shows the savanna discovery prompt without a greeting', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  await travel(page, true)
  await page.locator('#grasslands').tap()
  await page.evaluate(() => {
    window.greetings = []
    window.river.residents[0].on('animationstart', a => window.greetings.push(a.key))
  })
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => window.river.nearby === 0)
  await page.keyboard.up('ArrowRight')
  expect(await page.evaluate(() => window.greetings)).toEqual([])
  await expect(page.locator('#boop')).toHaveAccessibleName(/Zuri/)
})

test('a stalled savanna download times out and allows another trip', async ({ page }) => {
  let release
  const stalled = new Promise(resolve => { release = resolve })
  await page.route('**/savanna.webp', async route => {
    await stalled
    await route.abort()
  }, { times: 1 })
  await page.goto('/#river')
  await page.locator('#zoo-map').tap()
  await page.locator('#travel').tap()
  try {
    await expect(page.locator('#travel-status')).toContainText('retry', { timeout: 30000 })
  } finally {
    release()
  }
  await page.locator('#travel').tap()
  await expect(page).toHaveTitle(/African Savanna/)
})

test('Waterhole Trail and Twin Bridges remember independent walking positions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  const map = page.locator('#zoo-map')
  const position = () => page.evaluate(() => window.river.bridges.position)
  await page.locator('#cross').tap()
  await page.locator('#upper').press('Enter')
  await expect.poll(position).toEqual({ x: 531, y: 185 })
  await travel(page, true)
  await expect(page.locator('#fork')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Meet Mango the Toucan' })).toBeHidden()
  for (const [name, x, y] of [['Baobab Bend', 351, 264], ['Lion’s Rock', 1220, 253], ['Watering Hole', 772, 678]]) {
    await map.tap()
    await expect(page.locator('#area')).toHaveText('Waterhole Trail')
    await page.locator('#park').getByRole('button', { name, exact: true }).tap()
    await expect.poll(position).toEqual({ x, y })
  }
  await travel(page, false)
  await expect.poll(position).toEqual({ x: 531, y: 185 })
  await travel(page, true)
  await expect.poll(position).toEqual({ x: 772, y: 678 })
  await page.keyboard.press('Escape')
  await expect(page.locator('#cross')).toHaveText('Waterhole Trail')
  expect(await page.pageErrors()).toEqual([])
})

for (const [width, height] of [[640, 250], [844, 390]]) {
  test(`landscape phones show the marker and close button at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#river')
    await travel(page, true)
    await page.locator('#zoo-map').tap()
    await expect(page.locator('#here')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Close map' })).toBeInViewport({ ratio: 1 })
    await page.locator('#spot-0').tap()
    await page.locator('#zoo-map').tap()
    await expect(page.locator('#here')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Close map' })).toBeInViewport({ ratio: 1 })
  })
}

test('all six Waterhole residents offer discoveries, profiles and quizzes on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  await travel(page, true)
  for (const [name, species, answer] of [
    ['Rafi', 'Lion', 'A pride'], ['Bibi', 'Common hippopotamus', 'To breathe air'],
    ['Kito', 'White rhinoceros', 'Grass'], ['Tamu', 'Common warthog', 'I kneel'],
    ['Zola', 'Secretarybird', 'Walking'], ['Lumi', 'Bat-eared fox', 'Termites'],
  ]) {
    await page.locator('#zoo-map').tap()
    await page.getByRole('button', { name: new RegExp('Walk to ' + name) }).tap()
    await expect(page.locator('#actions')).toHaveAccessibleName(name + ' activities')
    await expect(page.getByRole('button', { name: new RegExp('Meet ' + name) })).toBeInViewport()
    await page.locator('#discover').tap()
    await expect(page.locator('#friend')).toHaveText(name)
    await page.locator('#read').tap()
    await expect(page.locator('#common')).toHaveText(species)
    await page.getByRole('button', { name: answer, exact: true }).tap()
    await expect(page.locator('#feedback')).toContainText('You got it!')
    await page.locator('summary').tap()
    await expect(page.locator('#region')).toHaveAttribute('d', /^M/)
    await page.getByLabel('Close profile').tap()
  }
  await travel(page, false)
  await page.locator('#cross').tap()
  await expect(page.locator('#wildlife button:visible')).not.toHaveCount(0)
  await expect(page.getByRole('button', { name: /Meet Lumi/ })).toBeHidden()
  expect(await page.pageErrors()).toEqual([])
})

test('a Waterhole animal can be tapped again for a new reaction and left on foot', async ({ page }) => {
  await page.goto('/#river')
  await travel(page, true)
  const marker = page.getByRole('button', { name: /Meet Tamu/ })
  await marker.tap()
  await expect(page.locator('#actions')).toHaveAccessibleName('Tamu activities', { timeout: 15000 })
  const action = () => page.evaluate(() => window.river.bridges.wildlife.action)
  const first = await action()
  await marker.tap()
  expect(await action()).not.toBe(first)
  await page.keyboard.down('ArrowDown')
  await expect.poll(action).toBeUndefined()
  await page.keyboard.up('ArrowDown')
  expect(await page.pageErrors()).toEqual([])
})

test('Savanna starts at a three-way fork and the range map switches scale', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#river')
  await travel(page, true)
  await expect(page.locator('#fork button')).toHaveCount(3)
  await page.locator('#deck').tap()
  await expect.poll(() => page.evaluate(() => window.river.bridges.position)).toEqual({ x: 772, y: 678 })
  await page.locator('#zoo-map').tap()
  await page.getByRole('button', { name: /Walk to Rafi/ }).tap()
  await page.locator('#about').tap()
  await page.locator('summary').tap()
  await expect(page.locator('#range-place')).toHaveText('Africa & India')
  await expect(page.locator('#continents')).toBeVisible()
  await page.getByRole('button', { name: 'Zoom in' }).tap()
  await expect(page.locator('#continents')).toBeHidden()
  await page.getByRole('button', { name: 'World map' }).tap()
  await expect(page.locator('#continents')).toBeVisible()
})
