'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { InquiryPrefill } from '@/lib/goToInquiry'
import ContactForm from '@/components/ContactForm'

const HIDE_CHROME = /^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/

export default function InquiryModal() {
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [initial, setInitial] = useState('')
  const [source, setSource] = useState<'gluggi' | 'samanburdur' | 'eldri_auglysing'>('gluggi')
  const [pending, setPending] = useState<InquiryPrefill | null>(null)
  const [revision, setRevision] = useState(0)
  const [sent, setSent] = useState(false)

  function apply(prefill: InquiryPrefill | null) {
    const value = prefill?.message ?? ''
    setInitial(value)
    setMessage(value)
    setSource(prefill ? prefill.source ?? 'samanburdur' : 'gluggi')
    setPending(null)
  }

  useEffect(() => {
    const onOpen = (event: Event) => {
      if (!dialogRef.current) return
      event.preventDefault()
      const detail: unknown = event instanceof CustomEvent ? event.detail : null
      const prefill: InquiryPrefill | null = detail && typeof detail === 'object' &&
        'message' in detail && typeof detail.message === 'string' && detail.message.trim() && detail.message.length <= 4000
        ? { message: detail.message, source: 'source' in detail && (detail.source === 'gluggi' || detail.source === 'eldri_auglysing') ? detail.source : 'samanburdur' }
        : null
      setPending(null)
      // A different vehicle or comparison must never silently discard an edited note.
      if (sent) {
        setRevision(n => n + 1)
        setSent(false)
        apply(prefill)
      } else if (prefill && prefill.message !== initial) {
        if (message.trim() && message !== initial) setPending(prefill)
        else apply(prefill)
      } else if (!prefill && message === initial) {
        apply(null)
      }
      setOpen(true)
    }
    window.addEventListener('edalkaup:open-inquiry', onOpen)
    return () => window.removeEventListener('edalkaup:open-inquiry', onOpen)
  }, [initial, message, sent])

  useEffect(() => {
    setOpen(false)
    setPending(null)
    if (message === initial) apply(null)
    // Only navigation should dismiss the modal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  if (HIDE_CHROME.test(pathname) || pathname.startsWith('/stjorn')) return null

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={pending ? 'review-draft' : undefined}
      className="m-auto w-[95vw] max-w-lg rounded-2xl border-0 max-h-[calc(100svh-2rem)] overflow-y-auto bg-transparent p-0 text-inherit backdrop:bg-black/60"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        const dialog = dialogRef.current
        // Keyboard activation and clicks from controls inside a dialog can
        // carry (0, 0). Only a real backdrop click should dismiss the form.
        if (!dialog || event.target !== dialog || event.detail === 0) return
        const rect = dialog.getBoundingClientRect()
        const inside =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        if (!inside) setOpen(false)
      }}
    >
      <div className="relative">
        {pending && (
          <div id="review-draft" tabIndex={-1} className="bg-slate-100 p-4 pr-14 text-sm text-gray-900 dark:bg-navy-700 dark:text-white" role="status">
            <p>Þú átt ókláruð skilaboð. Viltu nota nýja fyrirspurn í stað þeirra?</p>
            <div className="mt-1 flex flex-wrap gap-x-4">
              <button type="button" className="min-h-11 font-semibold underline" onClick={() => setPending(null)}>Halda fyrri texta</button>
              <button type="button" className="min-h-11 font-semibold underline" onClick={() => apply(pending)}>Nota nýja fyrirspurn</button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Loka glugga"
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-gray-500 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <ContactForm
          variant="compact"
          key={revision}
          source={source}
          draft={{ value: message, change: setMessage, needsReview: pending !== null }}
          onAccepted={() => { setSent(true); setPending(null) }}
          heading={source === 'samanburdur' ? 'Spyrja um valda bíla' : source === 'eldri_auglysing' ? 'Leita að sambærilegum bíl' : initial ? 'Fyrirspurn um bíl' : 'Sendu okkur fyrirspurn'}
          headingId={titleId}
          reserveCorner
        />
      </div>
    </dialog>
  )
}
