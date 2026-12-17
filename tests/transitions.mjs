import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const base = process.env.SITE || 'http://127.0.0.1:4196/'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
try {
  const rows = []
  await mkdir('screenshots/transitions', { recursive: true })
  for (const [width, height] of [
    [1280, 720],
    [390, 844],
  ]) {
    const mobile = width < 800
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const p = await context.newPage()
    await p.goto(base + '?qa')
    await p.waitForFunction(() => window.journeyQA?.().world?.model)
    await p.waitForTimeout(1900)
    const states = [0.28, 0.71, 1.43, 2.55, 3.6, 4.8, 5.24, 5.5, 5.75, 6.24, 6.52, 6.75]
    for (const r of states) {
      await p.evaluate((r) => {
        const a = journeyQA().anchors,
          i = Math.floor(r)
        scrollTo(0, a[i] + (a[i + 1] - a[i]) * (r - i))
      }, r)
      await p.waitForFunction((r) => Math.abs(journeyQA().state.route - r) < 0.003, r)
      await p.waitForTimeout(170)
      const measure = await p.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        active: journeyQA().world.shown,
      }))
      assert(measure.active && measure.width === width)
      const buf = await p.screenshot()
      const w = mobile ? 172 : 316,
        h = mobile ? 372 : 178
      rows.push({
        input: await sharp(buf).resize(w, h).png().toBuffer(),
        left: (states.indexOf(r) % (mobile ? 6 : 4)) * w,
        top: Math.floor(states.indexOf(r) / (mobile ? 6 : 4)) * h,
      })
    }
    await sharp({
      create: { width: mobile ? 1032 : 1264, height: mobile ? 744 : 534, channels: 3, background: '#132648' },
    })
      .composite(rows.splice(0))
      .jpeg({ quality: 91 })
      .toFile('screenshots/transitions/' + width + '.jpg')
    await context.close()
  }
} finally {
  await browser.close()
}
