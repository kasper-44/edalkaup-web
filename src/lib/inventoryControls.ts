import type { Car } from '@/data/cars'
import {
  EMPTY_FILTERS, SORTS, activeInventoryFilters, bodyLabel, driveKey,
  driveLabel, filterCars, fuelLabel, parseInventoryFilters,
  type InventoryFilters, type InventorySort,
} from '@/lib/inventory'

type Facet = 'make' | 'model' | 'fuel' | 'bodyType' | 'drivetrain' | 'minSeats'
type Option = { value: string; label: string; count: number }

const values: Record<Facet, (car: Car) => string> = {
  make: car => car.make,
  model: car => car.model,
  bodyType: car => bodyLabel(car.bodyType),
  drivetrain: car => driveKey(car.drivetrain),
  fuel: car => fuelLabel(car.fuelType),
  minSeats: car => car.seats > 0 ? String(car.seats) : '',
}

export function changeFilter(filters: InventoryFilters, key: keyof InventoryFilters, value: string) {
  // A model from the previous manufacturer cannot be selected under a new one.
  if (key === 'make' && value && filters.make !== value) return { ...filters, make: value, model: '' }
  if (key === 'minSeats' && !value) return { ...filters, minSeats: '', exactSeats: '' }
  return { ...filters, [key]: value }
}

/** Counts show what selecting the option would return, not all cars in stock. */
export function facetOptions(cars: Car[], filters: InventoryFilters, key: Facet): Option[] {
  const getValue = values[key]
  const alternatives = { ...filters, [key]: '' }
  if (key === 'make') alternatives.model = ''
  const candidates = filterCars(cars, alternatives)
  const choices = new Set<string>()
  for (const car of cars) {
    if (key === 'model' && filters.make && filters.make !== car.make) continue
    const value = getValue(car)
    if (value && value !== 'Ótilgreint') choices.add(value)
  }
  // Keep a shared URL intelligible even if that model is no longer for sale.
  if (filters[key]) choices.add(filters[key])
  const counts = new Map<string, number>()
  for (const car of candidates) {
    const value = getValue(car)
    counts.set(value, (counts.get(value) || 0) + 1)
  }
  return Array.from(choices).sort((a, b) => a.localeCompare(b, 'is', { numeric: true }))
    .map(value => ({
      value,
      label: key === 'drivetrain' ? driveLabel(value) : key === 'minSeats' && !filters.exactSeats ? value + '+' : value,
      count: key === 'minSeats' && !filters.exactSeats
        ? candidates.filter(car => car.seats > 0 && car.seats >= Number(value)).length
        : counts.get(value) || 0,
    }))
}

export function recoveryFilters(cars: Car[], filters: InventoryFilters) {
  // Only suggest removing a constraint if doing so actually restores results.
  return activeInventoryFilters(filters)
    .map(item => ({ ...item, count: filterCars(cars, changeFilter(filters, item.key, '')).length }))
    .filter(item => item.count > 0)
    .sort((a, b) => a.count - b.count)
    .slice(0, 3)
}

export interface InventoryState {
  filters: InventoryFilters
  sort: InventorySort
  savedOnly: boolean
  selected: string[]
  compareOpen: boolean
}

export function readInventoryState(query: string, cars: Car[]): InventoryState {
  const params = new URLSearchParams(query)
  const sort = params.get('sort') as InventorySort
  const requested = params.get('compare') ?? params.get('pick') ?? ''
  const available = new Set(cars.map(car => car.slug))
  const selected = [...new Set(requested.split(',').filter(slug => available.has(slug)))].slice(0, 3)
  return {
    filters: parseInventoryFilters(Object.fromEntries(params)),
    sort: SORTS.includes(sort) ? sort : 'newest',
    savedOnly: params.get('saved') === '1',
    selected,
    compareOpen: params.has('compare') && selected.length >= 2,
  }
}

export function inventoryQuery(query: string, state: InventoryState): string {
  // Retain referral and campaign parameters while updating our own fields.
  const params = new URLSearchParams(query)
  for (const key of [...Object.keys(EMPTY_FILTERS), 'sort', 'saved', 'compare', 'pick']) params.delete(key)
  for (const [key, value] of Object.entries(state.filters)) if (value) params.set(key, value)
  if (state.sort !== 'newest') params.set('sort', state.sort)
  if (state.savedOnly) params.set('saved', '1')
  if (state.selected.length) params.set(state.compareOpen ? 'compare' : 'pick', state.selected.join(','))
  const search = params.toString()
  return search ? '?' + search : ''
}
