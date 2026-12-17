import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

const root = new URL('../public/assets/models/', import.meta.url)
const model = await readFile(new URL('veille.glb', root))
const library = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)))

test('The web export matches the validated Blender library byte for byte', async () => {
  assert.equal(model.toString('ascii', 0, 4), 'glTF')
  assert.equal(model.readUInt32LE(4), 2)
  assert.equal(model.readUInt32LE(8), model.length)
  assert(model.equals(await readFile(new URL('../blender/extra/Veille.glb', import.meta.url))))
})
test('Every village part carries normals, UVs and vertex colours for the shader', () => {
  const names = new Set(library.nodes.map((node) => node.extras?.label ?? node.name))
  for (const name of [
    'Epicea',
    'Foret',
    'Noel',
    'Maison',
    'Bois',
    'Chapelle',
    'Lanterne',
    'Neige',
    'Salut',
    'Express',
    'Voie',
    'Broderie',
    'Houx',
  ]) {
    assert(names.has(name), name)
  }
  for (const part of library.meshes) {
    for (const { attributes, indices, mode = 4 } of part.primitives) {
      assert.equal(mode, 4)
      assert.equal(library.accessors[indices].count % 3, 0)
      const { count, min, max } = library.accessors[attributes.POSITION]
      assert(count > 0 && [...min, ...max].every(Number.isFinite))
      for (const key of ['NORMAL', 'COLOR_0', 'TEXCOORD_0']) {
        assert.equal(library.accessors[attributes[key]]?.count, count, part.name + ' ' + key)
      }
    }
  }
})
test('Light batches retain complete XYZ, size and palette data for the tree and train', () => {
  for (const n of library.nodes) {
    const lamps = n.extras?.lamps ?? []
    if (n.name === 'Noel') assert(lamps.length >= 5000)
    if (n.name === 'Express') assert(lamps.length > 0)
    assert.equal(lamps.length % 5, 0)
    assert(lamps.every(Number.isFinite))
    for (let j = 0; j < lamps.length; j += 5) {
      assert(lamps[j + 3] > 0)
      assert([0, 1, 2, 3].includes(lamps[j + 4]))
    }
  }
})
test('Needles retain transparency and surface maps are packed RGB', async () => {
  for (const [name, channels] of [
    ['sprays.png', 4],
    ['fiber.png', 3],
  ]) {
    const info = await sharp(await readFile(new URL(name, root))).metadata()
    assert.deepEqual([info.width, info.height, info.channels], [1024, 1024, channels])
  }
})
