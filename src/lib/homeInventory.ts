import type { Car } from '@/data/cars'
import { filterCars, parseInventoryFilters, sortCars, INVENTORY_CATEGORIES } from './inventory'
import { vehicleTitle } from './listingSeo'

/** Only the fields used for homepage matching cross the client boundary.
 * Use the same VIN-cleaned title as the catalogue cards. */
export function homeSearchRow(car: Car) {
  return [
    car.make, car.model, car.trim, vehicleTitle(car), car.year, car.exteriorColor,
    car.bodyType, car.fuelType, car.transmission, car.drivetrain, car.seats, car.price, car.vatLabel ?? null,
  ] as const
}

/**
 * Select real public ads with clear cover photos. Respect the dealer's
 * featured flag first, and never keep a detached photograph or a stale price.
 */
export function homeCover(cars: Car[]): Car | null {
  const usable = cars.filter(car => car.status !== 'sold' && car.price > 0 && car.images[0])
  const preferred = ['volvo-ex90-twin-motor-performance-7d7545', 'gmc-sierra-2500hd-denali-1debae']
  return usable.find(car => car.featured)
    ?? preferred.map(slug => usable.find(car => car.slug === slug)).find(Boolean)
    ?? usable[0]
    ?? null
}

/** Use the inventory's own ordering and advertised amount, including its VAT label. */
export function lowestAdvertised(cars: Car[]): Car | null {
  return sortCars(cars.filter(car => car.status !== 'sold' && Number.isFinite(car.price) && car.price > 0), 'price-low')[0] ?? null
}

export function homeLinks(cars: Car[]) {
  const count = (filters: Record<string, string>) => filterCars(cars, parseInventoryFilters(filters)).length
  const electric = INVENTORY_CATEGORIES.find(category => category.slug === 'rafmagnsbilar')
  return [
    { name: '4×4', href: '/bilar?drivetrain=4x4', count: count({ drivetrain: '4x4' }) },
    { name: '7+ sæti', href: '/bilar?minSeats=7', count: count({ minSeats: '7' }) },
    { name: 'Rafbílar', href: '/bilar/flokkur/rafmagnsbilar', count: electric ? cars.filter(electric.matches).length : 0 },
  ].filter(link => link.count > 0)
}
