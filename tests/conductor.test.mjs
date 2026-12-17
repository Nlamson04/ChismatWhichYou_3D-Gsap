import { test } from 'node:test'
import assert from 'node:assert/strict'
import { unified, stops } from '../src/conductor.ts'
const anchors = [0, 975.75, 4000, 7350, 8235, 11290, 12002, 13021]
test('All stops are reachable and stable in either direction', () => {
  const forward = anchors.map((y) => unified(y, anchors, 13021))
  assert.deepEqual(
    forward.map((s) => s.id),
    [...stops],
  )
  assert(forward.every((s) => s.local === 0))
  assert.deepEqual(
    anchors.toReversed().map((y) => unified(y, anchors, 13021)),
    forward.toReversed(),
  )
})
test('Elastic scroll and footer clamp without camera overshoot', () => {
  assert.equal(unified(-220, anchors, 13021).route, 0)
  assert.equal(unified(15000, anchors, 13500).route, 7)
  assert.equal(unified(13030, anchors, 13500).progress, 13030 / 13500)
})
test('Pinned span uses actual measured length', () => {
  const s = unified((4000 + 7350) / 2, anchors, 13021)
  assert.equal(s.id, 'symbols')
  assert.equal(s.local, 0.5)
  assert.equal(s.route, 2.5)
})
