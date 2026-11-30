'use client'

import { useState } from 'react'
import {
  YOUTUBE_ID_RE,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeVideoLabel,
} from '@/lib/youtube'

export function YouTubeReviewView({
  videoId,
  carName,
  playing,
  onPlay,
}: {
  videoId: string | null | undefined
  carName: string
  playing: boolean
  onPlay: () => void
}) {
  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null
  const label = youtubeVideoLabel(carName)
  return (
    <div className="mb-6" data-youtube-facade={playing ? 'playing' : 'idle'}>
      <div className="relative w-full overflow-hidden rounded-xl bg-black" style={{ aspectRatio: '16 / 9' }}>
        {playing ? (
          <iframe
            src={youtubeEmbedUrl(videoId)}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <>
            <img
              src={youtubeThumbnailUrl(videoId)}
              alt={label}
              width={480}
              height={360}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={onPlay}
              aria-label={label}
              className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-navy-900 shadow-lg"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function YouTubeReview({
  videoId,
  carName,
}: {
  videoId: string | null | undefined
  carName: string
}) {
  const [playing, setPlaying] = useState(false)
  return (
    <YouTubeReviewView
      videoId={videoId}
      carName={carName}
      playing={playing}
      onPlay={() => setPlaying(true)}
    />
  )
}
