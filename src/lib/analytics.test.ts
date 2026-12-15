import assert from 'node:assert/strict'
import {
  ADS_LEAD_FORM_SEND_TO,
  ADS_PHONE_CLICK_SEND_TO,
  GOOGLE_ADS_ID,
  trackAdsLeadForm,
  trackClickToCall,
} from '@/lib/analytics'

assert.equal(GOOGLE_ADS_ID, 'AW-18354226886')
assert.ok(ADS_PHONE_CLICK_SEND_TO.startsWith('AW-18354226886/'))
assert.ok(ADS_LEAD_FORM_SEND_TO.startsWith('AW-18354226886/'))
assert.notEqual(ADS_PHONE_CLICK_SEND_TO, ADS_LEAD_FORM_SEND_TO)

// Without a browser, nothing throws and nothing is sent.
trackAdsLeadForm()
trackClickToCall('header')

// With a gtag, a phone click sends exactly one Ads conversion with no value.
const calls: unknown[][] = []
;(globalThis as unknown as { window: unknown }).window = {
  dataLayer: [],
  gtag: (...args: unknown[]) => calls.push(args),
}
trackClickToCall('hero')
const conversions = calls.filter((c) => c[0] === 'event' && c[1] === 'conversion')
assert.equal(conversions.length, 1)
assert.deepEqual(conversions[0][2], { send_to: ADS_PHONE_CLICK_SEND_TO })

calls.length = 0
trackAdsLeadForm()
assert.deepEqual(calls, [['event', 'conversion', { send_to: ADS_LEAD_FORM_SEND_TO }]])

// No gtag yet: the lead helper stays silent instead of installing a stub.
;(globalThis as unknown as { window: unknown }).window = { dataLayer: [] }
trackAdsLeadForm()
assert.equal((globalThis as unknown as { window: { gtag?: unknown } }).window.gtag, undefined)

console.log('analytics ads conversion tests passed')
