import type { Car } from '@/data/cars'
import { vehicleTitle } from '@/lib/listingSeo'

/**
 * The list and comparison use one photo. Keep the gallery and long-form
 * descriptions on the detail page, out of the serialized inventory grid.
 * Clean the title before removing the VIN used to recognize embedded IDs.
 */
export function catalogCard(car: Car, cover = car.images[0]): Car {
  const { vin: _vin, ...card } = car
  return {
    ...card,
    title: vehicleTitle(car),
    images: cover ? [cover] : [],
    imageCount: car.imageCount ?? car.images.length,
    description: '',
  }
}
