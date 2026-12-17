// Record the rendered section in Chromium, excluding page load and surrounding chapters.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readdir, mkdir } from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
const directory = 'screenshots/mobile-arch'
await mkdir(directory, { recursive: true })
const b = await chromium.launch({ args: ['--enable-gpu'] })
const frames = []
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  await p.goto('http://127.0.0.1:4196/?qa#christmas-magic')
  await p.waitForFunction(() => window.journeyQA?.().world?.shown)
  await p.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.querySelectorAll('.scenes img'), (img) => img.decode()))
  })
  await p.waitForTimeout(1500)
  const c = await p.context().newCDPSession(p)
  c.on('Page.screencastFrame', (e) => {
    void c.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {})
    frames.push({ t: e.metadata.timestamp, data: Buffer.from(e.data, 'base64') })
  })
  await c.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 94,
    maxWidth: 780,
    maxHeight: 1688,
    everyNthFrame: 1,
  })
  await p.waitForTimeout(1400)
  for (let step = 1; step <= 3; step++) {
    await p.evaluate((i) => {
      const reel = document.querySelector('.magic-reel')
      const span = reel.offsetHeight - document.querySelector('.magic-pin').offsetHeight
      scrollTo({ top: scrollY + reel.getBoundingClientRect().top + (span * i) / 3, behavior: 'smooth' })
    }, step)
    await p.waitForTimeout(2330)
    assert.equal(await p.locator('.scene-meter span').innerText(), '0' + (step + 1))
  }
  await p.waitForTimeout(410)
  await c.send('Page.stopScreencast')
  console.log('frames', frames.length, 'time', frames.at(-1).t - frames[0].t)
} finally {
  await b.close()
}
assert(frames.length > 35)
let exe = process.env.FFMPEG_PATH
if (!exe && process.platform === 'win32') {
  const cache = path.join(process.env.LOCALAPPDATA, 'ms-playwright')
  const version = (await readdir(cache))
    .filter((n) => n.startsWith('ffmpeg-'))
    .sort()
    .at(-1)
  if (version) exe = path.join(cache, version, 'ffmpeg-win64.exe')
}
const enc = spawn(
  exe || 'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    '30',
    '-c:v',
    'mjpeg',
    '-i',
    'pipe:0',
    '-an',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libvpx-vp9',
    '-threads',
    '4',
    '-speed',
    '5',
    '-crf',
    '25',
    '-b:v',
    '0',
    directory + '/christmas-magic.webm',
  ],
  { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true },
)
const done = once(enc, 'close')
let i = 0
for (let time = frames[0].t; time <= frames.at(-1).t; time += 1 / 30) {
  while (i < frames.length - 1 && frames[i + 1].t <= time) i++
  if (!enc.stdin.write(frames[i].data)) await once(enc.stdin, 'drain')
}
enc.stdin.end()
assert.equal((await done)[0], 0)
