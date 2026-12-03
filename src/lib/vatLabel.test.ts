import assert from 'node:assert/strict'
import {
  isMissingVatLabelColumn,
  omitVatLabelIfColumnMissing,
  parseVatLabel,
  readVatLabel,
} from './vatLabel'

assert.equal(readVatLabel('m/VSK'), 'm/VSK')
assert.equal(readVatLabel('+ VSK'), '+ VSK')
assert.equal(readVatLabel('none'), 'none')
assert.equal(readVatLabel(null), null)
assert.equal(readVatLabel(undefined), null)
assert.equal(readVatLabel(''), null)
assert.equal(readVatLabel('+VSK'), null)
assert.equal(readVatLabel('án VSK'), null)

assert.deepEqual(parseVatLabel(null), { ok: true, value: null })
assert.deepEqual(parseVatLabel(''), { ok: true, value: null })
assert.deepEqual(parseVatLabel('m/VSK'), { ok: true, value: 'm/VSK' })
assert.deepEqual(parseVatLabel('+ VSK'), { ok: true, value: '+ VSK' })
assert.deepEqual(parseVatLabel('none'), { ok: true, value: 'none' })
assert.deepEqual(parseVatLabel('+VSK'), { ok: false })
assert.deepEqual(parseVatLabel('true'), { ok: false })
assert.deepEqual(parseVatLabel(false), { ok: false })

assert.equal(isMissingVatLabelColumn({ code: '42703', message: 'column cars.vat_label does not exist' }), true)
assert.equal(isMissingVatLabelColumn({ code: 'PGRST204', message: "Could not find the 'vat_label' column in the schema cache" }), true)
assert.equal(isMissingVatLabelColumn({ code: '42703', message: 'column cars.youtube_url does not exist' }), false)
assert.equal(isMissingVatLabelColumn({ message: 'something else' }), false)

const clear = omitVatLabelIfColumnMissing(
  { vat_label: null, title: 'Test' },
  { code: '42703', message: 'column cars.vat_label does not exist' },
)
assert.equal(clear.retry, true)
assert.equal(clear.reject, false)
assert.deepEqual(clear.row, { title: 'Test' })

const set = omitVatLabelIfColumnMissing(
  { vat_label: '+ VSK', title: 'Test' },
  { code: '42703', message: 'column cars.vat_label does not exist' },
)
assert.equal(set.retry, false)
assert.equal(set.reject, true)

console.log('vatLabel tests passed')
