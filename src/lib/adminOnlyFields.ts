/**
 * Admin-only car fields. They are written and read through /api/admin/cars and
 * shown in /stjorn only. They must never reach a public page, RSC payload,
 * JSON-LD, sitemap, meta tag or client bundle.
 *
 * - source_url: link to the original source listing (http/https). Lives on `cars`
 *   (a public source-listing link, so low risk), stripped from every public row.
 * - internal_note: purchase price and private notes. Lives in the locked-down
 *   `car_private` table (src/lib/carPrivate.ts), never on `cars`. It is also
 *   stripped here as defence in depth, in case a column of that name ever appears.
 *
 * The public site still reads `cars` with select('*'), so these keys come back
 * on the raw row as soon as the column exists. `stripAdminOnlyFields` removes
 * them where the public rows are loaded; nothing downstream ever sees them.
 */
export const ADMIN_ONLY_FIELDS = ['source_url', 'internal_note'] as const
export type AdminOnlyField = (typeof ADMIN_ONLY_FIELDS)[number]

export const SOURCE_URL_MAX_LENGTH = 2048
export const INTERNAL_NOTE_MAX_LENGTH = 4000

/** Copy of the row without any admin-only key (also drops camelCase aliases). */
export function stripAdminOnlyFields<T extends Record<string, any>>(row: T): T {
  const copy: Record<string, any> = { ...row }
  for (const key of ADMIN_ONLY_FIELDS) delete copy[key]
  delete copy.sourceUrl
  delete copy.internalNote
  return copy as T
}

/**
 * `null` / `''` / whitespace clears the field. Anything else must be a string
 * that parses as an absolute http or https URL, at most 2048 characters.
 * The stored value is the trimmed input (not re-serialised).
 */
export function parseSourceUrl(
  value: unknown,
): { ok: true; value: string | null } | { ok: false } {
  if (value === null || value === undefined) return { ok: true, value: null }
  if (typeof value !== 'string') return { ok: false }
  const text = value.trim()
  if (!text) return { ok: true, value: null }
  if (text.length > SOURCE_URL_MAX_LENGTH || /\s/.test(text)) return { ok: false }
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return { ok: false }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { ok: false }
  if (!url.hostname) return { ok: false }
  return { ok: true, value: text }
}

/** `null` / `''` / whitespace clears the note. Otherwise a string of at most 4000 characters. */
export function parseInternalNote(
  value: unknown,
): { ok: true; value: string | null } | { ok: false } {
  if (value === null || value === undefined) return { ok: true, value: null }
  if (typeof value !== 'string') return { ok: false }
  const text = value.trim()
  if (!text) return { ok: true, value: null }
  if (text.length > INTERNAL_NOTE_MAX_LENGTH) return { ok: false }
  return { ok: true, value: text }
}

export function isMissingAdminOnlyColumn(
  column: AdminOnlyField,
  error: { code?: string; message?: string } | null | undefined,
): boolean {
  if (!error?.message || !error.message.includes(column)) return false
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    /schema cache/i.test(error.message) ||
    /does not exist/i.test(error.message)
  )
}

/**
 * Clearing a column that is not there yet can be retried without it (nothing to
 * clear). Setting a value must never be dropped silently, so that is rejected.
 */
export function omitAdminOnlyIfColumnMissing<T extends Record<string, unknown>>(
  column: AdminOnlyField,
  row: T,
  error: { code?: string; message?: string } | null | undefined,
): { retry: boolean; reject: boolean; row: T } {
  if (!error || !isMissingAdminOnlyColumn(column, error) || !Object.prototype.hasOwnProperty.call(row, column)) {
    return { retry: false, reject: false, row }
  }
  if (row[column] !== null && row[column] !== undefined) return { retry: false, reject: true, row }
  const { [column]: _drop, ...rest } = row
  return { retry: true, reject: false, row: rest as T }
}
