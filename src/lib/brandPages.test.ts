import assert from 'node:assert/strict'
import { brandPaths, brandSlug, carsForBrand } from './inventory'
import { inventoryListJsonLd } from './pageSeo'
import { adaptCar } from './adaptPublicCar'

assert.equal(brandSlug('Cadillac'), 'cadillac')
assert.equal(brandSlug('Land Rover'), 'land-rover')
assert.equal(brandSlug('GMC'), 'gmc')

const publicMakes = ['Ford', 'Toyota', 'Cadillac', 'Land Rover', 'Cadillac']
assert.deepEqual(brandPaths(publicMakes), [
  '/bilar/framleidandi/ford',
  '/bilar/framleidandi/toyota',
  '/bilar/framleidandi/cadillac',
  '/bilar/framleidandi/land-rover',
])

// Empty makes are not emitted. The route calls notFound() and the metadata is noindex.
assert.deepEqual(brandPaths([]), [])
assert.equal(brandPaths(['GMC', 'Volvo']).includes('/bilar/framleidandi/cadillac'), false)
assert.deepEqual(carsForBrand([{ make: 'GMC' }, { make: 'Volvo' }], 'cadillac'), [])

const vistiq = adaptCar({
  id: 'd4697aa7-e980-483f-962d-690ffc0d1f2c',
  make: 'Cadillac',
  model: 'Vistiq',
  trim: 'Luxury AWD',
  title: 'Cadillac Vistiq Luxury AWD',
  year: 2026,
  status: 'live',
  images: ['https://example.com/cadillac.jpg'],
})
const gmc = adaptCar({
  id: 'd3bc6ca2-0000-4000-8000-000000000001',
  make: 'GMC',
  model: 'Sierra EV',
  title: 'GMC Sierra EV Denali Max Range',
  year: 2026,
  status: 'live',
  images: ['https://example.com/gmc.jpg'],
})

assert.deepEqual(carsForBrand([vistiq, gmc], 'cadillac').map((car) => car.id), [vistiq.id])
assert.deepEqual(brandPaths([vistiq.make, gmc.make]), [
  '/bilar/framleidandi/cadillac',
  '/bilar/framleidandi/gmc',
])

const jsonLd = inventoryListJsonLd([vistiq], '/bilar/framleidandi/cadillac', 'Cadillac bílar til sölu')
assert.equal(jsonLd['@type'], 'CollectionPage')
assert.equal(jsonLd.url, 'https://www.edalkaup.is/bilar/framleidandi/cadillac')
assert.equal(jsonLd.mainEntity.numberOfItems, 1)
assert.equal(jsonLd.mainEntity.itemListElement[0].name, 'Cadillac Vistiq Luxury AWD')
assert.equal(jsonLd.mainEntity.itemListElement[0].url, 'https://www.edalkaup.is/bilar/cadillac-vistiq-luxury-awd-d4697a')
JSON.parse(JSON.stringify(jsonLd))

console.log('Brand pages are generated from public makes')
