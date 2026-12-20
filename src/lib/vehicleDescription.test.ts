import assert from 'node:assert/strict'
import { searchVehicleDescription, vehicleParagraphs } from './vehicleDescription'

const copy = [
  'Nýlegur bíll. Tvö sett af dekkjum.',
  'Búnaður:\r\n• Hiti í framsætum\r\n• Bakkmyndavél\r\nBúnaður fer eftir útfærslu.',
  'Hver er drægnin?\r\nDrægni fer eftir hitastigi.',
  '• 2 lyklar\r\n• Aukadekk',
  'Verð: 7.500.000 kr. + VSK',
  'VIN: 1234567890\r\nDealer: Supplier\r\nOriginal price: 0',
].join('\r\n \r\n')
const p = vehicleParagraphs(copy)
assert.equal(p.length, 5)
assert.equal(p[0].heading, null)
assert.equal(p[1].heading, 'Búnaður:')
assert.deepEqual(p[1].lines, ['• Hiti í framsætum', '• Bakkmyndavél', 'Búnaður fer eftir útfærslu.'])
assert.equal(p[2].heading, 'Hver er drægnin?')
assert.equal(p[3].heading, null)
assert.equal(p[4].lines[0], 'Verð: 7.500.000 kr. + VSK')
const query = searchVehicleDescription(p, 'bunadur framsaetum')
assert.deepEqual(query.matches, [p[1]])
assert.equal(query.highlight?.('Búnaður:'), true)
assert.equal(query.highlight?.('framsætum'), true)
assert.equal(query.highlight?.('Bakkmyndavél'), false)
assert.deepEqual(searchVehicleDescription(p, 'DRÆGNI').matches, [p[2]])
assert.deepEqual(searchVehicleDescription(p, 'dragett').matches, [])
assert.deepEqual(searchVehicleDescription(p, 'VIN').matches, [])
assert.deepEqual(searchVehicleDescription(p, '  '), { matches: p, highlight: undefined })
assert.deepEqual(vehicleParagraphs(' VIN: 12345\nMileage: 0\nOriginal price: 4567'), [])
assert.deepEqual(vehicleParagraphs(null), [])
assert.equal(vehicleParagraphs('Leyfilegt: 1.500 kg\nTakmörkun fer eftir tengibúnaði.')[0].heading, null)
const history = vehicleParagraphs([
  'Tæknilýsing (samkvæmt Volvo)\n• Fyrst skráður: 13. maí 2025\n• Dyr: 5',
  'Helstu atriði:\n• Næsta skoðun 2027\n• 3 sætaraðir',
  'Búnaður:\n• Þjónustubók vantar · Reyklaust ökutæki\n• Bakkmyndavél',
  'Tæknilýsing\n• Fyrst skráður: 13. maí 2025',
  'Í boði gegn gjaldi\n• Þjónustubók',
  'Búnaður\n• Þjónustubók\nBúnaður er óstaðfestur.',
  'Þjónustubók fylgir þessari útgáfu á sumum mörkuðum.',
].join('\n\n'))
// Preserve the seller's own copy including all qualifiers in the description.
assert.equal(history.length, 7)
assert.equal(history[2].lines[0], '• Þjónustubók vantar · Reyklaust ökutæki')
assert.equal(history[5].lines.at(-1), 'Búnaður er óstaðfestur.')
console.log('vehicle description and local topic search passed')
