import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPublicCar, getPublicCars, getPublicRows } from '@/lib/publicInventory'
import { adaptCar } from '@/lib/adaptPublicCar'
import CarCard from '@/components/CarCard'
import CarDetail from '@/components/CarDetail'
import { fetchImageSize } from '@/lib/imageSize'
import { illustrationPreview } from '@/lib/illustration'
import { publicCarSlug } from '@/lib/carPath'
import { relatedCars } from '@/lib/relatedCars'
import {
  breadcrumbJsonLd,
  carJsonLd,
  jsonLdScript,
  listingCanonical,
  listingDocumentTitle,
  listingMetaDescription,
  listingPreviewPrice,
  listingSocialPreview,
  vehicleTitle,
} from '@/lib/listingSeo'

export const dynamicParams = true

export async function generateStaticParams() {
  const rows = await getPublicRows()
  return rows.flatMap((row) => [
    { slug: publicCarSlug(row) },
    { slug: String(row.id) },
  ])
}

function canonicalSlug(slug: string, car: Parameters<typeof publicCarSlug>[0]) {
  const path = publicCarSlug(car)
  if (slug !== path) permanentRedirect(`/bilar/${path}`)
  return path
}

// --- Per-car SEO metadata (server-rendered) ---
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const car = await getPublicCar(slug)
  if (!car) {
    notFound()
  }
  canonicalSlug(slug, car)
  const title = listingDocumentTitle(car)
  const description = listingMetaDescription(car)
  const social = listingSocialPreview(car)
  const cover = car.images?.[0]
  const sample = illustrationPreview(cover)
  const image = sample?.url ?? cover
  const canonical = listingCanonical(publicCarSlug(car))
  const size = !sample && image ? await fetchImageSize(image) : null

  return {
    title: { absolute: title },
    description,
    openGraph: {
      locale: 'is_IS',
      siteName: 'Eðalkaup',
      ...social,
      url: canonical,
      images: sample ? [sample] : image ? [{ url: image, alt: vehicleTitle(car), ...(size ?? {}) }] : undefined,
    },
    alternates: { canonical },
    twitter: { card: 'summary_large_image', ...social, images: image ? [image] : undefined },
  }
}

export default async function CarPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const car = await getPublicCar(slug)

  if (!car) notFound()
  const path = canonicalSlug(slug, car)
  const { standalone: price } = listingPreviewPrice(car)
  const publicCar = adaptCar(car)
  const related = relatedCars(publicCar, await getPublicCars())

  // One host element. A fragment that starts with <meta>/<script> is hoisted into
  // <head>; Next 16.2's findDOMNode scroll handler then walks <head> and never
  // scrolls the new page, so the list's scroll offset stays put.
  return (
    <div>
      <meta property="og:type" content="product" />
      {price !== null && (
        <>
          <meta property="product:price:amount" content={String(price)} />
          <meta property="product:price:currency" content="ISK" />
        </>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(carJsonLd(car, path)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbJsonLd(car, path)) }}
      />
      <CarDetail key={car.id} car={{ ...car, images: publicCar.images }} hasRelated={related.length > 0} />
      {related.length > 0 && <section id="fleiri-bilar" aria-labelledby="fleiri-bilar-title" className="mx-auto max-w-7xl px-4 pt-8 pb-16 max-lg:pb-28 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="fleiri-bilar-title" className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">Skoðaðu líka</h2>
          <Link href="/bilar" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">Sjá alla bíla</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {related.map((candidate) => (
            <CarCard
              key={candidate.id}
              car={candidate}
              actions={
                <Link
                  prefetch={false}
                  href={`/bilar?compare=${path},${candidate.slug}`}
                  className="flex min-h-12 flex-1 items-center justify-center px-3 py-2 text-center text-sm font-semibold hover:bg-accent/10"
                >
                  Bera saman við {car.make} {car.model}
                </Link>
              }
            />
          ))}
        </div>
      </section>}
    </div>
  )
}
