import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countdown } from '../src/time.ts'
const date = '2026-12-25T00:00:00+07:00'
for (const [time, mode, parts] of [
  ['2026-12-23T16:59:59Z', 'before', '01:00:00:01'],
  ['2026-12-23T17:00:00Z', 'eve', '01:00:00:00'],
  ['2026-12-24T16:59:59.999Z', 'eve', '00:00:00:01'],
  ['2026-12-24T17:00:00Z', 'day', '00:00:00:00'],
  ['2026-12-25T16:59:59Z', 'day', '00:00:00:00'],
  ['2026-12-25T17:00:00Z', 'after', '00:00:00:00'],
])
  test(time + ' in Vietnam', () => {
    const r = countdown(Date.parse(time), date)
    assert.equal(r.mode, mode)
    assert.equal(r.parts.join(':'), parts)
  })
