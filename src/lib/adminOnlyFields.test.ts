import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  INTERNAL_NOTE_MAX_LENGTH,
  SOURCE_URL_MAX_LENGTH,
  isMissingAdminOnlyColumn,
  omitAdminOnlyIfColumnMissing,
  parseInternalNote,
  parseSourceUrl,
  stripAdminOnlyFields,
} from './adminOnlyFields'
import { preparePublicRows } from './publicRows'
import { adaptCar } from './adaptPublicCar'
import { catalogCard } from './catalogCard'
import { readCatalogFacts } from './catalogFacts'
import { breadcrumbJsonLd, carJsonLd, jsonLdScript, listingDocumentTitle, listingMetaDescription } from './listingSeo'
import { draftFromCar, listingChanges, type Car } from './adminListingDraft'

// --- source_url validation ---------------------------------------------------
assert.deepEqual(parseSourceUrl(null), { ok: true, value: null })
assert.deepEqual(parseSourceUrl(undefined), { ok: true, value: null })
assert.deepEqual(parseSourceUrl(''), { ok: true, value: null })
assert.deepEqual(parseSourceUrl('   '), { ok: true, value: null })
assert.deepEqual(parseSourceUrl('https://www.cars.com/vehicledetail/abc/'), {
  ok: true,
  value: 'https://www.cars.com/vehicledetail/abc/',
})
assert.deepEqual(parseSourceUrl('  http://example.com/a?b=1#c '), { ok: true, value: 'http://example.com/a?b=1#c' })
for (const bad of [
  'javascript:alert(1)',
  'data:text/html,<b>x</b>',
  'ftp://example.com/a',
  'file:///etc/passwd',
  'example.com/listing',
  '//example.com/a',
  'https://',
  'https://exa mple.com',
  'not a url',
  123,
  true,
  {},
  ['https://example.com'],
  'https://example.com/' + 'a'.repeat(SOURCE_URL_MAX_LENGTH),
]) {
  assert.deepEqual(parseSourceUrl(bad), { ok: false }, `should reject ${String(bad).slice(0, 40)}`)
}

// --- internal_note validation ------------------------------------------------
assert.deepEqual(parseInternalNote(null), { ok: true, value: null })
assert.deepEqual(parseInternalNote(''), { ok: true, value: null })
assert.deepEqual(parseInternalNote('  \n '), { ok: true, value: null })
assert.deepEqual(parseInternalNote(' Keypt á $41.200\nseljandi: Bob '), { ok: true, value: 'Keypt á $41.200\nseljandi: Bob' })
assert.deepEqual(parseInternalNote('x'.repeat(INTERNAL_NOTE_MAX_LENGTH)), { ok: true, value: 'x'.repeat(INTERNAL_NOTE_MAX_LENGTH) })
assert.deepEqual(parseInternalNote('x'.repeat(INTERNAL_NOTE_MAX_LENGTH + 1)), { ok: false })
assert.deepEqual(parseInternalNote(5), { ok: false })
assert.deepEqual(parseInternalNote({}), { ok: false })

// --- missing column handling (before schema_update_10.sql) ------------------
const noNote = { code: '42703', message: 'column cars.internal_note does not exist' }
const noNoteRest = { code: 'PGRST204', message: "Could not find the 'internal_note' column of 'cars' in the schema cache" }
const noSource = { code: 'PGRST204', message: "Could not find the 'source_url' column of 'cars' in the schema cache" }
assert.equal(isMissingAdminOnlyColumn('internal_note', noNote), true)
assert.equal(isMissingAdminOnlyColumn('internal_note', noNoteRest), true)
assert.equal(isMissingAdminOnlyColumn('source_url', noSource), true)
assert.equal(isMissingAdminOnlyColumn('source_url', noNote), false)
assert.equal(isMissingAdminOnlyColumn('internal_note', { code: '42703', message: 'column cars.vat_label does not exist' }), false)
assert.equal(isMissingAdminOnlyColumn('internal_note', { message: 'duplicate key' }), false)
assert.equal(isMissingAdminOnlyColumn('internal_note', null), false)

// Setting a value on a missing column is rejected, never dropped silently.
assert.deepEqual(omitAdminOnlyIfColumnMissing('internal_note', { internal_note: 'x', title: 't' }, noNote), {
  retry: false,
  reject: true,
  row: { internal_note: 'x', title: 't' },
})
// Clearing is retried without the column.
assert.deepEqual(omitAdminOnlyIfColumnMissing('internal_note', { internal_note: null, title: 't' }, noNote), {
  retry: true,
  reject: false,
  row: { title: 't' },
})
// A row that does not touch the column is left alone.
assert.deepEqual(omitAdminOnlyIfColumnMissing('internal_note', { title: 't' }, noNote), {
  retry: false,
  reject: false,
  row: { title: 't' },
})

// --- the public side never sees either field -------------------------------
const SECRET_URL = 'https://secret-source.example/listing/ZZ-SOURCE-SENTINEL-8841'
const SECRET_NOTE = 'ZZ-NOTE-SENTINEL-keypt a 41200 USD'
const rawRow = {
  id: '4d21f991-aab6-42f8-b004-fead38fbda8b',
  title: '2025 Cadillac Lyriq',
  make: 'Cadillac',
  model: 'Lyriq',
  trim: 'Luxury',
  year: 2025,
  price_isk: 9990000,
  body_type: 'Jeppi',
  status: 'live',
  images: ['https://fakjyfokweehxsonfbez.supabase.co/storage/v1/object/public/car-images/x/1.jpg'],
  created_at: '2026-12-01T10:00:00Z',
  last_seen_at: '2026-12-01T10:00:00Z',
  range_km: 450,
  source_url: SECRET_URL,
  internal_note: SECRET_NOTE,
}
const stripped = stripAdminOnlyFields(rawRow)
assert.equal('source_url' in stripped, false)
assert.equal('internal_note' in stripped, false)
assert.equal(rawRow.source_url, SECRET_URL, 'strip must not mutate its input')
assert.equal(stripped.title, rawRow.title)

const [publicRow] = preparePublicRows([rawRow])
assert.ok(publicRow, 'row with an image stays public')
const outputs = [
  publicRow,
  adaptCar(publicRow),
  catalogCard(adaptCar(publicRow)),
  readCatalogFacts(rawRow),
  carJsonLd(publicRow, 'cadillac-lyriq-luxury-4d21f9'),
  breadcrumbJsonLd(publicRow, 'cadillac-lyriq-luxury-4d21f9'),
  jsonLdScript(carJsonLd(publicRow, 'cadillac-lyriq-luxury-4d21f9')),
  listingDocumentTitle(publicRow),
  listingMetaDescription(publicRow),
]
for (const output of outputs) {
  const text = typeof output === 'string' ? output : JSON.stringify(output)
  for (const needle of ['source_url', 'internal_note', 'sourceUrl', 'internalNote', 'ZZ-SOURCE-SENTINEL', 'ZZ-NOTE-SENTINEL', 'secret-source.example']) {
    assert.equal(text.includes(needle), false, `public output leaked ${needle}`)
  }
}
// A row from a database that has not run the migration is unchanged by the strip.
const legacy = { ...rawRow }
delete (legacy as any).source_url
delete (legacy as any).internal_note
assert.deepEqual(preparePublicRows([legacy]), preparePublicRows([rawRow]))

// --- the admin draft round-trips both fields --------------------------------
const adminCar = {
  ...rawRow,
  price_original: null,
  price_currency: null,
  mileage_km: null,
  colour: null,
  exterior_colour: null,
  interior_colour: null,
  engine: null,
  fuel_type: null,
  body_type: null,
  transmission: null,
  drivetrain: null,
  doors: null,
  seats: null,
  battery_kwh: null,
  horsepower_hp: null,
  range_km: null,
  towing_kg: null,
  images_original: null,
  description_is: null,
  vin: null,
  location_country: null,
  price_verified: true,
  specs_verified: true,
  source_url: null,
  internal_note: undefined,
} as unknown as Car
// Pre-migration: internal_note is absent on the row, and nothing changes in the draft.
const draft = draftFromCar(adminCar)
assert.equal(draft.source_url, '')
assert.equal(draft.internal_note, '')
assert.deepEqual(listingChanges(adminCar, draft), { payload: {} })
// Editing sends only the changed admin-only fields.
assert.deepEqual(listingChanges(adminCar, { ...draft, source_url: ' https://www.cars.com/x ' }), {
  payload: { source_url: 'https://www.cars.com/x' },
})
assert.deepEqual(listingChanges(adminCar, { ...draft, internal_note: 'Keypt á 41.200 USD' }), {
  payload: { internal_note: 'Keypt á 41.200 USD' },
})
const saved = { ...adminCar, source_url: 'https://www.cars.com/x', internal_note: 'n' } as unknown as Car
assert.deepEqual(listingChanges(saved, { ...draftFromCar(saved), source_url: '', internal_note: '' }), {
  payload: { source_url: null, internal_note: null },
})
assert.ok(listingChanges(adminCar, { ...draft, source_url: 'javascript:alert(1)' }).error)
assert.ok(listingChanges(adminCar, { ...draft, source_url: 'example.com' }).error)
assert.ok(listingChanges(adminCar, { ...draft, internal_note: 'x'.repeat(INTERNAL_NOTE_MAX_LENGTH + 1) }).error)

// --- only admin code may mention the fields --------------------------------
// Anything outside this list that names source_url / internal_note is a possible
// public leak and must be reviewed.
const ALLOWED = new Set([
  'src/lib/adminOnlyFields.ts',
  'src/lib/adminOnlyFields.test.ts',
  'src/lib/carPrivate.ts',
  'src/lib/carPrivate.test.ts',
  'src/lib/adminListingDraft.ts',
  'src/lib/adminListingDraft.test.ts',
  'src/app/api/admin/cars/route.ts',
  'src/app/(site)/stjorn/page.tsx',
  'src/app/(site)/stjorn/nyr/page.tsx',
  // Research fixtures from the sync tooling. Not imported by the site.
  'src/data/research/listings.json',
])
const root = path.join(process.cwd(), 'src')
const offenders: string[] = []
function walk(dir: string) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx|js|jsx|json|mjs|cjs)$/.test(entry.name)) {
      const rel = path.relative(process.cwd(), full).split(path.sep).join('/')
      if (ALLOWED.has(rel)) continue
      if (/source_url|internal_note|sourceUrl|internalNote/.test(fs.readFileSync(full, 'utf8'))) offenders.push(rel)
    }
  }
}
walk(root)
assert.deepEqual(offenders, [], `public code references admin-only fields: ${offenders.join(', ')}`)
