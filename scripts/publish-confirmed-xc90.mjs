// Manually invoked only for one XC90 listing reviewed by the owner on 21 Dec.
// No project settings, recurring job, new route, credential output, or edits to
// other listings. Run from the reviewed main revision inside this project only.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const host = 'https://www.edalkaup.is'
const route = host + '/api/admin/cars'
const raw = readFileSync(new URL('confirmed-xc90.json', import.meta.url))
const digest = data => createHash('sha256').update(data).digest('hex')

function check(ok, message) {
  if (!ok) {
    console.error('Catalogue publication stopped. ' + message)
    throw new Error('Stopped')
  }
}

function sameVehicle(existing, row) {
  return existing.images?.includes(row.images[0]) || (
    String(existing.make).toLowerCase() === row.make.toLowerCase() &&
    String(existing.model).replace(/\s+/g, '').toLowerCase() === row.model.replace(/\s+/g, '').toLowerCase() &&
    Number(existing.year) === row.year && Math.abs(Number(existing.mileage_km) - row.mileage_km) <= 100
  )
}

function matches(existing, row) {
  return existing?.id && Object.entries(row).every(([k, val]) =>
    k === 'images' ? JSON.stringify(existing[k]) === JSON.stringify(val)
      : typeof val === 'number' ? Number(existing[k]) === val : existing[k] === val)
}

async function api(status, row) {
  const result = await fetch(status ? route + '?status=' + status : route, {
    method: row ? 'POST' : 'GET',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
    headers: { 'x-admin-password': process.env.ADMIN_PASSWORD, 'Content-Type': 'application/json' },
    ...(row ? {body: JSON.stringify(row)} : {}),
  })
  if (result.status !== (row ? 201 : 200)) {
    const issue = await result.json().catch(() => ({}))
    const kind = ['schema cache', 'not-null constraint', 'unique constraint', 'permission denied', 'invalid input',
      'check constraint', 'does not exist', 'statement timeout', 'payload too large'].find(label =>
      typeof issue?.error === 'string' && issue.error.toLowerCase().includes(label))
    check(false, ['Admin', row ? 'create ' + row.model : 'read ' + status, result.status, kind || 'failed'].join(' '))
  }
  const data = await result.json()
  if (row) return data.car
  check(Array.isArray(data.cars), 'Invalid catalogue response.')
  return data.cars
}

async function publish() {
  const { VERCEL_ENV, VERCEL_GIT_COMMIT_REF, VERCEL_GIT_COMMIT_SHA, VERCEL_GIT_REPO_SLUG } = process.env
  const [flag, revision] = process.argv.slice(2)
  check(flag === '--publish' && /^[0-9a-f]{40}$/.test(revision) && revision === VERCEL_GIT_COMMIT_SHA &&
    VERCEL_ENV === 'production' && VERCEL_GIT_COMMIT_REF === 'main' && VERCEL_GIT_REPO_SLUG === 'edalkaup-web',
    'Requires an explicit production revision for edalkaup-web.')
  check(Date.now() < Date.parse('2026-12-22T00:00:00Z'), 'This batch expired.')
  check(digest(raw) === 'f4c7a18a9e6013a795d1ccfdd277cafe3c5d71550acf70aa59fd10bfa4aba1df', 'Unreviewed batch.')
  check(!!process.env.ADMIN_PASSWORD, 'Admin configuration is missing.')
  const approved = JSON.parse(raw)
  for (const row of approved) {
    check(row.status === 'live' && row.specs_verified && row.price_verified && row.price_includes_vat &&
      row.description_is.includes('innflutningsgjöld og virðisaukaskatt'), 'Missing confirmation.')
    // /stjorn/nyr omits the optional legacy subtitle column. The final price
    // and explicit VAT-inclusive terms in each listing remain unchanged.
    delete row.price_includes_vat
    check(approved.length === 1 && row.model === 'XC90' && row.price_isk === 12690000 && row.mileage_km === 22150 &&
      new Set(row.images).size === 8, 'Unexpected vehicle or photos.')
    for (const src of row.images) {
      check(src.startsWith(host + '/images/bilar/'), 'Unexpected asset URL.')
      const res = await fetch(src, {redirect: 'error', signal: AbortSignal.timeout(15000)})
      check(res.ok && digest(new Uint8Array(await res.arrayBuffer())) === digest(readFileSync('public' + new URL(src).pathname)),
        'Waiting for reviewed pictures to be live.')
    }
  }

  // Check the full batch before inserting. A manually changed or sold car
  // must not be relisted, overwritten, or duplicated on a retry.
  const cars = []
  for (const status of ['live', 'draft', 'sold']) cars.push(...await api(status))
  const pending = []
  for (const row of approved) {
    const previous = cars.filter(car => sameVehicle(car, row))
    if (!previous.length) pending.push(row)
    else check(previous.length === 1 && matches(previous[0], row), 'Existing record needs review for ' + row.model)
  }
  for (const row of pending) {
    const saved = await api(null, row)
    check(matches(saved, row), 'Check saved record for ' + row.model)
    console.log('Published approved listing ' + row.title)
  }
  const live = await api('live')
  check(approved.every(row => live.filter(car => matches(car, row)).length === 1), 'Check final inventory.')
  console.log('Verified approved XC90 catalogue record.')
}

// Never log headers, responses or arbitrary error details.
publish().catch(() => {
  console.error('Check publication status in the catalogue before retrying.')
  process.exitCode = 1
})
