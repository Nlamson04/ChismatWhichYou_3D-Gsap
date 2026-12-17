import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const b = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
const url = process.env.SITE || 'http://127.0.0.1:4196/?qa'
const rows = []
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const phone = width < 800
    const p = await b.newPage({
      isMobile: phone,
      hasTouch: phone,
      viewport: { width, height },
      deviceScaleFactor: phone ? 2 : 1,
    })
    await p.addInitScript(() => {
      window.sample = { cls: 0, lcp: null }
      window.longTasks = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.longTasks.push([e.startTime, e.duration])
      }).observe({ type: 'longtask', buffered: true })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.sample.cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.sample.lcp = entry.startTime
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    })
    await p.goto(url)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForFunction(() => window.journeyQA?.().world?.shown)
    await p.waitForTimeout(2200)
    const metrics = await p.evaluate(() => {
      const r = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
      const c = document.querySelector('#village').getContext('webgl2')
      const ext = c?.getExtension('WEBGL_debug_renderer_info')
      return {
        ...window.sample,
        transferBytes: r.reduce((sum, e) => sum + e.transferSize, 0),
        resources: r.length,
        media: r.filter((e) => e.name.endsWith('.mp3')).length,
        gpu: ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null,
        scrollbar: innerWidth - document.documentElement.clientWidth,
      }
    })
    const frames = () =>
      p.evaluate(
        () =>
          new Promise((resolve) => {
            let start = 0,
              n = 0,
              last = 0
            const frames = []
            function tick(t) {
              if (!start) start = t
              else {
                n++
                frames.push(t - last)
              }
              last = t
              if (t - start > 2300) {
                const slow = frames.filter((interval) => interval > 25)
                const p95 = frames.sort((a, b) => a - b)[Math.floor(n * 0.95)]
                resolve({
                  fps: Math.round((n * 10000) / (t - start)) / 10,
                  p95ms: +p95.toFixed(2),
                  worstMs: +Math.max(...frames).toFixed(2),
                  over25ms: slow.length,
                  frames: n,
                  longTasks: window.longTasks.filter(([ts]) => ts >= start && ts < t),
                  endY: scrollY,
                })
                return
              }
              requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
          }),
      )
    const inspect = () => p.evaluate(() => window.journeyQA().world)
    metrics.start = await inspect()
    assert(metrics.start.shown)
    metrics.idle = await frames()
    metrics.stillFPS = metrics.idle.fps
    const reference = await inspect()
    const moving = frames()
    if (!phone) {
      for (let i = 0; i < 18; i++) {
        await p.mouse.wheel(0, 146)
        await p.waitForTimeout(86)
      }
    } else await p.evaluate(() => window.scrollTo({ top: 2600, behavior: 'smooth' }))
    metrics.movement = await moving
    metrics.end = await inspect()
    metrics.webGLFrames = metrics.end.frames - reference.frames
    assert(metrics.webGLFrames > 15)
    metrics.scrollFPS = metrics.movement.fps
    assert(metrics.movement.endY > 500, 'Scroll sample must move through the scene')
    assert((await p.locator('#snow:visible').count()) === 1)
    assert.equal(await p.locator('.print:visible').count(), 16)
    if (!phone) {
      // Test a real scrollbar drag independently of Lenis wheel inertia.
      await p.goto('about:blank')
      await p.goto(url)
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(1800)
      metrics.beforeDrag = await p.evaluate(() => scrollY)
      const x = width - 7
      await p.mouse.move(x, 29)
      await p.mouse.down()
      await p.waitForTimeout(150)
      await p.mouse.move(x, 490, { steps: 20 })
      await p.mouse.up()
      await p.waitForTimeout(610)
      metrics.dragY = await p.evaluate(() => scrollY)
    }
    Object.assign(metrics, { width, height, browser: b.version() })
    console.log(metrics)
    rows.push(metrics)
    await p.close()
  }
  await mkdir('reports', { recursive: true })
  await writeFile('reports/performance.json', JSON.stringify(rows, null, 2))
  assert.equal(rows[0].beforeDrag, 0)
  assert(rows[0].dragY > 500)
} finally {
  await b.close()
}
