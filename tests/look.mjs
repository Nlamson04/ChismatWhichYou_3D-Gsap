import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--enable-gpu'] })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [1280, 720],
  ]) {
    const page = await b.newPage({
      viewport: { width, height },
      isMobile: width < 800,
      hasTouch: width < 800,
    })
    page.on('pageerror', (e) => console.log(e.message))
    page.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 300))
    })
    await page.goto(process.argv[2] || 'http://127.0.0.1:5196/')
    await page.waitForTimeout(2100)
    console.log(
      width,
      await page.evaluate(() =>
        [...document.querySelectorAll('.magic-pin,.symbols-pin,.hero-copy,.caps,#home,#gift,.strip')].map(
          (s) => [s.className, s.scrollHeight, s.clientHeight, s.scrollWidth, s.clientWidth],
        ),
      ),
    )
    await page.screenshot({ path: 'reports/look' + width + '.jpg', quality: 91 })
    await page.close()
  }
} finally {
  await b.close()
}
