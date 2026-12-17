// Check the production preview, binary exports and every entry in the manifest.
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const origin = process.env.SITE || 'http://127.0.0.1:4196/'
const manifest = JSON.parse(await readFile('ASSET_MANIFEST.json', 'utf8'))
const hash = (buf) => createHash('sha256').update(buf).digest('hex')
const entries = manifest.files
const result = { files: 0, assets: 0, models: 0, photos: 0, bytes: 0, originalGift: false }
for (const entry of entries) {
  const buf = await readFile(entry.path)
  assert.equal(hash(buf), entry.sha256, entry.path)
  result.files++
  if (!entry.path.startsWith('public/')) continue
  const path = entry.path.slice(7)
  const out = await readFile('dist/' + path)
  assert.equal(hash(out), entry.sha256, path)
  if (path.startsWith('assets/models/')) {
    const response = await fetch(new URL(path, origin))
    assert.equal(response.status, 200, path)
    const bytes = Buffer.from(await response.arrayBuffer())
    assert.equal(hash(bytes), entry.sha256, path)
    result.models++
  }
  if (path.startsWith('assets/photos/')) result.photos++
  result.assets++
  result.bytes += out.length
}
const original = await readFile('reports/extra/baseline/present.glb')
result.originalGift = original.equals(await readFile('dist/assets/models/present.glb'))
assert(result.originalGift)
assert.equal(result.photos, 32)
console.log(JSON.stringify(result))
await writeFile('reports/extra/assets.json', JSON.stringify(result, null, 2))
