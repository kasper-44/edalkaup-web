import { readCatalogFacts } from '@/lib/catalogFacts'
import { listingImage } from '@/lib/illustration'
import { publicCarSlug } from '@/lib/carPath'
import { priceReduction } from '@/lib/priceReduction'
import { withVatFlag } from '@/lib/priceVat'
import { readVatLabel } from '@/lib/vatLabel'
import { isInTransit } from '@/lib/transit'
import { readYoutubeVideoId } from '@/lib/youtube'

export function adaptCar(row: any) {
  const car = withVatFlag(row)
  const reduction = priceReduction(car)
  const youtubeVideoId = readYoutubeVideoId(car.youtube_url)
  const vinMatch = car.description_is?.match(/VIN: (.+)/)?.[1]?.split('\n')[0] || ''
  return {
    id: car.id,
    slug: publicCarSlug(car),
    title: car.title || '',
    make: car.make,
    model: car.model,
    year: car.year,
    trim: car.trim || '',
    price: car.price_isk,
    priceReduced: reduction.reduced,
    previousPrice: reduction.previousPrice,
    priceIncludesVat:
      typeof car.price_includes_vat === 'boolean'
        ? car.price_includes_vat
        : typeof car.vat_included === 'boolean'
          ? car.vat_included
          : null,
    vatLabel: readVatLabel(car.vat_label ?? car.vatLabel),
    priceUSD: undefined,
    mileage: car.mileage_km ?? null,
    ...readCatalogFacts(car),
    color: car.exterior_colour || 'Ótilgreind',
    exteriorColor: car.exterior_colour || 'Ótilgreind',
    interiorColor: car.interior_colour || 'Ótilgreind',
    drivetrain: car.drivetrain || 'Ótilgreint',
    engine: car.engine || '',
    transmission: car.transmission || 'Ótilgreint',
    fuelType: car.fuel_type || '',
    bodyType: car.body_type || 'Ótilgreint',
    doors: car.doors || 0,
    seats: car.seats || 0,
    vin: car.vin || vinMatch,
    status: isInTransit(car) ? ('in-transit' as const) : ('available' as const),
    expectedArrival: typeof car.expected_arrival === 'string' ? car.expected_arrival : '',
    featured: false,
    images: Array.isArray(car.images) ? car.images.map(listingImage) : [],
    ...(youtubeVideoId ? { youtubeVideoId } : {}),
    description: car.description_is || '',
    features: [],
    createdAt: car.created_at || '',
    availability: car.location_country === 'US' ? 'Í boði frá Bandaríkjunum' : '',
  }
}
