import type { MetadataRoute } from 'next'
import { getPublicRows } from '@/lib/publicInventory'
import { examplePath, orderExamples } from '@/lib/specialOrder'
import { SITE_ORIGIN } from '@/lib/site'
import { INVENTORY_CATEGORIES, brandPaths } from '@/lib/inventory'
import { publicCarSlug } from '@/lib/carPath'
import { adaptCar } from '@/lib/adaptPublicCar'
import { deliveredCars } from '@/data/cars'

// A prerendered sitemap.xml is served as a static file for the whole deployment,
// so a make that goes live afterwards never appears. Stay dynamic. The inventory
// read is still the cached public catalog (live rows with a public image).
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await getPublicRows()
  const cars = rows.map(adaptCar)
  const staticPaths = ['/', '/bilar', '/bilainnflutningur', '/um-okkur', '/hafa-samband', '/gmc-sierra-ev', '/serpontun', ...orderExamples.map(examplePath)]
  if (deliveredCars.length) staticPaths.push('/afhent')
  const categories = INVENTORY_CATEGORIES.filter((category) => cars.some(category.matches)).map((category) => `/bilar/flokkur/${category.slug}`)
  const brands = brandPaths(cars.map((car) => car.make))
  return [
    ...[...staticPaths, ...categories, ...brands].map((path) => ({ url: `${SITE_ORIGIN}${path === '/' ? '' : path}` })),
    ...rows.map((row: any) => {
      const updated = row.last_seen_at || row.created_at
      const date = updated ? new Date(updated) : null
      return { url: `${SITE_ORIGIN}/bilar/${publicCarSlug(row)}`, ...(date && Number.isFinite(date.getTime()) ? { lastModified: date } : {}) }
    }),
  ]
}
