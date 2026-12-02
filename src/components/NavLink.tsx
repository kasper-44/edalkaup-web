'use client'

import Link from 'next/link'
import type { ComponentProps, MouseEvent } from 'react'
import { samePageNavClick } from '@/lib/samePageNav'

type Props = ComponentProps<typeof Link>

/** Site nav link. A click that already points at this URL scrolls to the top. */
export default function NavLink({ href, onClick, ...rest }: Props) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (typeof href !== 'string') return
    samePageNavClick(href, window.location, event, (options) => {
      window.scrollTo(options)
    })
  }

  return <Link href={href} onClick={handleClick} {...rest} />
}
