'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { sitePathname } from '@/lib/sitePathname'
import NavLink from '@/components/NavLink'
import { useTheme } from './ThemeProvider'
import { SHOW_NEW_VOLVO } from '@/lib/features'
import CallLink from '@/components/CallLink'
import { useSavedCars } from './useSavedCars'
import InventoryIcon from './InventoryIcon'
import DealerMark from './DealerMark'
import TickerBar from '@/components/TickerBar'
import { goToInquiry } from '@/lib/goToInquiry'
import ArrowIcon from './ArrowIcon'

const navItems = [
  { href: '/', label: 'Forsíða' },
  { href: '/bilar', label: 'Bílar til sölu' },
  { href: '/bilainnflutningur', label: 'Innflutningur og afhending' },
  { href: '/um-okkur', label: 'Um okkur' },
  { href: '/hafa-samband', label: 'Hafa samband' },
]

const volvoModels = [
  { href: '/volvo-xc90', label: 'XC90 T8 Ultra' },
  { href: '/volvo-ex40', label: 'EX40' },
  { href: '/volvo-ex60', label: 'EX60' },
]

export default function Header({ liveCarCount = null }: { liveCarCount?: number | null }) {
  const [isOpen, setIsOpen] = useState(false)
  const [volvoOpen, setVolvoOpen] = useState(false)
  const { saved } = useSavedCars()
  const { theme, toggle } = useTheme()
  const pathname = sitePathname(usePathname())
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeMenus = () => { setIsOpen(false); setVolvoOpen(false) }
  useEffect(() => { setIsOpen(false); setVolvoOpen(false) }, [pathname])
  useEffect(() => {
    if (!isOpen && !volvoOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      setVolvoOpen(false)
      if (isOpen) menuButton.current?.focus()
    }
    const outside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setIsOpen(false)
        setVolvoOpen(false)
      }
    }
    window.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [isOpen, volvoOpen])

  if (/^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/.test(pathname)) return null

  function navigation(mobile: boolean) {
    function navLink(item: typeof navItems[number]) {
      const current = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
      const inventory = item.href === '/bilar'
      return (
        <NavLink key={item.href} href={item.href} onClick={closeMenus}
          aria-current={current ? 'page' : undefined} className="showroom-link">
          {!mobile && item.href === '/bilainnflutningur' ? 'Innflutningur' : item.label}
          {inventory && liveCarCount !== null && <span className="showroom-count">{liveCarCount}</span>}
        </NavLink>
      )
    }

    return (
      <>
        {navItems.slice(mobile ? 0 : 1, 2).map(navLink)}
        {SHOW_NEW_VOLVO && (
          <div className="relative"
            onMouseEnter={mobile ? undefined : () => setVolvoOpen(true)}
            onMouseLeave={mobile ? undefined : () => setVolvoOpen(false)}>
            <button className="showroom-link" aria-expanded={volvoOpen} onClick={() => setVolvoOpen(!volvoOpen)}>
              Volvo <InventoryIcon name="down" className={volvoOpen ? 'size-4 rotate-180' : 'size-4'} />
            </button>
            {volvoOpen && (
              <div className={mobile ? 'pl-6' : 'absolute top-full left-0 w-52 rounded-xl border border-white/15 bg-navy-900 p-3 shadow-2xl'}>
                {volvoModels.map(model => (
                  <NavLink key={model.href} href={model.href} onClick={closeMenus} className="showroom-link">
                    {model.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        )}
        {navItems.slice(2).map(navLink)}
      </>
    )
  }

  return (
    <header ref={header} className="showroom-header fixed inset-x-0 top-0 z-50 text-white">
      <div className="dealer-container">
        <div className="showroom-bar">
          <NavLink href="/" onClick={closeMenus} className="showroom-logo" aria-label="Eðalkaup – Forsíða">
            <DealerMark />
            EÐALKAUP
          </NavLink>

          <nav aria-label="Aðalvalmynd" className="hidden items-center min-[1120px]:flex">
            {navigation(false)}
          </nav>
          <div className="showroom-tools flex items-center">
            <TickerBar savedCount={saved.length} onNavigate={closeMenus} />
            <button type="button" onClick={toggle} aria-label="Skipta um þema"
              title={theme === 'dark' ? 'Nota ljóst þema' : 'Nota dökkt þema'}
              className="hidden size-11 place-items-center rounded-lg hover:bg-white/10 min-[1120px]:grid">
              <InventoryIcon name={theme === 'dark' ? 'sun' : 'moon'} className="size-5" />
            </button>
            <button type="button" onClick={() => { closeMenus(); goToInquiry() }}
              className="ml-3 hidden min-h-11 items-center gap-2 rounded-lg border border-white/45 px-4 text-sm font-semibold hover:border-accent-light hover:bg-white/10 lg:flex">
              Fyrirspurn <ArrowIcon className="text-accent-light" />
            </button>
            <div className="min-[1120px]:hidden">
              <button
                ref={menuButton}
                onClick={() => setIsOpen(!isOpen)}
                className="grid size-11 place-items-center rounded-lg hover:bg-white/10"
                aria-label={isOpen ? 'Loka valmynd' : 'Opna valmynd'}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {isOpen && (
          <nav id="mobile-navigation" aria-label="Aðalvalmynd"
            className="max-h-[calc(100dvh-var(--site-header-offset)-1rem)] space-y-1 overflow-y-auto overscroll-contain border-t border-white/15 py-4 min-[1120px]:hidden">
            {navigation(true)}
            <NavLink href="/bilar?saved=1" prefetch={false} onClick={closeMenus}
              className="flex min-h-12 items-center gap-2 rounded-lg px-4 font-semibold hover:bg-white/10">
              <InventoryIcon name="heart" filled={saved.length > 0} />
              Vistaðir bílar{saved.length > 0 && ' (' + saved.length + ')'}
            </NavLink>
            <button type="button" onClick={toggle}
              className="flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left font-medium hover:bg-white/10">
              {theme === 'dark' ? 'Nota ljóst þema' : 'Nota dökkt þema'}
            </button>
            <div className="border-t border-white/15 px-4 pt-3">
              <p className="text-sm text-slate-300">Mán.–fös. kl. 9–17</p>
              <CallLink placement="header" className="inline-flex min-h-11 items-center text-base font-bold underline underline-offset-4">
                Hringja í 699 2011
              </CallLink>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                goToInquiry()
              }}
              className="block w-full rounded-lg bg-accent px-4 py-3 text-center text-base font-bold text-navy-900 hover:bg-accent-light"
            >
              Senda fyrirspurn
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}
