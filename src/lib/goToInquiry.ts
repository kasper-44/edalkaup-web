import type { InventoryFilters } from './inventory'

export type InquiryPrefill = { message: string; source?: 'samanburdur' | 'eldri_auglysing' | 'gluggi' }

/** Only the chosen vehicle goes in the editable note. Ignore all budget and filter fields. */
export function availabilityMessage({ make, model, q }: Pick<InventoryFilters, 'make' | 'model' | 'q'>) {
  const brand = make.trim()
  const detail = model.trim() || q.trim()
  const hasBrand = (detail + ' ').toLowerCase().startsWith(brand.toLowerCase() + ' ')
  const car = [hasBrand ? '' : brand, detail].join(' ').trim().replace(/\s+/g, ' ')
  // A free search or shared URL can contain more than a model, including an amount.
  if (!/\p{L}/u.test(car) || /[^\p{L}\p{N} .+‐–-]|\d{5}|\d[. ]\d{3}\b|\b(?:kr|isk|millj\w*)\b/iu.test(car)) return ''
  return 'Ég er að leita að ' + car + '.'
}

export function openInquiryModal(prefill?: InquiryPrefill) {
  if (typeof window === 'undefined' || !window.HTMLDialogElement?.prototype.showModal) return false
  // If the modal is not ready, a native contact link can still work.
  return !window.dispatchEvent(new CustomEvent('edalkaup:open-inquiry', { detail: prefill, cancelable: true }))
}

/** Scroll to the on-page form when it exists; otherwise open the inquiry modal. */
export function goToInquiry() {
  const target = document.getElementById('fyrirspurn')
  if (target) {
    const form = target.querySelector<HTMLElement>('form, [role="status"]') ?? target
    form.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    form.querySelector<HTMLElement>('input:not([type=hidden]), textarea, button')?.focus({ preventScroll: true })
    return
  }
  openInquiryModal()
}
