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
assert.deepEqual(recommendCards(rows, ''), rows.slice(0, 3))
assert.deepEqual(recommendCards([], 'Volvo EX90'), [])
