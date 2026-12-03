import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import { adaptCar } from './adaptPublicCar'
import { catalogCar } from './catalogCar'
import { filterCars, sortCars, EMPTY_FILTERS } from './inventory'
import { inventoryListJsonLd } from './pageSeo'

const row = { id: '11111111-1111-4111-8111-111111111111', make: 'Fixture', model: 'Van', year: 2020, price_isk: 2490000, previous_price_isk: 2890000, price_reduced: true, price_includes_vat: false, mileage_km: null, body_type: 'Sendibíll', images: ['https://example.test/lead.jpg', 'https://example.test/rear.jpg'], description_is: 'Fixture description', youtube_video_id: null }

test('catalog projection preserves every field except unused gallery URLs, without mutating source', () => {
  const car = adaptCar(row)
  const projected = catalogCar(car)
  assert.deepEqual(projected, { ...car, images: car.images.slice(0, 1) })
  assert.deepEqual(car.images, row.images)
  assert.deepEqual(catalogCar({ ...car, images: [] }).images, [])
  for (const filters of [EMPTY_FILTERS, { ...EMPTY_FILTERS, make: 'Fixture' }, { ...EMPTY_FILTERS, q: 'Van' }]) {
    assert.deepEqual(filterCars([car], filters).map(c=>c.id), filterCars([projected], filters).map(c=>c.id))
  }
  assert.deepEqual(inventoryListJsonLd([car], '/bilar', 'Fixture'), inventoryListJsonLd([projected], '/bilar', 'Fixture'))
  assert.deepEqual(sortCars([car], 'price-low').map(c=>c.id), sortCars([projected], 'price-low').map(c=>c.id))
})

test('actual public reader projects catalog but retains complete detail and shared row galleries', async () => {
  const exports: Record<string, unknown> = {}
  const query = { select: () => query, eq: () => query, order: () => query, then: (resolve: (result: unknown) => void) => resolve({ data: [row], error: null }) }
  const dependencies: Record<string, unknown> = {
    'next/cache': { unstable_cache: (fn: unknown) => fn }, react: { cache: (fn: unknown) => fn },
    '@/lib/supabase': { supabase: { from: () => query } },
    '@/lib/carPath': { CAR_UUID_RE: /^[a-f0-9-]{36}$/, shortIdFromSlug: () => '111111', publicCarSlug: () => 'fixture-111111' },
    '@/lib/publicCarOrder': { orderByNewestListing: (q: unknown) => q },
    '@/lib/priceReduction': { comparePriceReducedFirst: () => 0 },
    '@/lib/priceVat': { withVatFlag: (r: unknown) => r },
    '@/lib/adaptPublicCar': { adaptCar }, '@/lib/catalogCar': { catalogCar },
    '@/lib/youtube': { withPublicYoutube: (r: unknown) => r },
  }
  runInNewContext(ts.transpileModule(readFileSync('src/lib/publicInventory.ts','utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports, require: (name: string) => { assert.ok(name in dependencies, name); return dependencies[name] } })
  const cars = await (exports.getPublicCars as () => Promise<ReturnType<typeof adaptCar>[]>)()
  assert.deepEqual(cars[0].images, [row.images[0]])
  const detail = await (exports.getPublicCar as (id: string) => Promise<typeof row>)(row.id)
  assert.deepEqual(detail.images, row.images)
  assert.deepEqual((await (exports.getPublicRows as () => Promise<typeof row[]>)())[0].images, row.images)
})
