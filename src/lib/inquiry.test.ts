import assert from 'node:assert/strict'
import { inquiryAccepted } from './inquiry'

assert.equal(inquiryAccepted({ ok: true }), true)
for (const failure of [false, undefined, null, {}, '', { ok: 'true' }, { ok: false }]) {
  assert.equal(inquiryAccepted(failure), false)
}
