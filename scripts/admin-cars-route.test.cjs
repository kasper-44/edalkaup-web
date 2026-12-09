// Admin cars route against an in-memory fake of the cars table. No network, no Supabase.
// Runs the same requests twice: before schema_update_10.sql (internal_note column missing)
// and after it (both admin-only columns present).
const assert = require('node:assert/strict')
const Module = require('node:module')

process.env.ADMIN_PASSWORD = 'test-admin-password'

let table // { columns:Set<string>, rows:object[] }
const log = []

function missingColumn(payload) {
  for (const key of Object.keys(payload)) {
    if (!table.columns.has(key)) return { code: 'PGRST204', message: `Could not find the '${key}' column of 'cars' in the schema cache` }
  }
  return null
}

function builder(kind, payload) {
  const state = { filters: [] }
  const api = {
    eq(column, value) { state.filters.push([column, value]); return api },
    order() { return api },
    single() { state.single = true; return api },
    maybeSingle() { state.single = true; return api },
    select() { state.select = true; return api },
    then(resolve, reject) { return Promise.resolve(run()).then(resolve, reject) },
  }
  function matches(row) { return state.filters.every(([c, v]) => row[c] === v) }
  function run() {
    if (kind === 'select') {
      const rows = table.rows.filter(matches).map((row) => ({ ...row }))
      return state.single ? { data: rows[0] ?? null, error: null } : { data: rows, error: null }
    }
    const error = missingColumn(payload)
    log.push({ kind, payload: { ...payload }, failed: Boolean(error) })
    if (error) return { data: null, error }
    if (kind === 'insert') {
      const row = { id: `new-${table.rows.length + 1}`, ...payload }
      for (const column of table.columns) if (!(column in row)) row[column] = null
      table.rows.push(row)
      return { data: [{ ...row }], error: null }
    }
    const updated = table.rows.filter(matches)
    for (const row of updated) Object.assign(row, payload)
    return { data: updated.map((row) => ({ ...row })), error: null }
  }
  return api
}

const fakeAdmin = {
  from() {
    return {
      select: () => builder('select'),
      insert: (payload) => builder('insert', payload),
      update: (payload) => builder('update', payload),
    }
  },
}

const load = Module._load
Module._load = function (name, ...args) {
  if (name === '@/lib/supabaseAdmin') {
    return { supabaseAdmin: fakeAdmin, isAuthorized: (req) => req.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD }
  }
  if (name === '@/lib/revalidateCatalog') return { revalidatePublicCatalog() {} }
  return load.call(this, name, ...args)
}
const { GET, PATCH, POST } = require('../src/app/api/admin/cars/route.ts')

const BASE_COLUMNS = [
  'id', 'title', 'make', 'model', 'trim', 'year', 'status', 'source_url', 'vat_label', 'youtube_url',
  'price_verified', 'specs_verified', 'price_isk', 'price_original', 'price_currency', 'mileage_km',
  'colour', 'exterior_colour', 'engine', 'fuel_type', 'body_type', 'transmission', 'drivetrain', 'doors',
  'seats', 'battery_kwh', 'horsepower_hp', 'range_km', 'towing_kg', 'images', 'images_original',
  'description_is', 'vin', 'created_at', 'last_seen_at', 'location_country', 'price_includes_vat',
  'in_transit', 'expected_arrival',
]
function reset(columns) {
  table = {
    columns: new Set(columns),
    rows: [
      { id: 'c1', title: 'Car', make: 'Ford', model: 'F-150', year: 2024, status: 'draft', source_url: null, price_isk: 5, price_verified: true, specs_verified: true },
    ],
  }
  for (const row of table.rows) for (const c of table.columns) if (!(c in row)) row[c] = null
  log.length = 0
}
const headers = { 'content-type': 'application/json', 'x-admin-password': process.env.ADMIN_PASSWORD }
const send = (handler, method, body, extraHeaders = headers) =>
  handler(new Request('http://localhost/api/admin/cars', { method, headers: extraHeaders, body: JSON.stringify(body) }))
const patch = (body) => send(PATCH, 'PATCH', body)
const post = (body) => send(POST, 'POST', { title: 'New', make: 'Ford', model: 'Ranger', year: 2025, ...body })
const get = () => GET(new Request('http://localhost/api/admin/cars?status=draft', { headers }))

;(async () => {
  // ---------- after the migration -------------------------------------------
  reset([...BASE_COLUMNS, 'internal_note'])
  let res = await get()
  assert.equal(res.status, 200)
  assert.deepEqual(Object.keys((await res.json()).cars[0]).filter((k) => ['source_url', 'internal_note'].includes(k)).sort(), ['internal_note', 'source_url'])

  res = await patch({ id: 'c1', source_url: ' https://www.cars.com/vehicledetail/abc/ ', internal_note: 'Keypt á $41.200\nseljandi Bob' })
  assert.equal(res.status, 200)
  let car = (await res.json()).car
  assert.equal(car.source_url, 'https://www.cars.com/vehicledetail/abc/')
  assert.equal(car.internal_note, 'Keypt á $41.200\nseljandi Bob')
  car = (await (await get()).json()).cars[0]
  assert.equal(car.source_url, 'https://www.cars.com/vehicledetail/abc/')
  assert.equal(car.internal_note, 'Keypt á $41.200\nseljandi Bob')

  // bad values are 400 and never reach the table
  for (const bad of ['javascript:alert(1)', 'ftp://x.example/a', 'example.com/a', 'not a url', 42, 'https://x.example/' + 'a'.repeat(2100)]) {
    log.length = 0
    res = await patch({ id: 'c1', source_url: bad })
    assert.equal(res.status, 400, `source_url ${String(bad).slice(0, 30)}`)
    assert.equal(log.length, 0)
  }
  for (const bad of [42, {}, 'x'.repeat(4001)]) {
    res = await patch({ id: 'c1', internal_note: bad })
    assert.equal(res.status, 400)
  }
  assert.equal(table.rows[0].source_url, 'https://www.cars.com/vehicledetail/abc/')

  // empty string and null clear the fields
  res = await patch({ id: 'c1', source_url: '', internal_note: '   ' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].source_url, null)
  assert.equal(table.rows[0].internal_note, null)

  // other fields do not touch the admin-only ones
  await patch({ id: 'c1', source_url: 'http://a.example/x', internal_note: 'n' })
  log.length = 0
  await patch({ id: 'c1', title: 'Renamed' })
  assert.deepEqual(Object.keys(log[0].payload), ['title'])
  assert.equal(table.rows[0].source_url, 'http://a.example/x')

  // POST stores both, and rejects bad urls with 400
  res = await post({ source_url: 'https://www.autotrader.com/x', internal_note: 'Kaup 30.000 USD' })
  assert.equal(res.status, 201)
  let created = (await res.json()).car
  assert.equal(created.source_url, 'https://www.autotrader.com/x')
  assert.equal(created.internal_note, 'Kaup 30.000 USD')
  res = await post({ source_url: 'javascript:alert(1)' })
  assert.equal(res.status, 400)
  res = await post({ internal_note: 'x'.repeat(4001) })
  assert.equal(res.status, 400)
  // POST without them keeps the existing default (source_url null, no internal_note key)
  log.length = 0
  res = await post({})
  assert.equal(res.status, 201)
  assert.equal(log[0].payload.source_url, null)
  assert.equal('internal_note' in log[0].payload, false)

  // unauthenticated requests are refused
  assert.equal((await send(PATCH, 'PATCH', { id: 'c1', internal_note: 'x' }, { 'content-type': 'application/json' })).status, 401)
  assert.equal((await GET(new Request('http://localhost/api/admin/cars'))).status, 401)

  // ---------- before the migration (internal_note column does not exist) -----
  reset(BASE_COLUMNS)
  res = await get()
  assert.equal(res.status, 200)
  car = (await res.json()).cars[0]
  assert.equal('internal_note' in car, false, 'GET does not crash and simply has no internal_note yet')
  assert.equal(car.source_url, null)

  // setting internal_note is refused, nothing is written
  res = await patch({ id: 'c1', internal_note: 'Keypt á 1' })
  assert.equal(res.status, 503)
  assert.match((await res.json()).error, /schema_update_10\.sql/)
  assert.equal('internal_note' in table.rows[0], false)

  // a PATCH that also sets other fields is refused as a whole (no partial write)
  res = await patch({ id: 'c1', title: 'Partial', internal_note: 'x' })
  assert.equal(res.status, 503)
  assert.equal(table.rows[0].title, 'Car')

  // clearing it is a no-op that still saves the other fields
  res = await patch({ id: 'c1', title: 'Cleared', internal_note: '' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].title, 'Cleared')
  // clearing alone is a successful no-op
  res = await patch({ id: 'c1', internal_note: null })
  assert.equal(res.status, 200)

  // source_url works as long as its column exists, and combined with a missing internal_note
  res = await patch({ id: 'c1', source_url: 'https://www.cars.com/x' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].source_url, 'https://www.cars.com/x')
  res = await patch({ id: 'c1', source_url: 'https://www.cars.com/y', internal_note: null, title: 'Both' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].source_url, 'https://www.cars.com/y')
  assert.equal(table.rows[0].title, 'Both')

  // POST still works without a note, refuses a note
  res = await post({})
  assert.equal(res.status, 201)
  res = await post({ source_url: 'https://www.cars.com/z' })
  assert.equal(res.status, 201)
  assert.equal((await res.json()).car.source_url, 'https://www.cars.com/z')
  res = await post({ internal_note: 'Kaup' })
  assert.equal(res.status, 503)

  // ---------- before the migration when source_url does not exist either -----
  reset(BASE_COLUMNS.filter((c) => c !== 'source_url'))
  assert.equal((await patch({ id: 'c1', source_url: 'https://www.cars.com/x' })).status, 503)
  res = await patch({ id: 'c1', title: 'Still works', source_url: null, internal_note: null })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].title, 'Still works')
  assert.equal((await post({})).status, 201, 'POST default source_url null is dropped when the column is missing')

  console.log('Admin cars route: source_url + internal_note validation, round trip and pre-migration behaviour passed (fake table, no network)')
})().catch((error) => { console.error(error); process.exitCode = 1 })
