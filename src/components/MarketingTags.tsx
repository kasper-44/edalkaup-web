'use client'

import Script from 'next/script'
import { GOOGLE_ADS_ID } from '@/lib/analytics'

/**
 * Marketing tracking: Meta (Facebook) Pixel + Google tag (gtag).
 *
 * IDs are read from public env vars so nothing is hard-coded:
 *   NEXT_PUBLIC_META_PIXEL_ID   e.g. "123456789012345"
 *   NEXT_PUBLIC_GA_ID           e.g. "G-XXXXXXX" (GA4) or "AW-XXXXXXX" (Google Ads)
 *   NEXT_PUBLIC_GOOGLE_ADS_ID   optional override of the Ads tag (defaults to account 722-062-9954)
 *
 * Each block only renders when its ID is present, so the site works with
 * neither, one, or both configured. Add the IDs in Vercel, then Settings, then
 * Environment Variables, then redeploy.
 */
export default function Analytics() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID
  const gaId = process.env.NEXT_PUBLIC_GA_ID
  // The Ads tag always loads so conversions can be reported. GA4 is added when its ID is set.
  const configIds = Array.from(new Set([GOOGLE_ADS_ID, gaId].filter((id): id is string => Boolean(id))))
  const loaderId = configIds[0]

  return (
    <>
      {/* Meta (Facebook) Pixel — retargeting + conversion tracking */}
      {pixelId && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${pixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {/* Google tag: Google Ads account (conversions) and, when set, GA4 */}
      {loaderId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${loaderId}`}
            strategy="afterInteractive"
          />
          <Script id="google-tag" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              ${configIds.map((id) => `gtag('config', '${id}');`).join('\n              ')}
            `}
          </Script>
        </>
      )}
    </>
  )
}
