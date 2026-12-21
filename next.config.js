/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'auto.dev' },
      { protocol: 'https', hostname: '**.auto.dev' },
      { protocol: 'https', hostname: 'www.auto.dev' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '**.cdnimg.com' },
      { protocol: 'https', hostname: 'upload.wikimedia.org' },
      { protocol: 'https', hostname: 'delivery.tcom.assetscs.toyota.com' },
      { protocol: 'https', hostname: 'fakjyfokweehxsonfbez.supabase.co' },
    ],
  },
  async headers() {
    // Only the corresponding shop may embed its own Eðalkaup inquiry form.
    return ['edaldekk', 'edalpartar'].map(brand => ({
      source: `/fyrirspurn/${brand}`,
      headers: [
        { key: 'Content-Security-Policy', value: `frame-ancestors https://${brand}.is https://www.${brand}.is` },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    }))
  },
  async rewrites() {
    return [
      { source: '/e-transit-custom', destination: '/e-transit-custom/index.html' },
      { source: '/e-transit-custom/', destination: '/e-transit-custom/index.html' },
    ]
  },
  async redirects() {
    return [
      // Keep existing shared links useful after moving the cars to the main catalogue.
      { source: '/serpontun', destination: '/bilar?minSeats=7&fuel=Rafmagn', permanent: true },
      { source: '/serpontun/kia-ev9', destination: '/bilar/kia-ev9-land-awd-3412cc', permanent: true },
      { source: '/serpontun/hyundai-ioniq-9', destination: '/bilar/hyundai-ioniq-9-preferred-awd-439a87', permanent: true },
      // Old WordPress pages (no trailing slash — Next matches both)
      { source: '/okutaeki-um', destination: '/um-okkur', permanent: true },
      { source: '/bilaleit', destination: '/bilar', permanent: true },
      { source: '/soluskra', destination: '/bilar', permanent: true },
      { source: '/inventory', destination: '/bilar', permanent: true },
      { source: '/modern-inventory', destination: '/bilar', permanent: true },
      { source: '/sold-inventory', destination: '/afhent', permanent: true },
      { source: '/im-looking-for', destination: '/hafa-samband', permanent: true },
      { source: '/service-appointment', destination: '/hafa-samband', permanent: true },
      { source: '/contact', destination: '/hafa-samband', permanent: true },
      { source: '/contact-us', destination: '/hafa-samband', permanent: true },
      { source: '/contact-us-2', destination: '/hafa-samband', permanent: true },
      { source: '/about', destination: '/um-okkur', permanent: true },
      { source: '/about-us', destination: '/um-okkur', permanent: true },
      { source: '/home-page', destination: '/', permanent: true },
      { source: '/home-page-two', destination: '/', permanent: true },
      { source: '/home-page-three', destination: '/', permanent: true },
      { source: '/home-2', destination: '/', permanent: true },
      // Old WP car listings were 404 or dumping onto empty /afhent
      { source: '/listing/:slug*', destination: '/bilar', permanent: true },
      { source: '/category/auto', destination: '/bilar', permanent: true },
      { source: '/category/:slug*', destination: '/bilar', permanent: true },
      { source: '/how-to-select-a-local-dealer-for-new-used-car', destination: '/um-okkur', permanent: true },
      { source: '/blog-3', destination: '/', permanent: true },
      { source: '/faq', destination: '/', permanent: true },
      { source: '/compare', destination: '/', permanent: true },
      { source: '/sell-a-car', destination: '/', permanent: true },
      { source: '/our-services', destination: '/', permanent: true },
      { source: '/support', destination: '/', permanent: true },
      { source: '/dealers', destination: '/', permanent: true },
      { source: '/dashboard', destination: '/', permanent: true },
      { source: '/submit-listing', destination: '/', permanent: true },
      { source: '/sell-us-your-car', destination: '/', permanent: true },
      { source: '/finance', destination: '/', permanent: true },
      { source: '/newsletter', destination: '/', permanent: true },
      { source: '/shop/:slug*', destination: '/', permanent: true },
      { source: '/cart/:slug*', destination: '/', permanent: true },
      { source: '/checkout/:slug*', destination: '/', permanent: true },
      { source: '/my-account/:slug*', destination: '/', permanent: true },
      { source: '/sample-page/:slug*', destination: '/', permanent: true },
      { source: '/hello-world/:slug*', destination: '/', permanent: true },
      { source: '/download', destination: '/', permanent: true },
      { source: '/find-your-favorite-car-in-a-minute', destination: '/', permanent: true },
      { source: '/find-your-favorite-car-in-a-minute-1', destination: '/', permanent: true },
    ]
  },
}

module.exports = nextConfig
