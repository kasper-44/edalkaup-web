'use client'
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Car } from '@/data/cars'
import ArrowIcon from '@/components/ArrowIcon'
import { examplePath, findOrderExample } from '@/lib/specialOrder'
import AvailabilityInquiry from '@/components/AvailabilityInquiry'
import CarCard from '@/components/CarCard'
import FilterSidebar, { MobileFilters, NumberInput, VatPriceBasis } from '@/components/FilterSidebar'
import ComparisonDialog from '@/components/ComparisonDialog'
import InventoryIcon from '@/components/InventoryIcon'
import { useSavedCars } from '@/components/useSavedCars'
import {
  EMPTY_FILTERS, filterCars, sortCars, carCount, INVENTORY_CATEGORIES,
  activeInventoryFilters, type InventoryFilters, type InventorySort,
} from '@/lib/inventory'
import {
  changeFilter, inventoryQuery, readInventoryState, recoveryFilters, type InventoryState,
} from '@/lib/inventoryControls'
import { vehicleTitle } from '@/lib/listingSeo'
import { formatIskNumber } from '@/lib/formatIsk'

interface Props {
  cars: Car[]
  initialFilters?: InventoryFilters
  initialSort?: InventorySort
  title?: string
  intro?: string
}

// A navigation to ?saved=1 can stay on the same Next route. Subscribe inside a
// small Suspense boundary so the entire initial inventory is still prerendered.
function LocationSync({ onRead }: { onRead: () => void }) {
  const params = useSearchParams()
  useLayoutEffect(onRead, [params, onRead])
  return null
}

function EmptyResults({ cars, filters, savedOnly, scoped, onChange, showAll, orderPath }: {
  cars: Car[]
  filters: InventoryFilters
  savedOnly: boolean
  scoped: boolean
  onChange: (filters: InventoryFilters) => void
  showAll: () => void
  orderPath?: string
}) {
  const searching = !savedOnly && !scoped && cars.length > 0
  // With just one filter, dropping it and clearing filters are the same action.
  const single = searching && activeInventoryFilters(filters).length === 1
  const recoveries = single ? [] : recoveryFilters(cars, filters)
  return (
    <div className="rounded-xl border border-black/10 bg-white p-4 text-center sm:p-10 dark:border-white/10 dark:bg-navy-800">
      <h2 className="text-lg font-bold min-[360px]:text-xl">{savedOnly ? 'Engir vistaðir bílar fundust' : orderPath ? 'Enginn slíkur bíll í söluskrá' : 'Engir bílar passa við leitina'}</h2>
      {!single && <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {!cars.length
          ? savedOnly ? 'Veldu hjartað á bíl sem þér líst á til að vista hann hér.' : 'Engir bílar eru auglýstir hér í augnablikinu. Hafðu samband til að spyrja um framboð.'
          : recoveries.length ? 'Prófaðu að sleppa einni síu og halda hinum.' : 'Prófaðu að breyta leitarorðinu eða hreinsa síurnar.'}
      </p>}
      {recoveries.length > 0 && (
        <div className="mt-4 flex flex-col items-center gap-2">
          {recoveries.map(({ key, label, count }) => (
            <button key={key} type="button" onClick={() => onChange(changeFilter(filters, key, ''))}
              className="max-w-full rounded-lg bg-accent/15 px-4 py-3 text-sm font-medium wrap-anywhere hover:bg-accent/25">
              Sleppa „{label}“ · <strong>{carCount(count)}</strong>
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-[13px] font-semibold min-[390px]:text-sm sm:gap-3">
        {cars.length > 0 && <button type="button" onClick={() => onChange(EMPTY_FILTERS)} className="rounded-lg bg-accent px-2 py-3 text-navy-900 min-[410px]:px-4">Hreinsa<span className="max-[359px]:sr-only"> síur</span></button>}
        {scoped
          ? <Link href="/bilar" className="rounded-lg border border-black/15 px-4 py-3 dark:border-white/15">Allir bílar</Link>
          : savedOnly && <button type="button" onClick={showAll} className="rounded-lg border border-black/15 px-4 py-3 dark:border-white/15">Sýna alla bíla</button>}
        {orderPath
          ? <Link href={orderPath + '#fyrirspurn'} prefetch={false} className="inline-flex min-h-11 items-center rounded-lg border border-black/15 px-3 dark:border-white/15">Óska eftir tilboði</Link>
          : searching
            ? <AvailabilityInquiry filters={filters} className="rounded-lg border border-black/15 px-2 py-3 min-[410px]:px-4 dark:border-white/15" />
            : <Link href="/hafa-samband" className="rounded-lg border border-black/15 px-4 py-3 dark:border-white/15">Spyrja um framboð</Link>}
      </div>
    </div>
  )
}

function CompareTray({ cars, onRemove, onClear, onCompare }: {
  cars: Car[]
  onRemove: (slug: string) => void
  onClear: () => void
  onCompare: () => void
}) {
  return (
    <div className="fixed inset-x-2 bottom-[calc(4.65rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xl items-center justify-center gap-2 rounded-xl border border-white/15 bg-navy-900 p-2 text-sm text-white shadow-xl sm:gap-4 sm:px-4 lg:bottom-5">
      <div className="flex items-center gap-1">
        {cars.map(car => (
          <button type="button" key={car.id} onClick={() => onRemove(car.slug)}
            title={vehicleTitle(car)} aria-label={'Fjarlægja úr samanburði: ' + vehicleTitle(car)}
            className="relative flex size-10 items-center justify-center rounded-md bg-navy-600 min-[360px]:size-11 sm:w-16">
            {car.images[0] && <Image src={car.images[0]} alt="" fill sizes="64px" className="rounded-md object-cover" />}
            <span className="absolute top-0 right-0 rounded-full bg-black/75 p-0.5"><InventoryIcon name="close" className="size-4" /></span>
          </button>
        ))}
      </div>
      <p role="status" className="whitespace-nowrap text-xs sm:text-sm">{cars.length}/3<span className="sr-only sm:not-sr-only"> valdir</span></p>
      {cars.length < 2
        ? <span className="text-center text-xs font-medium sm:text-sm">Veldu annan bíl til samanburðar</span>
        : <button type="button" onClick={onCompare} className="min-h-11 rounded-lg bg-accent px-2 py-2 text-xs font-bold text-navy-900 sm:px-4 sm:text-sm">Samanburður</button>}
      <button type="button" aria-label="Hreinsa samanburð" onClick={onClear} className="flex size-11 shrink-0 items-center justify-center sm:w-auto sm:underline">
        <span className="hidden sm:inline">Hreinsa</span><InventoryIcon name="close" className="size-5 sm:hidden" />
      </button>
    </div>
  )
}

const actionClass = 'flex min-h-11 flex-1 items-center justify-center gap-2 px-2 py-2.5 text-sm font-medium transition-colors hover:bg-accent/10 aria-pressed:bg-accent/15 aria-pressed:text-accent-dark disabled:opacity-45 dark:aria-pressed:text-accent'
// Contain the absolute screen-reader labels inside the scrolling row on mobile.
const categoryClass = 'showroom-tab relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 text-[13px] sm:text-sm'
const phoneLabels: Record<string, string> = { rafmagnsbilar: 'Rafbílar', jeppar: 'Jeppar' }
const quickClass = 'min-h-11 lg:min-h-[3.25rem] rounded-lg border border-black/15 bg-white px-2 text-sm font-semibold hover:border-accent-dark aria-pressed:border-accent-dark aria-pressed:bg-accent/15 dark:border-white/20 dark:bg-navy-800 dark:aria-pressed:border-accent'

function QuickFilters({ filters, onChange }: { filters: InventoryFilters; onChange: (filters: InventoryFilters) => void }) {
  const sevenPlus = filters.minSeats === '7' && !filters.exactSeats
  return (
    <div role="group" aria-label="Flýtisíur" className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2 lg:flex">
      <NumberInput name="Hámarksverð (kr.)" value={filters.maxPrice} list="price-suggestions" placeholder="Hámarksverð"
        className={quickClass + ' min-w-0 placeholder:text-current lg:w-44'}
        onChange={value => onChange({ ...filters, maxPrice: value })} />
      <datalist id="price-suggestions">
        {[3000000, 5000000, 7500000, 8000000, 10000000, 12500000, 15000000, 20000000, 25000000]
          .map(price => <option key={price} value={formatIskNumber(price)} />)}
      </datalist>
      <button type="button" aria-pressed={filters.drivetrain === '4x4'} className={quickClass + ' min-w-14 min-[360px]:min-w-16'}
        onClick={() => onChange({ ...filters, drivetrain: filters.drivetrain === '4x4' ? '' : '4x4' })}>4×4</button>
      <button type="button" aria-pressed={sevenPlus} className={quickClass + ' min-w-18 min-[360px]:min-w-20'}
        onClick={() => onChange({ ...filters, minSeats: sevenPlus ? '' : '7', exactSeats: '' })}>7+ sæti</button>
    </div>
  )
}

export default function Inventory({ cars, initialFilters = EMPTY_FILTERS, initialSort = 'newest', title = 'Bílar til sölu', intro }: Props) {
  const pathname = usePathname()
  const scoped = pathname !== '/bilar'
  const [state, setState] = useState<InventoryState>({
    filters: initialFilters, sort: initialSort, savedOnly: false, selected: [], compareOpen: false,
  })
  const { filters, sort, savedOnly, selected, compareOpen } = state
  const [showFilters, setShowFilters] = useState(false)
  const [compact, setCompact] = useState<boolean | 'mobile'>('mobile')
  const { saved, ready, toggle, persistent } = useSavedCars()
  const resultsHeading = useRef<HTMLHeadingElement>(null)
  const categoryNav = useRef<HTMLElement>(null)
  const savedCars = useMemo(() => cars.filter(car => saved.includes(car.id)), [cars, saved])
  const pool = savedOnly ? savedCars : cars
  const includeVat = filters.includeVat === '1'
  const results = useMemo(() => sortCars(filterCars(pool, filters), sort, includeVat), [pool, filters, sort, includeVat])
  const comparedCars = selected.flatMap(slug => cars.filter(car => car.slug === slug))
  const active = activeInventoryFilters(filters)
  const order = !scoped && !savedOnly ? findOrderExample(filters.q || filters.model, filters.make) : undefined
  const sevenSeatSearch = !savedOnly && !scoped && active.length === 1 && filters.minSeats === '7'
  // A different category changes the pool, not the shopper's budget, seat
  // requirements or sort order. Selections belong to the original pool.
  const categoryQuery = inventoryQuery('', { filters, sort, savedOnly: false, selected: [], compareOpen: false })
  const categoryPool = !scoped && savedOnly ? filterCars(cars, filters) : results
  // The shortcuts and VAT control show their current value and can be reset
  // in place. Repeating them as chips would push the first price off screen.
  const details = active.filter(({ key }) => key !== 'maxPrice' && key !== 'includeVat'
    && !(key === 'drivetrain' && filters.drivetrain === '4x4')
    && !(key === 'minSeats' && filters.minSeats === '7' && !filters.exactSeats))
  const currentUrl = useRef<{ query: string; cars: Car[] } | null>(null)
  const readLocation = useCallback(() => {
    const query = window.location.search
    if (currentUrl.current?.query === query && currentUrl.current.cars === cars) return
    currentUrl.current = { query, cars }
    setState(readInventoryState(query, cars))
  }, [cars])

  useLayoutEffect(() => {
    readLocation()
    window.addEventListener('popstate', readLocation)
    return () => window.removeEventListener('popstate', readLocation)
  }, [readLocation])

  useLayoutEffect(() => {
    const nav = categoryNav.current
    const link = nav?.querySelector('a[aria-current="page"]')
    if (!nav || !link) return
    const bounds = nav.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    if (item.right > bounds.right - 8) nav.scrollLeft += item.right - bounds.right + 16
    else if (item.left < bounds.left + 8) nav.scrollLeft -= bounds.left - item.left + 16
  }, [pathname])

  function update(patch: Partial<InventoryState>) {
    const next = { ...state, ...patch }
    setState(next)
    // Commit before a shopper clicks through so Back restores even the last keystroke.
    const query = inventoryQuery(window.location.search, next)
    currentUrl.current = { query, cars }
    if (query !== window.location.search) {
      window.history.replaceState(null, '', window.location.pathname + query + window.location.hash)
    }
  }
  function change(filters: InventoryFilters) { update({ filters }) }
  function reset() { update({ filters: EMPTY_FILTERS, savedOnly: false, sort: 'newest' }) }
  function compare(slug: string) {
    update({ selected: selected.includes(slug) ? selected.filter(item => item !== slug) : [...selected, slug].slice(0, 3) })
  }
  function applyFilters(next: InventoryFilters) {
    setShowFilters(false)
    change(next)
    window.requestAnimationFrame(() => {
      resultsHeading.current?.focus({ preventScroll: true })
      resultsHeading.current?.scrollIntoView({ block: 'start' })
    })
  }

  return (
    <div className="showroom-inventory site-offset min-h-screen">
      <Suspense fallback={null}><LocationSync onRead={readLocation} /></Suspense>
      <div className="showroom-inventory-head">
        <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 sm:pt-7 lg:px-8">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
            <h1 className="showroom-title wrap-anywhere">{title}</h1>
            <button type="button" onClick={() => update({ savedOnly: !savedOnly })} aria-pressed={savedOnly}
              aria-label={savedOnly ? 'Sýna alla bíla' : 'Vistaðir bílar (' + savedCars.length + ')'}
              className={'flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-accent/10 aria-pressed:bg-accent/15 ' + (!savedOnly && !savedCars.length ? 'min-[375px]:hidden lg:flex' : '')}>
              <InventoryIcon name="heart" filled={savedOnly || savedCars.length > 0} className="size-5 text-accent-light" />
              {savedOnly ? 'Allir' : <span className="hidden min-[360px]:inline">Vistaðir</span>} {!savedOnly && <span>{savedCars.length}</span>}
            </button>
          </div>
          {intro && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">{intro}</p>}

          <nav ref={categoryNav} aria-label="Bílaflokkar" className="-mx-4 mt-1 flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:mt-3 sm:gap-7 lg:flex-wrap lg:gap-y-0">
            <Link href={'/bilar' + (scoped ? categoryQuery : '')} prefetch={!scoped || categoryQuery ? false : null}
              onClick={() => { if (!scoped) reset() }} aria-current={!scoped && !savedOnly ? 'page' : undefined} className={categoryClass}>
              <span>Allir<span className="max-sm:sr-only"> bílar</span></span>
            </Link>
            <Link href="/serpontun" prefetch={false} className={categoryClass + ' order-tab'}>
              Sérpöntun <ArrowIcon />
            </Link>
            {INVENTORY_CATEGORIES.map(category => {
              const href = '/bilar/flokkur/' + category.slug
              if (!scoped && !cars.some(category.matches)) return null
              const count = !scoped ? categoryPool.filter(category.matches).length : null
              const brief = phoneLabels[category.slug]
              return (
                <Link key={category.slug} href={href + categoryQuery} prefetch={pathname === href || categoryQuery ? false : null}
                  aria-current={pathname === href ? 'page' : undefined} className={categoryClass}>
                  {brief ? <>
                    <span className="sm:hidden">{brief}{category.slug === 'jeppar' && <span className="max-[359px]:sr-only"> / SUV</span>}</span>
                    <span className="hidden sm:inline">{category.short}</span>
                  </> : category.short}
                  {count !== null && <span className="max-sm:sr-only text-xs text-slate-300">{count}</span>}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-40 sm:px-6 lg:px-8 lg:pb-24">
        <div className="contents lg:my-3 lg:flex lg:items-center lg:gap-3">
          <div className="showroom-filter sticky top-[var(--site-header-offset)] z-20 -mx-4 flex gap-2 px-4 py-2.5 lg:static lg:mx-0 lg:flex-1 lg:px-0">
            <div className="relative min-w-0 flex-1">
              <label htmlFor="inventory-search" className="sr-only">Leita að bíl</label>
              <InventoryIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-500 dark:text-slate-300" />
              <input id="inventory-search" maxLength={100} type="search" autoComplete="off" enterKeyHint="search"
                value={filters.q} onChange={event => change({ ...filters, q: event.target.value })}
                onKeyDown={event => { if (event.key === 'Enter') applyFilters(filters) }}
                placeholder="Leita að bíl" aria-description="Leitaðu eftir framleiðanda, gerð eða árgerð. Til dæmis Volvo 4x4."
                className="h-12 w-full min-w-0 rounded-xl border border-black/15 bg-white pr-3 pl-10 text-base shadow-xs lg:h-[3.25rem] dark:border-white/15 dark:bg-navy-800" />
            </div>
            <button type="button" aria-haspopup="dialog" aria-expanded={showFilters} onClick={() => setShowFilters(true)}
              className="showroom-filter-button inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold text-navy-900 lg:hidden">
              <InventoryIcon name="filter" /> Síur{active.length > 0 ? ' (' + active.length + ')' : ''}
            </button>
          </div>
          <div className="mb-1 lg:mb-0"><QuickFilters filters={filters} onChange={change} /></div>
        </div>

        {(includeVat || filters.maxPrice || filters.minPrice || sort.startsWith('price-')) && (
          <div className="mb-1 lg:hidden">
            <VatPriceBasis cars={pool} filters={filters} onChange={change} />
          </div>
        )}
        {details.length > 0 && (
          <div role="group" aria-label="Virkar síur" className="mb-3 flex flex-wrap items-center gap-2">
            {details.map(({ key, label }) => (
              <button key={key} type="button" aria-label={'Fjarlægja síu: ' + label}
                onClick={() => change(changeFilter(filters, key, ''))}
                className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-accent-dark/30 bg-accent/10 px-3 py-2 text-left text-sm wrap-anywhere dark:border-accent/50">
                {label} <InventoryIcon name="close" className="size-4 shrink-0" />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-start gap-6">
          <FilterSidebar cars={pool} filters={filters} onChange={change} />
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1 sm:mb-4">
              <div className="flex items-center gap-2">
                <h2 ref={resultsHeading} tabIndex={-1} className="scroll-mt-16 rounded-sm text-sm font-semibold sm:text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark lg:scroll-mt-0">
                  <span role="status">{savedOnly && !ready ? 'Sæki vistaða bíla…' : carCount(results.length)}</span>
                </h2>
                {active.length > 0 && (
                  <button type="button" onClick={() => change(EMPTY_FILTERS)} aria-label="Hreinsa síur"
                    className="inline-flex min-h-10 min-w-8 items-center justify-center gap-1 text-sm font-medium underline underline-offset-4 lg:hidden">
                    <InventoryIcon name="close" className="size-5 min-[360px]:hidden" />
                    <span className="hidden min-[360px]:inline">Hreinsa</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1">
                <select aria-label="Raða bílum" value={sort} onChange={event => update({ sort: event.target.value as InventorySort })}
                  className="min-h-11 max-w-[9rem] rounded-lg px-1 text-sm min-[360px]:max-w-[10rem] dark:bg-navy-900">
                  <option value="newest">Nýjast fyrst</option>
                  <option value="price-low">Lægsta verð fyrst</option>
                  <option value="price-high">Hæsta verð fyrst</option>
                  <option value="year">Nýjasta árgerð fyrst</option>
                  <option value="mileage">Minnsti akstur fyrst</option>
                </select>
                {[true, false].map(phone => {
                  const dense = compact === 'mobile' ? phone : compact
                  return (
                    <button key={String(phone)} type="button" aria-label={dense ? 'Stærri myndir' : 'Þéttur listi'}
                      onClick={() => setCompact(!dense)}
                      className={'min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-black/15 bg-white px-2 text-xs font-semibold hover:border-accent-dark dark:border-white/20 dark:bg-navy-800 ' + (phone ? 'flex sm:hidden' : 'hidden sm:flex')}>
                      <InventoryIcon name={dense ? 'grid' : 'list'} className="size-5" />
                      <span aria-hidden="true" className="hidden min-[390px]:inline">{dense ? 'Myndir' : 'Listi'}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {(savedOnly || !persistent) && (
              <p className="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {persistent ? 'Hér sjást vistaðir bílar sem eru enn í sölu. Val þitt er geymt í þessum vafra.' : 'Vafrinn leyfir ekki vistun. Val þitt geymist aðeins þar til síðan er endurhlaðin.'}{' '}
                {savedOnly && scoped && <Link href="/bilar?saved=1" className="font-semibold underline underline-offset-4">Allir vistaðir bílar</Link>}
              </p>
            )}

            {order && (
              <Link className="order-match" href={examplePath(order)} prefetch={false}>
                <span>Sérpöntun · 7 sæta rafjeppi</span>
                <strong>Skoða {order.name} {order.trim} <ArrowIcon direction="right" /></strong>
              </Link>
            )}
            {results.length > 0 ? (
              <div className={compact === true ? 'grid grid-cols-1 gap-4' : 'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3'}>
                {results.map((car, index) => {
                  const isSaved = saved.includes(car.id)
                  const picked = selected.includes(car.slug)
                  return (
                    <CarCard key={car.id} car={car} priority={index === 0} eagerLink={index < 2} compact={compact} includeVat={includeVat} actions={<>
                      <button type="button" aria-pressed={isSaved} aria-label={(isSaved ? 'Fjarlægja úr vistuðum: ' : 'Vista: ') + vehicleTitle(car)}
                        onClick={() => toggle(car.id)} className={actionClass}>
                        <InventoryIcon name="heart" filled={isSaved} />{isSaved ? 'Vistaður' : 'Vista'}
                      </button>
                      <button type="button" aria-pressed={picked} disabled={!picked && selected.length >= 3} aria-label={'Bera saman: ' + vehicleTitle(car)}
                        onClick={() => compare(car.slug)} className={actionClass + ' border-l border-black/10 dark:border-white/10'}>
                        <InventoryIcon name={picked ? 'check' : 'compare'} />{picked ? 'Valinn' : 'Bera saman'}
                      </button>
                    </>} />
                  )
                })}
              </div>
            ) : !(savedOnly && !ready) && (
              <EmptyResults cars={pool} filters={filters} scoped={scoped} savedOnly={savedOnly} onChange={change} showAll={reset} orderPath={order && examplePath(order)} />
            )}
            {sevenSeatSearch && (
              <Link className="order-match mt-6" href="/serpontun" prefetch={false}>
                <span>Sérpöntun · 7 sæta rafjeppar</span>
                <strong>Bera saman Kia EV9 og Hyundai IONIQ 9 <ArrowIcon direction="right" /></strong>
              </Link>
            )}
            {results.length > 0 && !pathname.startsWith('/bilar/flokkur/') && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-navy-800">
                <div>
                  <h2 className="text-lg font-bold">Spurning um framboð?</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Hafðu samband til að staðfesta framboð og bóka skoðun.</p>
                </div>
                <Link href="/hafa-samband" className="inline-flex items-center gap-1 font-semibold text-accent-dark underline underline-offset-4 dark:text-accent">
                  Hafa samband <ArrowIcon direction="right" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {showFilters && <MobileFilters cars={pool} filters={filters} onChange={applyFilters} onClose={() => setShowFilters(false)} />}
        {comparedCars.length > 0 && (
          <CompareTray cars={comparedCars} onRemove={compare} onClear={() => update({ selected: [] })} onCompare={() => update({ compareOpen: true })} />
        )}
        {compareOpen && comparedCars.length >= 2 && <ComparisonDialog cars={comparedCars} includeVat={includeVat} onClose={() => update({ compareOpen: false })} />}
      </div>
    </div>
  )
}
