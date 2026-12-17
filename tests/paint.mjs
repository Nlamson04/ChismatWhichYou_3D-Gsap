// Compare the first appearance of captioned images in a fresh GPU process.
// This tool never changes the site's files. It only sets diagnostic layer hints.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const samples = []
const cases = {
  default: '',
  composite:
    '.scenes figure,.scenes figcaption,.scenes picture, .print img {isolation:isolate; will-change:transform!important;backface-visibility:hidden} .scenes picture{position:relative}',
  flatten:
    '.print figure div,.print figcaption,.print figure:before{will-change:auto!important} .scenes figure,.scenes picture {will-change:opacity!important;isolation:isolate}',
  layer:
    '.scenes figure,.scenes figcaption,.scenes picture,.print img,.print figure div,.print figcaption {will-change:opacity!important;isolation:isolate}',
  sheet:
    '.scenes figcaption,.print,.print figure,.print img,.print figure div,.print figcaption{contain:layout style;transform-style:preserve-3d} .scenes figure,.scenes figcaption {will-change:transform!important}',
}
for (const id of process.argv.slice(2)) {
  const b = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
    await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa')
    if (cases[id]) await p.addStyleTag({ content: cases[id] })
    await p.waitForFunction(() => window.journeyQA?.().world?.shown)
    await p.waitForTimeout(1300)
    const points = await p.evaluate(async () => {
      const d = []
      for (const [left, right] of [
        [0, 2050],
        [6500, 10500],
      ]) {
        scrollTo(0, left)
        if (left) await new Promise((r) => setTimeout(r, 500))
        let prev = 0
        for (let i = left; i < right; i += 40) {
          const t = await new Promise(requestAnimationFrame)
          if (prev && t - prev > 30) d.push([scrollY, Math.round(t - prev)])
          prev = t
          scrollTo(0, i)
        }
      }
      return d
    })
    console.log(id, JSON.stringify(points))
    samples.push({ id, points })
  } finally {
    await b.close()
  }
  await writeFile('reports/extra/paint.json', JSON.stringify(samples, null, 2))
}
