import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { writeFile, stat, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
const origin = process.env.SITE || 'http://127.0.0.1:4196/'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
await mkdir('reports', { recursive: true })
const result = { passed: [], failed: [], errors: [], expected: [], origin }
let page
async function open(opts = {}, missing = false, runner = browser) {
  const ctx = await runner.newContext({ viewport: { width: 1440, height: 900 }, ...opts })
  const p = await ctx.newPage()
  p.setDefaultTimeout(6500)
  p.on('pageerror', (e) => result.errors.push(e.stack))
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()))
      (missing ? result.expected : result.errors).push(m.text().slice(0, 270))
  })
  p.on('request', (req) => {
    if (!req.url().startsWith(origin) && !req.url().startsWith('blob:') && !req.url().startsWith('data:'))
      result.errors.push('external ' + req.url())
  })
  p.on('response', (r) => {
    if (r.status() >= 400) (missing ? result.expected : result.errors).push([r.status(), r.url()])
  })
  page = p
  return p
}
async function group(name, fn) {
  if (process.argv[2] && !process.argv.includes(name)) return
  try {
    await fn()
    result.passed.push(name)
    console.log('PASS', name)
  } catch (e) {
    console.log('FAIL', name, String(e).slice(0, 380))
    result.failed.push([name, e.stack])
    await page?.screenshot({ path: 'reports/failure-' + name + '.jpg' }).catch(() => {})
  } finally {
    await page?.context().close()
    page = null
  }
}
const wait = (t) => page.waitForTimeout(t)
async function home(hash = '') {
  await page.goto(origin + hash)
  await page.evaluate(() => document.fonts.ready)
  await wait(550)
}
const el = (id) => page.locator(id)
const click = (id) => el(id).click()
const attr = (id, attr = 'aria-pressed') => el(id).getAttribute(attr)
const press = (k) => page.keyboard.press(k)
async function target(id, delta = 5) {
  await page.waitForFunction(
    ([id, d]) => Math.abs(document.querySelector(id).getBoundingClientRect().top) < d,
    [id, delta],
  )
}
const close = async (id) => {
  await press('Escape')
  await el(id).waitFor({ state: 'hidden' })
  await wait(180)
}
async function nav(id) {
  await page.evaluate((id) => {
    location.hash = id
  }, id)
  await target('#' + id)
  await wait(180)
}
const y = () => page.evaluate(() => scrollY)
const desktop = { width: 1440, height: 900 },
  phone = { width: 390, height: 844 }
const mobile = { hasTouch: true, isMobile: true, viewport: phone }
try {
  await group('scroll', async () => {
    await open()
    await home()
    await wait(1500)
    assert.equal(await el('nav:not(#route),#navigation,#progress,#menu,#more').count(), 0)
    assert.equal(await el('#route:visible').count(),0)
    assert.equal(await el('.handwriting').innerText(), 'Lê Hoài Anh')
    assert.equal(await el('.pinned').count(), 2)
    assert.equal(await el('.pin-spacer').count(), 2)
    assert.equal(await y(), 0)
    await page.mouse.move(440, 487)
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 62)
      await wait(100)
    }
    await wait(600)
    const slow = await y()
    assert(slow > 90 && slow < 360)
    await page.mouse.wheel(0, 4900)
    await wait(1350)
    const fast = await y()
    assert(fast > slow + 3550)
    const first = await el('.strip article').first().boundingBox()
    assert(first.x < 0)
    await page.mouse.wheel(0, -2180)
    await wait(1300)
    assert((await y()) < fast - 1550)
    await nav('symbols')
    await page.evaluate(() => scrollTo(0, scrollY + 2400))
    await wait(1100)
    assert((await el('.strip article').last().boundingBox()).x < desktop.width)
    await nav('wish')
    await page.reload()
    await wait(1550)
    await target('#wish')
    await nav('memories')
    await nav('christmas-magic')
    await click('.brand')
    await target('#home')
    await wait(200)
    await click('#open-gift')
    await target('#gift')
    await wait(300)
    await page.setViewportSize(phone)
    await wait(800)
    assert.equal(await el('.pin-spacer').count(), 0)
    await target('#gift', 30)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    await page.setViewportSize(desktop)
    await wait(900)
    assert.equal(await el('.pin-spacer').count(), 2)
    await nav('warmth')
    await click('#settings')
    await click('#reduce')
    await wait(400)
    assert.equal(await el('.pin-spacer').count(), 0)
    assert.equal(await el('#snow').isVisible(), false)
    await click('#reduce')
    await wait(450)
    assert.equal(await el('.pin-spacer').count(), 2)
    await press('Escape')
    await nav('gift')
    result.wheel = { slow, fast }
  })
  await group('sound', async () => {
    await open()
    await home()
    const audio = () =>
      el('#song').evaluate((a) => ({
        paused: a.paused,
        time: a.currentTime,
        muted: a.muted,
        volume: a.volume,
      }))
    result.defaultAutoplay = !(await audio()).paused
    await click('#settings')
    await page.waitForFunction(() => document.querySelector('#song').currentTime > 0.12)
    assert.equal(await attr('#music'), 'true')
    await el('#volume').fill('22')
    assert(Math.abs((await audio()).volume - 0.22) < 0.001)
    await click('#mute')
    assert((await audio()).muted)
    await click('#mute')
    assert(!(await audio()).muted)
    await click('#snow-button')
    assert.equal(await attr('#snow-quick'), 'false')
    await press('Escape')
    await click('#snow-quick')
    assert.equal(await attr('#snow-button'), 'true')
    await click('#music')
    await wait(130)
    assert((await audio()).paused)
    result.playback = await audio()
    await click('#settings')
    await press('Escape')
    assert((await audio()).paused)
    await click('#music')
    await page.waitForFunction(() => !document.querySelector('#song').paused)
    await page.reload()
    await wait(550)
    assert(Math.abs((await audio()).volume - 0.22) < 0.001)
  })
  await group('autoplay-allowed', async () => {
    const allowed = await chromium.launch({
      args: ['--enable-gpu', '--autoplay-policy=no-user-gesture-required'],
    })
    try {
      await open({}, false, allowed)
      for (let index = 0; index < 2; index++) {
        if (index) await page.reload()
        else await page.goto(origin)
        await page.waitForFunction(() => {
          const a = document.querySelector('#song')
          return !a.paused && !a.muted && a.loop && a.currentTime > 0.15
        })
        assert.equal(await attr('#music'), 'true')
      }
      await click('#music')
      await click('#snow-quick')
      await wait(400)
      assert(await el('#song').evaluate((a) => a.paused))
    } finally {
      await allowed.close()
    }
  })
  await group('autoplay-blocked', async () => {
    const restricted = await chromium.launch({
      args: ['--enable-gpu', '--autoplay-policy=user-gesture-required'],
    })
    try {
      await open(mobile, false, restricted)
      await page.goto(origin)
      await wait(750)
      assert(await el('#song').evaluate((a) => a.paused && a.currentTime === 0))
      await el('#settings').tap()
      await page.waitForFunction(() => document.querySelector('#song').currentTime > 0.12)
      assert.equal(await attr('#music'), 'true')
      await el('#music').tap()
      await el('#settings').tap()
      await wait(350)
      assert(await el('#song').evaluate((a) => a.paused))
    } finally {
      await restricted.close()
    }
  })
  await group('album', async () => {
    await open()
    await home('#memories')
    await target('#memories')
    await wait(1260)
    assert.equal(await el('.print:visible').count(), 16)
    await el('.print').first().focus()
    await press('Enter')
    await el('#viewer[open]').waitFor()
    await press('ArrowLeft')
    assert.match(await el('#counter').textContent(), /^16/)
    await press('ArrowRight')
    await click('#next')
    assert.match(await el('#counter').textContent(), /^02/)
    await click('#prev')
    await el('#large-photo').evaluate((i) => i.decode())
    await close('#viewer')
    assert.equal(await page.evaluate(() => document.activeElement.dataset.photo), '0')
    assert.equal(await el('#more').count(), 0)
    await el('.print').last().scrollIntoViewIfNeeded()
    await wait(1550)
    await page.evaluate(() =>
      Promise.all([...document.querySelectorAll('.print img')].map((i) => i.decode())),
    )
    await el('.print').last().click()
    await el('#large-photo').evaluate((i) => i.decode())
    assert.match(await el('#counter').textContent(), /^16/)
    await click('#viewer .close')
    await wait(250)
    assert.equal(await el('.print:visible').count(), 16)
  })
  await group('wish', async () => {
    await open(mobile)
    await home()
    assert.equal(await el('#menu,nav:not(#route),#progress').count(), 0)
    await nav('wish')
    await target('#wish')
    await wait(280)
    await el('#star').tap()
    await el('#wish-dialog[open]').waitFor()
    const draft = 'Điều ước thử nghiệm riêng tư <3'
    const outgoing = []
    page.on('request', (r) => outgoing.push([r.method(), r.url()]))
    await el('#wish-text').fill(draft)
    await click('#wish-form [type=submit]')
    assert.match(await el('#saved').textContent(), /Đã lưu/)
    assert(!outgoing.some(([method, url]) => method !== 'GET' || url.includes('nghi%E1%BB%87m')))
    await close('#wish-dialog')
    await page.reload()
    await wait(700)
    await click('#make-wish')
    await el('#wish-dialog[open]').waitFor()
    assert.equal(await el('#wish-text').inputValue(), draft)
    await click('#erase')
    assert.equal(await el('#wish-text').inputValue(), '')
    assert.equal(await page.evaluate(() => localStorage.getItem('christmas-26.wish')), null)
    await click('#wish-dialog .close')
    await wait(240)
    assert.equal(await el('.burst').count(), 0)
    await nav('memories')
    await target('#memories')
    await wait(1450)
    await el('.print').first().tap()
    await el('#viewer[open]').waitFor()
    const cdp = await page.context().newCDPSession(page)
    const t = (type, x) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 420 }] : [] })
    await t('touchStart', 320)
    await t('touchMove', 210)
    await t('touchMove', 94)
    await t('touchEnd')
    await wait(320)
    assert.match(await el('#counter').textContent(), /^02/)
  })
  await group('letter', async () => {
    await open()
    await home('#gift')
    await target('#gift')
    await el('#unwrap').evaluate((b) => {
      b.click()
      b.click()
      b.click()
    })
    assert.equal(await el('.burst').count(), 19)
    await click('#skip-open')
    await el('#letter[open]').waitFor()
    assert.equal(await el('#letter[open]').count(), 1)
    assert.match(await el('.sign').innerText(), /Người luôn mong em hạnh phúc/)
    await wait(640)
    await page.mouse.move(666, 478)
    const pos = await y()
    await page.mouse.wheel(0, 700)
    await wait(470)
    assert(await el('#letter').evaluate((e) => e.scrollTop > 100))
    assert(Math.abs((await y()) - pos) < 2)
    await close('#letter')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'unwrap')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await wait(550)
    await click('#replay')
    await el('#letter[open]').waitFor()
    assert.equal(await el('.burst').count(), 0)
    await click('#letter .close')
    await wait(250)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await wait(370)
    await click('#reread')
    await el('#letter[open]').waitFor()
    await close('#letter')
    await click('footer a')
    await target('#home')
  })
  await group('postcard', async () => {
    await open()
    await home('#finale')
    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(origin).origin })
    await click('#copy')
    await wait(350)
    const msg = await page.evaluate(() => navigator.clipboard.readText())
    assert.match(msg, /Merry Christmas, Lê Hoài Anh/)
    const download = page.waitForEvent('download')
    await click('#download')
    await (await download).saveAs('reports/postcard.png')
    const art = sharp('reports/postcard.png')
    const { width, height, format } = await art.metadata(),
      bytes = (await stat('reports/postcard.png')).size
    assert.equal(format, 'png')
    assert(width === 1800 && height === 1080 && bytes > 200000)
    assert((await art.stats()).channels[0].stdev > 5)
    result.postcard = { width, height, format, bytes }
  })
  await group('reduced', async () => {
    await open({ ...mobile, reducedMotion: 'reduce' })
    await home()
    assert.equal(await el('#snow').isVisible(), false)
    assert.equal(await el('.pinned').count(), 0)
    assert.equal(await el('html.lenis').count(), 0)
    await press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip')
    await press('Enter')
    await target('#christmas-magic')
    await el('#unwrap').focus()
    await press('Enter')
    await el('#letter[open]').waitFor({ timeout: 900 })
    await close('#letter')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'unwrap')
    await el('#star').focus()
    await press('Enter')
    await el('#wish-dialog[open]').waitFor({ timeout: 900 })
    assert.equal(await el('.burst').count(), 0)
    await press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'wish-text')
  })
  await group('static', async () => {
    await open({ ...mobile, javaScriptEnabled: false })
    await home()
    assert.equal(await el('main section').count(), 8)
    assert.equal(await el('main .paper').isVisible(), true)
    assert.equal(await el('.print:visible').count(), 16)
    assert.equal(await el('#music').isVisible(), false)
    assert.equal(await el('.strip article:visible').count(), 9)
  })
  await group('fallback', async () => {
    await open({ reducedMotion: 'reduce' }, true)
    await page.route(/thumb-01\.webp|christmas\.mp3|gift-base\.png/, (r) =>
      r.fulfill({ status: 404, body: 'Missing for test' }),
    )
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('Storage blocked for test')
        },
      })
    })
    await home('#memories')
    await wait(480)
    assert.equal(await el('.print').first().isVisible(), false)
    if (await el('#music').isVisible()) await click('#music')
    await el('#music').waitFor({ state: 'hidden' })
    await click('#make-wish')
    await el('#wish-text').fill('test')
    await click('#wish-form [type=submit]')
    assert.match(await el('#saved').textContent(), /chặn/)
    await close('#wish-dialog')
    await click('#unwrap')
    await el('#letter[open]').waitFor()
  })
  await group('dates', async () => {
    await open({ timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' })
    for (const [time, msg, active] of [
      ['2026-12-23T05:00Z', 'Đếm ngược', true],
      ['2026-12-23T17:00Z', 'Đêm Giáng sinh', true],
      ['2026-12-24T17:00Z', 'Merry Christmas, Hoài Anh!', false],
      ['2026-12-25T17:00Z', 'Giáng sinh đã qua', false],
    ]) {
      await page.clock.setFixedTime(new Date(time))
      await page.goto(origin)
      await page.waitForFunction((msg) => document.querySelector('#season').textContent.includes(msg), msg)
      assert.equal(await el('.clock').isVisible(), active)
    }
  })
} finally {
  await browser.close()
  await writeFile('reports/browser.json', JSON.stringify(result, null, 2))
  if (result.errors.length || result.failed.length) {
    console.error(result.errors.slice(0, 6))
    process.exitCode = 1
  }
}
