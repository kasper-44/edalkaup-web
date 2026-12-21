'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { sitePathname } from '@/lib/sitePathname'
import CallLink from '@/components/CallLink'
import { goToInquiry } from '@/lib/goToInquiry'

const HIDE_CHROME = /^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/

export default function StickyCallBar() {
  const pathname = sitePathname(usePathname())
  const startsWithActions = pathname === '/um-okkur' || pathname === '/bilainnflutningur' || pathname.startsWith('/serpontun/')
  const [visibleOn, setVisibleOn] = useState<string | null>(null)
  const [hiddenOn, setHiddenOn] = useState<string | null>(null)
  useEffect(() => {
    if (pathname !== '/' && !startsWithActions) return
    const targets = document.querySelectorAll('[data-contact-actions], #fyrirspurn')
    if (!targets.length || !('IntersectionObserver' in window)) return
    const visible = new Set<Element>()
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target)
        else visible.delete(target)
      }
      setVisibleOn(visible.size ? null : pathname)
      setHiddenOn(visible.size ? pathname : null)
    }, { rootMargin: '-64px 0px 0px' })
    targets.forEach(target => observer.observe(target))
    return () => observer.disconnect()
  }, [pathname, startsWithActions])
  if (pathname === '/hafa-samband' || pathname === '/serpontun' || (startsWithActions ? visibleOn !== pathname : hiddenOn === pathname)) return null
  if (HIDE_CHROME.test(pathname) || pathname.startsWith('/stjorn') || /^\/bilar\/[^/]+$/.test(pathname)) return null

  return (
    <div role="region" aria-label="Hringja eða senda fyrirspurn" className="showroom-actions-fixed site-contact-bar fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] dark:border-white/10 dark:bg-navy-900/95 lg:hidden">
      <div className="showroom-actions grid grid-cols-2 gap-2 px-3 py-2.5">
        <CallLink
          placement="sticky_bar"
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-accent px-2 py-3 text-sm font-semibold text-navy-900 hover:bg-accent-light"
        >
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
          </svg>
          <span>Hringja <span className="max-[385px]:sr-only">699 2011</span></span>
        </CallLink>
        <button
          type="button"
          onClick={goToInquiry}
          className="min-h-12 rounded-lg border border-navy-900 bg-navy-900 px-2 py-3 text-sm font-semibold text-white hover:bg-navy-800 dark:border-white/25 dark:bg-navy-800 dark:hover:bg-navy-700"
        >
          Senda fyrirspurn
        </button>
      </div>
    </div>
  )
}
