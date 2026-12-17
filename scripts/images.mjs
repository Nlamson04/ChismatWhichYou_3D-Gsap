import sharp from 'sharp'
import fs from 'node:fs'
const list = JSON.parse(fs.readFileSync('references/prompts.json'))
const tiles = []
for (const [i, { file }] of list.entries()) {
  const p = sharp('references/' + file.replace('.webp', '.png'))
  const { width, height } = await p.metadata()
  await p
    .clone()
    .webp({ quality: i === 0 ? 89 : 84 })
    .toFile('public/assets/images/' + file)
  await p
    .clone()
    .resize({ width: 900, height: 1100, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 81 })
    .toFile('public/assets/images/small-' + file)
  tiles.push({
    input: await p.clone().resize(380, 264, { fit: 'contain', background: '#101B2C' }).toBuffer(),
    left: (i % 3) * 380,
    top: Math.floor(i / 3) * 264,
  })
  console.log(file, width, height)
}
await sharp({ create: { width: 1140, height: 792, channels: 3, background: '#101B2C' } })
  .composite(tiles)
  .jpeg({ quality: 87 })
  .toFile('reports/illustrations.jpg')
