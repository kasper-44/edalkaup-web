'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps, MouseEvent } from 'react'
import { samePageNavClick } from '@/lib/samePageNav'

type Props = ComponentProps<typeof Link>

/** Site nav link. A click that already points at this URL scrolls to the top. */
export default function NavLink({ href, onClick, prefetch, ...rest }: Props) {
  const pathname = usePathname()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (typeof href !== 'string') return
    samePageNavClick(href, window.location, event, (options) => {
      window.scrollTo(options)
    })
  }

  return <Link href={href} onClick={handleClick} prefetch={pathname === href ? false : prefetch} {...rest} />
}
