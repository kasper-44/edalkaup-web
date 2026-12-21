import assert from 'node:assert/strict'
import { alternativeIntent, validGroup, recommendCards } from './alternativeGroup'

assert.deepEqual(alternativeIntent('/bilar/gmc-hummer-ev-pickup-cd9e35'), { model: 'GMC Hummer EV Pickup', group: 'rafmagnspallbilar' })
assert.equal(alternativeIntent('/bilar/ford-transit-custom-l1h1-f3f4c0').group, 'sendibilar')
assert.equal(alternativeIntent('/bilar/tesla-model-y-long-range-awd-21f107').group, 'rafmagnsbilar')
assert.equal(alternativeIntent('/bilar/land-rover-discovery-bb6f7c').group, 'jeppar')
assert.equal(alternativeIntent('/bilar/toyota-hilux-ad0891').group, 'pallbilar')
for (const path of ['/bilar/volvo-xc6000-abcdef','/bilar/volvo-xc60','/bilar/hallo-123456','/bilar/__proto__','/bilar/volvo-xc60/extra-123456','/foo/toyota-hilux-ad0891']) {
  assert.deepEqual(alternativeIntent(path), { model: '', group: 'allir' })
}
for (const key of ['__proto__', 'constructor', 'foo', 'ALLIR']) assert.equal(validGroup(key), false)
const rows = ['Kia EV5', 'Toyota Prius', 'Mazda 3', '2025 Volvo EX90 Twin Motor'].map(title => ({ title, slug:'', image:'', specs:'', price:'' }))
assert.equal(recommendCards(rows, 'Volvo EX90')[0].title, rows[3].title)
assert.deepEqual(recommendCards(rows, ''), [])
assert.deepEqual(recommendCards([], 'Volvo EX90'), [])

// Only comparable live families, even when other inventory was listed more recently.
const cars = [
  'Maxus eDeliver 9', 'GMC Sierra 2500HD', 'Ford F-350', 'Ford F-150 Platinum', 'Toyota Tundra', 'Chevrolet Silverado 1500',
  'Kia EV5 AWD', 'Kia EV5 Long Range', 'Audi Q6 e-tron', 'Volvo EX90', 'Cadillac Vistiq', 'Volvo XC90',
  'Toyota Sequoia TRD Pro', 'Toyota Sequoia Platinum', 'Tesla Model YX',
].map((title, i) => ({ title, slug: String(i), image: '', specs: '', price: '' }))
const choices = (model: string) => recommendCards(cars, model).map(c => c.title)
assert.deepEqual(choices('Tesla Model Y'), ['Kia EV5 AWD', 'Audi Q6 e-tron', 'Volvo EX90'])
assert.deepEqual(choices('Ram 1500'), ['Ford F-150 Platinum', 'Chevrolet Silverado 1500', 'Toyota Tundra'])
assert.deepEqual(choices('Cadillac Lyriq'), ['Cadillac Vistiq', 'Kia EV5 AWD', 'Audi Q6 e-tron'])
assert.deepEqual(choices('Toyota Sequoia'), ['Toyota Sequoia TRD Pro', 'Toyota Sequoia Platinum'])
for (const model of ['Ford Explorer', 'Land Rover Discovery']) {
  assert.deepEqual(choices(model), ['Volvo XC90', 'Toyota Sequoia TRD Pro', 'Cadillac Vistiq'])
}
assert.deepEqual(recommendCards(cars.slice(0, 3), 'Ram 1500'), [])
assert.deepEqual(recommendCards(cars, 'Unrecognised'), [])
