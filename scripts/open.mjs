import { preview } from 'vite'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
const url = 'http://127.0.0.1:4196/'
const probe = () =>
  fetch(url, { signal: AbortSignal.timeout(2000), redirect: 'error' })
    .then(async (r) => r.ok && (await r.text()).includes('Giáng sinh có em — Christmas with You 2026'))
    .catch(() => false)
if (!(await probe())) {
  if (!existsSync('dist/index.html')) throw new Error('Run npm run build first')
  await preview({ preview: { host: '127.0.0.1', port: 4196, strictPort: true, open: false } })
}
if (!(await probe())) throw new Error('Check port 4196')
console.log('Christmas with You 2026  ' + url)
if (process.platform === 'win32' && !process.argv.includes('--check'))
  spawn('explorer.exe', [url], { windowsHide: true, stdio: 'ignore' }).unref()
