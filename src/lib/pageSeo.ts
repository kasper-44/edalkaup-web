import type { Metadata } from 'next'
import type { Car } from '@/data/cars'
import { DEALER_NAME, SITE_ORIGIN } from '@/lib/site'
import { vehicleTitle } from '@/lib/listingSeo'

// Match the WebSite identifier already used by the Sierra page.
const websiteId = `${SITE_ORIGIN}#website`

export const showroomPreview = {
  url: '/images/edalkaup.jpg', type: 'image/jpeg', width: 1200, height: 630,
  alt: 'Eðalkaup · Finndu þinn næsta bíl. · Bílainnflutningur og bílar til sölu',
} as const

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org', '@type': 'WebSite', '@id': websiteId,
    url: `${SITE_ORIGIN}/`, name: DEALER_NAME, inLanguage: 'is',
  }
}

export function pageMetadata(title: string, description: string, path: string, index = true): Metadata {
  return {
    title: { absolute: `${title} | Eðalkaup` }, description, alternates: { canonical: path }, robots: { index, follow: true },
    openGraph: { type: 'website', locale: 'is_IS', siteName: 'Eðalkaup', title: `${title} | Eðalkaup`, description, url: path, images: [showroomPreview] },
    twitter: { card: 'summary_large_image', title: `${title} | Eðalkaup`, description, images: [showroomPreview] },
  }
}
export function inventoryListJsonLd(cars: Car[], path: string, title: string) {
  // The homepage links straight to a make. The catalogue links to each category.
  const trail = [
    { name: 'Forsíða', item: `${SITE_ORIGIN}/` },
    ...(path.startsWith('/bilar/flokkur/') ? [{ name: 'Bílar til sölu', item: `${SITE_ORIGIN}/bilar` }] : []),
    { name: title, item: `${SITE_ORIGIN}${path}` },
  ]
  return {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: `${SITE_ORIGIN}${path}`,
    inLanguage: 'is', isPartOf: { '@id': websiteId },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, ...entry })),
    },
    mainEntity: { '@type': 'ItemList', numberOfItems: cars.length, itemListElement: cars.map((car, index) => ({ '@type': 'ListItem', position: index + 1, name: vehicleTitle(car), url: `${SITE_ORIGIN}/bilar/${car.slug}` })) },
  }
}
