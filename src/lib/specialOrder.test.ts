import assert from 'node:assert/strict'
import { currentOrderExamples, examplePath, findOrderExample, orderExamples, orderTitle } from './specialOrder'
import { parseContactPayload } from './contactRequest'
import { SITE_ORIGIN } from './site'

assert.equal(new Set(orderExamples.map(examplePath)).size, orderExamples.length)
assert.equal(new Set(orderExamples.map(c => c.ref)).size, orderExamples.length)
assert.equal(currentOrderExamples(Date.parse('2026-12-20T23:59:59Z')), false)
assert.equal(currentOrderExamples(Date.parse('2026-12-21T00:00:00Z')), true)
assert.equal(currentOrderExamples(Date.parse('2026-12-31T23:59:59Z')), true)
assert.equal(currentOrderExamples(Date.parse('2027-01-01T00:00:00Z')), false)
for (const query of ['EV9', 'Kia EV 9', 'kia EV-9 land AWD']) assert.equal(findOrderExample(query)?.slug, 'kia-ev9')
for (const query of ['IONIQ 9', 'ioniq9', 'Hyundai IONIQ-9 Preferred AWD']) assert.equal(findOrderExample(query)?.slug, 'hyundai-ioniq-9')
for (const query of ['Kia EV7', 'EV5', 'ioniq 5', 'Something else', 'Kia', 'EV9 9000000', '']) assert.equal(findOrderExample(query), undefined)

assert.equal(findOrderExample('ev9', 'Hyundai'), undefined)
assert.equal(findOrderExample('IONIQ 9', 'Kia'), undefined)
assert.equal(findOrderExample('ev9', 'KIA')?.slug, 'kia-ev9')
for (const car of orderExamples) {
  const carUrl = SITE_ORIGIN + examplePath(car)
  const request = parseContactPayload({
    source: 'innflutningur', name: 'Test', email: 'test@example.com', message: 'Tilboð',
    car: orderTitle(car), carUrl,
  })
  assert(request.ok)
  assert.equal(request.value.sourceLabel, 'bílainnflutningur')
  assert.equal(request.value.carUrl, carUrl)
  assert.equal(request.value.car, [car.name, car.trim, car.year].join(' '))
  assert.equal(request.value.carVin, '')
  assert.equal(request.value.message, 'Tilboð')
}
