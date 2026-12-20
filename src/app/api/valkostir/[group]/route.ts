import { getPublicCars } from '@/lib/publicInventory'
import { groups, validGroup, type AlternativeCard } from '@/lib/alternativeGroup'
import { INVENTORY_CATEGORIES } from '@/lib/inventory'
import { vehicleTitle } from '@/lib/listingSeo'
import { formatMileage, formatPrice } from '@/data/cars'
import { withVatFlag, vatIncludedPriceSubtitle } from '@/lib/priceVat'

/** Only requested by the unavailable-listing screen. Follow the public catalogue's cache tag. */
export const dynamic = 'force-static'
export const dynamicParams = false
export const revalidate = 300
export function generateStaticParams() {
  return Object.keys(groups).map(group => ({ group }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ group: string }> }) {
  const { group } = await params
  if (!validGroup(group)) return new Response(null, { status: 404 })
  const category = INVENTORY_CATEGORIES.find(option => option.slug === group)
  const cards: AlternativeCard[] = (await getPublicCars())
    .filter(car => car.price > 0 && car.status !== 'sold' && (group === 'allir' || category?.matches(car)))
    .map(car => ({
      slug: car.slug,
      title: vehicleTitle(car),
      image: car.images[0] || '',
      price: [formatPrice(car.price), vatIncludedPriceSubtitle(withVatFlag(car))].filter(Boolean).join(' '),
      specs: [car.year, formatMileage(car.mileage)].filter(Boolean).join(' · '),
    }))
  return Response.json(cards, { headers: { 'X-Robots-Tag': 'noindex' } })
}
