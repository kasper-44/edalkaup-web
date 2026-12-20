import Link from 'next/link'
import { formatMileage, formatPrice, type Car } from '@/data/cars'
import { vehicleTitle } from '@/lib/listingSeo'
import { homeLinks, lowestAdvertised } from '@/lib/homeInventory'
import { expectedArrivalLabel } from '@/lib/transit'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'
import ArrowIcon from './ArrowIcon'
import InventoryIcon from './InventoryIcon'
import InventoryPhoto from './InventoryPhoto'

function FeaturedListing({ car }: { car: Car }) {
  const title = vehicleTitle(car)
  const vat = vatIncludedPriceSubtitle(withVatFlag(car))
  const availability = car.status === 'in-transit' ? expectedArrivalLabel(car.expectedArrival) || 'Á leiðinni' : car.availability
  return (
    <Link href={'/bilar/' + car.slug} prefetch={false}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl [@media(max-height:46rem)_and_(max-width:40rem)]:flex-col-reverse border border-white/20 bg-navy-800 text-white shadow-2xl focus-visible:outline-accent-light">
      <div className="relative aspect-[2.2] w-full overflow-hidden bg-slate-800 min-[375px]:aspect-[1.96] sm:aspect-[2] lg:aspect-[1.72]">
        <InventoryPhoto src={car.images[0]} alt={title} priority
          sizes="(min-width:1280px) 602px, (min-width:1024px) 49vw, (min-width:768px) 73vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
        {availability && <span className="absolute bottom-2 left-2 max-w-[90%] rounded-md bg-navy-900/90 px-2.5 py-1.5 text-xs font-semibold">{availability}</span>}
      </div>
      <div className="flex items-center justify-between gap-3 px-3 py-2 min-[375px]:px-4 min-[375px]:py-3.5 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-[1.06rem] font-bold leading-tight tracking-[-.025em] group-hover:underline sm:text-xl">{title}</h2>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-slate-200">
            <span className="font-bold text-accent-light sm:text-base">{formatPrice(car.price)}{vat && ' ' + vat}</span>
            <span>{[car.year, formatMileage(car.mileage), car.seats > 0 && car.seats + ' sæti'].filter(Boolean).join(' · ')}</span>
          </p>
        </div>
        <span className="hidden size-9 shrink-0 place-items-center rounded-full border border-white/30 text-accent-light group-hover:bg-white/10 min-[375px]:grid sm:size-11">
          <ArrowIcon direction="right" />
        </span>
      </div>
    </Link>
  )
}

const searchField = 'min-w-0 rounded-lg border border-white/30 bg-navy-800 px-2.5 py-1 text-xs font-medium text-slate-300 focus-within:ring-2 focus-within:ring-accent-light sm:px-3'

/** Server-render a native search form. Navigation still works without scripts. */
export default function HomeSearch({ cars, cover, makes }: { cars: Car[]; cover: Car | null; makes: string[] }) {
  const links = homeLinks(cars)
  const lowest = lowestAdvertised(cars)
  const lowVat = lowest ? vatIncludedPriceSubtitle(withVatFlag(lowest)) : null
  return (
    <section aria-labelledby="home-title" className="site-offset bg-navy-900 text-white">
      <div className={'dealer-container grid items-center gap-2 pt-3 pb-6 min-[375px]:gap-5 min-[375px]:pt-6 sm:gap-9 sm:py-12 lg:gap-12 lg:py-14 xl:gap-16 ' + (cover ? 'lg:grid-cols-[.95fr_1.12fr]' : '')}>
        <div className="min-w-0 max-w-2xl">
          <p className="flex items-center gap-2 text-[.625rem] font-bold uppercase tracking-[.06em] text-accent-light min-[375px]:text-[.65rem] min-[375px]:tracking-[.14em] sm:text-xs">
            <span className="hidden h-0.5 w-6 bg-accent-light min-[375px]:block" aria-hidden="true" />Bílainnflutningur · Yfir 25 ára reynsla
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-2 min-[375px]:mt-3 sm:mt-5">
            <h1 id="home-title" className="text-[clamp(1.875rem,10vw,4.25rem)] font-bold leading-[1.05] tracking-[-.055em] lg:text-[clamp(3rem,4.8vw,4.45rem)]">
              Bílar <span className="text-accent-light">til sölu</span>
            </h1>
            <Link href="/bilar" prefetch={false} className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white min-[375px]:text-sm">
              Sjá alla bíla{cars.length > 0 && ' (' + cars.length + ')'}
              <ArrowIcon direction="right" className="max-[375px]:hidden" />
            </Link>
          </div>
          <p className="mt-3 hidden max-w-md text-lg leading-relaxed text-slate-200 sm:block">
            Berðu saman verð, akstur og búnað. Vistaðu þá bíla sem þér líst vel á og skoðaðu þá hlið við hlið.
          </p>
          <form action="/bilar" method="get" role="search" aria-label="Leita að bíl" className="mt-2 grid grid-cols-1 gap-2 min-[375px]:mt-4 sm:mt-7">
            <div className="grid grid-cols-2 gap-2">
              <label htmlFor="home-make" className={searchField}>
                Framleiðandi
                <select id="home-make" name="make" className="block h-6 w-full cursor-pointer bg-navy-800 text-base text-white [color-scheme:dark]">
                  <option value="">Allir</option>
                  {makes.map(make => <option key={make} value={make}>{make}</option>)}
                </select>
              </label>
              <label htmlFor="home-max-price" className={searchField + ' cursor-text'}>
                Hámarksverð (kr.)
                <input id="home-max-price" name="maxPrice" type="text" inputMode="numeric" enterKeyHint="search" autoComplete="off"
                  aria-describedby="home-price-hint" placeholder="T.d. 8.000.000"
                  pattern={String.raw`\s*(?:[0-9]{1,12}|[0-9]{1,3}(?:[.\s][0-9]{3}){1,3})(?:\s*[Kk][Rr]\.?)?\s*`}
                  title="Sláðu inn heilar krónur, t.d. 8000000 eða 8.000.000."
                  className="block h-6 w-full bg-transparent text-base text-white placeholder:text-slate-300!" />
              </label>
            </div>
            <div className="flex w-full min-w-0 items-center gap-1 rounded-xl bg-white p-1.5 text-navy-900 focus-within:ring-2 focus-within:ring-accent-light focus-within:ring-offset-2 focus-within:ring-offset-navy-900">
              <InventoryIcon name="search" className="ml-2 size-5 shrink-0 text-slate-600" />
              <label className="sr-only" htmlFor="home-query">Leita eftir merki, gerð eða árgerð</label>
              <input type="search" name="q" id="home-query" maxLength={80} enterKeyHint="search"
                placeholder="Gerð eða árgerð" autoComplete="off"
                className="h-11 min-w-0 flex-1 bg-transparent px-1.5 text-base text-slate-950 outline-none placeholder:text-slate-600 focus-visible:outline-none" />
              <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-light px-4 py-2.5 font-bold text-navy-900 transition-colors hover:bg-amber-200 sm:px-6">
                Leita <span className="hidden sm:inline-flex"><ArrowIcon direction="right" /></span>
              </button>
            </div>
            <p id="home-price-hint" className="text-xs leading-4 text-slate-300">
              Leitin miðast við auglýst verð. VSK bætist við þar sem stendur <span className="whitespace-nowrap">„+ VSK“.</span>
            </p>
          </form>
          {links.length > 0 && <nav aria-label="Vinsælar leitir" className="mt-2 grid grid-cols-3 gap-1.5 min-[375px]:mt-3 min-[375px]:gap-2 sm:flex sm:flex-wrap">
            {links.map(link => (
              <Link key={link.href} href={link.href} prefetch={false}
                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-white/25 px-1 text-[.79rem] font-semibold hover:bg-white/10 min-[375px]:gap-2 min-[375px]:text-sm sm:px-4">
                {link.name}<span className="text-xs tabular-nums text-accent-light">{link.count}</span>
              </Link>
            ))}
          </nav>}
        </div>
        {cover && <div className="min-w-0">
          <FeaturedListing car={cover} />
          {lowest && lowest.id !== cover.id && (
            <Link href="/bilar?sort=price-low" prefetch={false}
              className="group mt-2 flex min-h-12 items-center gap-3 text-sm outline-offset-2 hover:text-accent-light">
              <span className="min-w-0 flex-1"><span className="block font-semibold group-hover:underline">Lægsta verð fyrst</span>
                <span className="block truncate text-xs text-slate-300">{vehicleTitle(lowest)}</span>
              </span>
              <span className="font-semibold text-accent-light">{formatPrice(lowest.price)}{lowVat && ' ' + lowVat}</span>
              <ArrowIcon direction="right" />
            </Link>
          )}
        </div>}
      </div>
    </section>
  )
}
