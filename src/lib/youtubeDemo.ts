/**
 * The sample page is for preview and local checks. Production, including a
 * preview deployment opened on the public host, never serves it.
 * `VERCEL_ENV` is set by Vercel; this file does not read or change secrets.
 */
export function youtubeDemoEnabled(host?: string | null): boolean {
  const name = (host || '').split(':')[0].trim().toLowerCase()
  if (name === 'edalkaup.is' || name === 'www.edalkaup.is') return false
  if (process.env.VERCEL_ENV === 'production') return false
  return true
}
