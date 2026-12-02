import type { MetadataRoute } from 'next'

/** navy-900, the brand dark in src/app/globals.css. */
const BRAND_DARK = '#0a0f1c'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Eðalkaup',
    short_name: 'Eðalkaup',
    start_url: '/',
    display: 'browser',
    background_color: BRAND_DARK,
    theme_color: BRAND_DARK,
    icons: [
      { src: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
