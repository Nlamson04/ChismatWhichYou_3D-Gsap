import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const b = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
const mobile = process.argv.includes('--mobile')
const p = await b.newPage(
  mobile
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1440, height: 900 } },
)
const cdp = await p.context().newCDPSession(p),
  events = []
cdp.on('Tracing.dataCollected', (v) => events.push(...v.value))
try {
  await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa')
  await p.waitForFunction(() => window.journeyQA?.().world?.shown)
  await p.waitForTimeout(2100)
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,gpu,blink.user_timing,v8',
    transferMode: 'ReportEvents',
  })
  await p.evaluate(() => {
    let previous = 0
    window.slow = []
    const frame = (t) => {
      if (previous && t - previous > 65) {
        const name = 'jump-' + scrollY + ':' + Math.round(t - previous)
        performance.mark(name)
        slow.push([name, journeyQA().world.calls, journeyQA().world.triangles])
      }
      previous = t
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  if (mobile) {
    console.log(
      await p.evaluate(() =>
        Array.from(document.querySelectorAll('section, footer'), (o) => [
          o.id,
          o.getBoundingClientRect().top,
          o.offsetHeight,
        ]),
      ),
    )
    await p.evaluate(async () => {
      const max = journeyQA().max
      for (let i = 0; i <= 320; i++) {
        await new Promise(requestAnimationFrame)
        scrollTo(0, (i * max) / 320)
      }
    })
  } else
    for (const d of [1, -1]) {
      for (let i = 0; i < 34; i++) {
        await p.mouse.wheel(0, 390 * d)
        await p.waitForTimeout(95)
      }
      await p.waitForTimeout(930)
    }
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r))
  await cdp.send('Tracing.end')
  await done
  const list = await p.evaluate(() => slow)
  const threads = Object.fromEntries(
    events.filter((e) => e.name === 'thread_name').map((e) => [e.tid, e.args.name]),
  )
  const durations = events.filter((e) => e.dur > 6000 && e.ph === 'X').sort((a, b) => b.dur - a.dur)
  const data = list.map(([name, calls, triangles]) => {
    const mark = events.find((e) => e.name === name)
    if (!mark) return { name }
    const items = durations.filter(
      (e) => e.ts < mark.ts + 20000 && e.ts + e.dur > mark.ts - Number(name.split(':')[1]) * 1000 - 33000,
    )
    return {
      name,
      calls,
      triangles,
      top: items.slice(0, 12).map((e) => [threads[e.tid], e.name, Math.round(e.dur / 1000)]),
    }
  })
  console.log(JSON.stringify(data.slice(0, 5)).slice(0, 1300))
  await writeFile(
    mobile ? 'reports/extra/phone-trace.json' : 'reports/profile.json',
    JSON.stringify(data, null, 2),
  )
} finally {
  await b.close()
}
