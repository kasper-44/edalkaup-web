import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import VolvoExamples from '@/components/VolvoExamples'
import { ex40Cars } from '@/data/ex40'
import { ex60Cars } from '@/data/ex60'
import { xc90Cars } from '@/data/xc90'

// The inactive campaign renderer can never treat placeholder inventory as an offer.
for (const [name, cars] of [['EX40', ex40Cars], ['EX60', ex60Cars], ['XC90', xc90Cars]] as const) {
  const examples = cars.map(car => ({ ...car, deliveryEstimate: 'TEST-DATE', price: 7123456, status: 'available' }))
  const markup = renderToStaticMarkup(createElement(VolvoExamples, { model: name, hero: '/images/demo.jpg', examples }))
  assert.equal((markup.match(/<article>/g) || []).length, new Set(cars.map(car => car.exteriorColor)).size)
  assert.match(markup, /href="\/bilar\?make=Volvo"/)
  assert.match(markup, /href="\/hafa-samband"/)
  assert.match(markup, /Dæmi um útfærslur/)
  assert.doesNotMatch(markup, /Laus|Frátekinn|Selt|bílar í boði|TEST-DATE|afhending|7\.123\.456|7123456|kr\./i)
}
