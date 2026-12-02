const SITE = 'https://edalkaup.is'

export type PageLocation = {
  pathname: string
  search: string
}

export type SamePageClick = {
  defaultPrevented: boolean
  metaKey?: boolean
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  button?: number
  preventDefault: () => void
}

type Target = {
  pathname: string
  search: string
  hash: string
  external: boolean
}

function canonicalSearch(search: string): string {
  if (!search || search === '?') return ''
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const sorted = new URLSearchParams()
  for (const key of [...new Set([...params.keys()])].sort()) {
    for (const value of params.getAll(key)) sorted.append(key, value)
  }
  const value = sorted.toString()
  return value ? `?${value}` : ''
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  return pathname.replace(/\/+$/, '') || '/'
}

function parseHref(href: string): Target | null {
  try {
    const url = new URL(href, SITE)
    return {
      pathname: normalizePath(url.pathname),
      search: canonicalSearch(url.search),
      hash: url.hash,
      external: url.origin !== SITE,
    }
  } catch {
    return null
  }
}

/**
 * Header, footer, and logo links that already point at this document.
 * Next.js does not scroll when the Link target matches the current entry.
 *
 * Filter query strings are written with history.replaceState and are not
 * part of the nav href. "/bilar" while the address is "/bilar?make=Volvo"
 * is still this page: the click scrolls and leaves the query in place.
 * A different path, a hash, or a link that names a different query is a
 * real navigation and is left to Next.
 */
export function shouldScrollCurrentPage(href: string, current: PageLocation): boolean {
  const target = parseHref(href)
  if (!target || target.external || target.hash) return false
  if (target.pathname !== normalizePath(current.pathname)) return false
  const currentSearch = canonicalSearch(current.search)
  if (target.search && target.search !== currentSearch) return false
  return true
}

/** Scroll to the top when `href` points at the current page. Returns true if it did. */
export function samePageNavClick(
  href: string,
  current: PageLocation,
  event: SamePageClick,
  scrollTo: (options: { top: number }) => void,
): boolean {
  if (event.defaultPrevented) return false
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button ?? 0) !== 0) return false
  if (!shouldScrollCurrentPage(href, current)) return false
  event.preventDefault()
  scrollTo({ top: 0 })
  return true
}
