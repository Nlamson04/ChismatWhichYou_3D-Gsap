import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const changes = {
  gift: '#gift,#gift * {visibility:hidden!important}',
  end: '#finale,#finale * {visibility:hidden!important}',
  btn: '#unwrap,#unwrap:after,#unwrap:before{background-color:#ffeecc!important;background-image:none!important}',
  box: '#gift .present{display:contents!important;visibility:hidden!important} #gift .present * {visibility:hidden!important}',
  deco: '#gift:before,#gift:after,#gift .label,#gift .aura,#gift .envelope{visibility:hidden!important}',
  actions: '#finale .actions{visibility:hidden!important}',
  headline: '#finale .script{visibility:hidden!important}',
  type: '#finale .last{visibility:hidden!important}',
  tape: '.print figure:before{visibility:hidden!important}',
  symbols: '.symbol-art,.symbol-art *{visibility:hidden!important}',
}
const results = {}
for (const key of process.argv.slice(2)) {
  const b = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    })
    await p.goto('http://127.0.0.1:4196/?qa')
    if (changes[key]) await p.addStyleTag({ content: changes[key] })
    await p.waitForFunction(() => window.journeyQA?.().world?.shown)
    await p.waitForTimeout(900)
    results[key] = await p.evaluate(async () => {
      const d = []
      let prev = 0
      for (let i = 0; i <= 100; i++) {
        const t = await new Promise(requestAnimationFrame)
        if (prev && t - prev > 40) d.push([scrollY, Math.round(t - prev)])
        prev = t
        scrollTo(0, 8350 + i * 39)
      }
      return d
    })
    console.log(key, results[key])
    await writeFile('reports/extra/phone-probe.json', JSON.stringify(results, null, 2))
  } finally {
    await b.close()
  }
}
