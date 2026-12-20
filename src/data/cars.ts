import { formatIskNumber } from '@/lib/formatIsk'
import { vehicleTitle } from '@/lib/listingSeo'

export { formatIsk, formatPrice } from '@/lib/formatIsk'

export interface Car {
  id: string
  slug: string
  title?: string
  make: string
  model: string
  year: number
  trim: string
  price: number // ISK
  /** Stored override. Null/undefined uses the body-type subtitle. */
  priceIncludesVat?: boolean | null
  /** Stored VAT line. Null/undefined keeps the #73 category fallback. */
  vatLabel?: 'm/VSK' | '+ VSK' | 'none' | null
  /** Yellow VERÐ LÆKKAÐ ribbon. */
  priceReduced?: boolean
  /** Struck-through price shown beside the current one when priceReduced. */
  previousPrice?: number | null
  priceUSD?: number
  mileage: number | null // km; null means unknown
  /** Advertised figures when supplied for this individual listing. */
  rangeKm?: number
  batteryKwh?: number
  towingKg?: number
  powerHp?: number
  color: string
  exteriorColor: string
  interiorColor: string
  drivetrain: string
  engine: string
  transmission: string
  fuelType: string
  bodyType: string
  doors: number
  seats: number
  vin?: string
  status: 'available' | 'sold' | 'in-transit'
  featured: boolean
  images: string[]
  /** Full gallery size when the list only carries the cover photograph. */
  imageCount?: number
  videoUrl?: string
  /** YouTube review video id. Absent when the listing has no review. */
  youtubeVideoId?: string | null
  description: string
  features: string[]
  createdAt: string
  availability?: string
  /** Free-text arrival phrase, e.g. «nóv 2026». Shown only for in-transit cars. */
  expectedArrival?: string
}

// @ts-ignore
export const cars: Car[] = []

export const deliveredCars: Car[] = []

export function formatMileage(km: number | null): string {
  if (km == null) return 'Ótilgreindur akstur'
  if (km === 0) return '0 km'
  return formatIskNumber(km) + ' km'
}

export function getCarTitle(car: Car): string {
  return vehicleTitle(car)
}
