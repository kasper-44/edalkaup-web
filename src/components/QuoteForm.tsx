'use client'

import { useEffect, useRef, useState } from 'react'
import { quoteBrands, readQuoteDraft, type QuoteBrand } from '@/lib/quoteBrand'
import ContactForm from './ContactForm'

export default function QuoteForm({ brand }: { brand: QuoteBrand }) {
  const info = quoteBrands[brand]
  const wrapper = useRef<HTMLElement>(null)
  const host = useRef<string | null>(null)
  const previous = useRef<string | null>(null)
  const [mode, setMode] = useState<'waiting' | 'embedded' | 'standalone'>('waiting')
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (window.parent === window) {
      setMode('standalone')
      return
    }
    function review(event: MessageEvent<unknown>) {
      if (event.source !== window.parent) return
      const message = readQuoteDraft(brand, event.origin, event.data)
      if (!message) return
      host.current = event.origin
      if (previous.current !== message) {
        setDraft(message)
        previous.current = message
      }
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

  function confirm() {
    setSent(true)
    if (host.current) window.parent.postMessage({ type: 'quote:sent', brand }, host.current)
  }

  return (
    <main id="main-content" tabIndex={-1} ref={wrapper} lang="is"
      className={mode === 'standalone' ? 'mx-auto max-w-xl px-4 py-8 sm:py-14' : 'w-full py-1'}>
      {mode === 'waiting' ? (
        <p className="p-4 text-sm">Hleð eyðublaði… <noscript>Virkjaðu JavaScript eða hringdu í <a href="tel:+3546992011">699 2011</a>.</noscript></p>
      ) : (
        <>
          <h1 className="sr-only">{info.name} · Tilboðsbeiðni</h1>
          <ContactForm source={brand} heading={info.name + ' · Tilboðsbeiðni'}
            variant="compact" draft={{ value: draft, change: setDraft }}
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
