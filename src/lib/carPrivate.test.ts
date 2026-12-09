import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  isCarPrivateForeignKeyError,
  isMissingCarPrivateTable,
  readCarNotes,
  withNotes,
  writeCarNote,
} from './carPrivate'

// --- missing-table detection (before schema_update_10.sql) -------------------
assert.equal(isMissingCarPrivateTable({ code: 'PGRST205', message: "Could not find the table 'public.car_private' in the schema cache" }), true)
assert.equal(isMissingCarPrivateTable({ code: '42P01', message: 'relation "car_private" does not exist' }), true)
assert.equal(isMissingCarPrivateTable({ code: 'PGRST205', message: "Could not find the table 'public.other' in the schema cache" }), false)
assert.equal(isMissingCarPrivateTable({ code: '42501', message: 'permission denied for table car_private' }), false)
assert.equal(isMissingCarPrivateTable(null), false)
assert.equal(isCarPrivateForeignKeyError({ code: '23503' }), true)
assert.equal(isCarPrivateForeignKeyError({ code: '23505' }), false)

// --- a tiny fake client ------------------------------------------------------
function client(handlers: { select?: (ids: string[]) => any; write?: () => any }) {
  const calls: any[] = []
  return {
    calls,
    from(table: string) {
      assert.equal(table, 'car_private')
      return {
        select: (cols: string) => ({
          in: async (col: string, ids: string[]) => {
            calls.push({ select: cols, col, ids })
            return handlers.select ? handlers.select(ids) : { data: [], error: null }
          },
        }),
        upsert: async (row: any, opts: any) => {
          calls.push({ upsert: row, opts })
          return handlers.write ? handlers.write() : { error: null }
        },
        delete: () => ({
          eq: async (col: string, id: string) => {
            calls.push({ delete: id, col })
            return handlers.write ? handlers.write() : { error: null }
          },
        }),
      }
    },
  }
}
const missing = { code: 'PGRST205', message: "Could not find the table 'public.car_private' in the schema cache" }

;(async () => {
  // read: found, empty list, missing table, other error, chunking
  let c = client({ select: (ids) => ({ data: ids.includes('a') ? [{ car_id: 'a', internal_note: 'n' }] : [], error: null }) })
  let read = await readCarNotes(c, ['a', 'b'])
  assert.ok('available' in read && read.available)
  assert.equal((read as any).notes.get('a'), 'n')
  assert.equal(c.calls.length, 1)
  assert.deepEqual(withNotes([{ id: 'a' }, { id: 'b' }], read), [{ id: 'a', internal_note: 'n' }, { id: 'b', internal_note: null }])

  c = client({})
  read = await readCarNotes(c, [])
  assert.equal(c.calls.length, 0, 'no ids, no request')

  c = client({})
  await readCarNotes(c, Array.from({ length: 250 }, (_, i) => String(i)))
  assert.deepEqual(c.calls.map((x) => x.ids.length), [100, 100, 50])

  c = client({ select: () => ({ data: null, error: missing }) })
  read = await readCarNotes(c, ['a'])
  assert.deepEqual('available' in read && read.available, false)
  assert.deepEqual(withNotes([{ id: 'a' }], read), [{ id: 'a' }], 'before the migration the key is left off')

  c = client({ select: () => ({ data: null, error: { code: '42501', message: 'permission denied' } }) })
  read = await readCarNotes(c, ['a'])
  assert.ok('error' in read)

  // write
  c = client({})
  assert.deepEqual(await writeCarNote(c, 'a', 'hello'), { ok: true })
  assert.equal(c.calls[0].upsert.car_id, 'a')
  assert.equal(c.calls[0].upsert.internal_note, 'hello')
  assert.deepEqual(c.calls[0].opts, { onConflict: 'car_id' })
  assert.deepEqual(await writeCarNote(c, 'a', null), { ok: true })
  assert.equal(c.calls[1].delete, 'a')

  c = client({ write: () => ({ error: missing }) })
  assert.deepEqual(await writeCarNote(c, 'a', 'hello'), { ok: false, reason: 'missing-table' })
  assert.deepEqual(await writeCarNote(c, 'a', null), { ok: true }, 'clearing before the migration is a no-op')
  c = client({ write: () => ({ error: { code: '23503', message: 'fk' } }) })
  assert.deepEqual(await writeCarNote(c, 'zzz', 'x'), { ok: false, reason: 'no-such-car' })
  c = client({ write: () => ({ error: { code: 'XX000', message: 'boom' } }) })
  assert.deepEqual(await writeCarNote(c, 'a', 'x'), { ok: false, reason: 'error', message: 'boom' })

  // --- the migration keeps the table private ---------------------------------
  const sql = fs.readFileSync(path.join(process.cwd(), 'scripts', 'schema_update_10.sql'), 'utf8')
  const code = sql.split('\n').filter((line) => !line.trim().startsWith('--')).join('\n')
  assert.match(code, /CREATE TABLE IF NOT EXISTS car_private/)
  assert.match(code, /car_id\s+uuid PRIMARY KEY REFERENCES cars\(id\) ON DELETE CASCADE/)
  assert.match(code, /ALTER TABLE car_private ENABLE ROW LEVEL SECURITY/)
  assert.match(code, /REVOKE ALL ON TABLE car_private FROM anon, authenticated/)
  assert.doesNotMatch(code, /CREATE POLICY/i, 'no policy: anon and authenticated must see nothing')
  assert.doesNotMatch(code, /GRANT/i)
  assert.doesNotMatch(code, /ALTER TABLE cars ADD COLUMN[^;]*internal_note/i, 'internal_note must not be a column on cars')
  assert.doesNotMatch(code, /\bDROP\b|DELETE FROM|\bUPDATE\b|TRUNCATE/i, 'additive only')

  // --- the public query never touches car_private ----------------------------
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  const allowed = new Set(['src/lib/adminOnlyFields.ts', 'src/lib/adminOnlyFields.test.ts', 'src/lib/carPrivate.ts', 'src/lib/carPrivate.test.ts', 'src/app/api/admin/cars/route.ts'])
  const offenders = walk(path.join(process.cwd(), 'src'))
    .filter((f) => /\.(ts|tsx)$/.test(f))
    .map((f) => path.relative(process.cwd(), f).split(path.sep).join('/'))
    .filter((f) => !allowed.has(f))
    .filter((f) => /car_private|carPrivate/.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(offenders, [], `car_private referenced outside the admin API: ${offenders.join(', ')}`)
  console.log('carPrivate tests passed')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
