import type { ReactNode } from 'react'
import InventoryPhoto from '@/components/InventoryPhoto'
import Link from 'next/link'
import IntentLink, { ListingProgress } from '@/components/IntentLink'
import { type Car, formatMileage, formatPrice } from '@/data/cars'
import { driveKey, driveLabel, estimatedVatTotal, fuelLabel } from '@/lib/inventory'
import { cardFact } from '@/lib/catalogFacts'
import { vehicleTitle } from '@/lib/listingSeo'
import { listingRibbonKinds } from '@/lib/listingRibbon'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'
import { expectedArrivalLabel } from '@/lib/transit'
import ArrowIcon from '@/components/ArrowIcon'
import InventoryIcon from '@/components/InventoryIcon'
import ListingRibbons, { StruckPrice } from '@/components/ListingRibbon'
import LiveDot from '@/components/LiveDot'

interface CarCardProps {
  car: Car
  priority?: boolean
  eagerLink?: boolean
  actions?: ReactNode
  /** Only the inventory route supplies a view setting. Other grids use wider slots. */
  compact?: boolean | 'mobile'
  includeVat?: boolean
}

export default function CarCard({ car, priority = false, eagerLink = true, actions, compact, includeVat = false }: CarCardProps) {
  const CardLink = eagerLink ? Link : IntentLink
  const inventory = compact !== undefined
  // Render one card and one photo. CSS selects the initial phone layout
  // before hydration, without a second request or a jump on first paint.
  const mobile = compact === 'mobile'
  const frame = mobile ? 'max-sm:items-center max-sm:gap-3 max-sm:p-3 sm:flex-col'
    : compact ? 'items-center gap-3 p-3' : 'flex-col'
  const imageSlot = mobile ? 'max-sm:w-[41%] max-sm:shrink-0 max-sm:rounded-lg'
    : compact ? 'w-[41%] max-w-60 shrink-0 rounded-lg' : ''
  const sizes = compact === true ? '(min-width: 640px) 240px, 41vw'
    : inventory ? '(min-width: 1280px) 298px, (min-width: 1024px) calc(50vw - 180px), (min-width: 640px) 48vw, ' + (mobile ? '41vw' : '100vw')
    : '(min-width: 1280px) 390px, (min-width: 1024px) 32vw, (min-width: 768px) 50vw, 100vw'
  const title = vehicleTitle(car)
  const fact = cardFact(car)
  const arrival = car.status === 'in-transit' ? expectedArrivalLabel(car.expectedArrival) : null
  const vat = car.price > 0 ? vatIncludedPriceSubtitle(withVatFlag(car)) : null
  const estimate = estimatedVatTotal(car)
  const estimateLabel = estimate ? 'Áætlað með 24% VSK ' + formatPrice(estimate) : null
  const imageCount = car.imageCount ?? car.images.length
  const ribbons = listingRibbonKinds(car)
  const specs = [
    car.year,
    fuelLabel(car.fuelType),
    formatMileage(car.mileage),
    car.drivetrain && car.drivetrain !== 'Ótilgreint'
      ? driveKey(car.drivetrain) === '4x4' ? '4×4' : driveLabel(car.drivetrain)
      : inventory ? 'Drif óskráð' : null,
    car.seats > 0 ? car.seats + ' sæti' : inventory ? 'Sæti óskráð' : null,
    car.transmission && car.transmission !== 'Ótilgreint' ? car.transmission : null,
  ].filter(Boolean)

  return (
    <article className="dealer-card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[0_12px_32px_rgba(10,15,28,.12)]">
      {/* Use the visible label, including the status, specs and both price lines. */}
      <CardLink href={'/bilar/' + car.slug} className={'group flex flex-1 focus-visible:-outline-offset-4 ' + frame}>
        <div className={'relative aspect-[16/10] overflow-hidden bg-gray-100 dark:bg-navy-700 ' + imageSlot}>
          <InventoryPhoto
            src={car.images[0]} alt="" priority={priority}
            sizes={sizes}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
          />
          {compact !== true && <div className={mobile ? 'max-sm:hidden' : ''}>
          <ListingRibbons kinds={ribbons} />
          {car.status !== 'in-transit' && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-navy-900/90 px-2.5 py-1.5 text-[11px] leading-none font-semibold tracking-wide text-white shadow-sm">
              {car.status === 'available' && <LiveDot tone="gold" />}
              {car.status === 'sold' ? 'Selt' : 'Til sölu'}
            </span>
          )}
          {imageCount > 1 && (
            <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white">
              <InventoryIcon name="camera" className="size-4" />{imageCount}<span className="sr-only"> myndir</span>
            </span>
          )}
          </div>}
          <ListingProgress />
        </div>
        <div className={'flex min-w-0 flex-1 flex-col ' + (mobile ? 'sm:px-4 sm:pt-4 sm:pb-3.5' : compact ? '' : 'px-4 pt-4 pb-3.5')}>
          {compact && ribbons.length > 0 && (
            <p className={'mb-1 text-xs font-semibold text-accent-dark dark:text-accent ' + (mobile ? 'sm:hidden' : '')}>
              {ribbons.map(kind => kind === 'transit' ? 'Á leiðinni' : 'Verð lækkað').join(' · ')}
            </p>
          )}
          <h3 className={'leading-tight font-bold tracking-[-.035em] wrap-anywhere text-gray-950 transition-colors group-hover:text-accent-dark dark:text-white dark:group-hover:text-accent ' + (compact ? 'text-base sm:text-xl' : 'text-xl')}>
            {title}
          </h3>
          <ul className={'mt-2 flex flex-wrap gap-x-4 gap-y-1 overflow-hidden leading-snug text-slate-600 dark:text-slate-300 ' + (compact ? 'text-xs sm:text-sm' : 'text-sm')}>
            {specs.map((value, index) => (
              <li key={index} className="relative flex items-center">
                {index > 0 && <span className="absolute -left-[.6rem] size-[3px] rounded-full bg-slate-400" aria-hidden="true" />}
                {value}
              </li>
            ))}
          </ul>
          {fact && (
            <p className="mt-1 text-xs leading-snug font-semibold text-balance text-slate-800 tabular-nums sm:text-sm dark:text-slate-100">
              {fact}
            </p>
          )}
          {(arrival || car.availability) && <p className="mt-2 text-xs font-semibold text-accent-dark dark:text-accent">{arrival || car.availability}</p>}
          <div className={mobile ? 'mt-2 sm:mt-auto sm:pt-3' : compact ? 'mt-2' : 'mt-auto pt-3'}>
            <div className={'flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 ' + (mobile ? 'sm:border-t sm:border-black/10 sm:pt-3 sm:dark:border-white/10' : compact ? '' : 'border-t border-black/10 pt-3 dark:border-white/10')}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <StruckPrice
                  current={car.price} previous={car.previousPrice} reduced={car.priceReduced === true}
                  className={'leading-tight font-bold tracking-[-.035em] text-gray-950 dark:text-white ' + (compact ? 'text-lg sm:text-[1.35rem]' : 'text-[1.35rem]')}
                />
                {vat && <span className="text-sm font-semibold whitespace-nowrap text-gray-700 dark:text-slate-200">{vat}</span>}
              </div>
              <span className={'items-center gap-1 text-[.8125rem] font-semibold text-accent-dark transition-transform group-hover:translate-x-0.5 dark:text-accent ' + (compact ? 'sr-only sm:not-sr-only sm:inline-flex' : 'inline-flex')}>
                Skoða bíl <ArrowIcon direction="right" />
              </span>
            </div>
            {estimateLabel && <p className={'mt-1 text-sm tabular-nums ' + (includeVat
              ? 'font-semibold text-accent-dark dark:text-accent'
              : 'text-slate-600 dark:text-slate-300')}>{estimateLabel}</p>}
          </div>
        </div>
      </CardLink>
      {actions && <div className="showroom-card-actions flex border-t border-black/10 dark:border-white/10">{actions}</div>}
    </article>
  )
}
