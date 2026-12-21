import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { illustration, illustrationPreview, listingImage, photoCaption } from './illustration'
import captions from './photoCaptions.json'
import { fetchImageSize } from './imageSize'
import sources from './illustrations.json'
import { SITE_ORIGIN } from './site'
import { listingDocumentTitle } from './listingSeo'
import { adaptCar } from './adaptPublicCar'
import { preparePublicRows } from './publicRows'

test('real car photos keep their own captions, size and cover without a sample badge', async () => {
  for (const [path, details] of Object.entries(captions)) {
    const src = SITE_ORIGIN + path
    assert.equal(illustration(src), null)
    assert.equal(illustrationPreview(src), null)
    assert.deepEqual(photoCaption(path), details)
    assert.deepEqual(photoCaption(src), details)
    assert.equal(photoCaption('https://elsewhere.invalid' + path), null)
    assert.ok(details.title && details.label && readFileSync('public' + path).length > 0)
    const actual = await fetchImageSize(src)
    assert.ok(actual && actual.width > 0 && actual.height > 0)
    assert.deepEqual(await fetchImageSize(path), actual)
  }
})

test('sample labels and credits are restricted to exact published files', () => {
  const path = Object.keys(sources)[0]
  for (const other of [null, undefined, 'constructor', '//www.edalkaup.is' + path,
    'https://other.is' + path, SITE_ORIGIN + '.test' + path, path + '?copy', path + '#fragment']) {
    assert.equal(illustration(other), null)
    assert.equal(illustrationPreview(other), null)
  }
  assert.equal(listingImage('https://seller.is/photo.jpg'), 'https://seller.is/photo.jpg')
})

test('every sample has its source, licence, local photo and labelled social preview for any gallery order', () => {
  for (const [path, photo] of Object.entries(sources)) {
    const url = SITE_ORIGIN + path
    assert.equal(listingImage(url), path)
    assert.deepEqual(illustration(url), { path, ...photo })
    assert.deepEqual(illustration(path), illustration(url))
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    assert.ok(photo.title && photo.author && photo.width > 0 && photo.height > 0)
    assert.match(photo.licenseUrl, /^https:\/\/creativecommons\.org\/licenses\//)
    assert.ok(photo.license && photo.label)
    const card = illustrationPreview(url)!
    assert.match(card.alt, /^Sýnismynd/)
    assert.equal(card.width, 1200)
    assert.equal(card.height, 630)
    assert.ok(card.url.startsWith(SITE_ORIGIN + '/images/bilar/'))
    const file = readFileSync('public' + path)
    if (path.endsWith('.webp')) assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    else assert.equal(file.readUInt16BE(0), 0xffd8)
    assert.equal(readFileSync('public' + new URL(card.url).pathname).readUInt16BE(0), 0xffd8)
  }
})

test('regular catalogue keeps absolute structured image URLs and renders samples locally', () => {
  const path = Object.keys(sources)[0]
  const url = SITE_ORIGIN + path
  const [row] = preparePublicRows([{ id: '12345678-abcd-4def-aafe-0123456789ab',
    make: 'Volvo', model: 'EX90', year: 2025, images: [url], status: 'live' }])
  const card = adaptCar(row)
  assert.deepEqual(card.images, [path])
  assert.deepEqual(row.images, [url])
  assert.equal(card.status, 'available')
  assert.equal(card.availability, '')
  assert.equal(listingDocumentTitle(row), 'Volvo EX90 2025, akstur ótilgreindur | Eðalkaup')
})
