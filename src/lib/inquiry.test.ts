import assert from 'node:assert/strict'
import { inquiryAccepted } from './inquiry'
import { availabilityMessage } from './goToInquiry'

assert.equal(inquiryAccepted({ ok: true }), true)
for (const failure of [false, undefined, null, {}, '', { ok: 'true' }, { ok: false }]) {
  assert.equal(inquiryAccepted(failure), false)
}

const search = { make: 'Toyota', model: '', q: 'Land Cruiser', maxPrice: '8500000', includeVat: '1', minYear: '2020' }
assert.equal(availabilityMessage(search), 'Ég er að leita að Toyota Land Cruiser.')
assert.equal(availabilityMessage({ ...search, q: ' Toyota Land Cruiser ' }), 'Ég er að leita að Toyota Land Cruiser.')
assert.equal(availabilityMessage({ ...search, q: '', model: 'Land Cruiser' }), 'Ég er að leita að Toyota Land Cruiser.')
assert.equal(availabilityMessage({ ...search, make: '', q: 'Škoda Enyaq iV' }), 'Ég er að leita að Škoda Enyaq iV.')
assert.equal(availabilityMessage({ ...search, make: '', q: '' }), '')
for (const q of ['8.500.000 kr.', '8500000', '8 500 000', 'nafn@example.is', 'https://example.com', '<b>text</b>']) {
  assert.equal(availabilityMessage({ ...search, q }), '')
}
