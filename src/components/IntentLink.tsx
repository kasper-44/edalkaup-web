'use client'

import Link, { useLinkStatus } from 'next/link'
import { useState, type ReactNode } from 'react'

type Props = { href: string; className: string; children: ReactNode }

/** Warm on hover or keyboard focus. A swipe across a card shouldn't fetch its page. */
export default function IntentLink({ href, ...props }: Props) {
  const [target, setTarget] = useState<string>()
  return <Link {...props} href={href} prefetch={target === href ? null : false}
    onPointerEnter={event => { if (event.pointerType !== 'touch') setTarget(href) }}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setTarget(href) }} />
}

/** Show which listing is opening if the connection takes a moment. */
export function ListingProgress() {
  const { pending } = useLinkStatus()
  return pending ? <span className="showroom-opening" role="status">
    <span className="sr-only">Opna auglýsingu…</span>
  </span> : null
}
