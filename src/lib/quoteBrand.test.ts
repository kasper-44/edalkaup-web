import assert from 'node:assert/strict'
import { quoteBrands, readQuoteDraft, isQuoteBrand } from './quoteBrand'
import { parseContactPayload } from './contactRequest'

for (const brand of ['edaldekk', 'edalpartar'] as const) {
  const info = quoteBrands[brand]
  const data = { brand, type: 'quote:review', message: '  Tilboðsbeiðni\nTakk!  ' }
  for (const origin of info.origins) {
    assert.equal(readQuoteDraft(brand, origin, data), 'Tilboðsbeiðni\nTakk!')
    assert.equal(readQuoteDraft(brand, origin, { ...data, type: 'quote:send' }), null)
    assert.equal(readQuoteDraft(brand, origin, { ...data, brand: 'other' }), null)
    for (const message of [null, [], {}, '   ', 'a'.repeat(4001)]) {
      assert.equal(readQuoteDraft(brand, origin, { ...data, message }), null)
    }
    assert.equal(readQuoteDraft(brand, origin, { ...data, message: 'a'.repeat(4000) })?.length, 4000)
  }
  const other = brand === 'edalpartar' ? 'edaldekk' : 'edalpartar'
  for (const origin of [quoteBrands[other].home, info.home + '.example.com', 'null', '', info.home.replace('https:', 'http:')]) {
    assert.equal(readQuoteDraft(brand, origin, data), null)
  }
  const parsed = parseContactPayload({ name: 'Kaupandi', email: 'test@example.com', message: data.message, source: brand, car: 'not a car' })
  assert.ok(parsed.ok)
  assert.equal(parsed.value.quoteBrand, info.name)
  assert.equal(parsed.value.car, '')
}
for (const unknown of ['__proto__', 'constructor', 'bilur', null, 'Eðaldekk']) {
  assert.equal(isQuoteBrand(unknown), false)
}
