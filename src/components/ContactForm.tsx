'use client'

import { useId, useRef, useState, useSyncExternalStore } from 'react'
import { DEALER_EMAIL } from '@/lib/site'
import { isQuoteBrand, quoteBrands } from '@/lib/quoteBrand'
import { trackInquiry } from '@/lib/analytics'
import { inquiryAccepted, type InquirySource } from '@/lib/inquiry'
import CallLink from '@/components/CallLink'
import ArrowIcon from '@/components/ArrowIcon'

interface ContactFormProps {
  carTitle?: string
  carPreview?: React.ReactNode
  /** Display only. Keep the submitted title and the buyer's message unchanged. */
  carReference?: string
  carUrl?: string
  carVin?: string
  variant?: 'full' | 'compact'
  source?: InquirySource
  heading?: string
  headingId?: string
  reserveCorner?: boolean
  draft?: {
    value: string
    change: (message: string) => void
    needsReview?: boolean
    messageControl?: (fieldId: string) => React.ReactNode
  }
  onAccepted?: () => void
}

// Until the JSON handler is attached a native form submission cannot send a request.
const subscribe = () => () => {}
const inBrowser = () => true
const onServer = () => false
const maxMessageLength = 4000
const inputClass = 'w-full min-h-12 rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-base text-gray-950 transition-colors focus:border-accent-dark focus:ring-2 focus:ring-accent/40 dark:border-slate-600 dark:bg-navy-700 dark:text-white'
const labelClass = 'mb-1.5 block text-sm font-semibold text-gray-800 dark:text-slate-200'
const fallbackError = 'Ekki tókst að staðfesta sendingu. Skilaboðin þín eru enn hér. Reyndu aftur eða hafðu samband beint.'

function validate(input: HTMLInputElement | HTMLTextAreaElement) {
  input.setCustomValidity('')
  if (input.required && !input.value.trim()) {
    input.setCustomValidity(input.name === 'email' ? 'Vinsamlegast sláðu inn netfang.' : input.name === 'name' ? 'Sláðu inn nafnið þitt.' : 'Skrifaðu stutt skilaboð.')
  } else if (input.validity.typeMismatch || input.validity.patternMismatch) {
    input.setCustomValidity('Athugaðu netfangið, til dæmis nafn@example.com.')
  }
}

type MarketingWindow = Window & {
  fbq?: (...args: unknown[]) => void
  gtag?: (...args: unknown[]) => void
}

export default function ContactForm({
  carTitle, carPreview, carReference, carUrl, carVin, variant = 'full', source, heading, headingId, reserveCorner = false, draft, onAccepted,
}: ContactFormProps) {
  const formId = useId()
  const hydrated = useSyncExternalStore(subscribe, inBrowser, onServer)
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [localMessage, setLocalMessage] = useState('')
  const message = draft?.value ?? localMessage
  const setMessage = draft?.change ?? setLocalMessage
  const quote = isQuoteBrand(source) ? quoteBrands[source] : null
  const started = useRef(false)
  const pending = useRef(false)
  const attempt = useRef<{ body: string; id: string } | null>(null)
  const listing = source === 'bilur' || (source === 'innflutningur' && !!carTitle)
  const compact = variant === 'compact'
  const Heading = source === 'samband' ? 'h2' : 'h3'
  const title = heading || (carTitle ? 'Spyrja um bílinn' : 'Sendu okkur fyrirspurn')
  const nameId = headingId || formId + '-title'

  const markStarted = () => {
    if (started.current) return
    started.current = true
    trackInquiry('inquiry_start', source)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending.current || draft?.needsReview) return
    const form = e.currentTarget
    for (const input of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
      validate(input)
    }
    if (!form.reportValidity()) return
    pending.current = true
    setSending(true)
    setError('')
    markStarted()
    const formData = new FormData(form)
    const inquiryCar = carTitle || ''
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 25000)
    try {
      const body = JSON.stringify({
        name: formData.get('name'),
        email: formData.get('email') || '',
        phone: formData.get('phone') || '',
        message: formData.get('message'),
        car: inquiryCar,
        carUrl: carUrl || '',
        carVin: carVin || '',
        source: source || '',
      })
      // If the server accepted a message and connectivity failed before its
      // reply, let the mail provider recognise a retry of that same message.
      // The key contains no form fields and lives only for this open form.
      if (attempt.current?.body !== body) {
        attempt.current = { body, id: window.crypto?.randomUUID?.() || '' }
      }
      const headers = new Headers({ 'Content-Type': 'application/json' })
      if (attempt.current.id) headers.set('Idempotency-Key', attempt.current.id)
      const res = await fetch('/api/contact', {
        method: 'POST',
        signal: controller.signal,
        headers,
        body,
      })
      const data: unknown = await res.json()
      if (!res.ok || !inquiryAccepted(data)) {
        const reason = res.status === 400 && data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error : fallbackError
        setError(reason)
        trackInquiry('inquiry_error', source)
        return
      }
    } catch {
      setError(fallbackError)
      trackInquiry('inquiry_error', source)
      return
    } finally {
      window.clearTimeout(timer)
      pending.current = false
      setSending(false)
    }

    // The provider already accepted this request. A failed frame notification
    // must not make a successful send look like an error or prompt a retry.
    attempt.current = null
    setSubmitted(true)
    started.current = false
    trackInquiry('inquiry_sent', source)
    try {
      onAccepted?.()
    } catch {
      // The form's own confirmation remains visible if the parent is gone.
    }
    setMessage('')
    if (quote) return
    try {
      const w = window as MarketingWindow
      const item = inquiryCar || 'Almenn fyrirspurn'
      w.fbq?.('track', 'Lead', { content_name: item })
      w.gtag?.('event', 'generate_lead', { item_name: item })
    } catch {
      // Existing optional advertising integrations run only after server confirmation.
    }
  }

  if (submitted) {
    return (
      <div className="dealer-card border-accent/20 p-7 text-center" role="status">
        <svg className="mx-auto mb-4 h-12 w-12 rounded-full bg-accent/15 p-3 text-accent-dark dark:text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <Heading id={nameId} className="mb-2 text-xl font-bold">{quote ? 'Tilboðsbeiðnin hefur verið send' : 'Takk fyrir fyrirspurnina!'}</Heading>
        {quote && <p className="mb-2 font-semibold">Eðalkaup · {quote.name}</p>}
        {carTitle && <p className="mb-2 font-semibold">{carTitle}</p>}
        {carReference && <p className="mb-2 text-sm font-semibold tabular-nums">{carReference}</p>}
        <p className="text-sm text-gray-600 dark:text-slate-300">
          {quote ? 'Við förum yfir beiðnina á opnunartíma og svörum með tölvupósti eða í síma ef þú gafst upp númer.' : 'Við höfum samband á opnunartíma, mánudaga til föstudaga kl. 9–17.'}
        </p>
        {!quote && <button type="button" onClick={() => setSubmitted(false)} className="mt-4 min-h-11 font-semibold underline underline-offset-4">Senda aðra fyrirspurn</button>}
      </div>
    )
  }

  return (
    <form action="/api/contact" method="post" onSubmit={handleSubmit} onInput={markStarted} aria-busy={sending} aria-labelledby={nameId}
      className={`dealer-card ${listing ? 'listing-inquiry ' : ''}${compact ? 'p-4 sm:p-5 space-y-3' : 'p-5 sm:p-7 space-y-4'}`}>
      <div className={quote ? 'request-title' : listing ? 'listing-question' : undefined}>
        {carPreview}
        <Heading id={nameId} className={`font-bold leading-tight tracking-tight ${compact ? 'text-xl' : 'text-2xl'} ${reserveCorner ? 'pr-10' : ''}${carReference ? ' flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1' : ''}`}>
          {title}
          {carReference && <span className="text-sm font-semibold tracking-normal text-slate-600 tabular-nums dark:text-slate-300">{carReference}</span>}
        </Heading>
        {quote && <p className="mt-2 text-sm leading-relaxed">Eðalkaup kannar verð og framboð. Beiðnin er óbindandi.</p>}
        {carTitle && <p className="mt-1.5 text-base font-semibold text-accent-dark dark:text-accent">{carTitle}</p>}
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600 dark:text-slate-300">{quote || listing ? 'Við svörum mán.–fös. kl. 9–17.' : 'Við svörum á opnunartíma, mán.–fös. kl. 9–17.'}</p>
      </div>
      <div className={'grid gap-3 ' + (source === 'samband' ? 'min-[375px]:grid-cols-2' : quote ? 'min-[326px]:grid-cols-2' : 'sm:grid-cols-2')}>
        <div>
          <label htmlFor={formId + '-name'} className={labelClass}>Nafn</label>
          <input id={formId + '-name'} name="name" readOnly={sending} type="text" required autoComplete="name" maxLength={120}
            className={inputClass} placeholder="Fullt nafn" onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)} />
        </div>
        <div>
          <label htmlFor={formId + '-phone'} className={labelClass}>Sími <span className="font-normal text-gray-600 dark:text-slate-300">(valfrjálst)</span></label>
          <input id={formId + '-phone'} name="phone" readOnly={sending} type="tel" autoComplete="tel" maxLength={40} className={inputClass} placeholder="000 0000" />
        </div>
      </div>
      <div>
        <label htmlFor={formId + '-email'} className={labelClass}>Netfang</label>
        <input id={formId + '-email'} name="email" readOnly={sending} type="email" required autoComplete="email" inputMode="email"
          autoCapitalize="none" spellCheck={false} maxLength={200} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" className={inputClass}
          placeholder="nafn@example.com" onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)} />
      </div>
      <div>
        {draft?.messageControl ? (
          <div className="request-message">
            <label htmlFor={formId + '-message'} className={labelClass}>Skilaboð</label>
            {draft.messageControl(formId + '-message')}
          </div>
        ) : <label htmlFor={formId + '-message'} className={labelClass}>Skilaboð</label>}
        <textarea id={formId + '-message'} name="message" readOnly={sending} maxLength={maxMessageLength} rows={quote || source === 'samanburdur' ? 7 : compact || listing ? 3 : 4} required
          value={message}
          onChange={e => setMessage(e.currentTarget.value)}
          ref={node => { if (node && node.validity.customError) validate(node) }}
          onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)}
          className={inputClass + ' block min-h-20 resize-y'}
          placeholder={quote ? quote.prompt : 'Skrifaðu skilaboðin þín hér'} />
      </div>
      <p className="text-xs leading-relaxed text-gray-600 dark:text-slate-300">{listing ? 'Við notum upplýsingarnar til að svara þér.' : 'Við notum upplýsingarnar til að svara fyrirspurninni þinni.'}</p>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          <p>{error}</p>
          <p className="mt-2 flex flex-wrap gap-x-4">
            <CallLink placement={isQuoteBrand(source) ? source : carTitle ? 'car_detail' : 'contact'} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Hringja í 699 2011</CallLink>
            <a href={'mailto:' + DEALER_EMAIL} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Senda tölvupóst</a>
          </p>
        </div>
      )}
      <noscript>
        <p>Virkjaðu JavaScript til að senda eða hringdu í <a href="tel:+3546992011" className="underline">699 2011</a>.</p>
      </noscript>
      {draft?.needsReview && (
        <a href="#review-draft" className="inline-flex min-h-11 items-center font-semibold underline">Veldu texta efst á eyðublaðinu áður en þú sendir.</a>
      )}
      <button type="submit" disabled={sending || !hydrated || draft?.needsReview} className="dealer-button w-full disabled:cursor-wait disabled:opacity-60">
        {sending ? 'Sendi…' : quote ? 'Senda tilboðsbeiðni' : 'Senda fyrirspurn'} <ArrowIcon direction="right" />
      </button>
    </form>
  )
}
