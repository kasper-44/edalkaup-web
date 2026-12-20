import assert from 'node:assert/strict'
import { adaptCar } from './adaptPublicCar'
import { relatedCars } from './relatedCars'

const pickup = adaptCar({
  id: 'vehicle-a', make: 'Ford', model: 'F-150', body_type: 'Pallbíll',
  fuel_type: 'Dísil', price_isk: 5_000_000, vat_label: 'm/VSK',
})
const sameModel = { ...pickup, id: 'vehicle-b', price: 9_000_000 }
const crossover = { ...pickup, id: 'vehicle-c', bodyType: 'SUV', model: 'Kuga' }
const pickup2 = { ...pickup, id: 'vehicle-d', bodyType: 'Pick-up', make: 'Toyota', model: 'Hilux' }
const pickup3 = { ...pickup2, id: 'vehicle-e', price: 8_000_000 }
const beforeVat = { ...pickup2, id: 'vehicle-f', vatLabel: '+ VSK' as const }
const sold = { ...pickup, id: 'vehicle-g', status: 'sold' as const }
const candidates = [pickup, sold, crossover, pickup3, pickup2, sameModel]
assert.deepEqual(relatedCars(pickup, candidates), [sameModel, pickup2, pickup3])
assert.deepEqual(relatedCars(pickup, [beforeVat, pickup3]), [pickup3, beforeVat])
assert.deepEqual(relatedCars(pickup, [pickup, sold]), [])
assert.equal(candidates[0], pickup)

const sparse = adaptCar({ id: 'sparse', make: 'Renault', model: 'Captur', price_isk: 790_000 })
const sparse2 = { ...sparse, id: 'also-sparse', make: 'Kia', model: 'Rio', price: 18_000_000 }
const closest = { ...crossover, price: 800_000 }
assert.deepEqual(relatedCars(sparse, [sparse2, closest]), [closest, sparse2])
const ev = { ...crossover, id: 'ev', model: 'Mustang Mach-E', fuelType: 'Electric' }
const otherEv = { ...crossover, id: 'other-ev', make: 'Kia', model: 'EV5', bodyType: 'Jeppi', fuelType: 'Rafmagn' }
assert.deepEqual(relatedCars(ev, [crossover, otherEv]), [otherEv, crossover])
console.log('related car relevance and VAT basis passed')
