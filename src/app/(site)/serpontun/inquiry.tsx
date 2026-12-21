'use client'

import { useState } from 'react'
import { goToInquiry } from '@/lib/goToInquiry'
import ArrowIcon from '@/components/ArrowIcon'
import ContactForm from '@/components/ContactForm'
import styles from './order.module.css'

export function OrderAction() {
  return (
    <a href="#fyrirspurn" className={styles.action} onClick={event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      goToInquiry()
    }}>
      Óska eftir tilboði <ArrowIcon direction="right" />
    </a>
  )
}

type Props = { carTitle: string; carReference: string; carUrl: string; other: string }

export function OrderInquiry({ other, ...car }: Props) {
  const first = 'Ég óska eftir tilboði í ' + car.carTitle + ' með öllum gjöldum á Íslandi.'
  const both = first + ' Ég vil líka fá tilboð í ' + other + '.'
  const [message, setMessage] = useState(first)
  // Never replace text the shopper has written. Both versions are editable.
  const original = message === first || message === both
  return (
    <ContactForm source="innflutningur" heading="Fá tilboð í sérpöntun" {...car}
      draft={{
        value: message,
        change: setMessage,
        messageControl: original ? fieldId => (
          <button type="button" className={styles.second} aria-controls={fieldId} aria-pressed={message === both}
            onClick={() => setMessage(message === both ? first : both)}>
            {message === both ? '✓ ' : '+ '}Líka {other}
          </button>
        ) : undefined,
      }} />
  )
}
