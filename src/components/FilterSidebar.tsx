'use client'
import { useLayoutEffect, useRef, useState } from 'react'
import { useInventoryDialog } from '@/components/useInventoryDialog'
import type { Car } from '@/data/cars'
import { formatIskNumber } from '@/lib/formatIsk'
import { EMPTY_FILTERS, carCount, estimatedVatTotal, filterCars, wholeNumber, type InventoryFilters } from '@/lib/inventory'
import { changeFilter, facetOptions } from '@/lib/inventoryControls'
import InventoryIcon from '@/components/InventoryIcon'

interface Props {
  cars: Car[]
  filters: InventoryFilters
  onChange: (filters: InventoryFilters) => void
}

const control = 'mt-1.5 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2.5 text-base font-normal text-slate-900 focus:border-accent-dark lg:text-sm dark:border-slate-600 dark:bg-navy-700 dark:text-white'
const label = 'block min-w-0 text-sm font-semibold'
const fields = [
  ['make', 'Framleiðandi', 'Allir'],
  ['model', 'Gerð', 'Allar'],
  ['bodyType', 'Tegund', 'Allar'],
  ['fuel', 'Eldsneyti', 'Allt'],
  ['drivetrain', 'Drif', 'Allt'],
  ['minSeats', 'Fjöldi sæta', 'Allt'],
] as const

export function NumberInput({ value, onChange, placeholder, name, year = false, list, className = control }: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  name: string
  year?: boolean
  list?: string
  className?: string
}) {
  const [editing, setEditing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    // Removing grouping and currency on focus also moves the caret. Select
    // the raw digits so typing or pasting replaces the previous ceiling.
    if (editing) input.current?.select()
  }, [editing])
  return (
    <input ref={input} type="text" inputMode="numeric" autoComplete="off" aria-label={name} list={list}
      placeholder={placeholder} className={className}
      value={editing || !value || year ? value : formatIskNumber(Number(value)) + (list ? ' kr.' : '')}
      onFocus={() => setEditing(true)} onBlur={() => setEditing(false)}
      onChange={event => {
        const raw = event.target.value
        const digits = wholeNumber(raw)
        if (raw === '' || (digits && (!year || digits.length <= 4))) onChange(digits)
      }}
    />
  )
}

export function VatPriceBasis({ cars, filters, onChange }: Props) {
  const checked = filters.includeVat === '1'
  return (
    <>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {checked
          ? 'Verðmörk og röðun miðast við áætlað verð þar sem það er sýnt, annars auglýst verð.'
          : 'Verðmörk og röðun miðast við auglýst verð.'}
      </p>
      {(checked || cars.some(car => estimatedVatTotal(car) !== null)) && (
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={checked} className="size-4 shrink-0 accent-accent-dark"
            onChange={event => onChange(changeFilter(filters, 'includeVat', event.target.checked ? '1' : ''))} />
          <span>Nota áætlun með 24% VSK fyrir <span className="whitespace-nowrap">„+ VSK“</span></span>
        </label>
      )}
    </>
  )
}

function FilterFields({ cars, filters, onChange, mobile = false }: Props & { mobile?: boolean }) {
  function update(key: keyof InventoryFilters, value: string) {
    onChange(changeFilter(filters, key, value))
  }

  function facet([key, name, all]: typeof fields[number]) {
    const options = facetOptions(cars, filters, key)
    if (options.length === 0) return null
    return (
      <label key={key} className={label}>
        {name}
        <select id={(mobile ? 'mobile-filter-' : 'filter-') + key} value={filters[key]}
          onChange={event => update(key, event.target.value)} className={control}>
          <option value="">{all}</option>
          {options.map(item => (
            <option key={item.value} value={item.value} disabled={item.count === 0}>
              {item.label} ({item.count})
            </option>
          ))}
        </select>
      </label>
    )
  }

  function range(name: string, from: 'minPrice' | 'minYear', to: 'maxPrice' | 'maxYear') {
    const invalid = filters[from] && filters[to] && Number(filters[from]) > Number(filters[to])
    const year = from === 'minYear'
    return (
      <fieldset className="min-w-0">
        <legend className={label}>{name}</legend>
        <div className="grid grid-cols-2 gap-2">
          <NumberInput name={name + ' frá'} placeholder="Frá" year={year} value={filters[from]} onChange={value => update(from, value)} />
          <NumberInput name={name + ' til'} placeholder="Til" year={year} value={filters[to]} onChange={value => update(to, value)} />
        </div>
        {invalid && (
          <p className="mt-1.5 text-sm text-red-800 dark:text-red-300" role="alert">
            Lágmark er hærra en hámark.{' '}
            <button type="button" className="font-semibold underline underline-offset-2"
              onClick={() => onChange({ ...filters, [from]: filters[to], [to]: filters[from] })}>
              Víxla gildum
            </button>
          </p>
        )}
      </fieldset>
    )
  }

  return (
    <div className="space-y-4">
      {mobile && filters.q && (
        <button type="button" onClick={() => update('q', '')} className="inline-flex max-w-full items-center gap-2 rounded-lg bg-accent/15 px-3 py-2.5 text-left text-sm wrap-anywhere">
          Leit: {filters.q}<span className="sr-only"> · Fjarlægja leitarorð</span><InventoryIcon name="close" className="size-4 shrink-0" />
        </button>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">{fields.slice(0, 2).map(facet)}</div>
      <div>
        {range('Verð (kr.)', 'minPrice', 'maxPrice')}
        <VatPriceBasis cars={cars} filters={filters} onChange={onChange} />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
        {fields.slice(2).map(facet)}
        {filters.minSeats && (
          <label className="col-span-full flex min-h-10 items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={filters.exactSeats === '1'} className="size-4 shrink-0 accent-accent-dark"
              onChange={event => update('exactSeats', event.target.checked ? '1' : '')} />
            Nákvæmlega {filters.minSeats} sæti
          </label>
        )}
      </div>
      {range('Árgerð', 'minYear', 'maxYear')}
      <label className={label}>
        Hámarksakstur (km)
        <NumberInput name="Hámarksakstur (km)" placeholder="T.d. 50.000" value={filters.maxMileage} onChange={value => update('maxMileage', value)} />
      </label>
    </div>
  )
}

export default function FilterSidebar(props: Props) {
  return (
    <aside className="hidden w-[17rem] shrink-0 self-stretch lg:block">
      <div className="sticky top-[calc(var(--site-header-offset)+1rem)] max-h-[calc(100dvh-var(--site-header-offset)-2rem)] overflow-y-auto rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-navy-800">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-bold">Síur</h2>
          <button type="button" className="text-sm font-medium underline underline-offset-4" onClick={() => props.onChange(EMPTY_FILTERS)}>Hreinsa síur</button>
        </div>
        <FilterFields {...props} />
      </div>
    </aside>
  )
}

/** Opening the sheet makes a draft; Escape and close must not commit it. */
export function MobileFilters({ cars, filters, onChange, onClose }: Props & { onClose: () => void }) {
  const ref = useInventoryDialog()
  const [draft, setDraft] = useState(filters)
  const count = filterCars(cars, draft).length

  return (
    <dialog ref={ref} id="mobile-filters" onCancel={onClose} aria-labelledby="filters-title"
      className="m-auto mb-0 max-h-[90dvh] w-[min(100vw,35rem)] max-w-full rounded-t-2xl bg-white p-0 text-gray-950 backdrop:bg-black/60 sm:mb-auto sm:rounded-2xl dark:bg-navy-800 dark:text-white">
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-black/10 px-5 py-2 dark:border-white/10">
          <h2 id="filters-title" className="text-xl font-bold tracking-tight">Sía bíla</h2>
          <button type="button" autoFocus onClick={onClose} className="flex size-11 items-center justify-center rounded-lg" aria-label="Loka síum">
            <InventoryIcon name="close" className="size-6" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 py-4">
          <FilterFields mobile cars={cars} filters={draft} onChange={setDraft} />
        </div>
        <div className="flex items-center gap-4 border-t border-black/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] dark:border-white/10">
          <button type="button" onClick={() => setDraft(EMPTY_FILTERS)} className="min-h-11 px-1 text-sm font-semibold underline underline-offset-4">
            Hreinsa
          </button>
          <button type="button" onClick={() => onChange(draft)}
            className="min-h-12 flex-1 rounded-lg bg-accent px-2 py-3 font-bold text-navy-900 hover:bg-accent-light">
            <span aria-live="polite">{count ? 'Sýna ' + carCount(count, true) : 'Skoða niðurstöður (0)'}</span>
          </button>
        </div>
      </div>
    </dialog>
  )
}
