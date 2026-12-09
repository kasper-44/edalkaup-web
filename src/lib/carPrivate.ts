/**
 * Private per-car data lives in `car_private` (scripts/schema_update_10.sql), not on
 * `cars`. The table has row level security on, no anon/authenticated policy and all
 * privileges revoked from those roles, so only the server-side service-role client
 * (src/lib/supabaseAdmin.ts) can read or write it. The public site never queries it.
 *
 * Before the migration the table does not exist: reads see no notes, clearing a note
 * is a no-op, and setting one is refused (the admin route answers 503).
 */
export const CAR_PRIVATE_TABLE = 'car_private'

type DbError = { code?: string; message?: string } | null | undefined

/** The table is not there yet (PostgREST PGRST205 / Postgres 42P01). */
export function isMissingCarPrivateTable(error: DbError): boolean {
  if (!error?.message || !error.message.includes(CAR_PRIVATE_TABLE)) return false
  return (
    error.code === 'PGRST205' ||
    error.code === '42P01' ||
    /schema cache/i.test(error.message) ||
    /does not exist/i.test(error.message)
  )
}

/** The car id does not exist (foreign key violation). */
export function isCarPrivateForeignKeyError(error: DbError): boolean {
  return error?.code === '23503'
}

/** Minimal slice of the supabase-js client that this module uses. */
export type CarPrivateClient = { from: (table: string) => any }

export type ReadNotesResult =
  | { available: true; notes: Map<string, string | null> }
  | { available: false; notes: Map<string, string | null> }
  | { error: string }

/** Notes for the given car ids. `available: false` means the migration has not run. */
export async function readCarNotes(client: CarPrivateClient, ids: string[]): Promise<ReadNotesResult> {
  const notes = new Map<string, string | null>()
  if (ids.length === 0) return { available: true, notes }
  // Chunked so the request URL stays short however many cars a tab holds.
  for (let i = 0; i < ids.length; i += 100) {
    const { data, error } = await client
      .from(CAR_PRIVATE_TABLE)
      .select('car_id,internal_note')
      .in('car_id', ids.slice(i, i + 100))
    if (error) {
      if (isMissingCarPrivateTable(error)) return { available: false, notes }
      return { error: error.message || 'Ekki tókst að sækja athugasemdir' }
    }
    for (const row of (data || []) as { car_id: string; internal_note: string | null }[]) {
      notes.set(row.car_id, row.internal_note ?? null)
    }
  }
  return { available: true, notes }
}

export type WriteNoteResult =
  | { ok: true }
  | { ok: false; reason: 'missing-table' | 'no-such-car' | 'error'; message?: string }

/**
 * `null` removes the note. Before the migration removing is a successful no-op
 * (there is nothing to remove); setting a value is reported as `missing-table`.
 */
export async function writeCarNote(
  client: CarPrivateClient,
  carId: string,
  note: string | null,
): Promise<WriteNoteResult> {
  const result =
    note === null
      ? await client.from(CAR_PRIVATE_TABLE).delete().eq('car_id', carId)
      : await client
          .from(CAR_PRIVATE_TABLE)
          .upsert({ car_id: carId, internal_note: note, updated_at: new Date().toISOString() }, { onConflict: 'car_id' })
  const error: DbError = result?.error
  if (!error) return { ok: true }
  if (isMissingCarPrivateTable(error)) return note === null ? { ok: true } : { ok: false, reason: 'missing-table' }
  if (isCarPrivateForeignKeyError(error)) return { ok: false, reason: 'no-such-car' }
  return { ok: false, reason: 'error', message: error.message }
}

/** Attach `internal_note` to admin car rows. Without the table the key is left off. */
export function withNotes<T extends { id: string }>(
  cars: T[],
  read: ReadNotesResult,
): (T & { internal_note?: string | null })[] {
  if (!('available' in read) || !read.available) return cars
  return cars.map((car) => ({ ...car, internal_note: read.notes.get(car.id) ?? null }))
}
