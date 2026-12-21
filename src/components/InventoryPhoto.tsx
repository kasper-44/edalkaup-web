'use client'
import Image from 'next/image'
import { useState } from 'react'
import InventoryIcon from '@/components/InventoryIcon'
import { illustration } from '@/lib/illustration'

/** Keep the card readable if a remote rendition is temporarily unavailable. */
export default function InventoryPhoto({ src, alt, sizes, priority = false, className }: {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  className: string
}) {
  const [loaded, setLoaded] = useState('')
  const [failed, setFailed] = useState('')
  if (!src || failed === src) {
    return (
      <span className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-gray-100 p-1 text-center text-xs text-gray-600 dark:bg-navy-700 dark:text-slate-300">
        {src ? 'Mynd ekki tiltæk' : 'Mynd væntanleg'}
      </span>
    )
  }
  return (
    <>
      {loaded !== src && (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center rounded-md bg-gray-100 text-slate-400 dark:bg-navy-700">
          <InventoryIcon name="camera" className="size-7" />
        </span>
      )}
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={className}
        onLoad={() => setLoaded(src)} onError={() => setFailed(src)} />
      {illustration(src) && (
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-navy-900/90 px-1.5 py-1 text-[11px] leading-none font-medium text-white">
          Sýnismynd
        </span>
      )}
    </>
  )
}
