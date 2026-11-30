import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import YouTubeReview, { YouTubeReviewView } from '@/components/YouTubeReview'
import { adaptCar } from '@/lib/adaptPublicCar'
import {
  canonicalYoutubeInput,
  isMissingYoutubeColumn,
  omitYoutubeIfColumnMissing,
  parseYoutubeUrl,
  readYoutubeVideoId,
  withPublicYoutube,
  YOUTUBE_DEMO_VIDEO_ID,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
} from '@/lib/youtube'
import { youtubeDemoEnabled } from '@/lib/youtubeDemo'

const ID = YOUTUBE_DEMO_VIDEO_ID
const CAR = 'Prufubíll'

function html(node: React.ReactElement): string {
  return renderToStaticMarkup(node)
}

const valid = [
  `https://www.youtube.com/watch?v=${ID}`,
  `http://www.youtube.com/watch?v=${ID}`,
  `https://youtube.com/watch?v=${ID}`,
  `https://m.youtube.com/watch?v=${ID}&t=30s`,
  `https://www.youtube.com/watch?v=${ID}#t=10`,
  `  https://www.youtube.com/watch?v=${ID}  `,
  `https://youtu.be/${ID}`,
  `https://youtu.be/${ID}?t=12`,
  `http://youtu.be/${ID}/`,
  `https://www.youtube.com/shorts/${ID}`,
  `https://youtube.com/shorts/${ID}?feature=share`,
  `https://m.youtube.com/shorts/${ID}/`,
]

for (const url of valid) {
  const parsed = parseYoutubeUrl(url)
  assert.equal(parsed.ok && parsed.id, ID, url)
}

const invalid = [
  `https://www.youtube.com/embed/${ID}`,
  `https://www.youtube.com/live/${ID}`,
  `https://www.youtube.com/watch?v=${ID}extra`,
  `https://www.youtube.com/watch?v=${ID.slice(0, 10)}`,
  `https://www.youtube.com/watch`,
  `https://www.youtube.com/watch?list=PLxxxxxxxx`,
  `https://www.youtube.com/playlist?list=PLxxxxxxxx`,
  `https://www.youtube.com/@edalkaup`,
  `https://www.youtube.com/shorts/`,
  `https://www.youtube.com/shorts/${ID}/extra`,
  `https://youtu.be/`,
  `https://youtu.be/${ID}/extra`,
  `https://youtu.be/watch?v=${ID}`,
  `https://music.youtube.com/watch?v=${ID}`,
  `https://www.youtube-nocookie.com/embed/${ID}`,
  `https://vimeo.com/123456789`,
  `https://notyoutube.com/watch?v=${ID}`,
  `https://www.youtube.com.evil.com/watch?v=${ID}`,
  `https://evil.com/youtu.be/${ID}`,
  `https://user:pass@www.youtube.com/watch?v=${ID}`,
  `https://www.youtube.com:444/watch?v=${ID}`,
  `javascript:alert(1)`,
  ID,
  `abc-def_ghi`,
  'https://www.youtube.com/watch?v=abc defghij',
]

for (const url of invalid) {
  assert.equal(parseYoutubeUrl(url).ok, false, url)
}

assert.deepEqual(parseYoutubeUrl(null), { ok: true, id: null })
assert.deepEqual(parseYoutubeUrl(undefined), { ok: true, id: null })
assert.deepEqual(parseYoutubeUrl(''), { ok: true, id: null })
assert.deepEqual(parseYoutubeUrl('   '), { ok: true, id: null })
assert.equal(parseYoutubeUrl(12).ok, false)
assert.equal(parseYoutubeUrl({ v: ID }).ok, false)

assert.equal(readYoutubeVideoId(undefined), null)
assert.equal(readYoutubeVideoId(null), null)
assert.equal(readYoutubeVideoId(''), null)
assert.equal(readYoutubeVideoId('nope'), null)
assert.equal(readYoutubeVideoId('https://example.com/watch?v=XtHeWJXOLhk'), null)
assert.equal(readYoutubeVideoId(ID), ID)
assert.equal(readYoutubeVideoId(`https://youtu.be/${ID}`), ID)
assert.equal(canonicalYoutubeInput(ID), `https://www.youtube.com/watch?v=${ID}`)
assert.equal(canonicalYoutubeInput(undefined), '')

const row = { id: '3fe233e6-b914-4cdf-868f-2acfa87884c4', make: 'Volvo' }
assert.equal(withPublicYoutube(row), row)
assert.equal(withPublicYoutube({ ...row, youtube_url: null }).youtube_url, null)
assert.equal(withPublicYoutube({ ...row, youtube_url: ID }).youtube_url, ID)
assert.equal(withPublicYoutube({ ...row, youtube_url: `https://www.youtube.com/shorts/${ID}` }).youtube_url, ID)
assert.equal(withPublicYoutube({ ...row, youtube_url: 'nope' }).youtube_url, null)

const adaptedMissing = adaptCar({
  id: '3fe233e6-b914-4cdf-868f-2acfa87884c4',
  make: 'Volvo',
  model: 'XC60',
  year: 2025,
  price_isk: 1,
})
assert.equal(adaptedMissing.youtubeVideoId, undefined)
const adaptedFilled = adaptCar({
  id: '3fe233e6-b914-4cdf-868f-2acfa87884c4',
  make: 'Volvo',
  model: 'XC60',
  year: 2025,
  price_isk: 1,
  youtube_url: `https://www.youtube.com/watch?v=${ID}`,
})
assert.equal(adaptedFilled.youtubeVideoId, ID)

assert.equal(isMissingYoutubeColumn({ code: '42703', message: 'column "youtube_url" of relation "cars" does not exist' }), true)
assert.equal(
  isMissingYoutubeColumn({
    code: 'PGRST204',
    message: "Could not find the 'youtube_url' column of 'cars' in the schema cache",
  }),
  true,
)
assert.equal(isMissingYoutubeColumn({ code: '42703', message: 'column "price_isk" does not exist' }), false)
assert.equal(isMissingYoutubeColumn(null), false)

const clear = omitYoutubeIfColumnMissing(
  { price_isk: 1, youtube_url: null },
  { code: '42703', message: 'column "youtube_url" does not exist' },
)
assert.equal(clear.retry, true)
assert.equal(clear.reject, false)
assert.deepEqual(clear.row, { price_isk: 1 })

const setVideo = omitYoutubeIfColumnMissing(
  { youtube_url: ID },
  { code: 'PGRST204', message: "Could not find the 'youtube_url' column of 'cars' in the schema cache" },
)
assert.equal(setVideo.retry, false)
assert.equal(setVideo.reject, true)

const otherError = omitYoutubeIfColumnMissing({ youtube_url: null }, { code: '23505', message: 'duplicate' })
assert.equal(otherError.retry, false)
assert.equal(otherError.reject, false)

assert.equal(html(createElement(YouTubeReview, { videoId: null, carName: CAR })), '')
assert.equal(html(createElement(YouTubeReview, { videoId: undefined, carName: CAR })), '')
assert.equal(html(createElement(YouTubeReview, { videoId: '', carName: CAR })), '')
assert.equal(html(createElement(YouTubeReview, { videoId: 'not-an-id', carName: CAR })), '')

const idle = html(createElement(YouTubeReview, { videoId: ID, carName: CAR }))
assert.ok(idle.includes(`alt="${CAR}: myndband"`))
assert.ok(idle.includes(`aria-label="${CAR}: myndband"`))
assert.match(idle, /type="button"/)
assert.ok(idle.includes(`src="${youtubeThumbnailUrl(ID)}"`))
assert.match(idle, /width="480"/)
assert.match(idle, /height="360"/)
assert.match(idle, /loading="lazy"/)
assert.match(idle, /aspect-ratio:16 \/ 9/)
assert.equal(idle.includes('<iframe'), false)
assert.equal(idle.includes('youtube-nocookie.com'), false)
assert.equal(idle.includes('youtube.com/iframe_api'), false)
assert.equal(idle.includes('www.youtube.com/embed'), false)
assert.match(idle, /data-youtube-facade="idle"/)

const played = html(
  createElement(YouTubeReviewView, {
    videoId: ID,
    carName: CAR,
    playing: true,
    onPlay() {},
  }),
)
assert.ok(played.includes(`src="${youtubeEmbedUrl(ID)}"`))
assert.ok(played.includes(`title="${CAR}: myndband"`))
assert.match(played, /data-youtube-facade="playing"/)
assert.equal(played.includes('i.ytimg.com'), false)
assert.equal(played.includes('<button'), false)

const previousVercelEnv = process.env.VERCEL_ENV
try {
  delete process.env.VERCEL_ENV
  assert.equal(youtubeDemoEnabled('localhost:3000'), true)
  assert.equal(youtubeDemoEnabled('www.edalkaup.is'), false)
  assert.equal(youtubeDemoEnabled('edalkaup.is'), false)
  process.env.VERCEL_ENV = 'production'
  assert.equal(youtubeDemoEnabled('edalkaup-web-git-preview.vercel.app'), false)
  process.env.VERCEL_ENV = 'preview'
  assert.equal(youtubeDemoEnabled('edalkaup-web-git-preview.vercel.app'), true)
  assert.equal(youtubeDemoEnabled('www.edalkaup.is'), false)
} finally {
  if (previousVercelEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = previousVercelEnv
}

console.log('youtube url, facade and preview-gate tests passed')
