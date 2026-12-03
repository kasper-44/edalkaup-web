import type { Car } from '@/data/cars'

/** Cards and comparison only use the lead photo. Keep full galleries in getPublicCar. */
export function catalogCar(car: Car): Car {
  return { ...car, images: car.images.slice(0, 1) }
}
