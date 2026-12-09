// Admin cars route against an in-memory fake of the cars table. No network, no Supabase.
// internal_note lives in car_private (server-only table); source_url is a column on cars.
// Runs before schema_update_10.sql (car_private missing) and after it.
const assert = require('node:assert/strict')
const Module = require('node:module')

process.env.ADMIN_PASSWORD = 'test-admin-password'

let table // { columns:Set<string>, rows:object[], privateRows:Map|null }   privateRows null = car_private missing
const log = []

function missingColumn(payload) {
  for (const key of Object.keys(payload)) {
    if (!table.columns.has(key)) return { code: 'PGRST204', message: `Could not find the '${key}' column of 'cars' in the schema cache` }
  }
  return null
}
const missingTable = { code: 'PGRST205', message: "Could not find the table 'public.car_private' in the schema cache" }

function builder(name, kind, payload) {
  const state = { filters: [] }
  const api = {
    eq(column, value) { state.filters.push([column, (v) => v === value, column]); return api },
    in(column, values) { state.filters.push([column, (v) => values.includes(v), column]); return api },
    order() { return api },
    limit() { return api },
    single() { state.single = true; return api },
    maybeSingle() { state.single = true; return api },
    select() { state.select = true; return api },
    then(resolve, reject) { return Promise.resolve(run()).then(resolve, reject) },
  }
  const matches = (row) => state.filters.every(([c, fn]) => fn(row[c]))
  function run() {
    if (name === 'car_private') {
      if (!table.privateRows) return { data: null, error: missingTable }
      const pr = table.privateRows
      if (kind === 'select') return { data: [...pr.values()].filter(matches).map((r) => ({ ...r })), error: null }
      if (kind === 'upsert') {
        if (!table.rows.some((r) => r.id === payload.car_id)) return { data: null, error: { code: '23503', message: 'insert or update on table "car_private" violates foreign key constraint' } }
        log.push({ kind: 'private-upsert', payload: { ...payload } })
        pr.set(payload.car_id, { ...payload }); return { data: null, error: null }
      }
      if (kind === 'delete') { log.push({ kind: 'private-delete' }); for (const [k, v] of [...pr]) if (matches(v)) pr.delete(k); return { data: null, error: null } }
    }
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
  from(name) {
    return {
      select: () => builder(name, 'select'),
      insert: (payload) => builder(name, 'insert', payload),
      update: (payload) => builder(name, 'update', payload),
      upsert: (payload) => builder(name, 'upsert', payload),
      delete: () => builder(name, 'delete'),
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
function reset(columns, { privateTable }) {
  table = {
    columns: new Set(columns),
    rows: [
      { id: 'c1', title: 'Car', make: 'Ford', model: 'F-150', year: 2024, status: 'draft', source_url: null, price_isk: 5, price_verified: true, specs_verified: true },
    ],
    privateRows: privateTable ? new Map() : null,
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
  // ---------- after the migration (car_private exists) ----------------------
  reset(BASE_COLUMNS, { privateTable: true })
  let res = await get()
  assert.equal(res.status, 200)
  let car = (await res.json()).cars[0]
  assert.equal(car.source_url, null)
  assert.equal(car.internal_note, null, 'GET returns internal_note (null when unset)')

  res = await patch({ id: 'c1', source_url: ' https://www.cars.com/vehicledetail/abc/ ', internal_note: 'Keypt á $41.200\nseljandi Bob' })
  assert.equal(res.status, 200)
  car = (await res.json()).car
  assert.equal(car.source_url, 'https://www.cars.com/vehicledetail/abc/')
  assert.equal(car.internal_note, 'Keypt á $41.200\nseljandi Bob')
  car = (await (await get()).json()).cars[0]
  assert.equal(car.source_url, 'https://www.cars.com/vehicledetail/abc/')
  assert.equal(car.internal_note, 'Keypt á $41.200\nseljandi Bob')
  // The note is stored in car_private and never on the cars row.
  assert.equal('internal_note' in table.rows[0], false, 'cars row has no internal_note')
  assert.equal(table.privateRows.get('c1').internal_note, 'Keypt á $41.200\nseljandi Bob')
  assert.equal(log.some((l) => !l.kind.startsWith('private-') && l.payload && 'internal_note' in l.payload), false, 'no write to cars carries internal_note')

  // bad values are 400 and never reach any table
  for (const bad of ['javascript:alert(1)', 'ftp://x.example/a', 'example.com/a', 'not a url', 42, 'https://x.example/' + 'a'.repeat(2100)]) {
    log.length = 0
    res = await patch({ id: 'c1', source_url: bad })
    assert.equal(res.status, 400, `source_url ${String(bad).slice(0, 30)}`)
    assert.equal(log.length, 0)
  }
  for (const bad of [42, {}, 'x'.repeat(4001)]) {
    log.length = 0
    res = await patch({ id: 'c1', internal_note: bad })
    assert.equal(res.status, 400)
    assert.equal(log.length, 0)
  }
  assert.equal(table.rows[0].source_url, 'https://www.cars.com/vehicledetail/abc/')
  assert.equal(table.privateRows.get('c1').internal_note, 'Keypt á $41.200\nseljandi Bob')

  // empty string and null clear the fields (the car_private row is removed)
  res = await patch({ id: 'c1', source_url: '', internal_note: '   ' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].source_url, null)
  assert.equal(table.privateRows.has('c1'), false)
  assert.equal((await res.json()).car.internal_note, null)

  // a note-only PATCH does not touch cars
  log.length = 0
  res = await patch({ id: 'c1', internal_note: 'bara athugasemd' })
  assert.equal(res.status, 200)
  assert.deepEqual(log.map((l) => l.kind), ['private-upsert'])
  // other fields do not touch the note
  await patch({ id: 'c1', source_url: 'http://a.example/x' })
  log.length = 0
  await patch({ id: 'c1', title: 'Renamed' })
  assert.deepEqual(Object.keys(log[0].payload), ['title'])
  assert.equal(table.privateRows.get('c1').internal_note, 'bara athugasemd')
  assert.equal(table.rows[0].source_url, 'http://a.example/x')

  // unknown car: 404, nothing stored
  res = await patch({ id: 'nope', internal_note: 'x' })
  assert.equal(res.status, 404)
  assert.equal(table.privateRows.has('nope'), false)

  // POST stores both, and rejects bad values with 400
  res = await post({ source_url: 'https://www.autotrader.com/x', internal_note: 'Kaup 30.000 USD' })
  assert.equal(res.status, 201)
  const created = (await res.json()).car
  assert.equal(created.source_url, 'https://www.autotrader.com/x')
  assert.equal(created.internal_note, 'Kaup 30.000 USD')
  assert.equal(table.privateRows.get(created.id).internal_note, 'Kaup 30.000 USD')
  assert.equal('internal_note' in table.rows.find((r) => r.id === created.id), false)
  assert.equal((await post({ source_url: 'javascript:alert(1)' })).status, 400)
  assert.equal((await post({ internal_note: 'x'.repeat(4001) })).status, 400)
  // POST without them keeps the existing default (source_url null) and writes no note
  log.length = 0
  res = await post({})
  assert.equal(res.status, 201)
  assert.equal(log[0].payload.source_url, null)
  assert.deepEqual(log.map((l) => l.kind), ['insert'])

  // unauthenticated requests are refused
  assert.equal((await send(PATCH, 'PATCH', { id: 'c1', internal_note: 'x' }, { 'content-type': 'application/json' })).status, 401)
  assert.equal((await GET(new Request('http://localhost/api/admin/cars'))).status, 401)

  // ---------- before the migration (car_private does not exist) -------------
  reset(BASE_COLUMNS, { privateTable: false })
  res = await get()
  assert.equal(res.status, 200, 'GET does not crash')
  car = (await res.json()).cars[0]
  assert.equal('internal_note' in car, false, 'no internal_note key yet')
  assert.equal(car.source_url, null)

  // setting a note is refused with 503, nothing is written (not even the other fields)
  res = await patch({ id: 'c1', internal_note: 'Keypt á 1' })
  assert.equal(res.status, 503)
  assert.match((await res.json()).error, /schema_update_10\.sql/)
  log.length = 0
  res = await patch({ id: 'c1', title: 'Partial', internal_note: 'x' })
  assert.equal(res.status, 503)
  assert.equal(table.rows[0].title, 'Car')
  assert.equal(log.length, 0)

  // clearing is a no-op that still saves the other fields
  res = await patch({ id: 'c1', title: 'Cleared', internal_note: '' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].title, 'Cleared')
  assert.equal((await patch({ id: 'c1', internal_note: null })).status, 200)

  // source_url works because its column exists
  res = await patch({ id: 'c1', source_url: 'https://www.cars.com/x', internal_note: null, title: 'Both' })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].source_url, 'https://www.cars.com/x')
  assert.equal(table.rows[0].title, 'Both')

  // POST still works without a note; with a note it is refused BEFORE the car is created
  assert.equal((await post({})).status, 201)
  const before = table.rows.length
  res = await post({ source_url: 'https://www.cars.com/z', internal_note: 'Kaup' })
  assert.equal(res.status, 503)
  assert.equal(table.rows.length, before, 'no half-created car')
  res = await post({ source_url: 'https://www.cars.com/z' })
  assert.equal(res.status, 201)
  assert.equal((await res.json()).car.source_url, 'https://www.cars.com/z')

  // ---------- source_url column missing as well ------------------------------
  reset(BASE_COLUMNS.filter((c) => c !== 'source_url'), { privateTable: false })
  assert.equal((await patch({ id: 'c1', source_url: 'https://www.cars.com/x' })).status, 503)
  res = await patch({ id: 'c1', title: 'Still works', source_url: null, internal_note: null })
  assert.equal(res.status, 200)
  assert.equal(table.rows[0].title, 'Still works')
  assert.equal((await post({})).status, 201, 'POST default source_url null is dropped when the column is missing')

  console.log('Admin cars route: source_url on cars + internal_note in car_private (validation, round trip, pre-migration 503/no-op) passed (fake tables, no network)')
})().catch((error) => { console.error(error); process.exitCode = 1 })
