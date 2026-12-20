import type { Car } from '@/data/cars'
import { bodyLabel, fuelLabel } from '@/lib/inventory'
import { presentText } from '@/lib/listingSeo'
import { vatIncludedPriceSubtitle } from '@/lib/priceVat'

function bodyGroup(body: string) {
  return presentText(bodyLabel(body || ''))
}

function energy(car: Car) {
  return presentText(fuelLabel(car.fuelType || ''))
}

// Prefer the same model, then useful alternatives for the same job and
// budget. Never reward two missing fields for matching one another.
export function relatedCars(car: Car, cars: Car[]): Car[] {
  const body = bodyGroup(car.bodyType)
  const fuel = energy(car)
  const plusVat = vatIncludedPriceSubtitle(car) === '+ VSK'
  return cars
    .filter((other) => other.id !== car.id && other.status !== 'sold')
    .map((other) => {
      const sameMake = !!presentText(car.make) && car.make === other.make
      const sameModel = sameMake && !!presentText(car.model) && car.model === other.model
      const sameBody = body && bodyGroup(other.bodyType) === body
      const sameFuel = fuel && energy(other) === fuel
      // Do not reward apparent proximity between a price before VAT and
      // one which might include it. No conversion or estimated fees.
      const comparable = car.price > 0 && other.price > 0 &&
        plusVat === (vatIncludedPriceSubtitle(other) === '+ VSK')
      const closeness = comparable ? Math.min(car.price, other.price) / Math.max(car.price, other.price) : 0
      // A similar EV from another manufacturer is usually a more useful
      // alternative than a diesel from the same manufacturer.
      const score = (sameModel ? 12 : 0) + (sameBody ? 5 : 0) +
        (sameFuel ? 4 : 0) + (sameMake ? 2 : 0) + 4 * closeness
      return { other, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ other }) => other)
}
