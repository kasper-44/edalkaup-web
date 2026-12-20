import type { QuoteBrand } from './quoteBrand'

export type InquirySource = QuoteBrand | 'samanburdur' | 'eldri_auglysing' | 'forsida' | 'gluggi' | 'bilur' | 'samband' | 'innflutningur'

export function inquiryAccepted(response: unknown): boolean {
  return !!response && typeof response === 'object' && 'ok' in response && response.ok === true
}
