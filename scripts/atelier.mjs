// Procedural fir sprays, surface data and premultiplied gradient strips.
import sharp from 'sharp'
import path from 'node:path'
const out = 'public/assets/models/'
const mats = path.join(
  process.env.APPDATA,
  'Blender Foundation/Blender/5.3/scripts/addons/BlenderMCP/materials',
)
let state = 241226
const R = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
const w = 2048
for (const [name, stops] of Object.entries({
  'hero-x': [
    [0, '031126eb'],
    [0.35, '061633b5'],
    [0.68, '00000000'],
    [1, '00000000'],
  ],
  'hero-y': [
    [0, '04142a65'],
    [0.19, '00000000'],
    [0.7, '00000000'],
    [1, '02142fcb'],
  ],
  'end-x': [
    [0, '02162ef5'],
    [0.41, '07162ebf'],
    [0.72, '00000000'],
    [1, '00000000'],
  ],
  'end-y': [
    [0, '00000000'],
    [0.7, '00000000'],
    [1, '031126dc'],
  ],
  'pin-x': [
    [0, 'fff8eaff'],
    [0.43, 'fff0dbed'],
    [1, 'ffe4bc6e'],
  ],
  'symbols-y': [
    [0, '072f2cce'],
    [0.79, '062720f0'],
    [1, '092522d9'],
  ],
  'cocoa-x': [
    [0, '00000000'],
    [0.4, '00000088'],
    [0.73, '000000ff'],
    [1, '000000ff'],
  ],
  'welcome-y': [
    [0, '05183097'],
    [0.19, '00000000'],
    [0.36, '06173345'],
    [0.53, '021333da'],
    [0.78, '02132bed'],
    [1, '02132bed'],
  ],
  'end-phone-y': [
    [0, '0414278a'],
    [0.22, '00000000'],
    [0.37, '061329ba'],
    [0.53, '02152cea'],
    [0.86, '06172bfa'],
    [1, '06172bfa'],
  ],
  'wish-y': [
    [0, '04193042'],
    [0.42, '00000000'],
    [0.65, '042426eb'],
    [1, '042426f5'],
  ],
  'gift-y': [
    [0, '53122671'],
    [0.4, '53122615'],
    [0.68, '670f27ef'],
    [1, '440b22ff'],
  ],
  'end-tall-y': [
    [0, '06172b6b'],
    [0.23, '00000000'],
    [0.43, '051535c9'],
    [0.75, '071529fc'],
    [1, '071529fc'],
  ],
  'fire-y': [
    [0, '00000000'],
    [0.12, '00000000'],
    [0.32, '160b0840'],
    [0.53, '170c09d9'],
    [0.9, '1a0c08f5'],
    [1, '1a0c08f5'],
  ],
  'fire-x': [
    [0, '1a0e0ae8'],
    [0.34, '1b0d09bc'],
    [0.73, '1c0f0a10'],
    [1, '1c0f0a10'],
  ],
  'caption-y': [
    [0, '00000000'],
    [1, '0b1219bc'],
  ],
  parchment: [
    [0, 'ffefce96'],
    [0.13, 'fff7eae8'],
    [0.5, 'fff6e7f4'],
    [0.87, 'fff7eae8'],
    [1, 'ffefce96'],
  ],
  evergreen: [
    [0, '00152616'],
    [0.35, '00152600'],
    [0.67, '031f21eb'],
    [1, '042426f5'],
  ],
  garnet: [
    [0, '4b0b1ef5'],
    [0.39, '681126dd'],
    [0.65, '57122636'],
    [1, '57122651'],
  ],
})) {
  const data = Buffer.alloc(w * 4)
  for (let i = 0; i < w; i++) {
    const x = i / (w - 1),
      j = stops.findIndex((a) => a[0] >= x && a[0] > 0)
    const [l, lo] = stops[j - 1],
      [h, hi] = stops[j]
    const a = Buffer.from(lo, 'hex'),
      b = Buffer.from(hi, 'hex'),
      t = (x - l) / (h - l)
    const alpha = a[3] * (1 - t) + b[3] * t
    data[i * 4 + 3] = Math.round(alpha)
    for (let k = 0; k < 3; k++)
      data[i * 4 + k] = Math.round((a[k] * a[3] * (1 - t) + b[k] * b[3] * t) / Math.max(0.001, alpha))
  }
  await sharp(data, {
    raw: {
      width: name.endsWith('-y') ? 1 : w,
      height: name.endsWith('-y') ? w : 1,
      channels: 4,
    },
  })
    .png()
    .toFile(out + name + '.png')
}
// Keep the gold button at its original angle and the translucent 2px washi stripes.
// Pre-rasterising both avoids creating a new GPU paint program as they scroll into view.
for (const tape of [false, true]) {
  const width = tape ? 864 : 1024,
    height = tape ? 96 : 256
  const image = Buffer.alloc(width * height * 4)
  const angle = (10 * Math.PI) / 180
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = 4 * (x + y * width)
      const t =
        (x * Math.cos(angle) + y * Math.sin(angle)) /
        ((width - 1) * Math.cos(angle) + (height - 1) * Math.sin(angle))
      if (tape) image.writeUInt32BE((x + width - y) % 16 < 8 ? 0xb2945b65 : 0xcca9756b, i)
      else {
        image[i] = Math.round(252 - 25 * t)
        image[i + 1] = Math.round(229 - 51 * t)
        image[i + 2] = Math.round(183 - 78 * t)
        image[i + 3] = 255
      }
    }
  await sharp(image, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(out + (tape ? 'washi.png' : 'satin.png'))
}
await sharp('public/assets/decorations/ribbon.svg', { density: 288 })
  .resize(512, 512)
  .png()
  .toFile(out + 'ribbon.png')
const channels = []
for (const f of ['wood/wood_table_001_diff_2k.jpg', 'silk/silk_diff_2k.png', 'gold/gold_orm_2k.png']) {
  const map = sharp(path.join(mats, f)).resize(1024)
  const ar = await (f.includes('_orm_') ? map.extractChannel(1) : map.greyscale()).raw().toBuffer()
  channels.push(ar)
}
const rgb = Buffer.alloc(1024 * 1024 * 3)
for (let i = 0; i < 1024 * 1024; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = channels[c][i]
await sharp(rgb, { raw: { width: 1024, height: 1024, channels: 3 } })
  .png()
  .toFile(out + 'fiber.png')
const layers = []
for (let k = 0; k < 4; k++) {
  let svg = '<svg width="1024" height="1024" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">'
  const twig = (x, y, X, Y, d, snow) => {
    const length = Math.hypot(X - x, Y - y),
      a = Math.atan2(Y - y, X - x)
    const line = (x1, y1, x2, y2, color, w) =>
      (svg += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#${color}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>`)
    line(x, y, X, Y, '4b3f26', d)
    for (let n = 0; n < length * 0.64; n++) {
      const f = R(),
        xx = x + (X - x) * f,
        yy = y + (Y - y) * f,
        dir = a + (n % 2 ? 1 : -1) * (0.37 + 0.94 * R()),
        len = (12 + 24 * R()) * (1 - 0.52 * f)
      const shade = ['244b3a', '163c32', '174a39', '2c5b4c', '506b50', '35604c'][Math.floor(6 * R())]
      line(xx, yy, xx + Math.cos(dir) * len, yy + Math.sin(dir) * len, shade, 1.3 + 1.65 * R())
      if (R() < 0.24)
        line(
          xx,
          yy - 1,
          xx + Math.cos(dir + 0.11) * len * 0.82,
          yy - 1 + Math.sin(dir + 0.11) * len * 0.82,
          '699079',
          0.8,
        )
    }
    if (snow) {
      for (let n = 0; n < length * 0.18; n++) {
        const f = R() * 0.92 + 0.06,
          xx = x + (X - x) * f,
          yy = y + (Y - y) * f,
          sz = (4 + R() * 8) * (1.5 - f)
        svg += `<ellipse cx="${xx}" cy="${yy - 4}" rx="${sz * 1.36}" ry="${sz}" fill="#9ebdd2"/><ellipse cx="${xx}" cy="${yy - 7}" rx="${sz * 1.31}" ry="${sz * 0.87}" fill="#${R() > 0.5 ? 'e3eef6' : 'cbdfea'}"/>`
      }
    }
  }
  for (let i = 0; i < 27; i++) {
    const t = i / 27,
      x = 22 + 412 * t,
      y = 255 + 14 * Math.sin(t * 5 + k),
      s = i % 2 ? 1 : -1,
      len = (169 - t * 115) * (0.7 + R() * 0.4)
    const X = x + len * 0.92,
      Y = y + s * len
    for (let j = 1; j < 6; j++) {
      const f = j / 6,
        xx = x + (X - x) * f,
        yy = y + (Y - y) * f
      twig(xx, yy, xx + 18 + R() * 25, yy + s * (j % 2 ? 42 * R() : -17), 2, k % 2 === 1 && R() < 0.24)
    }
    twig(x, y, X, Y, 4, k % 2 === 1 && R() < 0.79)
  }
  twig(29, 255, 485, 252, 4, k % 2 === 1)
  svg += '</svg>'
  layers.push({
    input: await sharp(Buffer.from(svg)).resize(512, 512).png().toBuffer(),
    top: 512 * Math.floor(k / 2),
    left: 512 * (k % 2),
  })
}
await sharp({
  create: { width: 1024, height: 1024, channels: 4, background: '#0000' },
})
  .composite(layers)
  .png()
  .toFile(out + 'sprays.png')
