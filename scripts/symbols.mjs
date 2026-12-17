import sharp from 'sharp'
import { readdir } from 'node:fs/promises'
for (const f of await readdir('references/symbols')) {
  if (f.endsWith('.png'))
    await sharp('references/symbols/' + f)
      .resize(700, 700, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85, alphaQuality: 85 })
      .toFile('public/assets/decorations/' + f.replace('.png', '.webp'))
}
