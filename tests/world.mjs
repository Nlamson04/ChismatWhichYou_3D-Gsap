import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = (process.env.SITE || 'http://127.0.0.1:4196/') + '?qa'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
const report = {
  browser: browser.version(),
  passed: [],
  failed: [],
  errors: [],
  requests: [],
  anchors: [],
  cycles: [],
}
let p
const sample = () =>
  p.evaluate(() => ({
    ...journeyQA(),
    y: scrollY,
    spacers: document.querySelectorAll('.pin-spacer').length,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }))
const sleep = (ms) => p.waitForTimeout(ms)
async function stage(name, fn) {
  try {
    await fn()
    report.passed.push(name)
    console.log('OK', name)
  } catch (e) {
    console.error(name, String(e).slice(0, 400))
    report.failed.push([name, e.stack, await sample().catch(() => null)])
    await p.screenshot({ path: 'reports/world-' + name + '.jpg' }).catch(() => {})
    await p.keyboard.press('Escape').catch(() => {})
  }
}
async function open(options = {}, fallback = false) {
  if (p) await p.context().close()
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
  p = await context.newPage()
  p.setDefaultTimeout(8500)
  p.on('pageerror', (e) => report.errors.push(e.message))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) && !fallback) report.errors.push(m.text().slice(0, 300))
  })
  p.on('response', (r) => {
    if (!fallback && r.status() >= 400) report.requests.push(r.url())
  })
}
const ready = async () => {
  await p.waitForFunction(() => window.journeyQA?.().world?.shown)
  await p.evaluate(() => document.fonts.ready)
  await sleep(450)
}
async function seek(to) {
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), to)
  await p.waitForFunction(
    (y) =>
      Math.abs(scrollY - y) < 1.2 && Math.abs(journeyQA().state.progress * journeyQA().max - scrollY) < 0.2,
    to,
  )
  return sample()
}
async function reset() {
  await p.goto(base)
  await ready()
  await seek(0)
}
const pose = (s) =>
  [...s.world.position, ...s.world.target, s.world.fov, s.world.pose, s.world.train, s.state.local].map(
    (n) => +n.toFixed(5),
  )
try {
  await open()
  await reset()
  await stage('route', async () => {
    const a = await sample()
    assert(a.lenis && a.world.model && a.spacers === 2)
    assert.equal(await p.locator('canvas#village').count(), 1)
    report.anchors = a.anchors
    const coords = Array.from({ length: 85 }, (_, i) => Math.round((a.max * i) / 84))
    const seen = []
    let maxJump = 0
    for (const y of coords) {
      const s = await seek(y)
      if (seen.length)
        maxJump = Math.max(maxJump, Math.hypot(...s.world.position.map((a, i) => a - seen.at(-1)[i])))
      seen.push(pose(s))
      assert.equal(s.spacers, 2)
      assert.equal(s.overflow, 0)
      assert(Math.abs(s.scroll - y) < 2)
      await sleep(37)
    }
    for (const y of coords.toReversed()) {
      const s = await seek(y)
      assert.deepEqual(pose(s), seen.pop())
      await sleep(23)
    }
    report.reverse = { samples: coords.length * 2, maxJump }
    assert(maxJump < 6)
  })
  await stage('reload', async () => {
    const state = await sample()
    const mid = await seek(Math.round(state.max * 0.472))
    await p.reload()
    await ready()
    const after = await sample()
    report.reload = [mid.y, after.y]
    assert(Math.abs(mid.y - after.y) < 3)
    assert.deepEqual(pose(after), pose(mid))
  })
  await stage('navigation', async () => {
    for (const i of [1, 2, 3, 4, 5, 6, 7, 0]) {
      await p.locator('#settings').click()
      await p.locator('#route a').nth(i).click()
      await p.waitForFunction((i) => Math.abs(scrollY - journeyQA().anchors[i]) < 2, i)
      await p.waitForFunction(
        (i) => document.querySelectorAll('#route a')[i].getAttribute('aria-current') === 'step',
        i,
      )
      assert.equal(await p.locator('#tools:visible').count(), 0)
      if (i === 1) {
        await p.locator('#journal-open').click()
        await p.locator('#journal[open]').waitFor()
        assert((await p.locator('#journal').innerText()).includes('25/12/2026'))
        await p.keyboard.press('Escape')
        await sleep(160)
      }
    }
  })
  await stage('resize', async () => {
    await p.mouse.wheel(0, 4700)
    await sleep(150)
    const before = await sample()
    for (const width of [760, 1280, 740, 1440]) {
      await p.setViewportSize({ width, height: width < 800 ? 844 : 900 })
      await sleep(735)
      const a = await sample()
      report.cycles.push([width, a.y, a.state.id, a.triggers, a.spacers, a.world.geometries])
      assert.equal(a.spacers, width < 800 ? 0 : 2)
      assert.equal(a.lenis, width >= 981)
      assert.equal(a.overflow, 0)
    }
    assert.equal(before.triggers, (await sample()).triggers)
  })
  // Tab backgrounding is exercised separately without Playwright focus emulation.
  await stage('hit', async () => {
    const a = await sample()
    for (const [id, index] of [
      ['star', 5],
      ['gift', 6],
    ]) {
      const s = await seek(a.anchors[index])
      const [x, y] = s.world.screen[id]
      if (index === 5) {
        const r = await p.locator('#star').boundingBox()
        assert(Math.abs(x - r.x - r.width / 2) < 3 && Math.abs(y - r.y - r.height / 2) < 3)
      }
      await p.mouse.click(x, y)
      if (index === 6) {
        await p.locator('#skip-open').waitFor()
        // Opening is captured separately in scenes.mjs. Avoid waiting for
        // a PNG encoder before attempting to press a time-limited control.
        await p.locator('#skip-open').click()
        await p.locator('#letter[open]').waitFor({timeout:1450})
      }
      await p.locator(index === 6 ? '#letter[open]' : '#wish-dialog[open]').waitFor()
      await p.keyboard.press('Escape')
      await sleep(240)
    }
  })
  await stage('context', async () => {
    await p.evaluate(() => {
      window.gpu = document.getElementById('village').getContext('webgl2').getExtension('WEBGL_lose_context')
      window.gpu.loseContext()
    })
    await p.waitForFunction(() => journeyQA().world.lost)
    assert.equal(await p.locator('#village:visible').count(), 0)
    assert.equal(await p.locator('.box>img:visible').count(), 1)
    await sleep(350)
    await p.evaluate(() => window.gpu.restoreContext())
    await ready()
    assert.equal((await sample()).world.lost, false)
  })
  await stage('reduce', async () => {
    const initial = await sample()
    for (let i = 0; i < 2; i++) {
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await sleep(370)
      const a = await sample()
      assert(!a.lenis && a.quiet && !a.world.shown && !a.triggers && !a.spacers)
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      await ready()
      const b = await sample()
      assert(b.world.shown && b.lenis && !b.quiet)
      assert.equal(b.triggers, initial.triggers)
    }
  })
  await stage('cleanup', async () => {
    await p.evaluate(() => disposeJourney())
    const a = await sample()
    await sleep(450)
    const b = await sample()
    report.dispose = b
    assert.equal(a.frames, b.frames)
    assert(b.world.disposed && b.world.geometries === 0 && b.world.textures === 0)
    assert(!b.lenis && b.spacers === 0 && b.triggers === 0)
  })
  await stage('touch', async () => {
    await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    await reset()
    const cdp = await p.context().newCDPSession(p)
    const touch = (type, y) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 214, y }] : [] })
    await touch('touchStart', 730)
    for (let t = 690; t > 100; t -= 44) {
      await touch('touchMove', t)
      await sleep(23)
    }
    await touch('touchEnd')
    await sleep(810)
    const a = await sample()
    report.touchY = a.y
    assert(!a.lenis && a.y > 270 && a.state.progress > 0)
  })
  await stage('missing-model', async () => {
    await open({}, true)
    await p.route('**/present.glb', (r) => r.fulfill({ status: 404 }))
    await reset()
    await seek((await sample()).anchors[6])
    assert(!(await sample()).world.model)
    assert.equal(await p.locator('.box>img:visible').count(), 1)
    await p.locator('#unwrap').click()
    await p.locator('#skip-open').click()
    await p.locator('#letter[open]').waitFor()
  })
  for (const file of ['veille.glb', 'sprays.png', 'fiber.png']) {
    await stage('missing-' + file, async () => {
      await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, true)
      await p.route('**/' + file, (route) => route.fulfill({ status: 404 }))
      await p.goto(base)
      await p.waitForFunction(() => window.journeyQA?.().world?.disposed)
      const a = await sample()
      assert(!a.world.shown && !a.world.library)
      assert.equal(await p.locator('#home .vista:visible').count(), 1)
      await seek(a.anchors[6])
      assert.equal(await p.locator('.box>img:visible').count(), 1)
      await p.locator('#unwrap').click()
      await p.locator('#skip-open').click()
      await p.locator('#letter[open]').waitFor()
    })
  }
  await stage('no-webgl', async () => {
    await open()
    await p.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (id, ...opt) {
        return id === 'webgl2' ? null : orig.call(this, id, ...opt)
      }
    })
    await p.goto(base + '#wish')
    await sleep(1300)
    assert.equal(await p.locator('#village:visible').count(), 0)
    assert.equal(await p.locator('.wish-tree picture:visible').count(), 1)
    await p.locator('#star').click()
    await p.locator('#wish-dialog[open]').waitFor()
  })
} finally {
  await browser.close()
  await fs.writeFile('reports/world.json', JSON.stringify(report, null, 2))
  if (report.failed.length || report.errors.length || report.requests.length) {
    console.log(report.errors.slice(0, 3))
    process.exitCode = 1
  }
}
