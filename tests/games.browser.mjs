// Uses an existing Playwright installation; no project dependency is added.
// PLAYWRIGHT_MODULE=/path/to/playwright node tests/games.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium, firefox, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const url = process.env.GAMES_URL || 'http://127.0.0.1:5173/games'
const options = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}
const names = ['Coffee Catcher', 'Constellation Memory', 'Bug Hunt', 'Packet Router', 'Pixel Detective', 'Tiny Ecosystem', 'Incident Simulator']
for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
  let browser
  try { browser = await type.launch(engine === 'chromium' ? options : {}) } catch (e) { console.log(`${engine}: UNAVAILABLE: ${e.message.split('\n')[0]}`); continue }
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', hasTouch: true })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const requests = []
    page.on('request', req => requests.push(req.url()))
    await page.addInitScript(() => {
      window.activeIntervals = new Set()
      const set = window.setInterval.bind(window), clear = window.clearInterval.bind(window)
      window.setInterval = (...args) => { const id = set(...args); window.activeIntervals.add(id); return id }
      window.clearInterval = id => { window.activeIntervals.delete(id); clear(id) }
    })
    await page.goto(url)
    const nav = page.getByRole('navigation', { name: 'Games collection' })
    const select = async name => { if (!(await nav.isVisible())) await page.getByRole('button', { name: 'Browse games', exact: true }).click(); await nav.getByRole('button', { name, exact: true }).click(); await page.getByRole('heading', { name, exact: true }).waitFor() }
    await page.getByRole('heading', { name: 'Coffee Catcher', exact: true }).waitFor()
    const baselineIntervals = await page.evaluate(() => window.activeIntervals.size)
    await page.getByRole('button', { name: 'Browse games', exact: true }).click()
    assert.equal(await nav.getByRole('button').count(), 7)
    await page.getByRole('button', { name: 'Hide games', exact: true }).click()
    assert.ok(!requests.some(r => /PacketRouter|PixelDetective|TinyEcosystem|IncidentSimulator|BugHunt|ConstellationMemory/.test(r)))
    console.log(`${engine}: checking router`)
    await select('Packet Router')
    await page.getByRole('button', { name: 'Send packet', exact: true }).click()
    assert.match(await page.getByRole('status').innerText(), /Blocked/)
    // Solve each level using only the exposed connection labels and keyboard activation.
    const { paths, solution } = await import('../src/components/games/routerLogic.ts')
    for (let level = 0; level < 6; level++) {
      await page.getByLabel('Puzzle', { exact: true }).selectOption(String(level))
      const cells = page.locator('.router-grid button')
      const solved = solution(paths[level])
      for (let i = 0; i < 25; i++) {
        const desired = ['north','east','south','west'].filter((_, d) => solved[i] & (1 << d)).join(' and ')
        for (let n = 0; n < 4; n++) {
          if ((await cells.nth(i).getAttribute('aria-label')).includes(`connections ${desired}.`)) break
          await cells.nth(i).focus(); await page.keyboard.press('Space')
        }
      }
      await page.getByRole('button', { name: 'Send packet', exact: true }).click()
      assert.match(await page.getByRole('status').innerText(), /Delivered/)
      await page.getByRole('button', { name: 'Reset puzzle' }).click()
      assert.match(await page.getByRole('status').innerText(), /No timer/)
    }
    console.log(`${engine}: checking pixels`)
    await select('Pixel Detective')
    await page.getByLabel('Pattern mode', { exact: false }).check()
    await page.getByRole('button', { name: 'Start detective' }).click()
    await page.getByRole('button', { name: /circle/ }).first().click()
    assert.match(await page.getByRole('status').innerText(), /Try another/)
    for (let n = 0; n < 10; n++) await page.getByRole('button', { name: /diamond/ }).tap()
    assert.match(await page.getByRole('status').innerText(), /All ten found/)
    assert.match(await page.locator('.activity').innerText(), /Best: 10/)
    await page.getByLabel('30-second challenge').check()
    assert.match(await page.locator('.activity').innerText(), /Best: 0/)
    await page.getByRole('button', { name: 'Play again', exact: true }).click()
    await page.waitForTimeout(1100)
    assert.match(await page.locator('.activity').innerText(), /29s remaining/)
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')) })
    await page.waitForTimeout(1200)
    assert.match(await page.locator('.activity').innerText(), /29s remaining/)
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')) })
    console.log(`${engine}: checking garden`)
    await select('Tiny Ecosystem')
    assert.equal(await page.evaluate(() => window.activeIntervals.size), baselineIntervals)
    await page.getByRole('button', { name: 'Reset garden', exact: true }).click()
    let first = page.locator('.garden-grid button').first()
    await first.tap()
    await page.getByRole('button', { name: 'Water', exact: true }).click()
    await first.focus(); await page.keyboard.press('Enter')
    assert.match(await first.getAttribute('aria-label'), /Sprout/)
    await page.getByLabel('Gentle rain').check()
    await page.getByRole('button', { name: 'Pause garden', exact: true }).click()
    await page.waitForTimeout(3100)
    assert.match(await first.getAttribute('aria-label'), /Sprout/)
    await page.getByRole('button', { name: 'Resume garden', exact: true }).click()
    await page.waitForTimeout(3100)
    assert.match(await first.getAttribute('aria-label'), /Leafy plant/)
    console.log(`${engine}: checking incidents`)
    await select('Incident Simulator')
    assert.equal(await page.evaluate(() => window.activeIntervals.size), baselineIntervals)
    for (let scenario = 0; scenario < 3; scenario++) {
      await page.getByLabel('Scenario', { exact: true }).selectOption(String(scenario))
      for (let step = 0; step < 5; step++) await page.locator('.incident-choices button').first().click()
      assert.match(await page.getByRole('status').innerText(), /Steady recovery/)
      await page.getByRole('button', { name: 'Replay scenario' }).click()
      assert.match(await page.locator('.incident-metrics').innerText(), /45%/)
    }
    await select('Tiny Ecosystem')
    assert.match(await page.locator('.garden-grid button').first().getAttribute('aria-label'), /Leafy plant/)
    await page.reload(); await select('Tiny Ecosystem')
    assert.match(await page.locator('.garden-grid button').first().getAttribute('aria-label'), /Leafy plant/)
    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      for (const name of names.slice(3)) {
        await select(name)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} overflows at ${width}`)
        const small = await page.locator('.activity button, .activity select').evaluateAll(nodes => nodes.filter(n => { const r = n.getBoundingClientRect(); return r.width < 44 || r.height < 44 }).map(n => n.textContent))
        assert.deepEqual(small, [], `Small targets in ${name} at ${width}`)
      }
    }
    // Theme variables use the site's persisted theme preference.
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => { localStorage.setItem('theme', t) }, theme)
      await page.reload(); await select('Packet Router')
      await page.screenshot({ path: `/tmp/games-${engine}-${theme}.png`, fullPage: true })
    }
    // Disable storage: garden must survive activity switches through memory fallback.
    await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage unavailable') } }) })
    await page.reload(); await select('Tiny Ecosystem')
    first = page.locator('.garden-grid button').first()
    await first.click()
    await select('Packet Router'); await select('Tiny Ecosystem')
    assert.match(await first.getAttribute('aria-label'), /Seed/)
    assert.deepEqual(errors, [])
    // Run a timed game to expiry using the browser clock rather than a real 30s wait.
    const timingPage = await context.newPage()
    await timingPage.clock.install()
    await timingPage.goto(url)
    await timingPage.getByRole('button', { name: 'Browse games', exact: true }).click()
    await timingPage.getByRole('navigation', { name: 'Games collection' }).getByRole('button', { name: 'Pixel Detective', exact: true }).click()
    await timingPage.getByLabel('30-second challenge').check()
    await timingPage.getByRole('button', { name: 'Start detective' }).click()
    for (let second = 0; second < 31; second++) await timingPage.clock.runFor(1000)
    assert.match(await timingPage.getByRole('status').innerText(), /Time is up/)
    await timingPage.close()
    const recoveryContext = await browser.newContext()
    const recoveryPage = await recoveryContext.newPage()
    let failedOnce = false
    await recoveryPage.route('**/games/PacketRouter*', route => {
      if (!failedOnce) { failedOnce = true; return route.abort() }
      return route.continue()
    })
    await recoveryPage.goto(url)
    await recoveryPage.getByRole('button', { name: 'Browse games', exact: true }).click()
    await recoveryPage.getByRole('navigation', { name: 'Games collection' }).getByRole('button', { name: 'Packet Router', exact: true }).click()
    await recoveryPage.getByRole('alert').waitFor()
    await recoveryPage.getByRole('button', { name: 'Retry loading' }).click()
    await recoveryPage.getByRole('heading', { name: 'Packet Router', exact: true }).waitFor()
    await recoveryContext.close()
    await context.close()
    console.log(`${engine}: PASS — puzzles, pixel progression/pattern/timing, garden storage/rain/pause, scenarios/replay, lazy loading, timer cleanup, touch/keyboard, themes and 375/768/1280px layouts`)
  } finally { await browser.close() }
}
