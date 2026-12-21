'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
import ArrowIcon from '@/components/ArrowIcon'
import InventoryPhoto from '@/components/InventoryPhoto'
import { openInquiryModal } from '@/lib/goToInquiry'
import { alternativeIntent, groups, recommendCards, sameFamily, type AlternativeCard } from '@/lib/alternativeGroup'
import styles from './not-found.module.css'

type Suggestions = { key: string; rows: AlternativeCard[]; failed?: boolean }

function isCard(card: AlternativeCard) {
  return card && typeof card.slug === 'string' && /^[a-z0-9-]+-[a-f0-9]{6}$/.test(card.slug)
    && typeof card.title === 'string' && typeof card.image === 'string' && /^https:\/\/[a-z0-9.-]+\//i.test(card.image)
    && typeof card.specs === 'string' && typeof card.price === 'string' && card.price.trim()
}

export default function MissingCar() {
  const path = usePathname().replace(/\/$/, '')
  const { model, group } = alternativeIntent(path)
  // A cached category can briefly outlive a listing. Never link back to that vehicle.
  const missingId = path.slice(-7)
  const key = model + missingId
  const [options, setOptions] = useState<Suggestions | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!model) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    let current = true
    fetch('/api/valkostir/' + group, { signal: controller.signal, referrerPolicy: 'no-referrer' })
      .then(response => response.ok ? response.json() : null)
      .then(cards => {
        if (!Array.isArray(cards)) throw new Error()
        const live = cards.filter(isCard).filter(car => !car.slug.endsWith(missingId))
        if (current) setOptions({ key, rows: recommendCards(live, model) })
      })
      .catch(() => { if (current) setOptions({ key, rows: [], failed: true }) })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      current = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [group, model, missingId, key, attempt])

  const result = options?.key === key ? options : null
  const rows = result?.rows ?? []
  const exact = rows.length > 0 && sameFamily(rows[0], model)
  const record = (action: 'browse' | 'alternative' | 'ask') => {
    try { track('listing_recovery', { action, group }) } catch { /* Always let the shopper continue. */ }
  }

  return (
    <section className={'site-offset ' + styles.page} aria-labelledby="recovery-title">
      <div className={'showroom-inventory-head ' + styles.hero}>
        <div className="dealer-container">
          <p id="recovery-status" className="showroom-eyebrow">{model ? 'Auglýsingin fannst ekki' : 'Eðalkaup · Bílar'}</p>
          <h1 id="recovery-title" className={styles.title} aria-describedby={model ? 'recovery-status' : undefined}>
            {model ? <>Leitarðu að <span>{model}?</span></> : 'Auglýsingin fannst ekki'}
          </h1>
          <p className={styles.intro}>{model ? 'Við getum kannað framboð á þessari gerð eða sambærilegum bíl.' : 'Leitarðu að ákveðnum bíl? Við getum kannað framboð fyrir þig.'}</p>
          <div className={styles.actions}>
            <a href="/hafa-samband" aria-haspopup="dialog" referrerPolicy="no-referrer" className={'showroom-primary ' + styles.ask}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
                record('ask')
                if (openInquiryModal(model ? { source: 'eldri_auglysing', message: 'Ég er að leita að ' + model + '.' } : undefined)) {
                  event.preventDefault()
                }
              }}>
              {model ? 'Spyrja um þessa gerð' : 'Fá aðstoð við leitina'} <ArrowIcon />
            </a>
            <a href="/bilar" referrerPolicy="no-referrer" onClick={() => record('browse')} className={styles.link}>
              Allir bílar <ArrowIcon direction="right" />
            </a>
          </div>
        </div>
      </div>
      <div className={'dealer-container ' + styles.content}>
        {group !== 'allir' && (
          <section aria-labelledby="alternatives-title">
            <div className={styles.head}>
              <h2 id="alternatives-title">{exact ? 'Sama gerð' : 'Aðrir kostir'}</h2>
              <a href={'/bilar/flokkur/' + group} referrerPolicy="no-referrer" onClick={() => record('browse')} className={styles.link}>
                Allir {group === 'jeppar' ? 'jeppar' : groups[group].toLowerCase()} <ArrowIcon direction="right" />
              </a>
            </div>
            <div role="status" className={rows.length ? 'sr-only' : styles.notice}>
              {!result ? 'Sæki auglýsingar…' : result.failed ? 'Ekki tókst að sækja auglýsingar.'
                : rows.length ? rows.length === 1 ? 'Ein auglýsing' : rows.length + ' auglýsingar'
                : 'Engar sambærilegar auglýsingar fundust.'}
            </div>
            {result?.failed && <button type="button" className={styles.link}
              onClick={() => { setOptions(null); setAttempt(n => n + 1) }}>Reyna aftur</button>}
            {rows.length > 0 && <div className={styles.grid}>
              {rows.map((car, i) => (
                <a key={car.slug} href={'/bilar/' + car.slug} referrerPolicy="no-referrer" onClick={() => record('alternative')}
                  className={'dealer-card ' + styles.card}>
                  <div className={styles.photo}>
                    <InventoryPhoto src={car.image} alt="" sizes={rows.length === 3 ? '(min-width:1024px) 390px, 40vw' : '(min-width:1024px) 600px, 40vw'}
                      priority={i === 0} className="object-cover" />
                  </div>
                  <div className={styles.detail}>
                    <h3>{car.title}</h3>
                    <p>{car.specs}</p>
                    <div className={styles.price}>{car.price} <ArrowIcon /></div>
                  </div>
                </a>
              ))}
            </div>}
          </section>
        )}
        <a href="/hafa-samband" className={styles.link} referrerPolicy="no-referrer">Hafa samband <ArrowIcon /></a>
      </div>
    </section>
  )
}
