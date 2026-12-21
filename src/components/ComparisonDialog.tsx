'use client'
import { useState } from 'react'
import { useInventoryDialog } from '@/components/useInventoryDialog'
import InventoryPhoto from '@/components/InventoryPhoto'
import Link from 'next/link'
import { type Car, formatMileage, formatPrice } from '@/data/cars'
import { comparisonFacts } from '@/lib/catalogFacts'
import { publicCarReference, shortCarId } from '@/lib/carPath'
import { vehicleTitle } from '@/lib/listingSeo'
import { bodyLabel, driveLabel, estimatedVatTotal, fuelLabel } from '@/lib/inventory'
import { openInquiryModal } from '@/lib/goToInquiry'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'
import { expectedArrivalLabel } from '@/lib/transit'
import InventoryIcon from '@/components/InventoryIcon'
import ArrowIcon from '@/components/ArrowIcon'

const seating = { label: 'Fjöldi sæta', value: (car: Car) => car.seats > 0 ? String(car.seats) : 'Óskráður' }
const rows: { label: string; value: (car: Car) => string | null }[] = [
  { label: 'Akstur', value: car => formatMileage(car.mileage) },
  { label: 'Eldsneyti', value: car => fuelLabel(car.fuelType) },
  comparisonFacts.range,
  comparisonFacts.battery,
  comparisonFacts.power,
  seating,
  comparisonFacts.towing,
  { label: 'Drif', value: car => driveLabel(car.drivetrain) || 'Ótilgreint' },
  { label: 'Gírkassi', value: car => car.transmission },
  { label: 'Tegund', value: car => bodyLabel(car.bodyType) },
  { label: 'Litur', value: car => car.exteriorColor || 'Ótilgreint' },
  { label: 'Staða', value: car => car.status === 'in-transit'
    ? expectedArrivalLabel(car.expectedArrival) || 'Á leiðinni'
    : car.availability || 'Til sölu' },
]

function ShareComparison({ cars }: { cars: Car[] }) {
  const [copied, setCopied] = useState(false)
  const [link, setLink] = useState('')
  async function copyLink() {
    // Share only public slugs, never the user's saved list or search terms.
    const url = new URL('/bilar', window.location.origin)
    url.searchParams.set('compare', cars.map(car => car.slug).join(','))
    try {
      await navigator.clipboard.writeText(url.href)
      setCopied(true)
    } catch {
      setLink(url.href)
    }
  }
  return (
    <div className="min-w-0">
      <button type="button" onClick={copyLink} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent-dark dark:text-accent">
        <InventoryIcon name={copied ? 'check' : 'copy'} />
        <span aria-live="polite">{copied ? 'Tengill afritaður' : 'Afrita tengil'}</span>
      </button>
      {link && <input aria-label="Tengill á samanburð" readOnly autoFocus onFocus={e => e.target.select()} value={link} className="block w-full rounded border p-2" />}
    </div>
  )
}

export default function ComparisonDialog({ cars, includeVat, onClose }: { cars: Car[]; includeVat: boolean; onClose: () => void }) {
  const ref = useInventoryDialog()
  const [differences, setDifferences] = useState(false)
  const columns = cars.length === 3 ? 'grid-cols-3 sm:grid-cols-[8rem_repeat(3,minmax(0,1fr))]' : 'grid-cols-2 sm:grid-cols-[8rem_repeat(2,minmax(0,1fr))]'
  const prices = cars.map(car => ({
    car,
    vat: car.price > 0 ? vatIncludedPriceSubtitle(withVatFlag(car)) : null,
    estimate: estimatedVatTotal(car),
  }))
  // Compare advertised amounts only. Matching blank labels say nothing about tax.
  const comparable = prices.length >= 2 && prices.every(({ car, vat }) =>
    Number.isSafeInteger(car.price) && car.price > 0 && vat === prices[0].vat)
  const lowest = comparable ? Math.min(...cars.map(car => car.price)) : null
  const samePrice = lowest !== null && cars.every(car => car.price === lowest)
  const visibleRows = rows.filter(row => {
    if (row === seating && !differences) return true
    const values = new Set(cars.map(row.value))
    // A missing measurement is not evidence that two vehicles differ.
    values.delete(null)
    values.delete('Ótilgreint')
    if (row === seating) values.delete('Óskráður')
    return values.size > (differences ? 1 : 0)
  })

  function inquire() {
    const listings = cars.map(car => `${vehicleTitle(car)} (${car.year})\n${window.location.origin}/bilar/${car.slug}`)
    const message = [
      'Góðan dag. Ég hef áhuga á þessum bílum.',
      ...listings,
    ].join('\n\n')
    onClose()
    // Release the native dialog and restore the selected cars before opening
    // the editable form. Nothing is sent until the shopper submits it.
    window.requestAnimationFrame(() => openInquiryModal({ message, source: 'samanburdur' }))
  }

  return (
    <dialog ref={ref} onCancel={onClose} aria-labelledby="compare-title"
      className="m-auto max-h-[94dvh] w-[min(97vw,62rem)] max-w-full scroll-pt-28 scroll-pb-20 overscroll-contain rounded-2xl bg-white p-0 text-gray-950 backdrop:bg-black/60 dark:bg-navy-800 dark:text-white">
      <div className="sticky top-0 z-10 border-b border-black/10 bg-white dark:border-white/10 dark:bg-navy-800">
        <div className="flex items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <h2 id="compare-title" className="text-xl font-bold tracking-tight">Samanburður bíla</h2>
          <button type="button" autoFocus onClick={onClose} className="flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold">
            Loka <InventoryIcon name="close" className="size-5" />
          </button>
        </div>
        {/* Repeat the column identities while the names and pictures scroll away. */}
        <div aria-hidden="true" className={'grid bg-slate-100 px-2 py-1 text-sm font-semibold tabular-nums sm:px-6 dark:bg-navy-700 ' + columns}>
          <span className="hidden px-2 font-medium sm:block">Árgerð og nr.</span>
          {cars.map(car => (
            <span key={car.id} className="px-1 sm:px-2">{publicCarReference(car)}</span>
          ))}
        </div>
      </div>
      <div className="px-2 pb-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-1.5 py-0.5">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={differences} onChange={event => setDifferences(event.target.checked)} className="size-4 accent-accent-dark" />
            Aðeins mismunur
          </label>
          <ShareComparison cars={cars} />
        </div>
        <table className="block w-full text-left text-[.8125rem] leading-snug wrap-anywhere sm:text-sm">
          <caption className="sr-only">Verð og helstu upplýsingar um valda bíla</caption>
          <thead className="block">
            <tr className={'grid ' + columns}>
              <th scope="col" className="sr-only sm:not-sr-only sm:p-2">Bíll</th>
              {cars.map(car => (
                <th scope="col" key={car.id} className="min-w-0 p-1 sm:p-2">
                  <Link href={'/bilar/' + car.slug} className="block font-semibold underline decoration-black/20 underline-offset-2 sm:text-base dark:decoration-white/40">
                    {car.images[0] && (
                      <div className="relative mb-2 aspect-[16/10]">
                        <InventoryPhoto src={car.images[0]} alt="" sizes="(max-width: 640px) 45vw, 260px" className="rounded-md object-cover" />
                      </div>
                    )}
                    {vehicleTitle(car)}
                    <span className="sr-only">{car.year > 0 && `, árgerð ${car.year}`}, auglýsing {shortCarId(car.id).toUpperCase()}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block">
            <tr className={'grid border-b border-black/10 pb-2 dark:border-white/10 ' + columns}>
              <th scope="row" className="col-span-full p-1 font-medium text-slate-600 sm:col-span-1 sm:p-2 dark:text-slate-300">Auglýst verð</th>
              {prices.map(({ car, vat }) => (
                <td key={car.id} className="min-w-0 px-1 font-bold tabular-nums sm:p-2 sm:text-base">
                  {formatPrice(car.price)}
                  {vat && <span className="block text-sm font-medium">{vat}</span>}
                </td>
              ))}
            </tr>
            {lowest !== null && (!differences || !samePrice) && (
              <tr className={'grid border-b border-black/10 py-1.5 dark:border-white/10 ' + columns}>
                <th scope="row" className="col-span-full px-1 pb-1 font-medium text-slate-600 sm:col-span-1 sm:p-2 dark:text-slate-300">Munur á auglýstu verði</th>
                {cars.map(car => (
                  <td key={car.id} className="px-1 font-semibold tabular-nums sm:p-2">
                    {samePrice ? 'Sama verð' : car.price === lowest ? 'Lægsta verð' : '+' + formatPrice(car.price - lowest)}
                  </td>
                ))}
              </tr>
            )}
            {prices.some(({ estimate }) => estimate !== null) && (
              <tr className={'grid border-b border-black/10 py-1.5 dark:border-white/10 ' + columns}>
                <th scope="row" className="col-span-full px-1 pb-1 font-medium sm:col-span-1 sm:p-2">Áætlað með 24% VSK</th>
                {prices.map(({ car, estimate }) => (
                  <td key={car.id} className={'px-1 font-semibold tabular-nums sm:p-2' + (includeVat ? ' text-accent-dark dark:text-accent' : '')}>{formatPrice(estimate, '—')}</td>
                ))}
              </tr>
            )}
            {visibleRows.map(row => (
              <tr key={row.label} className={'grid border-b border-black/10 py-1.5 dark:border-white/10 ' + columns}>
                <th scope="row" className="col-span-full px-1 pb-1 font-medium text-slate-600 sm:col-span-1 sm:p-2 dark:text-slate-300">{row.label}</th>
                {cars.map(car => (
                  <td key={car.id} className="px-1 font-medium tabular-nums sm:p-2">
                    {row.value(car) ?? <><span aria-hidden="true">—</span><span className="sr-only">Ótilgreint</span></>}
                  </td>
                ))}
              </tr>
            ))}
            <tr className={'grid pt-2 ' + columns}>
              <th scope="row" className="sr-only sm:not-sr-only sm:p-2">Auglýsing</th>
              {cars.map(car => (
                <td key={car.id} className="flex min-w-0 flex-col px-1 sm:px-2">
                  <span className="font-semibold">{car.model}</span>
                  <Link href={'/bilar/' + car.slug} aria-label={'Skoða bíl: ' + vehicleTitle(car) + ', ' + publicCarReference(car)} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-dark dark:text-accent">
                    Skoða bíl <ArrowIcon direction="right" />
                  </Link>
                  <Link
                    href={'/bilar/' + car.slug + '#fyrirspurn'}
                    prefetch={false}
                    aria-label={'Fyrirspurn ' + publicCarReference(car) + ' · ' + vehicleTitle(car)}
                    className="mt-auto inline-flex min-h-11 flex-col items-center justify-center rounded-lg border border-slate-400 px-1 py-1.5 text-center font-semibold hover:bg-slate-100 sm:max-w-48 dark:border-slate-500 dark:hover:bg-white/10"
                  >
                    Fyrirspurn{' '}
                    <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">{publicCarReference(car)}</span>
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <p className="mt-2 px-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          VSK bætist við þar sem stendur <span className="whitespace-nowrap">„+ VSK“.</span> Staðfestu endanlegt verð og framboð hjá Eðalkaup.
          {cars.filter(car => car.rangeKm).length > 1 && ' Uppgefin drægni getur miðast við ólíkar mæliaðferðir.'}
        </p>
      </div>
      <div className="sticky bottom-0 border-t border-black/10 bg-white px-4 py-2 text-center dark:border-white/10 dark:bg-navy-800">
        <button type="button" onClick={inquire} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-navy-900 hover:bg-accent-light sm:w-auto">
          Spyrja um þessa bíla <ArrowIcon direction="right" />
        </button>
      </div>
    </dialog>
  )
}
