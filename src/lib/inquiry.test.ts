import assert from 'node:assert/strict'
import { toggleQuestion, vehicleQuestions, inquiryAccepted } from './inquiry'

const [delivery, price] = vehicleQuestions
const custom = 'Góðan dag!\nGetið þið sent mér fleiri myndir?'
assert.equal(toggleQuestion('', delivery.text), delivery.text)
assert.equal(toggleQuestion(delivery.text, delivery.text), '')
const both = toggleQuestion(toggleQuestion(custom, delivery.text), price.text)
assert.equal(both, [custom, delivery.text, price.text].join('\n'))
assert.equal(toggleQuestion(both, delivery.text), [custom, price.text].join('\n'))
assert.equal(toggleQuestion(custom + '\n', delivery.text), custom + '\n' + delivery.text)
const edited = delivery.text + ' Takk.'
assert.equal(toggleQuestion(edited, delivery.text), edited + '\n' + delivery.text)
assert.equal(inquiryAccepted({ ok: true }), true)
for (const failure of [false, undefined, null, {}, '', { ok: 'true' }, { ok: false }]) {
  assert.equal(inquiryAccepted(failure), false)
}
