'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import NavLink from '@/components/NavLink'
import { useTheme } from './ThemeProvider'
import { SHOW_NEW_VOLVO } from '@/lib/features'
import CallLink from '@/components/CallLink'
import TickerBar from '@/components/TickerBar'
import { goToInquiry } from '@/lib/goToInquiry'
import { tickerFacts } from '@/lib/tickerFacts'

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
  const { theme, toggle } = useTheme()
  const pathname = usePathname()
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
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [isOpen, volvoOpen])

  if (/^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/.test(pathname)) return null

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      <TickerBar facts={tickerFacts(liveCarCount)} />
      <div className="bg-white/95 dark:bg-navy-900/95 backdrop-blur-xl border-b border-black/5 dark:border-white/5 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <NavLink href="/" onClick={closeMenus} className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center text-navy-900 font-bold text-xl">
              E
            </div>
            <div>
              <span className="text-base sm:text-xl font-black tracking-[-0.04em] text-gray-900 dark:text-white group-hover:text-accent transition-colors">
                EÐALKAUP
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-[0.3em] text-gray-500 dark:text-slate-400">
                Bílainnflutningur
              </span>
            </div>
          </NavLink>

          {/* Desktop Nav */}
          <nav aria-label="Aðalvalmynd" className="hidden xl:flex items-center gap-1">
            {navItems.slice(0, 2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                aria-current={(item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) ? 'page' : undefined}
                className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-accent transition-colors rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                {item.label}
              </NavLink>
            ))}

            {SHOW_NEW_VOLVO && (
            <div
              className="relative"
              onMouseEnter={() => setVolvoOpen(true)}
              onMouseLeave={() => setVolvoOpen(false)}
            >
              <button
                className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-accent transition-colors rounded-lg hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-1"
                onClick={() => setVolvoOpen(!volvoOpen)}
              >
                Volvo
                <svg className={`w-4 h-4 transition-transform ${volvoOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {volvoOpen && (
                <div className="absolute top-full left-0 pt-2 w-56 z-50">
                <div className="bg-white dark:bg-navy-800 rounded-xl border border-black/5 dark:border-white/5 shadow-xl py-2">
                  {volvoModels.map((model) => (
                    <NavLink
                      key={model.href}
                      href={model.href}
                      onClick={closeMenus}
                      className="block px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      {model.label}
                    </NavLink>
                  ))}
                </div>
                </div>
              )}
            </div>
            )}

            {navItems.slice(2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                aria-current={(item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) ? 'page' : undefined}
                className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-accent transition-colors rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                {item.label}
              </NavLink>
            ))}

            {/* Theme toggle */}
            <button
              onClick={toggle}
              className="ml-2 p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Skipta um þema"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            <CallLink
              placement="header"
              className="ml-3 inline-flex items-center text-sm font-black tracking-tight text-accent-dark hover:text-accent dark:text-accent dark:hover:text-accent-light"
            >
              Hringja 699 2011
            </CallLink>
            <NavLink
              href="/#fyrirspurn"
              onClick={closeMenus}
              className="ml-2 px-5 py-2.5 text-sm font-semibold bg-accent text-navy-900 rounded-lg hover:bg-accent-light transition-colors"
            >
              Fá tilboð
            </NavLink>
          </nav>

          {/* Mobile: toggle + hamburger */}
          <div className="flex items-center gap-2 xl:hidden">
            <CallLink
              placement="header"
              className="inline-flex items-center px-3 py-2 text-sm font-semibold bg-accent text-navy-900 rounded-lg hover:bg-accent-light transition-colors"
            >
              699 2011
            </CallLink>
            <button
              onClick={toggle}
              className="hidden min-[380px]:block p-2 rounded-lg text-gray-500 dark:text-slate-300 hover:text-accent transition-colors"
              aria-label="Skipta um þema"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            <button
              ref={menuButton}
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white"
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

        {/* Mobile Nav */}
        {isOpen && (
          <nav id="mobile-navigation" aria-label="Aðalvalmynd" className="xl:hidden max-h-[calc(100svh-var(--site-header-offset)-1rem)] overflow-y-auto pb-4 border-t border-black/5 dark:border-white/5 pt-4 space-y-1">
            {navItems.slice(0, 2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                aria-current={(item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) ? 'page' : undefined}
                onClick={closeMenus}
                className="block px-4 py-3 text-base font-medium text-gray-600 dark:text-slate-300 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
              >
                {item.label}
              </NavLink>
            ))}
            {SHOW_NEW_VOLVO && (
            <div>
              <button
                onClick={() => setVolvoOpen(!volvoOpen)}
                className="w-full text-left px-4 py-3 text-base font-medium text-gray-600 dark:text-slate-300 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors flex items-center justify-between"
              >
                Volvo
                <svg className={`w-4 h-4 transition-transform ${volvoOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {volvoOpen && (
                <div className="pl-6 space-y-1">
                  {volvoModels.map((model) => (
                    <NavLink
                      key={model.href}
                      href={model.href}
                      onClick={closeMenus}
                      className="block px-4 py-2 text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
                    >
                      {model.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
            )}
            {navItems.slice(2).map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                aria-current={(item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) ? 'page' : undefined}
                onClick={closeMenus}
                className="block px-4 py-3 text-base font-medium text-gray-600 dark:text-slate-300 hover:text-accent hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
              >
                {item.label}
              </NavLink>
            ))}
            <CallLink
              placement="header"
              className="block px-4 py-3 text-base font-semibold text-accent hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
            >
              Hringja 699 2011
            </CallLink>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                goToInquiry()
              }}
              className="block w-full text-left px-4 py-3 text-base font-semibold text-gray-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
            >
              Senda fyrirspurn
            </button>
          </nav>
        )}
      </div>
      </div>
    </header>
  )
}
