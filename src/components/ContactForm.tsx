'use client'

import { useId, useRef, useState, useSyncExternalStore } from 'react'
import { DEALER_EMAIL } from '@/lib/site'
import { isQuoteBrand, quoteBrands } from '@/lib/quoteBrand'
import { trackInquiry } from '@/lib/analytics'
import { inquiryAccepted, toggleQuestion, vehicleQuestions, type InquirySource } from '@/lib/inquiry'
import CallLink from '@/components/CallLink'
import ArrowIcon from '@/components/ArrowIcon'

interface ContactFormProps {
  carTitle?: string
  carUrl?: string
  carVin?: string
  variant?: 'full' | 'compact'
  source?: InquirySource
  heading?: string
  headingId?: string
  reserveCorner?: boolean
  draft?: { value: string; change: (message: string) => void }
  onAccepted?: () => void
  electric?: boolean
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
  carTitle, carUrl, carVin, electric = false, variant = 'full', source, heading, headingId, reserveCorner = false, draft, onAccepted,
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
  const compact = variant === 'compact'
  const title = heading || (carTitle ? 'Spyrja um bílinn' : 'Sendu okkur fyrirspurn')
  const nameId = headingId || formId + '-title'

  const markStarted = () => {
    if (started.current) return
    started.current = true
    trackInquiry('inquiry_start', source)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending.current) return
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
      attempt.current = null
      setSubmitted(true)
      onAccepted?.()
      setMessage('')
      started.current = false
      trackInquiry('inquiry_sent', source)
      try {
        const w = window as MarketingWindow
        const item = inquiryCar || 'Almenn fyrirspurn'
        if (quote) return
        w.fbq?.('track', 'Lead', { content_name: item })
        w.gtag?.('event', 'generate_lead', { item_name: item })
      } catch {
        // Existing optional advertising integrations run only after server confirmation.
      }
    } catch {
      setError(fallbackError)
      trackInquiry('inquiry_error', source)
    } finally {
      window.clearTimeout(timer)
      pending.current = false
      setSending(false)
    }
  }

  if (submitted) {
    return (
      <div className="dealer-card border-accent/20 p-7 text-center" role="status">
        <svg className="mx-auto mb-4 h-12 w-12 rounded-full bg-accent/15 p-3 text-accent-dark dark:text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <h3 id={nameId} className="mb-2 text-xl font-bold">{quote ? 'Tilboðsbeiðnin hefur verið send' : 'Takk fyrir fyrirspurnina!'}</h3>
        {quote && <p className="mb-2 font-semibold">Eðalkaup · {quote.name}</p>}
        {carTitle && <p className="mb-2 font-semibold">{carTitle}</p>}
        <p className="text-sm text-gray-600 dark:text-slate-300">Við höfum samband á opnunartíma, mánudaga til föstudaga kl. 9–17.</p>
        {!quote && <button type="button" onClick={() => setSubmitted(false)} className="mt-4 min-h-11 font-semibold underline underline-offset-4">Senda aðra fyrirspurn</button>}
      </div>
    )
  }

  return (
    <form action="/api/contact" method="post" onSubmit={handleSubmit} onInput={markStarted} aria-busy={sending} aria-labelledby={nameId}
      className={`dealer-card ${compact ? 'p-4 sm:p-5 space-y-3' : 'p-5 sm:p-7 space-y-4'}`}>
      <div>
        <h3 id={nameId} className={`font-bold leading-tight tracking-tight ${compact ? 'text-xl' : 'text-2xl'} ${reserveCorner ? 'pr-10' : ''}`}>{title}</h3>
        {quote && <p className="mt-2 text-sm leading-relaxed">Eðalkaup tekur við beiðninni. Staðfesta þarf verð og framboð. Beiðnin er óbindandi.</p>}
        {carTitle && <p className="mt-1.5 text-base font-semibold text-accent-dark dark:text-accent">{carTitle}</p>}
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600 dark:text-slate-300">Við svörum á opnunartíma, mán.–fös. kl. 9–17.</p>
      </div>
      <div className={quote ? 'grid gap-3 min-[450px]:grid-cols-2' : 'grid gap-3 sm:grid-cols-2'}>
        <div>
          <label htmlFor={formId + '-name'} className={labelClass}>Nafn</label>
          <input id={formId + '-name'} name="name" type="text" required autoComplete="name" maxLength={120}
            className={inputClass} placeholder="Fullt nafn" onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)} />
        </div>
        <div>
          <label htmlFor={formId + '-phone'} className={labelClass}>Sími <span className="font-normal text-gray-600 dark:text-slate-300">(valfrjálst)</span></label>
          <input id={formId + '-phone'} name="phone" type="tel" autoComplete="tel" maxLength={40} className={inputClass} placeholder="000 0000" />
        </div>
      </div>
      <div>
        <label htmlFor={formId + '-email'} className={labelClass}>Netfang</label>
        <input id={formId + '-email'} name="email" type="email" required autoComplete="email" inputMode="email"
          autoCapitalize="none" spellCheck={false} maxLength={200} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" className={inputClass}
          placeholder="nafn@example.com" onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)} />
      </div>
      <div>
        <label htmlFor={formId + '-message'} className={labelClass}>Skilaboð</label>
        {carTitle && (
          <div role="group" aria-label="Veldu spurningar" className="mb-3">
            <p className="mb-2 text-sm text-gray-600 dark:text-slate-300">Veldu spurningu eða skrifaðu þína eigin.</p>
            <div className="flex flex-wrap gap-1.5">
              {vehicleQuestions.filter(item => electric || item.label !== 'Rafhlaða').map(({ label, text }) => {
                const selected = message.split('\n').includes(text)
                const next = toggleQuestion(message, text)
                return (
                  <button key={label} data-question={label} type="button" aria-pressed={selected} disabled={sending || next.length > maxMessageLength}
                    onClick={() => { markStarted(); setMessage(next) }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-left text-[13px] font-semibold hover:border-accent-dark disabled:opacity-60 aria-pressed:border-accent aria-pressed:bg-accent/20 dark:border-slate-600 dark:aria-pressed:border-accent">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={selected ? 'M2 8l4 4 8-8' : 'M8 2v12M2 8h12'} />
                    </svg>
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <textarea id={formId + '-message'} name="message" maxLength={maxMessageLength} rows={quote || source === 'samanburdur' ? 7 : compact ? 3 : 4} required
          value={message}
          onChange={e => setMessage(e.currentTarget.value)}
          ref={node => { if (node && node.validity.customError) validate(node) }}
          onInvalid={e => validate(e.currentTarget)} onInput={e => validate(e.currentTarget)}
          className={inputClass + ' block min-h-20 resize-y'}
          placeholder={quote ? quote.prompt : carTitle ? 'Hvað viltu vita um bílinn?' : 'Hvaða bíl hefurðu áhuga á og hvað viltu vita?'} />
      </div>
      <p className="text-xs leading-relaxed text-gray-600 dark:text-slate-300">Við notum upplýsingarnar til að svara fyrirspurninni þinni.</p>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          <p>{error}</p>
          <p className="mt-2 flex flex-wrap gap-x-4">
            <CallLink placement={carTitle ? 'car_detail' : 'contact'} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Hringja í 699 2011</CallLink>
            <a href={'mailto:' + DEALER_EMAIL} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Senda tölvupóst</a>
          </p>
        </div>
      )}
      <noscript>
        <p>Virkjaðu JavaScript til að senda eða hringdu í <a href="tel:+3546992011" className="underline">699 2011</a>.</p>
      </noscript>
      <button type="submit" disabled={sending || !hydrated} className="dealer-button w-full disabled:cursor-wait disabled:opacity-60">
        {sending ? 'Sendi…' : quote ? 'Senda tilboðsbeiðni' : 'Senda fyrirspurn'} <ArrowIcon direction="right" />
      </button>
    </form>
  )
}
