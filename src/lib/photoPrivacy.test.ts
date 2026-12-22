import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { preparePublicRows } from './publicRows'
import { listingImage, illustration } from './illustration'
import { SITE_ORIGIN } from './site'
import { carJsonLd } from './listingSeo'
import reviewed from './reviewedPhotos.json'
import { parseImageSize } from './imageSize'
import { reviewedImages } from './photoPrivacy'

test('admin originals, VIN, sourcing details and prices never reach the public row', () => {
  const vin = '1FAFP404X1F192837'
  const raw = {
    id: '00000001-eeee-4bbb-8fbb-aabbeeff1122', title: 'Kia EV9 [' + vin + ']', vin,
    year: 2024, make: 'Kia', model: 'EV9', price_isk: 9490000,
    price_original: 22561, price_currency: 'CAD', source_site: 'seller.invalid',
    description_is: 'VIN: ' + vin + '\nDealer: stranger\nKia EV9\n\nHiti í sætum',
    images_original: ['https://seller.invalid/' + vin + '.jpg'],
    images: ['https://shop.invalid/approved.jpg'],
  }
  const [row] = preparePublicRows([raw])
  assert.equal(raw.vin, vin)
  assert.equal(row.title, 'Kia EV9')
  assert.equal(row.description_is, 'Kia EV9\n\nHiti í sætum')
  for (const out of [row, carJsonLd(row, 'kia-ev9-00000001')]) {
    assert.doesNotMatch(JSON.stringify(out), /1FAFP404X1F192837|images_original|vehicleIdentificationNumber|seller\.invalid|22561|stranger|CAD/)
  }
  assert.deepEqual(row.images, raw.images)
})

test('every replacement has a local, immutable image and a valid web size', () => {
  const paths = new Set([...Object.values(reviewed.photos), ...Object.values(reviewed.galleries).flat()])
  for (const path of paths) {
    if (!path) continue
    const url = SITE_ORIGIN + path
    assert.equal(listingImage(url), path)
    assert.equal(listingImage('https://other.invalid' + path), 'https://other.invalid' + path)
    const bytes = readFileSync('public' + path)
    const size = parseImageSize(bytes)
    assert.ok(size)
    if (illustration(url)) continue
    assert.equal(path.split('/').pop()!.split('.')[0], createHash('sha256').update(bytes).digest('hex').slice(0, 20))
    assert.deepEqual(reviewed.local[path as keyof typeof reviewed.local], [size.width, size.height])
  }
})

test('unrecognised and nested database fields remain server-only', () => {
  const [row] = preparePublicRows([{
    id: 'listed', make: 'Volvo', title: 'Volvo XC90', model: 'XC90', status: 'live',
    price_isk: 12690000, mileage_km: 22150, images: ['https://shop.invalid/photo.webp'],
    vat_label: 'none', price_verified: true, specs_verified: true,
    future_private_column: 'must-not-reach-clients', engine: { details: 'also-private' },
  }])
  assert.equal(row.price_isk, 12690000)
  assert.equal(row.mileage_km, 22150)
  assert.equal(row.vat_label, 'none')
  assert.doesNotMatch(JSON.stringify(row), /future_private_column|must-not-reach-clients|also-private|price_verified|specs_verified/)
})

test('other photos remain in the order chosen in admin and are never expanded by filename alone', () => {
  const other = ['https://other.invalid/images/bilar/kia-ev9.jpg', 'https://shop.invalid/car.jpg']
  assert.deepEqual(reviewedImages(other), other)
  assert.deepEqual(reviewedImages(other.slice().reverse()), other.slice().reverse())
  assert.deepEqual(reviewedImages([]), [])
})
