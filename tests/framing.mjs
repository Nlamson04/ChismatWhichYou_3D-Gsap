import { chromium } from 'playwright'
import sharp from 'sharp'
const b = await chromium.launch({ args: ['--enable-gpu'] })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: width < 760, isMobile: width < 760 })
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 400))
    })
    p.on('pageerror', (e) => console.log(e.message))
    await p.goto('http://127.0.0.1:4196/?qa')
    await p.waitForFunction(()=>window.journeyQA?.().world?.shown, null,{timeout:12500})
    await p.waitForTimeout(1550)
    console.log(await p.evaluate(() => journeyQA()))
    for (const chapter of [0, 5, 6, 7, 1, 2, 3]) {
      await p.evaluate((i) => scrollTo(0, journeyQA().anchors[i]), chapter)
      await p.waitForTimeout(380)
      const buf = await p.screenshot()
      await sharp(buf)
        .resize(width < 500 ? 320 : 800)
        .jpeg({ quality: 91 })
        .toFile('screenshots/extra/check-' + width + '-' + chapter + '.jpg')
    }
    await p.close()
  }
} finally {
  await b.close()
}
