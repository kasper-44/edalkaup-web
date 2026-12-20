import Link from 'next/link'
import { formatMileage, formatPrice, type Car } from '@/data/cars'
import { vehicleTitle } from '@/lib/listingSeo'
import { homeLinks } from '@/lib/homeInventory'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'
import ArrowIcon from './ArrowIcon'
import InventoryIcon from './InventoryIcon'
import InventoryPhoto from './InventoryPhoto'

function FeaturedListing({ car }: { car: Car }) {
  const title = vehicleTitle(car)
  const vat = vatIncludedPriceSubtitle(withVatFlag(car))
  return (
    <Link href={'/bilar/' + car.slug} prefetch={false}
      className="group block min-w-0 overflow-hidden rounded-xl border border-white/20 bg-navy-800 text-white shadow-2xl focus-visible:outline-accent-light">
      <div className="relative aspect-[1.96] overflow-hidden bg-slate-800 sm:aspect-[2] lg:aspect-[1.72]">
        <InventoryPhoto src={car.images[0]} alt={title} priority
          sizes="(min-width:1280px) 602px, (min-width:1024px) 49vw, (min-width:768px) 73vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-[1.06rem] font-bold leading-tight tracking-[-.025em] group-hover:underline sm:text-xl">{title}</h2>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-slate-200">
            <span className="font-bold text-accent-light sm:text-base">{formatPrice(car.price)}{vat && ' ' + vat}</span>
            <span>{[car.year, formatMileage(car.mileage)].filter(Boolean).join(' · ')}</span>
          </p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/30 text-accent-light group-hover:bg-white/10 sm:size-11">
          <ArrowIcon direction="right" />
        </span>
      </div>
    </Link>
  )
}

/** Server-render a native search form. Navigation still works without scripts. */
export default function HomeSearch({ cars, cover, makes }: { cars: Car[]; cover: Car | null; makes: string[] }) {
  const links = homeLinks(cars)
  return (
    <section aria-labelledby="home-title" className="site-offset bg-navy-900 text-white">
      <div className={'dealer-container grid items-center gap-6 pb-7 pt-7 sm:gap-9 sm:py-12 lg:gap-12 lg:py-14 xl:gap-16 ' + (cover ? 'lg:grid-cols-[.95fr_1.12fr]' : '')}>
        <div className="min-w-0 max-w-2xl">
          <p className="flex items-center gap-2 text-[.65rem] font-bold uppercase tracking-[.14em] text-accent-light sm:text-xs">
            <span className="h-0.5 w-6 bg-accent-light" aria-hidden="true" />Bílainnflutningur · Yfir 25 ára reynsla
          </p>
          <h1 id="home-title" className="mt-3 text-[clamp(2.35rem,10vw,4.25rem)] font-bold leading-[1.05] tracking-[-.055em] sm:mt-5 lg:text-[clamp(3rem,4.8vw,4.45rem)]">
            Bílar <span className="text-accent-light">til sölu</span>
          </h1>
          <p className="mt-3 hidden max-w-md text-lg leading-relaxed text-slate-200 sm:block">
            Berðu saman verð, akstur og búnað. Hafðu samband til að fá staðfest hvar bíllinn er og hvenær hægt er að skoða hann.
          </p>
          <form action="/bilar" method="get" role="search" aria-label="Leita að bíl" className="mt-5 flex flex-wrap items-center gap-2 sm:mt-7">
            <div className="flex w-full items-center gap-1 rounded-xl bg-white p-1.5 text-navy-900 focus-within:ring-2 focus-within:ring-accent-light focus-within:ring-offset-2 focus-within:ring-offset-navy-900">
              <InventoryIcon name="search" className="ml-2 size-5 shrink-0 text-slate-600" />
              <label className="sr-only" htmlFor="home-query">Leita eftir merki, gerð eða árgerð</label>
              <input type="search" name="q" id="home-query" maxLength={80} enterKeyHint="search"
                placeholder="Merki, gerð eða árgerð" autoComplete="off"
                className="h-11 min-w-0 flex-1 bg-transparent px-1.5 text-base text-slate-950 outline-none placeholder:text-slate-600 focus-visible:outline-none" />
              <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-light px-4 py-2.5 font-bold text-navy-900 transition-colors hover:bg-amber-200 sm:px-6">
                Leita <span className="hidden sm:inline-flex"><ArrowIcon direction="right" /></span>
              </button>
            </div>
            <label className="sr-only" htmlFor="home-make">Framleiðandi</label>
            <select id="home-make" name="make" className="order-first hidden min-h-11 w-full rounded-lg border border-white/25 bg-navy-800 px-3 text-base text-white sm:block">
              <option value="">Allir framleiðendur</option>
              {makes.map(make => <option key={make} value={make}>{make}</option>)}
            </select>
          </form>
          {links.length > 0 && <nav aria-label="Vinsælar leitir" className="mt-3 grid grid-cols-3 gap-1.5 min-[375px]:gap-2 sm:flex sm:flex-wrap">
            {links.map(link => (
              <Link key={link.href} href={link.href} prefetch={false}
                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-white/25 px-1 text-[.79rem] font-semibold hover:bg-white/10 min-[375px]:gap-2 min-[375px]:text-sm sm:px-4">
                {link.name}<span className="text-xs tabular-nums text-accent-light">{link.count}</span>
              </Link>
            ))}
          </nav>}
          <Link href="/bilar" prefetch={false} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline sm:mt-4 sm:text-base">
            Sjá alla bíla{cars.length > 0 && ' (' + cars.length + ')'} <ArrowIcon direction="right" />
          </Link>
        </div>
        {cover && <FeaturedListing car={cover} />}
      </div>
    </section>
  )
}
