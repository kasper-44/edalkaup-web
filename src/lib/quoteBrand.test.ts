import assert from 'node:assert/strict'
import { emptyQuote, updateQuote, quoteBrands, readQuoteDraft, isQuoteBrand } from './quoteBrand'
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

const first = updateQuote(emptyQuote, { type: 'review', value: 'Fjögur dekk' })
const second = { type: 'review', value: 'Tvö dekk' } as const
const different = { type: 'review', value: 'Eitt dekk' } as const
assert.equal(updateQuote(first, second).value, second.value)
const edited = updateQuote(first, { type: 'edit', value: 'Eigin skilaboð' })
const paused = updateQuote(edited, second)
assert.equal(paused.value, edited.value)
assert.equal(paused.incoming, second.value)
assert.deepEqual(updateQuote(paused, second), paused)
assert.deepEqual(updateQuote(paused, { type: 'review', value: first.source }), edited)
const kept = updateQuote(paused, { type: 'keep' })
assert.equal(kept.incoming, null)
assert.equal(kept.value, edited.value)
assert.deepEqual(updateQuote(kept, second), kept)
const latest = updateQuote(paused, different)
assert.equal(latest.incoming, different.value)
assert.deepEqual(updateQuote(latest, { type: 'replace' }), updateQuote(emptyQuote, different))
const blank = updateQuote(first, { type: 'edit', value: '' })
assert.equal(updateQuote(blank, second).incoming, second.value)
assert.deepEqual(updateQuote(paused, { type: 'clear' }), emptyQuote)
