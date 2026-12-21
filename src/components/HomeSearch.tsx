import Image from 'next/image'
import Link from 'next/link'
import type { Car } from '@/data/cars'
import { estimatedVatTotal } from '@/lib/inventory'
import HomeBudget from './HomeBudget'
import { homeLinks } from '@/lib/homeInventory'
import ArrowIcon from './ArrowIcon'
import InventoryIcon from './InventoryIcon'

/** Native controls keep every search and shortcut usable without hydration. */
export default function HomeSearch({ cars, makes }: { cars: Car[]; makes: string[] }) {
  const links = homeLinks(cars)
  return (
    <section aria-labelledby="home-title" className="showroom-home">
      <div className="showroom-scene">
        <div className="showroom-landscape">
          {/* Editorial backdrop only. All advertised vehicles below use their own listing photos. */}
          <Image src="/images/fjallvegur.webp" alt="" fill unoptimized preload className="object-cover" />
        </div>
        <div className="dealer-container showroom-copy">
          <p className="showroom-eyebrow">Bílainnflutningur · Yfir 25 ára reynsla</p>
          <h1 id="home-title">Finndu þinn <span>næsta bíl.</span></h1>
          <p className="showroom-intro">Skoðaðu bíla til sölu og berðu saman verð, akstur og búnað.</p>
          <Link href="/bilar" prefetch={false} className="showroom-primary">
            Sjá alla bíla{cars.length > 0 && ' (' + cars.length + ')'} <ArrowIcon direction="right" className="size-5" />
          </Link>
        </div>
      </div>
      <div className="dealer-container relative">
        <div className="showroom-dock">
          <form action="/bilar" method="get" role="search" aria-label="Leita að bíl">
            <label htmlFor="home-make">
              Framleiðandi
              <span className="showroom-control">
                <select id="home-make" name="make">
                  <option value="">Allir</option>
                  {makes.map(make => <option key={make} value={make}>{make}</option>)}
                </select>
                <InventoryIcon name="down" className="pointer-events-none absolute right-3 size-5" />
              </span>
            </label>
            <HomeBudget offerEstimate={cars.some(car => estimatedVatTotal(car) !== null)} />
            <label htmlFor="home-query" className="showroom-query">
              Gerð eða árgerð
              <span className="showroom-control">
                <InventoryIcon name="search" className="pointer-events-none absolute left-3 size-5 text-slate-300" />
                <input type="search" name="q" id="home-query" maxLength={80} enterKeyHint="search"
                  placeholder="T.d. XC60" autoComplete="off" />
              </span>
            </label>
            <button type="submit" className="showroom-primary">
              Leita <ArrowIcon direction="right" className="size-5 max-sm:hidden" />
            </button>
          </form>
          <div className="showroom-hints">
            {links.length > 0 && <nav aria-label="Vinsælar leitir">
              {links.map(link => (
                <Link key={link.href} href={link.href} prefetch={false}>
                  <InventoryIcon name={link.name === '4×4' ? 'drive' : link.name === '7+ sæti' ? 'seats' : 'bolt'}
                    className="size-[1.125rem] shrink-0 text-accent-light max-[360px]:hidden" />
                  {link.name}<span>{link.count}</span>
                </Link>
              ))}
            </nav>}
            <p id="home-price-hint">Leitin miðast við auglýst verð. VSK bætist við þar sem stendur <span className="whitespace-nowrap">„+ VSK“.</span></p>
          </div>
        </div>
      </div>
    </section>
  )
}
