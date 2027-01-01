import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/#river')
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

  test('hold to walk, stop on release or cancellation, and tap a path destination', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('#next')).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.river.explorer.scaleX)).toBeCloseTo(0.35)
    const client = await page.context().newCDPSession(page)
    const hold = async direction => {
      const box = await page.locator('#stick').boundingBox()
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart', touchPoints: [{ x: box.x + box.width * direction, y: box.y + box.height / 2 }],
      })
    }
    const release = async type => {
      await client.send('Input.dispatchTouchEvent', { type, touchPoints: [] })
      const stopped = await page.evaluate(() => window.river.explorer.x)
      await page.waitForFunction(() => !window.river.explorer.anims.isPlaying)
      expect(await page.evaluate(() => window.river.explorer.x)).toBe(stopped)
    }
    await hold(0.8)
    await page.waitForFunction(() => window.river.explorer.x > 300)
    await release('touchEnd')
    await hold(0.2)
    await page.waitForFunction(() => window.river.explorer.x < 215)
    await release('touchCancel')
    await page.touchscreen.tap(326, 687)
    await page.waitForFunction(() => window.river.explorer.x > 320)
  })

  test('compact phones keep feet clear of controls and stop a held walk on rotation', async ({ page }) => {
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height })
      await page.waitForFunction(w => window.river.scale.width === w, width)
    }
    for (const [width, height] of [[320, 568], [667, 375], [568, 320]]) {
      await resize(width, height)
      await expect.poll(() => page.locator('canvas').evaluate(canvas =>
        canvas.getBoundingClientRect().bottom)).toBeCloseTo(height)
      await expect.poll(() => page.evaluate(() => {
        const { explorer, cameras } = window.river
        const camera = cameras.main
        const feet = (explorer.y - camera.worldView.top) * camera.zoom
        return document.querySelector('#stick').getBoundingClientRect().top - feet
      })).toBeGreaterThan(3)
    }

    const right = await page.locator('#stick').boundingBox()
    const client = await page.context().newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: right.x + right.width * 0.8, y: right.y + right.height / 2 }],
    })
    await page.waitForFunction(() => window.river.explorer.x > 225)
    await resize(320, 568)
    await page.waitForFunction(() => !window.river.explorer.anims.isPlaying)
    const x = await page.evaluate(() => window.river.explorer.x)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await resize(568, 320)
    expect(await page.evaluate(() => window.river.explorer.x)).toBe(x)
    await page.getByTitle('Fern the Turtle').tap()
    await page.locator('#about').click({ timeout: 25000 })
    await page.getByLabel('Close profile').tap()
    expect(await page.evaluate(() => window.river.explorer.x)).toBe(410)
  })

  test('tablet lookouts keep a large joystick and a wider view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.waitForFunction(() => window.river.scale.width === 1280)
    await page.getByTitle('Pip the Otter').tap()
    await page.locator('#about').click({ timeout: 25000 })
    await page.getByLabel('Close profile').tap()
    expect((await page.locator('#stick').boundingBox()).width).toBeGreaterThan(120)
    await expect.poll(() => page.evaluate(() => window.river.cameras.main.zoom)).toBeCloseTo(1.25)
  })

  test('a held tablet joystick keeps the same stride on the last climb', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.getByTitle('Sky the Kingfisher').tap()
    await page.locator('#about').click({ timeout: 25000 })
    await page.getByLabel('Close profile').tap({ timeout: 15000 })
    await page.setViewportSize({ width: 1024, height: 768 })
    await page.waitForFunction(() => window.river.scale.width === 1024)
    const arrow = await page.locator('#stick').boundingBox()
    const client = await page.context().newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: arrow.x + arrow.width / 2, y: arrow.y + 10 }],
    })
    const longest = await page.evaluate(() => new Promise(resolve => {
      const { explorer } = window.river
      let x = explorer.x, y = explorer.y, max = 0
      const sample = () => {
        max = Math.max(max, Math.hypot(explorer.x - x, explorer.y - y))
        x = explorer.x
        y = explorer.y
        if (x < 1605) requestAnimationFrame(sample)
        else resolve(max)
      }
      sample()
    }))
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    // The game caps a frame at 50ms and walks at 240 world pixels per second.
    expect(longest).toBeLessThanOrEqual(12.001)
  })

  test('visit all three lookouts and return home', async ({ page }) => {
    await expect(page.locator('#stick')).toBeInViewport()
    await expect(page.locator('#prev')).toBeHidden()
    const names = ['Fern the Turtle', 'Pip the Otter', 'Sky the Kingfisher']
    const approaches = [410, 950, 1310]
    for (const [index, name] of names.entries()) {
      const marker = page.getByRole('button', { name: 'Visit ' + name })
      await marker.tap()
      await page.locator('#about').click({ timeout: 25000 })
      await expect(page.locator('#home')).toHaveText(name)
      await page.waitForFunction(({ index, x }) => {
        const { explorer, residents } = window.river
        return explorer.x === x && !explorer.anims.isPlaying && !residents[index].anims.isPlaying
      }, { index, x: approaches[index] })
      const card = page.locator('#profile')
      await expect(card).toBeVisible()
      await expect(card.locator('h2')).toHaveText(name.split(' ')[0])
      await expect(card.locator('footer a')).toHaveCount(2)
      await card.getByLabel('Close profile').tap()
      await expect(card).toBeHidden()
      expect(await page.evaluate(() => window.river.explorer.x)).toBe(approaches[index])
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

test('Space activates focused navigation and help buttons', async ({ page }) => {
  await page.locator('#help').press('Space')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByText('Got it').press('Space')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.locator('#next').press('Space')
  await expect(page.locator('#home')).toHaveText('Fern the Turtle')
})

test('reduced motion skips walking to path clicks and lookouts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.click(385, 562)
  await page.waitForFunction(() => window.river.destination > 490)
  expect(await page.evaluate(() => window.river.explorer.x)).toBeGreaterThan(490)
  await page.getByTitle('Sky the Kingfisher').click()
  expect(await page.evaluate(() => window.river.explorer.x)).toBe(1310)
  expect(await page.evaluate(() => window.river.explorer.anims.isPlaying)).toBe(false)
})

test('partially visible animals remain tappable at the viewport edge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => {
    const river = window.river
    river.explorer.x = river.destination = 650
  })
  const fern = page.getByTitle('Fern the Turtle')
  await expect.poll(() => fern.evaluate(button => parseFloat(button.style.left))).toBeLessThan(0)
  await expect(fern).toBeInViewport()
  const box = await fern.boundingBox()
  expect(box.x + box.width / 2).toBeLessThan(0)
  await page.mouse.click(10, box.y + box.height / 2)
  await expect(page.locator('#home')).toHaveText('Fern the Turtle')
})

test('Sky lands on the perch after a rapid return', async ({ page }) => {
  const landing = await page.evaluate(() => {
    const river = window.river
    const sky = river.residents[2]
    river.explorer.x = river.destination = 1276
    return sky.y
  })
  await page.waitForFunction(y => window.river.residents[2].y < y - 10, landing)
  await page.evaluate(() => {
    const river = window.river
    river.explorer.x = river.destination = 1236
  })
  await page.waitForFunction(() => window.river.nearby === -1)
  await page.evaluate(() => {
    const river = window.river
    river.explorer.x = river.destination = 1276
  })
  await page.waitForFunction(() => window.greetings.length === 2)
  await page.waitForFunction(() => !window.river.tweens.isTweening(window.river.residents[2]))
  expect(await page.evaluate(() => window.river.residents[2].y)).toBe(landing)
})

test('keyboard opens a profile and Escape keeps the explorer at the lookout', async ({ page }) => {
  await page.getByTitle('Fern the Turtle').press('Enter')
  await expect(page.locator('#discover')).toBeFocused({ timeout: 15000 })
  await page.keyboard.press('Tab')
  await expect(page.locator('#about')).toBeFocused()
  await page.keyboard.press('Enter')
  const card = page.getByRole('dialog', { name: 'Fern' })
  await expect(card).toBeVisible({ timeout: 15000 })
  await expect(card).toContainText('Yellow-spotted river turtle')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expect(card).toBeHidden()
  await expect(page.locator('#home')).toHaveText('Fern the Turtle')
  expect(await page.evaluate(() => window.river.destination)).toBe(410)
})

test('walking away cancels a pending visit', async ({ page }) => {
  await page.getByTitle('Sky the Kingfisher').click()
  await page.waitForFunction(() => window.river.explorer.x > 195)
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => window.river.explorer.x === 135)
  await page.keyboard.up('ArrowLeft')
  expect(await page.evaluate(() => window.river.pendingVisit)).toBeNull()
  await expect(page.locator('#profile')).toBeHidden()
})

test('profile stays open while the camera and animal targets resize', async ({ page }) => {
  const fern = page.getByTitle('Fern the Turtle')
  await fern.click()
  await page.locator('#about').click({ timeout: 25000 })
  const card = page.locator('#profile')
  await expect(card).toBeVisible({ timeout: 15000 })
  const oldWidth = await fern.evaluate(button => button.style.width)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => fern.evaluate(button => button.style.width)).not.toBe(oldWidth)
  await expect.poll(() => page.evaluate(() => window.river.cameras.main.zoom)).toBeCloseTo(844 / 941)
  await expect(card).toBeVisible()
  expect(await page.evaluate(() => window.river.explorer.x)).toBe(410)
})

test('profile waits for idle when returning within the same greeting radius', async ({ page }) => {
  await page.evaluate(() => {
    const river = window.river
    river.explorer.x = river.destination = 180
    river.nearby = 0 // Fern has already greeted the explorer on this visit.
  })
  await page.getByTitle('Fern the Turtle').click()
  await page.locator('#about').click({ timeout: 25000 })
  await expect(page.locator('#profile')).toBeVisible({ timeout: 15000 })
  expect(await page.evaluate(() => window.greetings)).toEqual([])
  expect(await page.evaluate(() => window.river.explorer.anims.isPlaying)).toBe(false)
})

test('arrows in help leave a pending animal visit intact', async ({ page }) => {
  await page.getByTitle('Pip the Otter').click()
  await page.locator('#help').click()
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => window.river.keys.LEFT.isDown && !window.river.explorer.anims.isPlaying)
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  await page.keyboard.up('ArrowLeft')
  expect(await page.evaluate(() => window.river.pendingVisit)).toBe(1)
  await page.getByText('Got it').click()
  await page.locator('#about').click({ timeout: 25000 })
  await expect(page.getByRole('dialog', { name: 'Pip' })).toBeVisible({ timeout: 15000 })
})

test.describe('Animal discoveries', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' })

  for (const [animal, answer, guess] of [
    ['Fern the Turtle', 'Sideways', 'Straight back'],
    ['Pip the Otter', 'My paws', 'My ears'],
    ['Sky the Kingfisher', 'A bank tunnel', 'A treetop'],
  ]) {
    test(animal + ' offers five facts, a hint and a fresh visit', async ({ page }) => {
      const card = page.locator('#profile')
      const marker = page.getByTitle(animal)
      await marker.tap()
      await page.locator('#about').click({ timeout: 25000 })
      await expect(card).toBeVisible({ timeout: 12000 })
      await page.setViewportSize({ width: 390, height: 844 })
      const fact = card.locator('#fact')
      await expect(card.getByLabel('Previous fact')).toBeDisabled()
      const seen = new Set()
      for (let i = 0; i < 5; i++) {
        seen.add(await fact.innerText())
        if (i < 4) await card.getByLabel('Next fact').tap()
      }
      expect(seen.size).toBe(5)
      await expect(card.getByLabel('Next fact')).toBeDisabled()
      await expect(card.locator('#counter')).toHaveText('5 of 5')
      // Leave on a middle fact so resetting to the first on reopen would fail.
      await card.getByLabel('Previous fact').tap()
      await expect(card.locator('#counter')).toHaveText('4 of 5')
      await expect(card.getByRole('status')).toHaveCount(1)
      await card.getByRole('button', { name: guess }).tap()
      await expect(card.getByRole('status')).toContainText('Try again')
      await card.getByRole('button', { name: answer }).tap()
      await expect(card.getByRole('status')).toContainText('You got it')
      await expect(card.locator('.confetti')).toHaveCount(0)
      await card.locator('summary').tap()
      await expect(card.locator('#wild')).toBeVisible()
      const map = card.locator('#range-map svg')
      await expect(map).toHaveAccessibleName(new RegExp(await card.locator('#common').innerText()))
      await expect.poll(() => map.locator('#geography > use').evaluate(land => land.getBBox().width)).toBeGreaterThan(350)
      await expect(card.locator('#region')).toHaveAttribute('d', /^M/)
      await expect(card.locator('figcaption')).toHaveText('Approximate native range')
      expect((await map.boundingBox()).width).toBeGreaterThan(260)
      expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      await card.getByLabel('Close profile').tap()
      await marker.tap()
      await page.locator('#about').click({ timeout: 25000 })
      await expect(card).toBeVisible()
      await expect(card.locator('#counter')).toHaveText('5 of 5')
      await expect(fact).toHaveText([...seen][4])
      await expect(card.locator('#feedback')).toBeEmpty()
      await expect(card.locator('#wild')).toBeHidden()
    })
  }
})

test('answers use distinct feedback and celebrate a correct choice', async ({ page }) => {
  await page.getByTitle('Fern the Turtle').click()
  await page.locator('#about').click({ timeout: 25000 })
  const card = page.locator('#profile')
  await expect(card).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(card.locator('#counter')).toHaveText('1 of 5')
  await page.keyboard.press('ArrowRight')
  await expect(card.locator('#counter')).toHaveText('2 of 5')
  await card.getByText('Straight back').click()
  await expect(card.getByText('Straight back')).toHaveAttribute('data-result', 'hint')
  await card.getByText('Sideways', { exact: true }).click()
  await expect(card.locator('[data-result=correct]')).toHaveText('Sideways')
  await expect(card.locator('.confetti').first()).toBeAttached()
  await expect(card.locator('.confetti')).toHaveCount(0)
})

test('Pip’s quiz celebration stays inside a compact phone profile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByTitle('Pip the Otter').click()
  await page.locator('#about').click({ timeout: 25000 })
  const card = page.locator('#profile')
  await expect(card).toBeVisible({ timeout: 15000 })
  await page.setViewportSize({ width: 320, height: 568 })
  const overflow = await card.getByText('My paws', { exact: true }).evaluate(answer => {
    const dialog = answer.closest('dialog')
    answer.click()
    const bursts = dialog.querySelectorAll('.confetti')
    if (!bursts.length) throw new Error('Expected confetti')
    for (const bit of bursts) {
      const [animation] = bit.getAnimations()
      animation.pause()
      animation.currentTime = Number(animation.effect.getTiming().duration) * 0.95
    }
    return dialog.scrollWidth - dialog.clientWidth
  })
  expect(overflow).toBe(0)
})
