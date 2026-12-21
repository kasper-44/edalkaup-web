'use client'

import { useEffect, useReducer, useRef, useState } from 'react'
import { emptyQuote, updateQuote, quoteBrands, readQuoteDraft, type QuoteBrand } from '@/lib/quoteBrand'
import ContactForm from './ContactForm'
import MessageSize from './MessageSize'
import './quote.css'

export default function QuoteForm({ brand }: { brand: QuoteBrand }) {
  const info = quoteBrands[brand]
  const wrapper = useRef<HTMLElement>(null)
  const host = useRef<string | null>(null)
  const completed = useRef(false)
  const [mode, setMode] = useState<'waiting' | 'embedded' | 'standalone'>('waiting')
  const [draft, dispatch] = useReducer(updateQuote, emptyQuote)
  const [sent, setSent] = useState(false)
  // The submit handler captures the reviewed revision for this attempt.
  // A later review must not relabel an earlier request still in flight.
  const [revision, setRevision] = useState<number>()

  useEffect(() => {
    if (window.parent === window) {
      setMode('standalone')
      return
    }
    function review(event: MessageEvent<unknown>) {
      if (completed.current || event.source !== window.parent) return
      const message = readQuoteDraft(brand, event.origin, event.data)
      if (!message) return
      host.current = event.origin
      const next = (event.data as { revision?: unknown }).revision
      setRevision(typeof next === 'number' && Number.isSafeInteger(next) && next > 0 ? next : undefined)
      dispatch({ type: 'review', value: message })
      setMode('embedded')
    }
    window.addEventListener('message', review)
    // No draft or personal data is included in this public readiness signal.
    // All later messages use the verified parent origin and exact source window.
    window.parent.postMessage({ type: 'quote:ready', brand }, '*')
    return () => window.removeEventListener('message', review)
  }, [brand])

  useEffect(() => {
    const element = wrapper.current
    const origin = host.current
    if (!element || !origin || mode !== 'embedded') return
    const resize = new ResizeObserver(() => {
      const height = Math.ceil(element.getBoundingClientRect().height)
      if (height > 0) window.parent.postMessage({ type: 'quote:height', brand, height }, origin)
    })
    resize.observe(element)
    return () => resize.disconnect()
  }, [brand, mode])

  function choose(type: 'keep' | 'replace') {
    dispatch({ type })
    wrapper.current?.querySelector('textarea')?.focus()
  }

  function confirm() {
    completed.current = true
    dispatch({ type: 'clear' })
    setSent(true)
    if (host.current) {
      const notice = { type: 'quote:sent', brand }
      window.parent.postMessage(revision ? { ...notice, revision } : notice, host.current)
    }
  }

  return (
    <main id="main-content" tabIndex={-1} ref={wrapper} lang="is" data-request={brand}
      className={mode === 'standalone' ? 'mx-auto max-w-xl px-4 py-8 sm:py-14' : 'w-full py-1'}>
      {mode === 'waiting' ? (
        <p className="p-4 text-sm">Hleð eyðublaði… <noscript>Virkjaðu JavaScript eða hringdu í <a href="tel:+3546992011">699 2011</a>.</noscript></p>
      ) : (
        <>
          <h1 className="sr-only">{info.name} · Tilboðsbeiðni</h1>
          {draft.incoming !== null && (
            <section className="dealer-card mb-3 p-4 text-sm leading-relaxed" aria-labelledby="review-draft">
              <h2 id="review-draft" className="font-bold">Þú breyttir bæði valinu og skilaboðunum.</h2>
              <p role="alert" className="mt-1">Veldu hvaða texta þú vilt nota áður en þú sendir. Þú getur breytt honum áfram.</p>
              <details className="mt-1">
                <summary className="min-h-11 cursor-pointer py-3 font-semibold underline">Skoða nýja textann</summary>
                <p className="max-h-52 overflow-y-auto whitespace-pre-wrap break-words" tabIndex={0}>{draft.incoming}</p>
              </details>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="dealer-button" onClick={() => choose('replace')}>Nota nýja textann</button>
                <button type="button" className="min-h-11 px-2 font-semibold underline" onClick={() => choose('keep')}>Halda mínum texta</button>
              </div>
            </section>
          )}
          <ContactForm source={brand} heading={info.name + ' · Tilboðsbeiðni'}
            variant="compact" draft={{
              value: draft.value,
              change: value => { if (!completed.current) dispatch({ type: 'edit', value }) },
              needsReview: draft.incoming !== null,
              messageControl: fieldId => <MessageSize fieldId={fieldId} message={draft.value} />,
            }}
            onAccepted={confirm} />
          {mode === 'standalone' && (
            <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-semibold">
              <a href={info.home} className="underline underline-offset-4">Til baka á {info.name}</a>
              {!sent && <a href="tel:+3546992011" className="underline underline-offset-4">Hringja í 699 2011</a>}
            </div>
          )}
        </>
      )}
    </main>
  )
}
