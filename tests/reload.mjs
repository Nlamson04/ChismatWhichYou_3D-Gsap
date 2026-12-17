import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  if (process.argv.includes('--stress')) {
    await p.route('**/christmas-village.webp', async (r) => {
      await new Promise((resolve) => setTimeout(resolve, 650))
      await r.continue()
    })
  }
  await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa#wish')
  await p.waitForTimeout(2100)
  const check = async () =>
    p.evaluate(() => [
      scrollY,
      journeyQA().anchors[5],
      document.querySelector('#wish').getBoundingClientRect().top,
    ])
  let errors = 0
  const shifts = [0, 0, 0, 260, -2850]
  for (const delta of process.argv.includes('--stress') ? [...shifts, ...shifts] : shifts) {
    await p.evaluate((delta) => scrollTo(0, journeyQA().anchors[5] + delta), delta)
    await p.waitForTimeout(400)
    const a = await check()
    // Delay automatic image delivery to exercise native restoration after the fonts.
    await p.reload()
    await p.waitForFunction(() => window.journeyQA?.().world?.shown)
    await p.waitForTimeout(1100)
    const b = await check()
    console.log(a, b)
    if (Math.abs(a[0] - b[0]) >= 3) errors++
  }
  assert.equal(errors, 0)
} finally {
  await browser.close()
}
