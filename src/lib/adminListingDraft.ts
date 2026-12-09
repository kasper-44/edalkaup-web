import { canonicalYoutubeInput, parseYoutubeUrl, readYoutubeVideoId } from '@/lib/youtube'
import { readVatLabel, type StoredVatLabel } from '@/lib/vatLabel'
import { parseInternalNote, parseSourceUrl } from '@/lib/adminOnlyFields'

export interface Car {
  id: string
  title: string
  make: string
  model: string
  year: number
  trim: string
  price_isk: number
  price_includes_vat?: boolean | null
  vat_label?: string | null
  price_reduced?: boolean | null
  previous_price_isk?: number | null
  price_original: number | null
  price_currency: string | null
  mileage_km: number | null
  colour: string | null
  exterior_colour: string | null
  interior_colour: string | null
  engine: string | null
  fuel_type: string | null
  body_type: string | null
  transmission: string | null
  drivetrain: string | null
  doors: number | null
  seats: number | null
  battery_kwh: number | null
  horsepower_hp: number | null
  range_km: number | null
  towing_kg: number | null
  images: string[] | null
  images_original: string[] | null
  description_is: string | null
  /** Admin-only: link to the original source listing. Never public. */
  source_url: string | null
  /** Admin-only: purchase price and notes. Absent until schema_update_10.sql has run. Never public. */
  internal_note?: string | null
  vin: string | null
  last_seen_at: string | null
  status: string
  location_country: string | null
  price_verified: boolean
  specs_verified: boolean
  in_transit?: boolean | null
  expected_arrival?: string | null
  /** Stored YouTube video id, or null/absent when the car has no review. */
  youtube_url?: string | null
}

export type VatChoice = '' | 'true' | 'false'
export type VatLabelChoice = '' | StoredVatLabel

export interface ListingDraft {
  title: string
  make: string
  model: string
  trim: string
  price_isk: string
  price_includes_vat: VatChoice
  vat_label: VatLabelChoice
  price_reduced: boolean
  previous_price_isk: string
  mileage_km: string
  colour: string
  exterior_colour: string
  interior_colour: string
  year: string
  transmission: string
  drivetrain: string
  fuel_type: string
  body_type: string
  engine: string
  doors: string
  seats: string
  battery_kwh: string
  horsepower_hp: string
  range_km: string
  towing_kg: string
  vin: string
  status: string
  in_transit: boolean
  expected_arrival: string
  youtube_url: string
  source_url: string
  internal_note: string
}

export type ListingTextKey = {
  [K in keyof ListingDraft]: ListingDraft[K] extends string ? K : never
}[keyof ListingDraft]

export const LISTING_FIELDS: { key: ListingTextKey; label: string; numeric?: 'int' | 'decimal' }[] = [
  { key: 'title', label: 'Titill' },
  { key: 'make', label: 'Framleiðandi' },
  { key: 'model', label: 'Gerð' },
  { key: 'trim', label: 'Útgáfa' },
  { key: 'year', label: 'Árgerð', numeric: 'int' },
  { key: 'price_isk', label: 'Verð (ISK)', numeric: 'int' },
  { key: 'mileage_km', label: 'Akstur (km)', numeric: 'int' },
  { key: 'colour', label: 'Litur' },
  { key: 'exterior_colour', label: 'Ytri litur' },
  { key: 'interior_colour', label: 'Innri litur' },
  { key: 'transmission', label: 'Skipting' },
  { key: 'drivetrain', label: 'Drif' },
  { key: 'fuel_type', label: 'Eldsneyti' },
  { key: 'body_type', label: 'Yfirbygging' },
  { key: 'engine', label: 'Vél' },
  { key: 'doors', label: 'Hurðir', numeric: 'int' },
  { key: 'seats', label: 'Sæti', numeric: 'int' },
  { key: 'battery_kwh', label: 'Rafhlaða (kWh)', numeric: 'decimal' },
  { key: 'horsepower_hp', label: 'Afl (hö)', numeric: 'int' },
  { key: 'range_km', label: 'Drægni (km)', numeric: 'int' },
  { key: 'towing_kg', label: 'Dráttargeta (kg)', numeric: 'int' },
  { key: 'vin', label: 'VIN' },
]

export function draftFromCar(car: Car): ListingDraft {
  const text = (value: string | null | undefined) => value ?? ''
  const num = (value: number | null | undefined) => (value == null ? '' : String(value))
  const vat: VatChoice =
    car.price_includes_vat === true ? 'true' : car.price_includes_vat === false ? 'false' : ''
  return {
    title: text(car.title),
    make: text(car.make),
    model: text(car.model),
    trim: text(car.trim),
    price_isk: car.price_isk ? String(car.price_isk) : '',
    price_includes_vat: vat,
    vat_label: readVatLabel(car.vat_label) ?? '',
    price_reduced: car.price_reduced === true,
    previous_price_isk: car.previous_price_isk ? String(car.previous_price_isk) : '',
    mileage_km: num(car.mileage_km),
    colour: text(car.colour),
    exterior_colour: text(car.exterior_colour),
    interior_colour: text(car.interior_colour),
    year: num(car.year),
    transmission: text(car.transmission),
    drivetrain: text(car.drivetrain),
    fuel_type: text(car.fuel_type),
    body_type: text(car.body_type),
    engine: text(car.engine),
    doors: num(car.doors),
    seats: num(car.seats),
    battery_kwh: num(car.battery_kwh),
    horsepower_hp: num(car.horsepower_hp),
    range_km: num(car.range_km),
    towing_kg: num(car.towing_kg),
    vin: text(car.vin),
    status: car.status,
    in_transit: car.in_transit === true,
    expected_arrival: text(car.expected_arrival),
    youtube_url: canonicalYoutubeInput(car.youtube_url),
    source_url: text(car.source_url),
    internal_note: text(car.internal_note),
  }
}

export function listingChanges(
  car: Car,
  draft: ListingDraft,
): { error?: string; payload: Record<string, unknown> } {
  const payload: Record<string, unknown> = {}
  const saved = draftFromCar(car)
  const changed = (key: keyof ListingDraft) => draft[key] !== saved[key]

  if (changed('title')) payload.title = draft.title.trim()
  const nextTrim = draft.trim
  if (nextTrim !== saved.trim) payload.trim = nextTrim.trim()

  if (changed('make')) {
    const make = draft.make.trim()
    if (!make) return { error: 'Vantar framleiðanda', payload: {} }
    payload.make = make
  }
  if (changed('model')) {
    const model = draft.model.trim()
    if (!model) return { error: 'Vantar gerð', payload: {} }
    payload.model = model
  }

  const nullableKeys = [
    'colour',
    'exterior_colour',
    'interior_colour',
    'transmission',
    'drivetrain',
    'fuel_type',
    'body_type',
    'engine',
    'vin',
  ] as const
  for (const key of nullableKeys) {
    if (!changed(key)) continue
    payload[key] = draft[key].trim() || null
  }

  if (changed('price_isk')) {
    const raw = draft.price_isk.trim()
    const n = raw === '' ? 0 : Number(raw)
    if (!Number.isFinite(n)) return { error: 'Ógilt verð', payload: {} }
    if (n !== (car.price_isk || 0)) payload.price_isk = n
  }

  if (changed('price_includes_vat')) {
    payload.price_includes_vat =
      draft.price_includes_vat === 'true' ? true : draft.price_includes_vat === 'false' ? false : null
  }

  if (changed('vat_label')) {
    payload.vat_label = draft.vat_label === '' ? null : draft.vat_label
  }

  if (draft.price_reduced !== (car.price_reduced === true)) payload.price_reduced = draft.price_reduced
  if (changed('previous_price_isk')) {
    const raw = draft.previous_price_isk.trim()
    if (raw === '') payload.previous_price_isk = null
    else {
      const n = Number(raw)
      if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return { error: 'Ógilt fyrra verð', payload: {} }
      payload.previous_price_isk = n
    }
  }

  const numbers: {
    key: 'year' | 'mileage_km' | 'doors' | 'seats' | 'battery_kwh' | 'horsepower_hp' | 'range_km' | 'towing_kg'
    label: string
    integer: boolean
    required?: boolean
  }[] = [
    { key: 'year', label: 'Árgerð', integer: true, required: true },
    { key: 'mileage_km', label: 'Akstur', integer: true },
    { key: 'doors', label: 'Hurðir', integer: true },
    { key: 'seats', label: 'Sæti', integer: true },
    { key: 'battery_kwh', label: 'Rafhlaða', integer: false },
    { key: 'horsepower_hp', label: 'Afl', integer: true },
    { key: 'range_km', label: 'Drægni', integer: true },
    { key: 'towing_kg', label: 'Dráttargeta', integer: true },
  ]

  for (const field of numbers) {
    if (!changed(field.key)) continue
    const raw = draft[field.key].trim()
    if (raw === '') {
      if (field.required) return { error: 'Ógilt ár', payload: {} }
      payload[field.key] = null
      continue
    }
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0 || (field.integer && !Number.isInteger(n))) {
      return { error: `Ógild tala: ${field.label}`, payload: {} }
    }
    if (field.key === 'year' && (n < 1990 || n > 2035)) return { error: 'Ógilt ár', payload: {} }
    payload[field.key] = n
  }

  if (changed('status')) {
    if (!['draft', 'live', 'sold'].includes(draft.status)) {
      return { error: 'Ógild staða', payload: {} }
    }
    payload.status = draft.status
  }

  const youtube = parseYoutubeUrl(draft.youtube_url)
  if (!youtube.ok) return { error: 'Ógild YouTube slóð', payload: {} }
  if (youtube.id !== readYoutubeVideoId(car.youtube_url)) {
    payload.youtube_url = youtube.id ? draft.youtube_url.trim() : null
  }

  if (changed('source_url')) {
    const parsed = parseSourceUrl(draft.source_url)
    if (!parsed.ok) return { error: 'Ógild slóð á upprunalega auglýsingu (þarf að byrja á http:// eða https://)', payload: {} }
    payload.source_url = parsed.value
  }
  if (changed('internal_note')) {
    const parsed = parseInternalNote(draft.internal_note)
    if (!parsed.ok) return { error: 'Innri athugasemd er of löng', payload: {} }
    payload.internal_note = parsed.value
  }

  if (draft.in_transit !== Boolean(car.in_transit)) payload.in_transit = draft.in_transit
  if (changed('expected_arrival')) {
    const arrival = draft.expected_arrival.trim()
    if (arrival.length > 80) return { error: 'Væntanleg komu er of löng', payload: {} }
    payload.expected_arrival = arrival || null
  }

  return { payload }
}
