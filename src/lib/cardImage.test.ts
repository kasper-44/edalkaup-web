import assert from 'node:assert/strict'
import { cardImageSrc, fitCardCover } from '@/lib/cardImage'

const ford = 'https://fakjyfokweehxsonfbez.supabase.co/storage/v1/object/public/car-images/ford/01.jpg'

assert.deepEqual(fitCardCover({ width: 1086, height: 1448 }), { width: 1086, height: 678 })
assert.deepEqual(fitCardCover({ width: 4032, height: 3024 }), { width: 1200, height: 750 })
assert.deepEqual(fitCardCover({ width: 640, height: 480 }), { width: 640, height: 400 })
assert.equal(fitCardCover({ width: 1200, height: 750 }), null)
assert.equal(fitCardCover({ width: 50, height: 40 }), null)

assert.equal(cardImageSrc(ford, null), ford)
assert.equal(cardImageSrc('/images/local.jpg', { width: 2000, height: 1500 }), '/images/local.jpg')
assert.equal(cardImageSrc('https://images.unsplash.com/photo.jpg', { width: 2000, height: 1500 }), 'https://images.unsplash.com/photo.jpg')
assert.equal(cardImageSrc(ford, { width: 1200, height: 750 }), ford)

const fitted = new URL(cardImageSrc(ford, { width: 1086, height: 1448 }))
assert.equal(fitted.hostname, 'fakjyfokweehxsonfbez.supabase.co')
assert.equal(fitted.pathname, '/storage/v1/render/image/public/car-images/ford/01.jpg')
assert.equal(fitted.searchParams.get('width'), '1086')
assert.equal(fitted.searchParams.get('height'), '678')
assert.equal(fitted.searchParams.get('resize'), 'cover')
assert.equal(fitted.searchParams.get('quality'), '90')

const withQuery = cardImageSrc(`${ford}?token=keep-off`, { width: 1086, height: 1448 })
assert.equal(new URL(withQuery).searchParams.get('token'), null)

console.log('card image tests passed')
