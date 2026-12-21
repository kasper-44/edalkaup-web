import assert from 'node:assert/strict'
import { EMPTY_FILTERS, filterCars, sortCars, parseInventoryFilters, fuelLabel, activeInventoryFilters, bodyLabel, carCount, driveKey, estimatedVatTotal, wholeNumber } from './inventory'
import { changeFilter, facetOptions, inventoryQuery, readInventoryState, recoveryFilters } from './inventoryControls'
import { adaptCar } from './adaptPublicCar'
import { carJsonLd, listingMetaDescription } from './listingSeo'
import { listingCopy } from './listingCopy'

const electric = adaptCar({ id: 'electric', make: 'Toyota', model: 'bZ4X', year: 2025, price_isk: 4000000, mileage_km: 20000, fuel_type: 'Electric', body_type: 'SUV', images: ['https://example.com/car.jpg'] })
const cheap = adaptCar({ id: 'cheap', make: 'Ford', model: 'Transit', year: 2020, price_isk: 2000000, mileage_km: 120000, fuel_type: 'Diesel', body_type: 'Sendibíll' })
const familyModels = [
  { ...electric, make: 'Volvo', model: 'EX90', seats: 7 },
  { ...electric, make: 'Kia', model: 'EV5', seats: 5 },
  { ...electric, make: 'Hyundai', model: 'IONIQ 5', year: 2019, seats: 5 },
]
const familyMatches = (q: string) => filterCars(familyModels, { ...EMPTY_FILTERS, q }).map(car => car.model)
assert.deepEqual(familyMatches('EV 9'), [])
assert.deepEqual(familyMatches('IONIQ 9'), [])
assert.deepEqual(familyMatches('IONIQ5'), ['IONIQ 5'])
assert.deepEqual(familyMatches('Kia EV 5'), ['EV5'])
assert.deepEqual(familyMatches('EX 90'), ['EX90'])
assert.deepEqual(familyMatches('EV 7 sæta'), ['EX90'])
assert.deepEqual(familyMatches('EV 4x4'), [])
const unknown = adaptCar({ id: 'unknown', make: 'Ford', model: 'Explorer', year: 2022, price_isk: null, mileage_km: null })
assert.equal(unknown.mileage, null)
assert.equal(unknown.drivetrain, 'Ótilgreint')
assert.equal(unknown.bodyType, 'Ótilgreint')
assert.equal(fuelLabel('Plug-in Hybrid'), 'Tengiltvinn')
assert.equal(fuelLabel('Electric'), 'Rafmagn')
assert.equal(fuelLabel('Dísel'), 'Dísil')
assert.equal(fuelLabel('Gasoline / Electric'), 'Tvinn')
assert.deepEqual(filterCars([electric, cheap, unknown], { ...EMPTY_FILTERS, maxPrice: '3000000' }).map(car => car.id), ['cheap'])
assert.deepEqual(filterCars([electric, cheap, unknown], { ...EMPTY_FILTERS, maxMileage: '50000' }).map(car => car.id), ['electric'])
assert.deepEqual(filterCars([electric, cheap], { ...EMPTY_FILTERS, q: 'toyota 2025' }).map(car => car.id), ['electric'])
assert.equal(filterCars([electric], { ...EMPTY_FILTERS, q: 'not-a-model' }).length, 0)
assert.equal(filterCars([electric], { ...EMPTY_FILTERS, minPrice: '5000000', maxPrice: '2000000' }).length, 0)
assert.deepEqual(sortCars([unknown, cheap, electric], 'price-high').map(car => car.id), ['electric', 'cheap', 'unknown'])
assert.deepEqual(sortCars([unknown, electric, cheap], 'price-low').map(car => car.id), ['cheap', 'electric', 'unknown'])
assert.deepEqual(sortCars([unknown, cheap, electric], 'mileage').map(car => car.id), ['electric', 'cheap', 'unknown'])
assert.deepEqual(sortCars([cheap, electric], 'newest').map(car => car.id), ['cheap', 'electric'])
assert.equal(parseInventoryFilters({ minPrice: '-1', maxYear: ['2025'], maxMileage: 'garbage' }).minPrice, '')
assert.equal(parseInventoryFilters({ q: 'Toyota', maxPrice: '2000000' }).maxPrice, '2000000')
assert.equal(listingMetaDescription({ make: 'Ford', model: 'Explorer', year: 2022, mileage_km: null }).includes('akstur ótilgreindur'), true)
assert.equal('itemCondition' in carJsonLd({ make: 'Ford', model: 'Explorer', year: 2022, mileage_km: null }, 'id'), false)
assert.equal(listingCopy('Lýsing á bíl\nVIN: PRIVATE\nOriginal price: $100'), 'Lýsing á bíl')
console.log('Inventory filters, unknown data, sorting and listing copy passed')

assert.deepEqual(activeInventoryFilters(EMPTY_FILTERS), [])
const active = activeInventoryFilters(parseInventoryFilters({ q: 'BMW', maxPrice: '5000000', maxMileage: '0', minYear: '-1' }))
assert.deepEqual(active.map(item => item.key), ['q', 'maxPrice', 'maxMileage'])
assert.equal(active.find(item => item.key === 'maxPrice')?.label, 'Verð til 5.000.000 kr.')
assert.equal(active.find(item => item.key === 'maxMileage')?.label, 'Akstur til 0 km')
const withoutPrice = { ...EMPTY_FILTERS, q: 'BMW', maxPrice: '' }
assert.deepEqual(activeInventoryFilters(withoutPrice).map(item => item.key), ['q'])

// Mixed drivetrain records are not pure EVs. Search uses canonical display
// labels and retains North American model punctuation in the actual listings.
const pickup = adaptCar({ id: 'pickup', make: 'Ford', model: 'F-150', year: 2024, fuel_type: 'Hybrid', body_type: 'Pick-up', drivetrain: '4WD', seats: 5 })
const hybrid = adaptCar({ id: 'hybrid', make: 'Volvo', model: 'XC90', year: 2021, fuel_type: 'Dísel/Rafmagn', body_type: 'SUV', drivetrain: 'Fjórhjóladrif', seats: 7 })
const diesel = adaptCar({ id: 'diesel', make: 'Chevrolet', model: 'Silverado', year: 2025, fuel_type: 'Diesel', body_type: 'Pallbíll', drivetrain: 'RWD' })
const fleet = [pickup, hybrid, diesel, electric, cheap, unknown]
const ids = (filters: Partial<typeof EMPTY_FILTERS>) => filterCars(fleet, { ...EMPTY_FILTERS, ...filters }).map(car => car.id)
assert.equal(fuelLabel('Dísel/Rafmagn'), 'Tvinn')
assert.equal(fuelLabel('Diesel / Electric'), 'Tvinn')
assert.equal(fuelLabel('Plug-in Diesel / Electric'), 'Tengiltvinn')
assert.deepEqual(ids({ fuel: 'Rafmagn' }), ['electric'])
assert.deepEqual(ids({ q: 'EV' }), ['electric'])
assert.deepEqual(ids({ q: 'Rafmagnsbilar' }), ['electric'])
assert.deepEqual(ids({ q: 'AWD' }), ['pickup', 'hybrid'])
assert.deepEqual(filterCars([{ ...hybrid, title: 'T8 Diesel / Electric' }], { ...EMPTY_FILTERS, q: 'electric' }), [])
assert.deepEqual(ids({ q: 'F150 4x4' }), ['pickup'])
assert.deepEqual(ids({ q: 'F-150 2024' }), ['pickup'])
assert.deepEqual(ids({ q: 'jeppi 7 sæta' }), ['hybrid'])
assert.deepEqual(ids({ q: 'fjórhjóladrif 7 manna' }), ['hybrid'])
assert.deepEqual(ids({ q: '4 × 4 7 saeta' }), ['hybrid'])
assert.deepEqual(ids({ q: '7 sæti' }), ['hybrid'])
assert.deepEqual(ids({ q: 'pallbilar diesel' }), ['diesel'])
assert.deepEqual(ids({ q: 'disil' }), ['diesel', 'cheap'])
assert.deepEqual(ids({ drivetrain: '4x4' }), ['pickup', 'hybrid'])
assert.deepEqual(ids({ minSeats: '7' }), ['hybrid'])
assert.deepEqual(ids({ minSeats: '3' }), ['pickup', 'hybrid'])
assert.deepEqual(ids({ bodyType: 'Pick-up' }), ['pickup', 'diesel'])
assert.deepEqual(ids({ model: 'XC90' }), ['hybrid'])
assert.equal(driveKey('E-4WD'), '4x4')
assert.equal(driveKey('AWD'), '4x4')
assert.equal(driveKey('Framhjóladrif'), 'fwd')
assert.equal(bodyLabel('Minivan'), 'Minivan')
assert.equal(wholeNumber('10.000.000 kr.'), '10000000')
assert.equal(wholeNumber('40 000 km'), '40000')
for (const input of ['1e7', '-123', '1.5', '5.00.0', '18x', '0x10', '1234567890123']) assert.equal(wholeNumber(input), '')
assert.deepEqual([1, 11, 21, 111].map(n => carCount(n)), ['1 bíll', '11 bílar', '21 bíll', '111 bílar'])
assert.equal(carCount(2, true), '2 bíla')
assert.equal(carCount(1, true), '1 bíl')

const ford = { ...EMPTY_FILTERS, make: 'Ford', model: 'F-150' }
assert.equal(changeFilter(ford, 'make', 'Toyota').model, '')
assert.equal(changeFilter(ford, 'make', '').model, 'F-150')
assert.equal(facetOptions(fleet, ford, 'make').find(item => item.value === 'Toyota')?.count, 1)
assert.equal(facetOptions(fleet, ford, 'model').some(item => item.value === 'XC90'), false)
assert.equal(facetOptions(fleet, EMPTY_FILTERS, 'bodyType').find(item => item.value === 'Pallbíll')?.count, 2)
assert.equal(facetOptions(fleet, EMPTY_FILTERS, 'minSeats').find(item => item.value === '5')?.count, 2)
const noFordEV = { ...EMPTY_FILTERS, make: 'Ford', fuel: 'Rafmagn' }
assert.deepEqual(recoveryFilters(fleet, noFordEV).map(item => item.count), [1, 3])
const compare = readInventoryState('?saved=1&sort=year&compare=' + [pickup.slug, 'bad', hybrid.slug, pickup.slug, diesel.slug, unknown.slug].join(','), fleet)
assert.equal(compare.savedOnly, true)
assert.equal(compare.compareOpen, true)
assert.deepEqual(compare.selected, [pickup.slug, hybrid.slug, diesel.slug])
const query = inventoryQuery('?utm_source=search&q=Ford', compare)
assert.ok(query.includes('utm_source=search'))
assert.ok(!query.includes('q=Ford'))
assert.deepEqual(readInventoryState(query, fleet), compare)
assert.equal(readInventoryState(query, [pickup]).compareOpen, false)
assert.equal(readInventoryState('?bodyType=Pick-up&drivetrain=AWD&maxPrice=5.000.000', fleet).filters.maxPrice, '5000000')
assert.equal(readInventoryState('?drivetrain=AWD', fleet).filters.drivetrain, '4x4')

// A buyer seeking exactly seven seats can exclude larger cars. Clearing the
// seat constraint must also clear its exact-match modifier.
const peopleCarrier = { ...hybrid, seats: 8, id: 'van' }
const family = { ...EMPTY_FILTERS, minSeats: '7' }
const exact = { ...family, exactSeats: '1' }
assert.equal(filterCars([...fleet, peopleCarrier], family).length, 2)
assert.deepEqual(filterCars([...fleet, peopleCarrier], exact), [hybrid])
assert.deepEqual(activeInventoryFilters(exact), [{ key: 'minSeats', label: 'Nákvæmlega 7 sæti' }])
assert.equal(facetOptions([...fleet, peopleCarrier], exact, 'minSeats').find(item => item.value === '7')?.count, 1)
assert.deepEqual(changeFilter(exact, 'minSeats', ''), EMPTY_FILTERS)
assert.equal(parseInventoryFilters({ exactSeats: '1' }).exactSeats, '')

// A budget always uses the displayed price unless the buyer requests an
// estimate and the listing itself specifies that VAT must be added.
const plusVat = { ...pickup, vatLabel: '+ VSK' as const, price: 10490000 }
const comparator = { ...electric, price: 11000000 }
const cars = [plusVat, comparator, unknown]
const limit = { ...EMPTY_FILTERS, maxPrice: '11000000' }
assert.equal(estimatedVatTotal(plusVat), 13007600)
assert.equal(estimatedVatTotal({ price: 0, vatLabel: '+ VSK' }), null)
assert.equal(estimatedVatTotal({ price: 100003, vatLabel: '+ VSK' }), 124004)
for (const vatLabel of ['none', 'm/VSK', undefined, null] as const) {
  assert.equal(estimatedVatTotal({ ...plusVat, vatLabel }), null)
}
assert.equal(estimatedVatTotal(cheap), null) // No estimate inferred for a van.
assert.deepEqual(filterCars(cars, limit), [plusVat, comparator])
assert.deepEqual(filterCars(cars, { ...limit, includeVat: '1' }), [comparator])
assert.deepEqual(filterCars(cars, { ...limit, includeVat: '1', maxPrice: '13007599' }), [comparator])
assert.deepEqual(filterCars(cars, { ...limit, includeVat: '1', maxPrice: '13007600' }), [plusVat, comparator])
assert.deepEqual(filterCars(cars, { ...limit, includeVat: '1', minPrice: '13007600', maxPrice: '' }), [plusVat])
assert.deepEqual(sortCars(cars, 'price-low'), [plusVat, comparator, unknown])
assert.deepEqual(sortCars(cars, 'price-low', true), [comparator, plusVat, unknown])
assert.deepEqual(sortCars(cars, 'price-high', true), [plusVat, comparator, unknown])
assert.equal(parseInventoryFilters({ includeVat: 'true' }).includeVat, '')
const optedIn = readInventoryState('?includeVat=1&maxPrice=8.000.000&minSeats=7&exactSeats=1', fleet)
assert.equal(optedIn.filters.maxPrice, '8000000')
assert.deepEqual(readInventoryState(inventoryQuery('', optedIn), fleet), optedIn)
assert.equal(plusVat.price, 10490000)
