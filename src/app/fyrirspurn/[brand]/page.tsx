import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import QuoteForm from '@/components/QuoteForm'
import { isQuoteBrand, quoteBrands } from '@/lib/quoteBrand'

type Props = { params: Promise<{ brand: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(quoteBrands).map(brand => ({ brand }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand } = await params
  if (!isQuoteBrand(brand)) notFound()
  return {
    title: 'Tilboðsbeiðni · ' + quoteBrands[brand].name,
    description: 'Sendu Eðalkaupum óbindandi fyrirspurn um ' + quoteBrands[brand].item + '.',
    robots: { index: false, follow: false },
    openGraph: null,
    referrer: 'no-referrer',
  }
}

export default async function RequestPage({ params }: Props) {
  const { brand } = await params
  if (!isQuoteBrand(brand)) notFound()
  return <QuoteForm key={brand} brand={brand} />
}
