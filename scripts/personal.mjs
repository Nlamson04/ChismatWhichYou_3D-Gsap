import { mkdirSync, readdirSync, copyFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
for (const d of ['photos', 'images', 'decorations', 'audio'])
  mkdirSync('public/assets/' + d, { recursive: true })
mkdirSync('reports', { recursive: true })
const names = readdirSync('photos')
  .filter((s) => /\.jpe?g$/i.test(s))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
const frames = [],
  meta = []
for (const [i, name] of names.entries()) {
  const src = sharp('photos/' + name).rotate()
  const id = String(i + 1).padStart(2, '0')
  const info = await src
    .clone()
    .resize({ width: 1600, height: 1800, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 87 })
    .toFile('public/assets/photos/photo-' + id + '.webp')
  await src
    .clone()
    .resize({ width: 680, height: 900, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile('public/assets/photos/thumb-' + id + '.webp')
  meta.push([info.width, info.height])
  frames.push({
    input: await src.clone().resize(184, 196, { fit: 'contain', background: '#222' }).toBuffer(),
    left: (i % 4) * 188,
    top: Math.floor(i / 4) * 200,
  })
}
await sharp({
  create: { width: 752, height: Math.ceil(names.length / 4) * 200, channels: 3, background: '#111' },
})
  .composite(frames)
  .jpeg({ quality: 86 })
  .toFile('reports/local-contact.jpg')
writeFileSync('src/data/photo-sizes.json', JSON.stringify(meta))
copyFileSync('audio/All I Want For Christmas Is You.mp3', 'public/assets/audio/christmas.mp3')
