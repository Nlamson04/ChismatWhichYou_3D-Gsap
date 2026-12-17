// Playwright forces focus in all pages. Use a private headless browser and a local pipe
// so that the engine dispatches the real visibilitychange events when changing tabs.
import { spawn } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join, dirname, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
const base = process.env.SITE || 'http://127.0.0.1:4196/'
const dir = await mkdtemp(join(tmpdir(), 'christmas-test-'))
const binary =
  process.env.BROWSER_PATH || join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe')
const child = spawn(
  binary,
  [
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--enable-gpu',
    '--remote-debugging-pipe',
    '--user-data-dir=' + dir,
  ],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
)
let pending = '',
  id = 0
const tasks = new Map()
child.stdio[4].setEncoding('utf8').on('data', (s) => {
  const parts = (pending + s).split('\0')
  pending = parts.pop()
  for (const p of parts) {
    const packet = JSON.parse(p)
    tasks.get(packet.id)?.(packet)
    tasks.delete(packet.id)
  }
})
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const num = ++id
    const timeout = setTimeout(() => reject(new Error(method + ' timed out')), 11000)
    tasks.set(num, (p) => {
      clearTimeout(timeout)
      if (p.error) reject(new Error(p.error.message))
      else resolve(p.result)
    })
    child.stdio[3].write(JSON.stringify({ id: num, method, params, sessionId }) + '\0')
  })
try {
  const { targetId } = await send('Target.createTarget', { url: base + '?qa' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId)).result.value
  for (let i = 0; i < 90; i++) {
    if (await evaluate('window.journeyQA?.().world?.shown')) break
    await wait(180)
  }
  await send('Target.activateTarget', { targetId })
  await wait(500)
  await evaluate(
    "window.v=[];document.addEventListener('visibilitychange',()=>v.push([document.visibilityState,journeyQA().frames,journeyQA().world.frames,Math.round(performance.now())]))",
  )
  const other = await send('Target.createTarget', { url: base + 'assets/decorations/logo.svg' })
  await send('Target.activateTarget', other)
  for(let attempt=0;attempt<40;attempt++){
    if(await evaluate("window.v?.[0]?.[0] === 'hidden'"))break
    await wait(100)
  }
  assert.equal(await evaluate('document.visibilityState'),'hidden')
  await wait(10500)
  await send('Target.activateTarget', { targetId })
  await wait(460)
  const data = await evaluate(
    '({events:v,frames:journeyQA().frames,world:journeyQA().world.frames,userAgent:navigator.userAgent})',
  )
  console.log(data)
  await writeFile('reports/visibility.json', JSON.stringify(data, null, 2))
  const [a, b] = data.events
  assert(a?.[0] === 'hidden' && b?.[0] === 'visible')
  assert(b[3] - a[3] >= 10000)
  assert(a[1] === b[1] && b[1] < data.frames)
  assert(a[2] === b[2] && b[2] < data.world)
} finally {
  const ended = once(child, 'exit')
  await send('Browser.close').catch(() => child.kill())
  await ended
  if (dirname(dir) === tmpdir() && basename(dir).startsWith('christmas-test-'))
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
