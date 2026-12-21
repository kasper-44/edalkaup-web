import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import CarDetail from '@/components/CarDetail'
import { SITE_ORIGIN } from '@/lib/site'

const pickup = {
  id: 'abcdef00-fa44-4444-9999-405433444444', make: 'Ford', model: 'F-150', year: 2024,
  title: 'Ford F-150 [ABCDEFG1234567890]', vin: 'ABCDEFG1234567890',
  location_country: 'IS', price_isk: 7_900_000, body_type: 'Pallbíll', vat_label: '+ VSK',
  mileage_km: 0, seats: 5, doors: 4, towing_kg: 3500, fuel_type: 'Dísil',
  description_is: 'VIN: ABCDEFG1234567890\nDealer: Test supplier\n\nHelstu atriði:\n• Þjónustubók',
  images: ['/test-images/car-a.jpg', '/test-images/car-b.jpg'],
}
function render(values: Partial<Parameters<typeof CarDetail>[0]['car']> = {}, hasRelated = false) {
  return renderToStaticMarkup(createElement(CarDetail, { car: { ...pickup, ...values }, hasRelated }))
}
function summary(html: string) {
  return Array.from(html.split('</dl>')[0].matchAll(/<dt[^>]*>([^<]+)<\/dt><dd[^>]*>([^<]+)<\/dd>/g),
    ([, label, value]) => [label, value])
}
const local = render({}, true)
assert.match(local, /Til sölu · Á Íslandi/)
assert.match(local, /7\.900\.000 kr\./)
assert.match(local, /\+ VSK/)
assert.match(local, /Virðisaukaskattur bætist við/)
assert.match(local, /Áætlað með 24% VSK <strong[^>]*>9\.796\.000 kr\.<\/strong>/)
assert.doesNotMatch(render({ vat_label: null, body_type: 'Sendibíll' }), /Áætlað með/)
assert.doesNotMatch(render({ vat_label: 'm/VSK' }), /Áætlað með/)
assert.match(local, />0 km</)
assert.match(local, /3\.500 kg/)
assert.match(local, />Sæti<.*?>5</)
assert.match(local.split('</dl>')[0], />Sæti<.*?>5</)
assert.match(local, /Auglýsing ABCDEF/)
const inquiry = local.slice(local.indexOf('<form'), local.indexOf('</form>'))
assert.match(inquiry, /class="[^"]*listing-inquiry/)
assert.match(inquiry, /class="inquiry-photo"><img[^>]*alt=""[^>]*car-a\.jpg/)
assert.doesNotMatch(inquiry, /car-b\.jpg/)
assert.doesNotMatch(render({ images: [] }), /class="inquiry-photo"/)
assert.match(inquiry, /<input(?=[^>]*name="phone")[^>]*autoComplete="tel"/i)
assert.match(inquiry, /name="message"[^>]*rows="3"[^>]*required/)
assert.match(inquiry, /<h3[^>]*>Spyrja um bílinn.*>2024 #ABCDEF<.*<\/h3>.*Ford F-150/)
assert.match(inquiry, /name="message"[^>]*><\/textarea>/)
assert.doesNotMatch(inquiry, /name="carReference"|abcdef00-fa44|ABCDEFG1234567890/)
assert.doesNotMatch(local, /Staðfesta sætafjölda|data-question="Rafhlaða"/)
assert.match(local, /Þjónustubók/)
assert.match(local, /Allar myndir <span>1\/2<\/span>/)
assert.doesNotMatch(local, /aria-label="Allar myndir/)
assert.match(local, /href="\/bilar\?pick=ford-f-150-abcdef"/)
assert.match(local, /href="#fleiri-bilar"/)
assert.match(local, /href="#fyrirspurn"/)
assert.ok(local.includes(encodeURIComponent(SITE_ORIGIN + '/bilar/ford-f-150-abcdef')))
assert.doesNotMatch(local, /ABCDEFG1234567890|Test supplier|Original price:/)

const unknown = render({
  location_country: null, vat_label: 'none', mileage_km: null, description_is: 'Dealer: Supplier',
  in_transit: false, expected_arrival: 'væntanlegur í janúar', images: [pickup.images[0]],
  seats: 0, towing_kg: null,
})
assert.match(unknown, /Fjöldi sæta.*Óskráður/)
assert.deepEqual(summary(unknown).slice(3), [['Sæti', 'Óskráð'], ['Drif', 'Óskráð'], ['Gírkassi', 'Ótilgreint']])
assert.doesNotMatch(unknown, /Á Íslandi|væntanlegur í janúar|Allar myndir|Dráttargeta/)
assert.doesNotMatch(unknown, /m\/VSK|\+ VSK|Virðisaukaskattur|0 km<|href="#lysing"|href="#fleiri-bilar"/)
const sparse = render({
  title: 'Ford F-150 XLT Panorama', trim: 'XLT', seats: null, towing_kg: null,
  transmission: 'Sjálfskipting', exterior_colour: 'Grár / svart þak',
})
assert.deepEqual(summary(sparse).slice(3), [['Ytri litur', 'Grár / svart þak'], ['Gírkassi', 'Sjálfskipting']])
assert.match(sparse, /<h1[^>]*>Ford F-150 <span[^>]*>XLT Panorama<\/span><\/h1>/)
assert.match(sparse.split('</dl>')[1], /Drif.*Óskráð.*Fjöldi sæta.*Óskráður/)
assert.deepEqual(summary(render({ year: 0, fuel_type: '  ', mileage_km: null })).slice(0, 3), [
  ['Árgerð', 'Ótilgreint'], ['Akstur', 'Ótilgreint'], ['Orkugjafi', 'Ótilgreint'],
])
assert.match(render({ location_country: 'US', vat_label: 'm/VSK' }), /Frá Bandaríkjunum/)
assert.match(render({ location_country: 'CA', vat_label: 'm/VSK' }), /Virðisaukaskattur er innifalinn/)
const inbound = render({ in_transit: true, expected_arrival: 'janúar 2027' })
assert.match(inbound, /Til sölu · Á leiðinni/)
assert.match(inbound, /Væntanlegur: janúar 2027/)
assert.doesNotMatch(inbound, /Til sölu · Á Íslandi|Spyrja um skoðun/)
assert.match(render({ price_isk: null }), /Verð óákveðið/)
assert.doesNotMatch(render({ price_isk: 0 }), /Virðisaukaskattur|\+ VSK/)
const ev = render({
  fuel_type: 'Electric', body_type: 'SUV', seats: null, range_km: 470, battery_kwh: 95,
  description_is: 'Þrjár sætaraðir.\n\nTæknilýsing\n• Fyrst skráður: 4/2025',
})
assert.match(ev.split('</dl>')[0], /Sæti.*Óskráð.*Uppgefin drægni.*470 km.*Rafhlaða.*95 kWh/)
assert.doesNotMatch(ev, />Sæti<.*?>[37]</)
assert.match(ev, /Fyrst skráður: 4\/2025/)
for (const seats of [null, 7, 2.5]) {
  const detail = render({
    fuel_type: 'Rafmagn', seats, drivetrain: 'AWD', range_km: 470, horsepower_hp: 410, battery_kwh: 95.5,
    description_is: 'Þrjár sætaraðir.',
  })
  assert.deepEqual(summary(detail), [
    ['Árgerð', '2024'], ['Akstur', '0 km'], ['Orkugjafi', 'Rafmagn'], ['Sæti', seats === 7 ? '7' : 'Óskráð'],
    ['Afl', '410 hö'], ['Uppgefin drægni', '470 km'], ['Drif', 'Fjórhjóladrif'], ['Rafhlaða', '95,5 kWh'],
  ])
  assert.match(detail, /Dráttargeta.*3\.500 kg/)
}
assert.deepEqual(summary(render({ drivetrain: 'AWD', horsepower_hp: 210 })).slice(2), [
  ['Orkugjafi', 'Dísil'], ['Sæti', '5'], ['Drif', 'Fjórhjóladrif'], ['Dráttargeta', '3.500 kg'],
])
assert.deepEqual(summary(render({
  fuel_type: 'PHEV', drivetrain: 'FWD', horsepower_hp: 200, range_km: 0, battery_kwh: null, towing_kg: null,
})).slice(2), [
  ['Orkugjafi', 'Tengiltvinn'], ['Sæti', '5'], ['Afl', '200 hö'], ['Drif', 'Framhjóladrif'],
])
for (const view of [local, unknown, inbound, ev]) {
  // Vehicle facts and the seller's description stay. Buyers write their own questions.
  assert.doesNotMatch(view, /astand-heading|Ástand og afhending|data-question=|Veldu spurningu|Spyrja um afhendingu|Spyrja um staðsetningu|Staðfesta sætafjölda/)
  assert.match(view, /name="message"[^>]*><\/textarea>/)
  assert.match(view, /href="#fyrirspurn"/)
}
console.log('vehicle details, availability, privacy, pricing and inquiry links passed')
