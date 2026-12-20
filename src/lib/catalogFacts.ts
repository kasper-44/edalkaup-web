import type { Car } from '@/data/cars'
import { formatIskNumber } from '@/lib/formatIsk'

type Facts = Pick<Car, 'rangeKm' | 'batteryKwh' | 'towingKg' | 'powerHp'>

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Only listing-level quantities. Never parse a description or copy a model's specifications. */
export function readCatalogFacts(row: {
  range_km?: unknown
  battery_kwh?: unknown
  towing_kg?: unknown
  horsepower_hp?: unknown
}): Facts {
  const facts: Facts = {}
  if (positive(row.range_km)) facts.rangeKm = row.range_km
  if (positive(row.battery_kwh)) facts.batteryKwh = row.battery_kwh
  if (positive(row.towing_kg)) facts.towingKg = row.towing_kg
  if (positive(row.horsepower_hp)) facts.powerHp = row.horsepower_hp
  return facts
}

function quantity(value: number | undefined, unit: string) {
  if (!positive(value)) return null
  const formatted = Number.isInteger(value) ? formatIskNumber(value) : String(value).replace('.', ',')
  return formatted + ' ' + unit
}

const range = { label: 'Uppgefin drægni', value: (car: Facts) => quantity(car.rangeKm, 'km') }
const battery = { label: 'Rafhlaða', value: (car: Facts) => quantity(car.batteryKwh, 'kWh') }
const towing = { label: 'Dráttargeta', value: (car: Facts) => quantity(car.towingKg, 'kg') }
const power = { label: 'Uppgefið afl', value: (car: Facts) => quantity(car.powerHp, 'hö') }

// Give power a dedicated comparison row without lengthening compact cards.
export const comparisonFacts = { range, battery, power, towing }
const cardHighlights = [range, battery, towing]

export function cardFact(car: Facts): string | null {
  for (const fact of cardHighlights) {
    const value = fact.value(car)
    if (value) return fact.label + ' ' + value
  }
  return null
}
