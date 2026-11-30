import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import YouTubeReview from '@/components/YouTubeReview'
import { youtubeDemoEnabled } from '@/lib/youtubeDemo'
import { YOUTUBE_DEMO_VIDEO_ID } from '@/lib/youtube'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sýnishorn — myndband',
  robots: { index: false, follow: false },
}

const DEMO_CAR_NAME = 'Sýnishorn'

/**
 * Preview-only fixture for the lite YouTube facade.
 * It is not a car, it is not linked from the site, and it writes nothing.
 * Production and www.edalkaup.is return 404.
 */
export default async function YoutubeDemoPage() {
  const host = (await headers()).get('host')
  if (!youtubeDemoEnabled(host)) notFound()

  return (
    <div className="bg-gray-50 dark:bg-navy-900">
      <div className="site-offset">
        <div className="relative flex aspect-[16/10] items-center justify-center bg-gray-100 lg:h-[min(38vh,400px)] lg:aspect-auto dark:bg-navy-800">
          <p className="px-4 text-center text-gray-500">Sýnishorn — ekki bíll í sölu</p>
        </div>
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 lg:max-w-4xl lg:py-8">
          <p className="mb-4 text-sm text-gray-600 dark:text-slate-300">
            Þessi síða er aðeins á forskoðun. Hún skrifar ekkert í gagnagrunninn og er ekki tengd bíl í sölu.
          </p>
          <YouTubeReview videoId={YOUTUBE_DEMO_VIDEO_ID} carName={DEMO_CAR_NAME} />
        </div>
      </div>
    </div>
  )
}
