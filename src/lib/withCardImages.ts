import type { Car } from '@/data/cars'
import { cardImageSrc } from '@/lib/cardImage'
import { fetchImageSize } from '@/lib/imageSize'

/** Swap each card's first photo for a 16/10 cover rendition when the source is larger than the frame. */
export async function withCardImages(cars: Car[]): Promise<Car[]> {
  return Promise.all(cars.map(async (car) => {
    const src = car.images[0]
    if (!src) return car
    const thumb = cardImageSrc(src, await fetchImageSize(src))
    if (thumb === src) return car
    return { ...car, images: [thumb, ...car.images.slice(1)] }
  }))
}
