import type { Car } from '@/data/cars'
import { formatIskNumber } from '@/lib/formatIsk'

type Facts = Pick<Car, 'rangeKm' | 'batteryKwh' | 'towingKg'>

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Only listing-level quantities. Never parse a description or copy a model's specifications. */
export function readCatalogFacts(row: { range_km?: unknown; battery_kwh?: unknown; towing_kg?: unknown }): Facts {
  const facts: Facts = {}
  if (positive(row.range_km)) facts.rangeKm = row.range_km
  if (positive(row.battery_kwh)) facts.batteryKwh = row.battery_kwh
  if (positive(row.towing_kg)) facts.towingKg = row.towing_kg
  return facts
}

function quantity(value: number | undefined, unit: string) {
  if (!positive(value)) return null
  const formatted = Number.isInteger(value) ? formatIskNumber(value) : String(value).replace('.', ',')
  return formatted + ' ' + unit
}

// Use the same labels, units and priority on related cards and in comparison.
export const comparisonFacts = [
  { label: 'Uppgefin drægni', value: (car: Facts) => quantity(car.rangeKm, 'km') },
  { label: 'Rafhlaða', value: (car: Facts) => quantity(car.batteryKwh, 'kWh') },
  { label: 'Dráttargeta', value: (car: Facts) => quantity(car.towingKg, 'kg') },
]

export function cardFact(car: Facts): string | null {
  for (const fact of comparisonFacts) {
    const value = fact.value(car)
    if (value) return fact.label + ' ' + value
  }
  return null
}
