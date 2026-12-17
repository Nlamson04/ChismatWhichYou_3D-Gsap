import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const out = 'screenshots/mobile-arch'
await mkdir(out, { recursive: true })
await mkdir('reports/mobile-arch', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-gpu'] })
const sizes = [
  [390, 844],
  [768, 1024],
  [320, 568],
  [844, 390],
  [1440, 900],
  [475, 593],
  [375, 667],
  [430, 932],
  [980, 1100],
  [667, 375],
  [360, 800],
  [1280, 720],
]
const issues = [],
  results = []
async function run([width, height]) {
  const mobile = width <= 980
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: width === 390 ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
  })
  page.setDefaultTimeout(7000)
  page.on('pageerror', (e) => issues.push([width, e.message]))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) issues.push([width, m.text().slice(0, 180)])
  })
  const snap = async (id) =>
    page.screenshot({ path: out + '/' + width + '-' + id + '.jpg', quality: 91, scale: 'css' })
  try {
    await page.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa#christmas-magic')
    await page.waitForFunction(() => window.journeyQA?.().world?.shown)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.querySelectorAll('.scenes img'), (n) => n.decode()))
    })
    await page.waitForTimeout(840)
    const record = { width, height, scenes: [] }
    results.push(record)
    for (const step of mobile ? [0, 1, 2, 3, 1, 0] : [0, 3]) {
      await page.evaluate(
        ({ step, mobile }) => {
          const reel = document.querySelector('.magic-reel'),
            panel = document.querySelector('.magic-pin'),
            section = document.querySelector('#christmas-magic')
          const distance = mobile
            ? reel.offsetHeight - panel.offsetHeight
            : section.offsetHeight - innerHeight
          scrollTo({
            top: scrollY + section.getBoundingClientRect().top + (distance * step) / 3,
            behavior: 'instant',
          })
        },
        { step, mobile },
      )
      await page.waitForTimeout(mobile ? 780 : 340)
      const data = await page.evaluate(() => {
        const read = (q) => document.querySelector(q)
        const rect = (q) => read(q).getBoundingClientRect()
        const frame = rect('.scenes'),
          heading = rect('.magic-copy'),
          controls = rect('.scene-nav')
        const f = Array.from(document.querySelectorAll('.scenes figure'))
        const opacities = f.map((o) => Number(getComputedStyle(o).opacity))
        const shown = opacities.lastIndexOf(1)
        const cap = f[shown]?.querySelector('.scene-caption')
        return {
          shown,
          opacities,
          cap: cap && Number(getComputedStyle(cap).opacity),
          counter: read('.scene-meter span').textContent,
          words: Math.min(
            ...Array.from(document.querySelectorAll('.magic h2 .word'), (w) => +getComputedStyle(w).opacity),
          ),
          left: frame.left,
          top: frame.top,
          h: frame.height,
          w: frame.width,
          header: rect('header').bottom,
          headingY: heading.top,
          fits:
            headerOK() &&
            frame.right <= innerWidth + 1 &&
            frame.bottom <= innerHeight + 1 &&
            controls.bottom <= innerHeight + 1,
          overflow: document.documentElement.scrollWidth - innerWidth,
          pins: document.querySelectorAll('.pin-spacer').length,
          scene: read('#christmas-magic').className,
          clickY: controls.bottom,
        }
        function headerOK() {
          return heading.top >= rect('header').bottom - 1 && frame.top >= rect('header').bottom - 1
        }
      })
      if (record.scenes.length < 4) await snap(step)
      record.scenes.push(data)
      if (
        !data.fits ||
        data.overflow > 0 ||
        data.shown !== step ||
        data.cap < 0.99 ||
        data.words < 0.99 ||
        (mobile && data.counter !== '0' + (step + 1))
      )
        issues.push([width, step, data])
    }
    console.log(width, JSON.stringify(record.scenes[0]), issues.filter((r) => r[0] === width).length)
  } catch (e) {
    issues.push([width, e.message])
    await snap('problem').catch(() => {})
  } finally {
    await page.close()
  }
}
try {
  const chosen = sizes.filter(([w]) => process.argv.length <= 2 || process.argv.includes(String(w)))
  for (let k = 0; k < chosen.length; k += 2) await Promise.all(chosen.slice(k, k + 2).map(run))
} finally {
  await browser.close()
  await writeFile('reports/mobile-arch/layout.json', JSON.stringify({ results, issues }, null, 2))
}
assert.equal(issues.length, 0)
