'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { examplePath, findOrderExample } from '@/lib/specialOrder'
import type { homeSearchRow } from '@/lib/homeInventory'
import { carCount, filterCars, parseInventoryFilters, type InventoryFilters } from '@/lib/inventory'
import ArrowIcon from './ArrowIcon'
import AvailabilityInquiry from './AvailabilityInquiry'
import InventoryIcon from './InventoryIcon'

type SearchRow = ReturnType<typeof homeSearchRow>

export function unpackSearchRow([
  make, model, trim, title, year, exteriorColor,
  bodyType, fuelType, transmission, drivetrain, seats, price, vatLabel,
]: SearchRow) {
  return { make, model, trim, title, year, exteriorColor, bodyType, fuelType, transmission, drivetrain, seats, price, vatLabel }
}

function readSearch(form: HTMLFormElement) {
  if (form.matches(':invalid')) return null
  const data = new FormData(form)
  const value = (key: string) => String(data.get(key) ?? '')
  const make = value('make')
  const q = value('q')
  const maxPrice = value('maxPrice')
  if (!make && !q.trim() && !maxPrice.trim()) return null
  // On clearing the budget the checkbox can still be present during this event.
  return parseInventoryFilters({ make, q, maxPrice, includeVat: maxPrice.trim() ? value('includeVat') : '' })
}

export default function HomeSearchForm({ rows, controls, children }: { rows: SearchRow[]; controls: ReactNode; children: ReactNode }) {
  const form = useRef<HTMLFormElement>(null)
  const [filters, setFilters] = useState<InventoryFilters | null>(null)
  const cars = useMemo(() => rows.map(unpackSearchRow), [rows])
  const count = filters ? filterCars(cars, filters).length : null
  const order = count === 0 && filters ? findOrderExample(filters.q, filters.make) : undefined

  useEffect(() => {
    const restore = () => { if (form.current) setFilters(readSearch(form.current)) }
    restore()
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])

  return (
    <form ref={form} action="/bilar" method="get" role="search" aria-label="Leita að bíl" data-searching={filters ? '' : undefined}
      onChange={event => setFilters(readSearch(event.currentTarget))}>
      {controls}
      <div className="showroom-submit">
        <label htmlFor="home-query" className="showroom-query">
          Gerð eða árgerð
          <span className="showroom-control">
            <InventoryIcon name="search" className="pointer-events-none absolute left-3 size-5 text-slate-300" />
            <input type="search" name="q" id="home-query" maxLength={80} enterKeyHint="search"
              placeholder="T.d. XC60" autoComplete="off" />
          </span>
        </label>
        <div className="showroom-find">
          <button type="submit" className="showroom-primary" aria-describedby={count === 0 ? 'home-preview' : undefined}>
            {count === null ? 'Leita' : count === 0 ? 'Breyta síum' : 'Sjá ' + carCount(count, true)}
            <ArrowIcon direction="right" className="size-5 max-sm:hidden" />
          </button>
        </div>
      </div>
      <div className="showroom-hints">
        <div className={count === 0 ? 'showroom-no-match' : 'sr-only'}>
          <p id="home-preview" role="status" aria-atomic="true">
            {order ? 'Sérpöntun' : count === 0 ? <>0 bílar<span className="max-[359px]:sr-only"> fundust</span><span className="sr-only">. Valdar síur fylgja með á leitarsíðuna.</span></>
              : count !== null && carCount(count)}
          </p>
          {order ? (
            <Link href={examplePath(order)} className="underline underline-offset-4 hover:text-white" prefetch={false}>
              Skoða {order.name} <ArrowIcon direction="right" />
            </Link>
          ) : count === 0 && filters && <AvailabilityInquiry filters={filters}
            className="underline underline-offset-4 hover:text-white" />}
        </div>
        {children}
      </div>
    </form>
  )
}
