import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const b = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  const cdp = await p.context().newCDPSession(p)
  const trace = []
  cdp.on('Tracing.dataCollected', (m) => trace.push(...m.value))
  await p.goto(process.env.SITE || 'http://127.0.0.1:4196/')
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(2300)
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,gpu,disabled-by-default-devtools.timeline.frame,cc,blink.user_timing',
    transferMode: 'ReportEvents',
  })
  const task = p.evaluate(
    () =>
      new Promise((resolve) => {
        let t0, prev
        const d = []
        function frame(t) {
          if (!t0) t0 = t
          else d.push([Math.round(scrollY), Math.round(t - prev)])
          prev = t
          if (t - t0 < 2800) requestAnimationFrame(frame)
          else resolve(d)
        }
        requestAnimationFrame(frame)
      }),
  )
  for (let i = 0; i < 20; i++) {
    await p.mouse.wheel(0, 146)
    await p.waitForTimeout(86)
  }
  const frames = await task
  const done = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve))
  await cdp.send('Tracing.end')
  await done
  const threads = Object.fromEntries(
    trace.filter((e) => e.name === 'thread_name').map((e) => [e.tid, e.args.name]),
  )
  const longest = trace
    .filter((e) => e.dur >= 5500 && e.ph === 'X')
    .sort((a, b) => b.dur - a.dur)
    .slice(0, 50)
    .map((e) => [threads[e.tid], e.name, Math.round(e.dur / 100) / 10])
  console.log(
    'slow frames',
    frames.filter(([_, d]) => d >= 40),
    'long events',
    longest.slice(0, 12),
  )
  await writeFile('reports/trace.json', JSON.stringify({ longest, frames }, null, 1))
} finally {
  await b.close()
}
