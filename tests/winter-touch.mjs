import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const base = process.env.SITE || 'http://127.0.0.1:4196/'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
const out = 'screenshots/mobile-arch'
await mkdir(out, { recursive: true })
await mkdir('reports/mobile-arch', { recursive: true })
const results = [],
  errors = []
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
p.setDefaultTimeout(7000)
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 200))
})
const c = await p.context().newCDPSession(p)
const metrics = () =>
  p.evaluate(() => {
    const reel = document.querySelector('.magic-reel')
    const panel = document.querySelector('.magic-pin')
    const visible = document.querySelector('.scenes figure[aria-hidden=false]')
    return {
      y: scrollY,
      range: reel.offsetHeight - panel.offsetHeight,
      top: reel.getBoundingClientRect().top + scrollY,
      number: document.querySelector('.scene-meter span').textContent,
      caption: visible?.querySelector('.scene-caption').textContent,
      header: panel.getBoundingClientRect().top,
      quiet: journeyQA().quiet,
      overscroll: document.documentElement.scrollWidth - innerWidth,
    }
  })
const shot = (n) => p.screenshot({ path: out + '/touch-' + n + '.jpg', quality: 91, scale: 'css' })
async function expectFrame(i, name) {
  await p.waitForFunction((i) => {
    const v = document.querySelector('.scenes figure[aria-hidden=false]')
    return (
      document.querySelector('.scene-meter span').textContent === '0' + i &&
      v &&
      +getComputedStyle(v.querySelector('.scene-caption')).opacity > 0.98
    )
  }, i)
  await p.waitForTimeout(340)
  const m = await metrics()
  assert(!m.overscroll)
  assert.equal(m.number, '0' + i)
  if (!m.quiet) assert(Math.abs(m.top + ((i - 1) * m.range) / 3 - m.y) < 2.5)
  assert(Math.abs(m.header) < 2)
  results.push([name, m])
  console.log(name, m.caption, m.y)
}
async function swipe(x, y, dx, dy) {
  const send = (type, px, py) =>
    c.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py, id: 1 }],
    })
  await send('touchStart', x, y)
  for (let k = 1; k <= 9; k++) {
    await send('touchMove', x + (dx * k) / 9, y + (dy * k) / 9)
    await p.waitForTimeout(24)
  }
  await send('touchEnd')
}
try {
  await p.goto(base + '?qa#christmas-magic')
  await p.waitForFunction(() => window.journeyQA?.().world?.shown)
  await p.waitForTimeout(980)
  await expectFrame(1, 'open')
  await p.locator('.scene-next').tap()
  await expectFrame(2, 'next')
  await swipe(314, 470, -215, 8)
  await expectFrame(3, 'left swipe')
  await swipe(75, 476, 175, -7)
  await expectFrame(2, 'right swipe')
  await p.locator('.scene-next').focus()
  await p.keyboard.press('ArrowRight')
  await expectFrame(3, 'keyboard')
  await p.locator('.scene-next').tap()
  await expectFrame(4, 'last')
  await p.locator('.scene-prev').tap()
  await expectFrame(3, 'back')
  const before = await metrics()
  await swipe(180, 636, 0, -254)
  await p.waitForTimeout(530)
  const after = await metrics()
  assert(after.y > before.y + 140)
  results.push(['vertical', after])
  await p.evaluate((y) => scrollTo(0, y), before.top + before.range + 315)
  await p.waitForTimeout(450)
  await shot('message')
  await p.locator('#journal-open').tap()
  await p.locator('#journal[open]').waitFor()
  await p.keyboard.press('Escape')
  await p.evaluate((y) => scrollTo(0, y), before.top + before.range / 6)
  await p.waitForTimeout(850)
  await shot('midpoint')
  assert(
    await p.evaluate(
      () =>
        Array.from(document.querySelectorAll('.scenes figure')).every((f) =>
          [0, 1].includes(+getComputedStyle(f).opacity),
        ) &&
        +getComputedStyle(document.querySelector('.scenes figure[aria-hidden=false] .scene-caption'))
          .opacity === 1,
    ),
  )
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForFunction(() => journeyQA().quiet === true)
  await p.evaluate(() => scrollTo(0, journeyQA().anchors[1]))
  await p.waitForTimeout(390)
  await expectFrame(1, 'reduced motion')
  await p.locator('.scene-next').tap()
  await expectFrame(2, 'manual only')
  await shot('reduced')
  assert.equal(await p.locator('.scenes figure:visible').count(), 1)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForFunction(() => journeyQA().world?.shown)
  await p.evaluate(() => scrollTo(0, journeyQA().anchors[1]))
  await p.waitForTimeout(380)
  await expectFrame(1, 'restore')
  await p.locator('.scene-next').tap()
  await expectFrame(2, 'restored next')
  for (const [width, height] of [
    [844, 390],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(300)
    await p.waitForFunction(
      () => {
        const caption = document.querySelectorAll('.scene-caption')[1]
        return (
          document.querySelector('.scene-meter span').textContent === '02' &&
          +getComputedStyle(caption).opacity > 0.99
        )
      },
      undefined,
      { timeout: 3000 },
    )
    await p.waitForTimeout(420)
    const rotated = await metrics()
    assert.equal(rotated.number, '02')
    assert.equal(rotated.caption, 'Con phố sáng đèn')
    assert(Math.abs(rotated.header) < 2)
    assert.equal(rotated.overscroll, 0)
    results.push(['rotate ' + width, rotated])
    await shot('rotated-' + width)
  }
  await p.evaluate(() => scrollTo(0, journeyQA().anchors[6]))
  await p.waitForTimeout(480)
  assert(Math.abs(await p.locator('#gift').evaluate((el) => el.getBoundingClientRect().top)) < 2)
  assert.deepEqual(errors, [])
  console.log('ok')
} catch (e) {
  errors.push(e.message)
  console.log(await metrics())
  await shot('failure')
  throw e
} finally {
  await browser.close()
  await writeFile('reports/mobile-arch/touch.json', JSON.stringify({ results, errors }, null, 2))
}
