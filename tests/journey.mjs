import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ args: ['--enable-gpu'], ignoreDefaultArgs: ['--hide-scrollbars'] })
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const cdp = await p.context().newCDPSession(p)
const rows = []
const errors = []
p.on('pageerror', (e) => errors.push(String(e)))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
await cdp.send('Performance.enable')
async function snapshot() {
  const metrics = Object.fromEntries(
    (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
  )
  const dom = await p.evaluate(() => ({
    canvases: document.querySelectorAll('#village').length,
    triggers: window.journeyQA().triggers,
    active: window.journeyQA().world.shown,
    draws: window.journeyQA().world.frames,
    buffers: window.journeyQA().world.geometries,
    textures: window.journeyQA().world.textures,
    pins: document.querySelectorAll('.pin-spacer').length,
    images: document.querySelectorAll('.print:not([hidden])').length,
    malformed: [...document.images].filter((i) => i.currentSrc && i.complete && !i.naturalWidth).length,
    y: scrollY,
    max: document.documentElement.scrollHeight - innerHeight,
  }))
  return { ...dom, events: metrics.JSEventListeners, heapMB: +(metrics.JSHeapUsedSize / 1e6).toFixed(2) }
}
async function run(direction) {
  const start = await snapshot()
  const steps = Math.ceil(start.max / 390) + 1
  await p.evaluate(() => {
    window.series = []
    window.running = true
    const tick = (t) => {
      if (!window.running) return
      window.series.push([t, scrollY])
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  for (let i = 0; i < steps; i++) {
    await p.mouse.wheel(0, direction * 390)
    await p.waitForTimeout(95)
  }
  await p.waitForTimeout(900)
  const sample = await p.evaluate(() => {
    window.running = false
    const list = window.series
    const first = list.findIndex((e) => e[1] !== list[0][1])
    const last = list.findLastIndex((e) => e[1] !== list.at(-1)[1])
    const frames = list.slice(Math.max(0, first - 1), last + 2)
    const time = frames.at(-1)[0] - frames[0][0]
    const slow = frames
      .slice(1)
      .map(([t, y], i) => [Math.round(y), +(t - frames[i][0]).toFixed(1)])
      .filter(([, dt]) => dt > 25)
    return {
      fps: +(((frames.length - 1) * 1000) / time).toFixed(1),
      durationMs: Math.round(time),
      over25ms: slow.length,
      longest: slow.sort((a, b) => b[1] - a[1]).slice(0, 5),
    }
  })
  const end = await snapshot()
  assert(end.active && end.draws > start.draws)
  assert.equal(end.triggers, start.triggers)
  assert.equal(end.pins, 2)
  assert.equal(end.canvases, 1)
  assert.equal(end.malformed, 0)
  assert.equal(end.images, 16)
  assert(Math.abs(end.y - (direction < 0 ? 0 : end.max)) < 12)
  rows.push({ direction, start, end, ...sample })
  console.log(direction, sample.fps, sample.longest.slice(0, 3), end.y, end.events, end.heapMB)
}
try {
  await p.goto(process.env.SITE || 'http://127.0.0.1:4196/?qa')
  await p.evaluate(() => document.fonts.ready)
  await p.waitForFunction(() => window.journeyQA?.().world?.shown)
  await p.waitForTimeout(2100)
  for (let i = 0; i < 3; i++) {
    await run(1)
    await run(-1)
  }
  assert.deepEqual(errors, [])
} finally {
  await writeFile('reports/journey.json', JSON.stringify({ rows, errors }, null, 2))
  await browser.close()
}
