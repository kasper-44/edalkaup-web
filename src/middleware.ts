import { NextRequest, NextResponse } from 'next/server'
import { INDEXNOW_KEY } from '@/lib/indexnow'

const HOST_TO_DEALER: Record<string, string> = {
  'volvo-ex60-diesel.vercel.app': 'diesel',
  'volvo-ex60-hofdabilar.vercel.app': 'hofdabilar',
}

/** Indexed inventory URLs. A query string is a filter and stays noindex. */
const INVENTORY_PATH = /^\/bilar(?:\/(?:flokkur|framleidandi)\/[^/]+)?\/?$/

function isAsset(pathname: string) {
  return (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/icons/') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === `/${INDEXNOW_KEY}.txt`
  )
}

export function middleware(req: NextRequest) {
  const host = req.headers.get('host')?.split(':')[0]?.toLowerCase() || ''
  const dealer = HOST_TO_DEALER[host]
  const { pathname } = req.nextUrl

  if (isAsset(pathname)) return NextResponse.next()

  if (dealer) {
    const url = req.nextUrl.clone()
    url.pathname = `/volvo-ex60/${dealer}`
    return NextResponse.rewrite(url)
  }

  const res = NextResponse.next()
  if (INVENTORY_PATH.test(pathname) && [...req.nextUrl.searchParams.keys()].length > 0) {
    res.headers.set('X-Robots-Tag', 'noindex, follow')
  }
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
