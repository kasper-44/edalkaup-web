import type { Car } from '@/data/cars'
import { cardImageSrc } from '@/lib/cardImage'
import { fetchImageSize } from '@/lib/imageSize'
import { catalogCard } from '@/lib/catalogCard'

/** Keep only the same 16/10 cover rendition the card already renders. */
export async function withCardImages(cars: Car[]): Promise<Car[]> {
  return Promise.all(cars.map(async (car) => {
    const src = car.images[0]
    return catalogCard(car, src ? cardImageSrc(src, await fetchImageSize(src)) : undefined)
  }))
}
