'use client'

import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import InventoryIcon from '@/components/InventoryIcon'
import { useSavedCars } from '@/components/useSavedCars'
import { bodyLabel, brandSlug, driveLabel, fuelLabel } from '@/lib/inventory'
import CarGallery from '@/components/CarGallery'
import ContactForm from '@/components/ContactForm'
import CallLink from '@/components/CallLink'
import ListingRibbons, { StruckPrice } from '@/components/ListingRibbon'
import { displayExteriorColour } from '@/lib/exteriorColour'
import { listingRibbonKinds } from '@/lib/listingRibbon'
import { publicCarSlug, shortCarId } from '@/lib/carPath'
import { mileageKm, presentText, vehicleTitle, type ListingCar } from '@/lib/listingSeo'
import { priceReduction, type PriceReductionInput } from '@/lib/priceReduction'
import { vatIncludedPriceSubtitle, type VatPriceFields } from '@/lib/priceVat'
import { formatIskNumber } from '@/lib/formatIsk'
import { DEALER_PHONE_DISPLAY, DEALER_SAME_AS, SITE_ORIGIN } from '@/lib/site'
import { expectedArrivalLabel, isInTransit } from '@/lib/transit'
import { historyBullets, vehicleParagraphs } from '@/lib/vehicleDescription'
import type { vehicleQuestions } from '@/lib/inquiry'
import VehicleDescription from '@/components/VehicleDescription'
import ShareButtons from '@/components/ShareButtons'
import { goToInquiry } from '@/lib/goToInquiry'
import YouTubeReview from '@/components/YouTubeReview'
import { readYoutubeVideoId } from '@/lib/youtube'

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
      ? 'fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-black/10 bg-white/95 px-3 pt-2.5 pb-[max(.625rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgb(0_0_0/.06)] backdrop-blur-xl group-has-[#fyrirspurn:focus-within]/listing:hidden lg:hidden dark:border-white/15 dark:bg-navy-900/95'
      : 'mt-6 hidden grid-cols-2 gap-2 lg:grid'}>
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
        Senda fyrirspurn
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

function Ask({ topic, children, row = false }: { topic: typeof vehicleQuestions[number]['label']; children: React.ReactNode; row?: boolean }) {
  return (
    <a
      className={row ? 'inline-flex min-h-12 w-full items-center justify-between gap-3 py-2 text-sm font-semibold hover:text-accent-dark dark:hover:text-accent' : jump}
      href="#fyrirspurn"
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        // Use the form's own action so the question remains editable. A
        // second tap should never remove the question or overwrite a draft.
        const option = document.querySelector<HTMLButtonElement>(`#fyrirspurn button[data-question="${topic}"]`)
        if (option && !option.disabled && option.getAttribute('aria-pressed') === 'false') option.click()
        goToInquiry()
      }}
    >
      {children}
      {row && <ArrowIcon direction="right" />}
    </a>
  )
}

export default function CarDetail({ car, hasRelated = false }: { car: DetailCar; hasRelated?: boolean }) {
  const { saved, toggle, persistent } = useSavedCars()
  const title = vehicleTitle(car)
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
  const paragraphs = vehicleParagraphs(car.description_is)
  const history = historyBullets(paragraphs)
  const savedThis = saved.includes(car.id)
  const km = mileageKm(car.mileage_km)
  const fuel = fuelLabel(car.fuel_type || '')
  const electric = fuel === 'Rafmagn' || fuel === 'Tengiltvinn'
  const facts = [
    { label: 'Árgerð', value: car.year?.toString() || 'Ótilgreint' },
    { label: 'Akstur', value: km !== null && km >= 0 ? formatIskNumber(km) + ' km' : 'Ótilgreint' },
    { label: 'Orkugjafi', value: fuel },
    { label: 'Gírkassi', value: presentText(car.transmission) || 'Ótilgreint' },
  ]
  const drive = { label: 'Drif', value: presentText(driveLabel(car.drivetrain || '')) }
  const range = { label: 'Uppgefin drægni', value: quantity(car.range_km, 'km') }
  const battery = { label: 'Rafhlaða', value: quantity(car.battery_kwh, 'kWh') }
  const towing = { label: 'Dráttargeta', value: quantity(car.towing_kg, 'kg') }
  const power = { label: 'Afl', value: quantity(car.horsepower_hp, 'hö') }
  const seats = { label: 'Sæti', value: quantity(car.seats) }
  // The fourth fact always shows the listed seat count if supplied. A
  // missing value is never filled in from the model or the number of rows.
  const fourth = seats.value ? seats : electric && battery.value ? battery : facts[3]
  const essentials = [...facts.slice(0, 3), fourth]
  const extra = [drive, range, towing, battery, power, facts[3]].filter(item => item.value && item !== fourth)
  const highlights = extra.length > 1 ? [...essentials, ...extra.slice(0, 2)] : essentials
  const specs = [
    { label: 'Framleiðandi', value: car.make },
    { label: 'Gerð', value: car.model },
    { label: 'Útgáfa', value: car.trim },
    { label: 'Tegund', value: bodyLabel(car.body_type || '') },
    ...facts,
    drive, seats,
    { label: 'Dyr', value: quantity(car.doors) },
    { label: 'Ytri litur', value: displayExteriorColour(car) },
    { label: 'Innri litur', value: car.interior_colour },
    { label: 'Vél', value: car.engine },
    battery, power, range, towing,
  ].filter(item => presentText(item.value))

  return (
    <div className="group/listing site-offset bg-gray-50 text-gray-950 dark:bg-navy-900 dark:text-white">
      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8 lg:px-8 lg:pt-8">
        <div className="relative min-w-0">
          {car.images?.length ? (
            <CarGallery images={car.images} alt={title} overlay={<ListingRibbons kinds={ribbons} size="hero" />} />
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center bg-gray-100 dark:bg-navy-800">
              <ListingRibbons kinds={ribbons} size="hero" />
              <p className="text-gray-600 dark:text-slate-300">Engar myndir</p>
            </div>
          )}
        </div>

        <div className="mx-auto w-full min-w-0 max-w-3xl px-4 pt-2 [overflow-wrap:anywhere] sm:px-6 lg:max-w-none lg:px-0 lg:pt-0">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2">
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
          <h1 className="text-[clamp(1.7rem,4.6vw,2.5rem)] leading-[1.08] font-semibold tracking-[-.045em] text-balance">{title}</h1>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <StruckPrice
              current={car.price_isk}
              previous={reduction.previousPrice}
              reduced={reduction.reduced}
              className="text-[1.65rem] leading-tight font-bold tracking-[-.04em] sm:text-3xl"
              previousClassName="text-lg font-medium text-gray-600 line-through decoration-2 dark:text-slate-400"
              emptyLabel="Verð óákveðið"
            />
            {vatSubtitle && <span className="text-base font-semibold whitespace-nowrap text-gray-700 dark:text-slate-200">{vatSubtitle}</span>}
          </div>
          {vatSubtitle && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {vatSubtitle === '+ VSK' ? 'Virðisaukaskattur bætist við verðið.' : 'Virðisaukaskattur er innifalinn.'}
          </p>}

          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium">
              <svg viewBox="0 0 24 24" className="size-[1.1rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="2.75" />
              </svg>
              Til sölu{supply && ` · ${supply}`}
            </span>
            {!inTransit && country === 'IS'
              ? <Ask topic="Skoðun">Spyrja um skoðun</Ask>
              : <Ask topic="Framboð og afhending">{supply ? 'Spyrja um afhendingu' : 'Spyrja um staðsetningu'}</Ask>}
          </div>
          {arrival ? <p className="mb-2 text-sm font-medium text-accent-dark dark:text-accent">{arrival}</p>
            : <p className="-mt-1 mb-3 text-sm text-slate-600 dark:text-slate-300">
              {!inTransit && country === 'IS' ? 'Staðfesta þarf stað og tíma fyrir skoðun.' : 'Staðfesta þarf staðsetningu og afhendingartíma.'}
            </p>}

          <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-y border-black/10 py-4 sm:grid-cols-3 lg:grid-cols-2 dark:border-white/15">
            {highlights.map(fact => (
              <div key={fact.label}>
                <dt className="text-xs text-slate-600 dark:text-slate-300">{fact.label}</dt>
                <dd className="mt-0.5 text-base leading-tight font-semibold tracking-tight tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <nav aria-label="Um bílinn" className="mt-1 flex flex-wrap items-center gap-x-5">
            {specs.length > 0 && <a className={jump} href="#taekni">Tæknilýsing</a>}
            {paragraphs.length > 0 && <a className={jump} href="#lysing">Lýsing og búnaður</a>}
            {reviewId && <a className={jump} href="#myndband">Myndband</a>}
            {hasRelated && <a className={jump} href="#fleiri-bilar">Fleiri bílar</a>}
          </nav>
          {savedThis && <Link href="/bilar?saved=1" className={jump} prefetch={false}>Sjá vistaða bíla <ArrowIcon direction="right" /></Link>}
          <CarContactActions />
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl items-start gap-8 px-4 pt-5 pb-8 sm:px-6 lg:max-w-7xl lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:px-8 lg:py-10">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="astand-heading" className="dealer-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="astand-heading" className="text-xl font-semibold tracking-tight">Ástand og afhending</h2>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Auglýsing {shortCarId(car.id).toUpperCase()}</span>
            </div>
            {history.length > 0 && (
              <div className="mt-4">
                <p className="mb-1.5 text-sm text-slate-600 dark:text-slate-300">Úr lýsingu seljanda</p>
                <ul className="list-disc space-y-1 pl-5 text-sm font-medium marker:text-accent-dark dark:marker:text-accent">
                  {history.map(line => <li key={line}>{line}</li>)}
                </ul>
              </div>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Fáðu upplýsingar um þjónustusögu, hvort bíllinn hafi orðið fyrir tjóni og hvaða ábyrgð sé eftir.
              {electric && range.value && ' Uppgefin drægni segir ekki til um heilsu rafhlöðunnar.'}
            </p>
            <div className="mt-3 divide-y divide-black/10 border-t border-black/10 lg:hidden dark:divide-white/15 dark:border-white/15">
              {!seats.value && <Ask row topic="Sæti og búnaður">Staðfesta sætafjölda og búnað</Ask>}
              <Ask row topic="Ástand og saga">Spyrja um ástand, þjónustusögu og ábyrgð</Ask>
              {electric && <Ask row topic="Rafhlaða">Spyrja um heilsu rafhlöðunnar</Ask>}
              <Ask row topic="Heildarverð">Fá heildarverð við afhendingu</Ask>
            </div>
          </section>
          {specs.length > 0 && (
            <section id="taekni" aria-labelledby="taekni-heading">
              <h2 id="taekni-heading" className="mb-2 text-2xl font-semibold tracking-tight">Tæknilegar upplýsingar</h2>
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
          {reviewId && <div id="myndband"><YouTubeReview videoId={reviewId} carName={title} /></div>}
        </div>
        <div id="fyrirspurn" className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
          <ContactForm carTitle={title} carUrl={listingUrl} carVin={car.vin || undefined} electric={electric} source="bilur" />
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
      <CarContactActions mobile />
    </div>
  )
}
