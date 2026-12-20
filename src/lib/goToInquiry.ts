export type InquiryPrefill = { message: string; source?: 'samanburdur' | 'eldri_auglysing' }

export function openInquiryModal(prefill?: InquiryPrefill) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('edalkaup:open-inquiry', { detail: prefill }))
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
