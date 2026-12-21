'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import InventoryIcon from '@/components/InventoryIcon'
import { useSavedCars } from '@/components/useSavedCars'
import { bodyLabel, brandSlug, driveLabel, estimatedVatTotal, fuelLabel } from '@/lib/inventory'
import CarGallery, { InquiryPhoto } from '@/components/CarGallery'
import ContactForm from '@/components/ContactForm'
import CallLink from '@/components/CallLink'
import ListingRibbons, { StruckPrice } from '@/components/ListingRibbon'
import { displayExteriorColour } from '@/lib/exteriorColour'
import { listingRibbonKinds } from '@/lib/listingRibbon'
import { publicCarReference, publicCarSlug, shortCarId } from '@/lib/carPath'
import { listingColourPhrase, mileageKm, presentText, vehicleTitle, type ListingCar } from '@/lib/listingSeo'
import { priceReduction, type PriceReductionInput } from '@/lib/priceReduction'
import { vatIncludedPriceSubtitle, type VatPriceFields } from '@/lib/priceVat'
import { readVatLabel } from '@/lib/vatLabel'
import { formatIsk, formatIskNumber } from '@/lib/formatIsk'
import { DEALER_PHONE_DISPLAY, DEALER_SAME_AS, SITE_ORIGIN } from '@/lib/site'
import { expectedArrivalLabel, isInTransit } from '@/lib/transit'
import { vehicleParagraphs } from '@/lib/vehicleDescription'
import VehicleDescription from '@/components/VehicleDescription'
import ShareButtons from '@/components/ShareButtons'
import { goToInquiry } from '@/lib/goToInquiry'
import YouTubeReview from '@/components/YouTubeReview'
import { readYoutubeVideoId } from '@/lib/youtube'
import { illustration } from '@/lib/illustration'

type DetailCar = ListingCar & PriceReductionInput & VatPriceFields & {
  id: string
  expected_arrival?: string | null
  youtube_url?: string | null
  drivetrain?: string | null
  interior_colour?: string | null
  seats?: number | null
  battery_kwh?: number | null
  horsepower_hp?: number | null
  range_km?: number | null
  towing_kg?: number | null
}

function CarContactActions({ mobile = false }: { mobile?: boolean }) {
  const button = 'inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2 text-center text-sm font-semibold leading-tight sm:gap-2 sm:text-base'
  return (
    <div className={mobile
      ? 'showroom-actions showroom-actions-fixed site-contact-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-black/10 bg-white/95 px-3 pt-2.5 pb-[max(.625rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(0_0_0/.06)] backdrop-blur-xl lg:hidden dark:border-white/15 dark:bg-navy-900/95'
      : 'showroom-actions mt-5 hidden grid-cols-2 gap-3 lg:grid'}>
      <CallLink placement={mobile ? 'sticky_bar' : 'car_detail'} className={button + ' bg-accent text-navy-900 hover:bg-accent-light'}>
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true"><path d="M4 3h4l2 5-3 2a17 17 0 0 0 7 7l2-3 5 2v4a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1Z" strokeLinejoin="round" /></svg>
        <span>Hringja <span className="max-[385px]:sr-only">{DEALER_PHONE_DISPLAY}</span></span>
      </CallLink>
      <a
        href="#fyrirspurn"
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          goToInquiry()
        }}
        className={button + ' border border-navy-900 bg-navy-900 text-white hover:bg-navy-800 dark:border-white/25 dark:bg-navy-800 dark:hover:bg-navy-700'}
      >
        Senda fyrirspurn <ArrowIcon direction="right" className="hidden lg:inline-block" />
      </a>
    </div>
  )
}

function quantity(value: number | null | undefined, unit?: string) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return null
  const formatted = Number.isInteger(n) ? formatIskNumber(n) : String(n).replace('.', ',')
  return unit ? `${formatted} ${unit}` : formatted
}

const jump = 'inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-dark underline decoration-accent/65 underline-offset-4 hover:decoration-current dark:text-accent'
const contactLink = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold hover:border-accent-dark dark:border-slate-600 dark:hover:border-accent'

export default function CarDetail({ car, hasRelated = false }: { car: DetailCar; hasRelated?: boolean }) {
  const { saved, toggle, persistent } = useSavedCars()
  const inquiry = useRef<HTMLDivElement>(null)
  const [inquiryVisible, setInquiryVisible] = useState(false)
  useEffect(() => {
    if (!inquiry.current || !('IntersectionObserver' in window)) return
    // Watch the whole section so the bar also clears fields, errors and the receipt.
    const observer = new IntersectionObserver(([entry]) => setInquiryVisible(entry.isIntersecting),
      { rootMargin: '-64px 0px 0px' })
    observer.observe(inquiry.current)
    return () => observer.disconnect()
  }, [])
  const title = vehicleTitle(car)
  // Split only a matching prefix. The advertised title may contain more than the trim field.
  const model = presentText([car.make, car.model].join(' ')) || ''
  const variant = model && title.startsWith(model + ' ') ? title.slice(model.length + 1) : ''
  const reviewId = readYoutubeVideoId(car.youtube_url)
  const inTransit = isInTransit(car)
  const ribbons = listingRibbonKinds(car)
  const reduction = priceReduction(car)
  const arrival = inTransit ? expectedArrivalLabel(car.expected_arrival) : null
  const country = car.location_country?.trim().toUpperCase()
  const supply = inTransit ? 'Á leiðinni'
    : country === 'IS' ? 'Á Íslandi'
    : country === 'US' ? 'Frá Bandaríkjunum'
    : country === 'CA' ? 'Frá Kanada' : null
  const slug = publicCarSlug(car)
  const listingUrl = `${SITE_ORIGIN}/bilar/${slug}`
  const vatSubtitle = (car.price_isk ?? 0) > 0 ? vatIncludedPriceSubtitle(car) : null
  const estimate = estimatedVatTotal({ price: car.price_isk ?? 0, vatLabel: readVatLabel(car.vat_label ?? car.vatLabel) })
  const paragraphs = vehicleParagraphs(car.description_is)
  const credits = car.images?.map(illustration) ?? []
  const savedThis = saved.includes(car.id)
  const km = mileageKm(car.mileage_km)
  const fuel = fuelLabel(presentText(car.fuel_type) || '')
  const electric = fuel === 'Rafmagn' || fuel === 'Tengiltvinn'
  const facts = [
    { label: 'Árgerð', value: Number.isInteger(car.year) && car.year > 0 ? String(car.year) : 'Ótilgreint' },
    { label: 'Akstur', value: km !== null && km >= 0 ? formatIskNumber(km) + ' km' : 'Ótilgreint' },
    { label: 'Orkugjafi', value: fuel },
  ]
  const gearbox = { label: 'Gírkassi', value: presentText(car.transmission) || 'Ótilgreint' }
  const drive = { label: 'Drif', value: presentText(driveLabel(car.drivetrain || '')) }
  const range = { label: 'Uppgefin drægni', value: quantity(car.range_km, 'km') }
  const battery = { label: 'Rafhlaða', value: quantity(car.battery_kwh, 'kWh') }
  const towing = { label: 'Dráttargeta', value: quantity(car.towing_kg, 'kg') }
  const power = { label: 'Afl', value: quantity(car.horsepower_hp, 'hö') }
  const exterior = { label: 'Ytri litur', value: presentText(displayExteriorColour(car)) }
  const seatCount = Number.isInteger(car.seats) ? quantity(car.seats) : null
  // Keep seats in the same position across listings. Power and stated range
  // share the next row on EVs when both are supplied.
  const extra = (electric ? [power, range, drive, battery, towing] : [drive, range, towing, battery, power])
    .filter(item => item.value)
  // When the second row would have two unknowns, use the listed colour
  // across both cells. Missing seats and drive stay explicit in the full specs.
  const showColour = !seatCount && !extra.length && exterior.value
  if (!extra.length) extra.push({ ...drive, value: 'Óskráð' })
  const expanded = electric && extra.length > 2
  extra.push(gearbox)
  const highlights = showColour ? [...facts, exterior, gearbox] : [
    ...facts, { label: 'Sæti', value: seatCount ?? 'Óskráð' },
    ...extra.slice(0, expanded ? 4 : 2),
  ]
  const specs = [
    { label: 'Framleiðandi', value: car.make },
    { label: 'Gerð', value: title === model || variant ? null : car.model },
    { label: 'Útgáfa', value: car.trim && (variant === car.trim || variant.startsWith(car.trim + ' ')) ? null : car.trim },
    { label: 'Tegund', value: bodyLabel(car.body_type || '') },
    ...facts, gearbox,
    { ...drive, value: drive.value ?? 'Óskráð' },
    { label: 'Fjöldi sæta', value: seatCount ?? 'Óskráður' },
    { label: 'Dyr', value: quantity(car.doors) },
    exterior,
    { label: 'Innri litur', value: car.interior_colour },
    { label: 'Vél', value: car.engine },
    battery, power, range, towing,
  ].filter(item => presentText(item.value))

  return (
    <div className="site-offset bg-gray-50 text-gray-950 dark:bg-navy-900 dark:text-white">
      <div className="showroom-vehicle dark text-white">
        <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-9 lg:px-8 lg:pt-9">
          <div className="relative min-w-0">
            {car.images?.length ? (
              <CarGallery images={car.images} alt={title} colour={listingColourPhrase(car)}
                overlay={<ListingRibbons kinds={ribbons} size="hero" />} />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center bg-gray-100 dark:bg-navy-800">
                <ListingRibbons kinds={ribbons} size="hero" />
                <p className="text-gray-600 dark:text-slate-300">Engar myndir</p>
              </div>
            )}
          </div>

          <div className="mx-auto w-full min-w-0 max-w-3xl px-4 pt-4 [overflow-wrap:anywhere] sm:px-6 lg:max-w-none lg:px-0 lg:pt-0">
            <h1 className="text-[clamp(1.875rem,8.8vw,2.625rem)] leading-[1.06] font-bold tracking-[-.05em] text-balance">
              {variant ? (
                <>{model} <span className="mt-1 block text-[1.0625rem] leading-tight font-medium tracking-[-.015em] text-slate-200 sm:text-xl">{variant}</span></>
              ) : title}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <StruckPrice
                    current={car.price_isk}
                    previous={reduction.previousPrice}
                    reduced={reduction.reduced}
                    className="text-[clamp(1.65rem,7vw,2rem)] leading-tight font-bold tracking-[-.04em] text-accent-light"
                    previousClassName="text-lg font-medium text-slate-300 line-through decoration-2"
                    emptyLabel="Verð óákveðið"
                  />
                  {vatSubtitle && <span className="text-base font-semibold whitespace-nowrap text-slate-200">{vatSubtitle}</span>}
                </div>
                {vatSubtitle && (
                  <p className="mt-0.5 text-sm text-slate-300">
                    <span className={estimate === null ? undefined : 'sr-only'}>{vatSubtitle === '+ VSK' ? 'Virðisaukaskattur bætist við verðið.' : 'Virðisaukaskattur er innifalinn.'}</span>
                    {estimate !== null && (
                      <span className="flex flex-wrap items-baseline gap-x-2 text-[clamp(.8125rem,3.6vw,1rem)] font-medium tracking-[-.01em]">
                        Áætlað með 24% VSK <strong className="text-[clamp(1.25rem,6.25vw,1.625rem)] leading-tight font-semibold tracking-[-.04em] text-white tabular-nums">{formatIsk(estimate)}</strong>
                      </span>
                    )}
                  </p>
                )}
              </div>
              <div className="text-[.8125rem] font-medium text-slate-200">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                  Til sölu{supply && ` · ${supply}`}
                </span>
                {arrival && <p className="mt-0.5 text-sm text-accent-light">{arrival}</p>}
              </div>
            </div>

            <dl className="showroom-highlights mt-3 grid grid-cols-6 border-y border-white/20">
              {highlights.map((fact, index) => (
                <div key={fact.label} className={fact === exterior ? 'col-span-4' : index >= 6 ? 'col-span-3' : 'col-span-2'}>
                  <dt>{fact.label}</dt>
                  <dd className={fact.value === 'Óskráð' || fact.value === 'Ótilgreint' ? 'font-normal text-slate-300' : 'font-semibold'}>{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="showroom-listing-tools mt-1 flex flex-wrap items-center justify-between gap-x-2">
              <nav aria-label="Slóð" className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Link href="/bilar" className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:underline">
                  <ArrowIcon direction="right" className="rotate-180" /> Bílar
                </Link>
                {car.make && <span className="hidden items-center gap-2 min-[480px]:max-lg:inline-flex xl:inline-flex">
                  <span aria-hidden="true">/</span>
                  <Link href={'/bilar/framleidandi/' + brandSlug(car.make)} className="inline-flex min-h-11 items-center font-medium hover:underline">{car.make}</Link>
                </span>}
              </nav>
              <div className="ml-auto flex items-center">
                {hasRelated && <Link className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-accent/10 max-[375px]:px-1" href={'/bilar?pick=' + slug} prefetch={false}>
                  <InventoryIcon name="compare" className="size-4 max-[375px]:hidden" /> Bera saman
                </Link>}
                <button
                  type="button" aria-pressed={savedThis} onClick={() => toggle(car.id)}
                  aria-label={savedThis ? 'Fjarlægja úr vistuðum bílum' : 'Vista bíl'}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-accent/10 aria-pressed:text-accent-dark dark:aria-pressed:text-accent"
                >
                  <InventoryIcon name="heart" filled={savedThis} />
                  {savedThis ? 'Vistaður' : 'Vista'}
                </button>
                <ShareButtons url={listingUrl} title={title} />
              </div>
            </div>
            {savedThis && !persistent && (
              <p role="status" className="mb-3 text-sm text-slate-600 dark:text-slate-300">
                Vafrinn leyfir ekki vistun. Val þitt geymist aðeins þar til síðan er endurhlaðin.
              </p>
            )}
            <nav aria-label="Um bílinn" className="mt-2 flex flex-wrap items-center gap-x-5">
              {specs.length > 0 && <a className={jump} href="#taekni">Tæknilýsing</a>}
              {paragraphs.length > 0 && <a className={jump} href="#lysing">Lýsing og búnaður</a>}
              {reviewId && <a className={jump} href="#myndband">Myndband</a>}
              {hasRelated && <a className={jump} href="#fleiri-bilar">Fleiri bílar</a>}
            </nav>
            {savedThis && <Link href="/bilar?saved=1" className={jump} prefetch={false}>Sjá vistaða bíla <ArrowIcon direction="right" /></Link>}
            <CarContactActions />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl items-start gap-8 px-4 pt-5 pb-8 sm:px-6 lg:max-w-7xl lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:px-8 lg:py-10">
        <div className="min-w-0 space-y-8">
          {specs.length > 0 && (
            <section id="taekni" aria-labelledby="taekni-heading">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="taekni-heading" className="text-2xl font-bold tracking-[-.035em]">Tæknilegar upplýsingar</h2>
                <span className="text-xs text-slate-600 dark:text-slate-300">Auglýsing {shortCarId(car.id).toUpperCase()}</span>
              </div>
              <dl className="grid gap-x-6 sm:grid-cols-2">
                {specs.map(spec => (
                  <div key={spec.label} className="flex items-baseline justify-between gap-3 border-b border-black/10 py-3 text-sm dark:border-white/15">
                    <dt className="text-slate-600 dark:text-slate-300">{spec.label}</dt>
                    <dd className="text-right font-semibold wrap-anywhere">
                      {spec.label === 'Framleiðandi' && car.make
                        ? <Link href={'/bilar/framleidandi/' + brandSlug(car.make)} className="underline underline-offset-4">{spec.value}</Link>
                        : spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {paragraphs.length > 0 && <VehicleDescription paragraphs={paragraphs} />}
          {credits.some(Boolean) && (
            <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <h2 className="font-semibold text-gray-950 dark:text-white">Sýnismyndir</h2>
              <p>Sýnismyndirnar sýna aðra bíla af sömu gerð. Litur og búnaður geta verið mismunandi.</p>
              <details>
                <summary className="w-fit cursor-pointer py-2 font-semibold underline underline-offset-4">Ljósmyndarar og notkunarleyfi</summary>
                <p>Wikimedia Commons · Stærð aðlöguð að skjá.</p>
                {credits.some(photo => photo?.edited) && (
                  <p>Á merktum myndum hafa númeraplötur eða sölumerkingar verið fjarlægðar með aðstoð gervigreindar. Sama leyfi gildir um breytingarnar.</p>
                )}
                <ol className="mt-2 divide-y divide-current/15">
                  {credits.map((photo, index) => photo && (
                    <li key={index} className="flex flex-wrap items-center gap-x-2 py-1">
                      <a href={photo.source} rel="noreferrer" title={photo.title} className="inline-flex min-h-9 items-center underline underline-offset-4">
                        Mynd {index + 1} © {photo.author}
                      </a>
                      <a href={photo.licenseUrl} rel="noreferrer" className="inline-flex min-h-9 items-center underline underline-offset-4">{photo.license}</a>
                      {photo.edited && <span>· Merkingar fjarlægðar</span>}
                    </li>
                  ))}
                </ol>
              </details>
            </section>
          )}
          {reviewId && <div id="myndband"><YouTubeReview videoId={reviewId} carName={title} /></div>}
        </div>
        <div ref={inquiry} id="fyrirspurn" className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
          <ContactForm carTitle={title} carReference={publicCarReference(car)}
            carPreview={car.images?.[0] ? <InquiryPhoto key={car.images[0]} src={car.images[0]} /> : null}
            carUrl={listingUrl} source="bilur" />
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://wa.me/3546992011?text=${encodeURIComponent(`Hæ, ég hef áhuga á ${title}. ${listingUrl}`)}`}
              target="_blank" rel="noopener noreferrer" className={contactLink}
            >
              WhatsApp <ArrowIcon />
            </a>
            <a href={DEALER_SAME_AS[0]} target="_blank" rel="noopener noreferrer" className={contactLink}>Messenger <ArrowIcon /></a>
            <Link href="/bilainnflutningur" className={jump}>Innflutningur og afhending <ArrowIcon direction="right" /></Link>
          </div>
        </div>
      </div>
      {!inquiryVisible && <CarContactActions mobile />}
    </div>
  )
}
