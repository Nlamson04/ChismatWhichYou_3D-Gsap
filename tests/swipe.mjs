// Native Chromium touch events on a simulated phone. No scrollTo commands.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const b = await chromium.launch({ args: ['--enable-gpu'] })
const report = { browser: b.version(), viewport: { width: 390, height: 844 }, dpr: 2, rows: [], errors: [] }
try {
  const p = await b.newPage({
    viewport: report.viewport,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: report.dpr,
  })
  p.on('pageerror', (e) => report.errors.push(e.message))
  const c = await p.context().newCDPSession(p)
  await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa')
  await p.waitForFunction(() => window.journeyQA?.().world?.shown && journeyQA().world.model)
  await p.waitForTimeout(1750)
  const { lenis } = await p.evaluate(() => journeyQA())
  assert(!lenis)
  const touch = (type, y) =>
    c.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: 247, y, id: 1 }],
    })
  const trace = process.argv.includes('--profile'),
    events = []
  if (trace) {
    c.on('Tracing.dataCollected', (v) => events.push(...v.value))
    await c.send('Tracing.start', {
      categories: 'devtools.timeline,gpu,blink.user_timing,v8',
      transferMode: 'ReportEvents',
    })
  }
  for (const dir of process.argv.includes('--profile') ? [1] : [1, -1]) {
    await p.evaluate(() => {
      window.samples = []
      window.taking = true
      const sample = (t) => {
        if (!window.taking) return
        if (samples.length && t - samples.at(-1)[0] > 65)
          performance.mark('touch-' + Math.round(scrollY) + ':' + Math.round(t - samples.at(-1)[0]))
        samples.push([t, scrollY])
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
    let gestures = 0
    const remaining = () =>
      p.evaluate(
        (d) => (d === 1 ? document.scrollingElement.scrollHeight - innerHeight - scrollY : scrollY),
        dir,
      )
    while ((await remaining()) > 2 && gestures < 32) {
      const y = dir === 1 ? 724 : 120
      await touch('touchStart', y)
      const start = performance.now()
      for (let i = 1; i <= 18; i++) {
        const time = start + (i * 1000) / 60 - performance.now()
        if (time > 0) await p.waitForTimeout(time)
        await touch('touchMove', y - dir * i * 33)
      }
      await touch('touchEnd')
      gestures++
      await p.waitForTimeout(345)
    }
    await p.waitForTimeout(160)
    const values = await p.evaluate(() => {
      window.taking = false
      const a = journeyQA()
      const slow = []
      const moving = [],
        album = []
      let duration = 0
      for (let i = 1; i < samples.length; i++) {
        const [t, y] = samples[i],
          [s, last] = samples[i - 1]
        if (y === last) continue
        if (t - s > 39) slow.push([Math.round(y), Math.round(t - s)])
        duration += t - s
        moving.push(t - s)
        if (y >= a.anchors[4] - innerHeight && y < a.anchors[5]) album.push(t - s)
      }
      const frameStats = (values) => {
        values.sort((a, b) => a - b)
        const sum = values.reduce((a, b) => a + b, 0)
        return {
          n: values.length,
          fps: +((1000 * values.length) / sum).toFixed(2),
          p95: +values[Math.floor(values.length * 0.95)]?.toFixed(2),
          worst: +values.at(-1)?.toFixed(2),
          over25: values.filter((ms) => ms > 25).length,
        }
      }
      return {
        from: samples[0][1],
        to: scrollY,
        limit: document.scrollingElement.scrollHeight - innerHeight,
        conductorMax: a.max,
        slow,
        movingMs: Math.round(duration),
        total: frameStats(moving),
        album: frameStats(album),
        shown: a.world.shown,
      }
    })
    console.log(JSON.stringify({ dir, gestures, ...values }))
    report.rows.push({ dir, gestures, ...values })
    assert(Math.abs(values.limit - values.conductorMax) < 2)
    assert(Math.abs(values.to - (dir === 1 ? values.limit : 0)) < 3 && values.album.n > 10 && values.shown)
  }
  if (trace) {
    const done = new Promise((r) => c.once('Tracing.tracingComplete', r))
    await c.send('Tracing.end')
    await done
    const durations = events.filter((e) => e.dur > 12500 && e.ph === 'X').sort((a, b) => b.dur - a.dur)
    report.hitches = events
      .filter((e) => e.name.startsWith('touch-') && e.name.includes(':'))
      .map((m) => ({
        mark: m.name,
        tasks: durations
          .filter(
            (e) => e.ts < m.ts + 20000 && e.ts + e.dur > m.ts - Number(m.name.split(':')[1]) * 1000 - 33000,
          )
          .slice(0, 12)
          .map((e) => [e.name, Math.round(e.dur / 1000)]),
      }))
  }
  assert.deepEqual(report.errors, [])
} finally {
  await b.close()
  await writeFile(
    process.argv.includes('--profile') ? 'reports/extra/swipe-trace.json' : 'reports/extra/swipe.json',
    JSON.stringify(report, null, 2),
  )
}
