import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  args: ['--enable-gpu'],
  ignoreDefaultArgs: ['--hide-scrollbars'],
})
const list = [],
  issues = []
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const mobile = width < 800
    const p = await b.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    })
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) issues.push(m.text().slice(0, 400))
    })
    await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa')
    await p.waitForFunction(() => window.journeyQA?.().world?.shown && journeyQA().world.model)
    await p.waitForTimeout(1450)
    const values = await p.evaluate(async () => {
      const stats = journeyQA()
      const frames = []
      // Only a test driver. Set document scroll, don't set the camera or trigger progress.
      const ys = [0, stats.max, 0, stats.max, 0]
      for (let pass = 1; pass < ys.length; pass++) {
        const dir = pass % 2 ? 1 : -1
        const points = []
        let prev = 0
        const start = journeyQA().world.frames
        for (let i = 0; i <= 320; i++) {
          const t = await new Promise(requestAnimationFrame)
          if (prev) points.push({ y: scrollY, ms: t - prev })
          prev = t
          scrollTo(0, ys[pass - 1] + ((ys[pass] - ys[pass - 1]) * i) / 320)
        }
        const summary = (data) => {
          const sum = data.reduce((s, item) => s + item.ms, 0)
          const sort = data.slice().sort((x, y) => x.ms - y.ms)
          return {
            frames: data.length,
            fps: +((data.length * 1000) / sum).toFixed(2),
            p95: +sort[Math.floor(sort.length * 0.95)].ms.toFixed(2),
            worst: +sort.at(-1).ms.toFixed(2),
            over25: data.filter((s) => s.ms > 25).length,
          }
        }
        const album = points.filter(
          (row) => row.y >= stats.anchors[4] - innerHeight * 1.65 && row.y < stats.anchors[5],
        )
        frames.push({
          dir,
          total: summary(points),
          album: summary(album),
          rendered: journeyQA().world.frames - start,
          slow: points.filter((row) => row.ms > 40).slice(0, 12),
        })
        await new Promise((r) => setTimeout(r, 300))
      }
      return {
        width: innerWidth,
        height: innerHeight,
        ratio: devicePixelRatio,
        initial: stats.world,
        frames,
      }
    })
    list.push(values)
    console.log(
      width,
      JSON.stringify(
        values.frames.map((f) => [f.total.fps, f.album.fps, f.album.worst, f.total.worst, f.rendered]),
      ),
    )
    assert(values.frames.every((f) => f.rendered >= 298))
    await p.close()
  }
  assert.deepEqual(issues, [])
} finally {
  await b.close()
  await writeFile('reports/extra/route.json', JSON.stringify({ list, issues }, null, 2))
}
