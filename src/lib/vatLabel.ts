/** Allowed stored VAT subtitles. `null` keeps the category fallback from #73. */
export const VAT_LABELS = ['m/VSK', '+ VSK', 'none'] as const
export type StoredVatLabel = (typeof VAT_LABELS)[number]

export function readVatLabel(value: unknown): StoredVatLabel | null {
  if (value === 'm/VSK' || value === '+ VSK' || value === 'none') return value
  return null
}

/**
 * `null` / `''` clears the override so the #73 body-type fallback applies.
 * Anything other than an allowed label is rejected.
 */
export function parseVatLabel(
  value: unknown,
): { ok: true; value: StoredVatLabel | null } | { ok: false } {
  if (value === null || value === '') return { ok: true, value: null }
  if (typeof value === 'string' && (VAT_LABELS as readonly string[]).includes(value)) {
    return { ok: true, value: value as StoredVatLabel }
  }
  return { ok: false }
}

export function isMissingVatLabelColumn(
  error: { code?: string; message?: string } | null | undefined,
): boolean {
  if (!error?.message || !/vat_label/.test(error.message)) return false
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    /schema cache/i.test(error.message) ||
    /does not exist/i.test(error.message)
  )
}

/**
 * Clearing `vat_label` can be retried without that column when the migration
 * has not run. Setting a label must not be dropped silently.
 */
export function omitVatLabelIfColumnMissing<T extends Record<string, unknown>>(
  row: T,
  error: { code?: string; message?: string } | null | undefined,
): { retry: boolean; reject: boolean; row: T } {
  if (!error || !isMissingVatLabelColumn(error) || !Object.prototype.hasOwnProperty.call(row, 'vat_label')) {
    return { retry: false, reject: false, row }
  }
  if (row.vat_label) return { retry: false, reject: true, row }
  const { vat_label: _drop, ...rest } = row
  return { retry: true, reject: false, row: rest as T }
}
