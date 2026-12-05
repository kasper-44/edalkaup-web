import { track } from '@vercel/analytics'

export type CallPlacement = 'header' | 'sticky_bar' | 'hero' | 'home_cta' | 'footer' | 'car_detail' | 'contact' | 'about'

/**
 * Google Ads account 722-062-9954. These IDs are public (they ship in every Google tag),
 * so they are plain constants. NEXT_PUBLIC_GOOGLE_ADS_ID can override the account tag.
 * Labels come from the conversion actions created in that account on 2026-12-05.
 */
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || 'AW-18354226886'
export const ADS_PHONE_CLICK_SEND_TO = `${GOOGLE_ADS_ID}/q-vmCJSZ_cUdEMaN_a9E`
export const ADS_LEAD_FORM_SEND_TO = `${GOOGLE_ADS_ID}/VVPuCJeZ_cUdEMaN_a9E`

type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
}

/**
 * `click_to_call` for Vercel Analytics, plus a dataLayer/gtag signal.
 * If NEXT_PUBLIC_GA_ID is unset, MarketingTags does not load Google and this
 * installs a queue-only gtag stub. No measurement ID is invented here.
 */
export function trackClickToCall(placement: CallPlacement) {
  try {
    track('click_to_call', { placement })
  } catch {
    // `track` throws in non-browser dev/test. Clicks only happen in the browser.
  }

  if (typeof window === 'undefined') return

  const w = window as AnalyticsWindow
  w.dataLayer = w.dataLayer || []

  if (typeof w.gtag !== 'function') {
    // Queue-only stand-in. Matches the gtag snippet shape without loading Google.
    // gtag.js only reads `arguments` objects from the dataLayer, not plain arrays.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer?.push(arguments)
    }
  }

  w.dataLayer.push({ event: 'click_to_call', placement })
  w.gtag('event', 'click_to_call', { placement })
  // Google Ads conversion: phone link click. Value 0, so no revenue is claimed.
  w.gtag('event', 'conversion', { send_to: ADS_PHONE_CLICK_SEND_TO })
}

/** Google Ads conversion: inquiry form submitted. Value 0. Call after the server accepted it. */
export function trackAdsLeadForm() {
  if (typeof window === 'undefined') return
  const w = window as AnalyticsWindow
  if (typeof w.gtag !== 'function') return
  w.gtag('event', 'conversion', { send_to: ADS_LEAD_FORM_SEND_TO })
}
