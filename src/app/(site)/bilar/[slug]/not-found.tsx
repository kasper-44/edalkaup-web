'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
import ArrowIcon from '@/components/ArrowIcon'
import InventoryPhoto from '@/components/InventoryPhoto'
import { openInquiryModal } from '@/lib/goToInquiry'
import { alternativeIntent, groups, recommendCards, type AlternativeCard } from '@/lib/alternativeGroup'

export default function MissingCar() {
  const pathname = usePathname()
  const { model, group } = alternativeIntent(pathname)
  const [options, setOptions] = useState<{ key: string; rows: AlternativeCard[] } | null>(null)
  const key = group + model
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/valkostir/' + group, { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(cars => {
        if (!controller.signal.aborted && Array.isArray(cars)) {
          setOptions({ key, rows: recommendCards(cars, model) })
        }
      })
      .catch(() => { /* The catalogue link and inquiry are independent of suggestions. */ })
    return () => controller.abort()
  }, [group, model, key])
  const rows = options?.key === key ? options.rows : []
  const record = (action: 'browse' | 'alternative' | 'ask') => {
    try { track('listing_recovery', { action, group }) } catch { /* Always let the shopper continue. */ }
  }
  function ask() {
    record('ask')
    openInquiryModal({
      source: 'eldri_auglysing',
      message: model
        ? 'Góðan dag. Ég var að skoða eldri auglýsingu fyrir ' + model + '. Eruð þið með sambærilegan bíl? Hvert er heildarverðið og hvenær væri hægt að fá bílinn afhentan?'
        : 'Góðan dag. Ég fann ekki auglýsinguna sem ég leitaði að. Getið þið hjálpað mér að finna sambærilegan bíl?',
    })
  }
  return (
    <section className="site-offset min-h-[75vh] bg-gray-50 dark:bg-navy-900">
      <div className="dealer-container py-8 sm:py-14">
        <p className="dealer-eyebrow text-accent-dark dark:text-accent">Eðalkaup · Bílar</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Auglýsingin fannst ekki</h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {model ? 'Ertu að leita að bíl eins og ' + model + '? ' : ''}
          Skoðaðu bíla sem eru til sölu núna eða spurðu okkur um sambærilegan bíl.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="dealer-button" href="/bilar" onClick={() => record('browse')}>Sjá alla bíla <ArrowIcon /></Link>
          <button className="dealer-button dealer-button-outline" onClick={ask} type="button">Spyrja um svipaðan bíl</button>
        </div>
        {rows.length > 0 && (
          <div className="mt-8 border-t border-black/10 pt-6 dark:border-white/15">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-tight">{groups[group]}</h2>
              {group !== 'allir' && <Link className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4"
                onClick={() => record('browse')} href={'/bilar/flokkur/' + group}>Sjá fleiri <ArrowIcon /></Link>}
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              {rows.map((car, i) => (
                <Link key={car.slug} href={'/bilar/' + car.slug} prefetch={false} onClick={() => record('alternative')}
                  className="dealer-card group flex overflow-hidden lg:flex-col">
                  <div className="relative w-1/3 shrink-0 bg-slate-200 lg:aspect-[16/10] lg:w-full">
                    <InventoryPhoto src={car.image} alt={car.title} sizes="(min-width:1024px) 390px, 33vw"
                      priority={i === 0} className="object-cover transition-transform group-hover:scale-[1.02]" />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="font-bold leading-snug group-hover:underline">{car.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{car.specs}</p>
                    <p className="mt-2 font-bold">{car.price}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        <Link className="mt-6 inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4" href="/hafa-samband">Hafa samband <ArrowIcon /></Link>
      </div>
    </section>
  )
}
