import { chromium } from 'playwright'
import fs from 'node:fs/promises'
const b = await chromium.launch({ args: ['--enable-gpu'] })
const size = { width: 1152, height: 720 }
const ctx = await b.newContext({ viewport: size, recordVideo: { dir: 'reports/film', size } })
const p = await ctx.newPage()
try {
  await p.goto((process.env.SITE || 'http://127.0.0.1:4196/') + '?qa')
  await p.waitForFunction(() => window.journeyQA?.().world?.model)
  await p.waitForTimeout(1800)
  await p.mouse.move(555, 468)
  const dist = await p.evaluate(() => journeyQA().max)
  for (const direction of [1, -1]) {
    for (let n = 0; n < 100; n++) {
      await p.mouse.wheel(0, Math.ceil(dist / 100) * direction)
      await p.waitForTimeout(86)
    }
    await p.waitForTimeout(1050)
  }
} finally {
  const video = p.video()
  await ctx.close()
  await video.saveAs('reports/forward-reverse.webm')
  await video.delete()
  console.log((await fs.stat('reports/forward-reverse.webm')).size)
  await b.close()
}
