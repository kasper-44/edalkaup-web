'use client'

import { usePathname } from 'next/navigation'
import { sitePathname } from '@/lib/sitePathname'
import DealerMark from './DealerMark'
import NavLink from '@/components/NavLink'
import CallLink from '@/components/CallLink'
import { INVENTORY_CATEGORIES } from '@/lib/inventory'

export default function Footer() {
  const pathname = sitePathname(usePathname())
  if (/^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/.test(pathname)) return null

  return (
    <footer className="bg-gray-50 dark:bg-navy-800 border-t border-black/5 dark:border-white/5 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 lg:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <DealerMark />
              <span className="text-xl font-bold text-gray-900 dark:text-white">EÐALKAUP</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
              Eðalkaup flytur inn bíla til Íslands. Skoðaðu úrvalið okkar og kynntu þér verð, búnað og afhendingu. Yfir 25 ára reynsla.
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li><a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="https://www.edaldekk.is/">Tilboð í dekk</a></li>
              <li><a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="https://edalpartar.is/">Tilboð í varahluti</a></li>
            </ul>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Valmynd</h3>
            <ul className="space-y-3">
              {[
                { href: '/bilar', label: 'Bílar til sölu' },
                { href: '/bilainnflutningur', label: 'Innflutningur og afhending' },
                { href: '/um-okkur', label: 'Um okkur' },
                { href: '/hafa-samband', label: 'Hafa samband' },
              ].map((link) => (
                <li key={link.href}>
                  <NavLink href={link.href} className="text-sm text-gray-600 dark:text-slate-300 hover:text-accent-dark dark:hover:text-accent transition-colors">
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div><h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Skoða bíla</h3><ul className="space-y-3">{INVENTORY_CATEGORIES.filter((category) => category.slug !== 'rafmagnspallbilar').map((category) => <li key={category.slug}><NavLink href={`/bilar/flokkur/${category.slug}`} className="text-sm text-gray-600 dark:text-slate-300 hover:underline">{category.short}</NavLink></li>)}</ul></div>
          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Samband</h3>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-slate-300">
              <li>
                <CallLink placement="footer" className="hover:text-accent-dark dark:hover:text-accent transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
                  699 2011
                </CallLink>
              </li>
              <li>
                <a href="mailto:sigurdur@edalkaup.is" className="hover:text-accent-dark dark:hover:text-accent transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
                  sigurdur@edalkaup.is
                </a>
              </li>
              <li><a href="https://m.me/Edalkaup" target="_blank" rel="noopener noreferrer" className="hover:text-accent-dark dark:hover:text-accent transition-colors">Sendu okkur skilaboð á Messenger</a></li>
              {pathname !== '/' && <li>Laugavegur 44, 101 Reykjavík</li>}
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-accent shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Mán–Fös 09:00–17:00
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-black/5 dark:border-white/5 text-center space-y-2">
          <p className="text-xs text-gray-600 dark:text-slate-300">
            © {new Date().getFullYear()} Eðalkaup. Allur réttur áskilinn.{' '}
            <NavLink href="/myndrettindi" prefetch={false} className="inline-flex min-h-8 items-center underline underline-offset-2">Myndréttindi</NavLink>
          </p>
          <p className="text-xs text-gray-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Engin ábyrgð er veitt gagnvart skaða sem hljótast kann af völdum skorts á upplýsingum eða rangra upplýsinga á vefnum. Með notkun á vefnum samþykkir notandi notkunarskilmála hans.
          </p>
          <p className="text-xs text-gray-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Öll viðskipti á edalkaup.is eru við Úranus ehf. kt. 5010963189. Framkvæmdastjóri Eðalkaupa er Sigurður Róbertsson.
          </p>
          <p className="text-xs text-gray-600 dark:text-slate-300">
            Vefur í umsjá Klaki AI
          </p>
        </div>
      </div>
    </footer>
  )
}
