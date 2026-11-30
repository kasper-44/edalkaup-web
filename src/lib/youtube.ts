/** 11-character YouTube video id. Case-sensitive. */
export const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/

const WATCH_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com'])

export type YoutubeParse = { ok: true; id: string | null } | { ok: false }

/**
 * Accept a YouTube watch, youtu.be, or shorts URL and return its video id.
 * Empty input is valid and means "no video". Everything else is rejected,
 * including embed URLs, playlists, and a bare id.
 */
export function parseYoutubeUrl(input: unknown): YoutubeParse {
  if (input == null) return { ok: true, id: null }
  if (typeof input !== 'string') return { ok: false }
  const text = input.trim()
  if (!text) return { ok: true, id: null }

  let url: URL
  try {
    url = new URL(text)
  } catch {
    return { ok: false }
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { ok: false }
  if (url.username || url.password) return { ok: false }
  if (url.port) return { ok: false }

  const host = url.hostname.toLowerCase()
  if (host === 'youtu.be') return idResult(singlePathSegment(url.pathname))
  if (!WATCH_HOSTS.has(host)) return { ok: false }

  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length === 2 && parts[0] === 'shorts') return idResult(parts[1])
  if (parts.length === 1 && parts[0] === 'watch') return idResult(url.searchParams.get('v'))
  return { ok: false }
}

function singlePathSegment(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean)
  return parts.length === 1 ? parts[0] : null
}

function idResult(value: string | null): YoutubeParse {
  if (!value || !YOUTUBE_ID_RE.test(value)) return { ok: false }
  return { ok: true, id: value }
}

/**
 * Read a stored value. The column holds an id; a URL is accepted so a row
 * written before normalisation still plays. Missing, null, and junk are empty.
 */
export function readYoutubeVideoId(value: unknown): string | null {
  if (typeof value === 'string') {
    const text = value.trim()
    if (YOUTUBE_ID_RE.test(text)) return text
  }
  const parsed = parseYoutubeUrl(value)
  return parsed.ok ? parsed.id : null
}

/** Keep the row unchanged when the column is absent or already an id / null. */
export function withPublicYoutube<T extends Record<string, unknown>>(row: T): T {
  if (!Object.prototype.hasOwnProperty.call(row, 'youtube_url')) return row
  const id = readYoutubeVideoId(row.youtube_url)
  if ((row.youtube_url ?? null) === id) return row
  return { ...row, youtube_url: id }
}

export function canonicalYoutubeInput(value: unknown): string {
  const id = readYoutubeVideoId(value)
  return id ? `https://www.youtube.com/watch?v=${id}` : ''
}

export function youtubeVideoLabel(carName: string): string {
  const name = carName.trim() || 'Bíll'
  return `${name}: myndband`
}

export function youtubeThumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
}

/** Preview-only fixture. Not a listing, and not wired to any car. */
export const YOUTUBE_DEMO_VIDEO_ID = 'XtHeWJXOLhk'

export function isMissingYoutubeColumn(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error?.message || !/youtube_url/.test(error.message)) return false
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    /schema cache/i.test(error.message) ||
    /does not exist/i.test(error.message)
  )
}

/**
 * A write that only clears `youtube_url` can be retried without that column
 * when the migration has not run. Setting a video must not be dropped silently.
 */
export function omitYoutubeIfColumnMissing<T extends Record<string, unknown>>(
  row: T,
  error: { code?: string; message?: string } | null | undefined,
): { retry: boolean; reject: boolean; row: T } {
  if (!error || !isMissingYoutubeColumn(error) || !Object.prototype.hasOwnProperty.call(row, 'youtube_url')) {
    return { retry: false, reject: false, row }
  }
  if (row.youtube_url) return { retry: false, reject: true, row }
  const { youtube_url: _drop, ...rest } = row
  return { retry: true, reject: false, row: rest as T }
}
