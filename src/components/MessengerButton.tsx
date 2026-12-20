'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'

interface MessengerButtonProps {
  carName?: string // e.g. "2025 Jeep Wrangler Rubicon 4XE"
}

export default function MessengerButton({ carName }: MessengerButtonProps) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const pathname = usePathname()
  if (/^\/volvo-ex60\/(diesel|hofdabilar|edalkaup)$/.test(pathname)) return null

  // Build Messenger link with optional pre-filled message about the car
  const baseUrl = 'https://m.me/Edalkaup'
  const messengerLink = carName
    ? `${baseUrl}?ref=car_inquiry&text=${encodeURIComponent(`Hæ! Ég hef áhuga á: ${carName}`)}`
    : baseUrl

  const buttonText = carName ? 'Spyrja um þennan bíl' : 'Sendu okkur skilaboð'
  const expanded = hovered || focused

  return (
    <a
      href={messengerLink}
      aria-label={buttonText}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="fixed bottom-44 right-4 z-40 hidden xl:flex items-center gap-2 bg-[#005fc7] hover:bg-[#004eaa] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 motion-reduce:transition-none group lg:bottom-28 lg:right-6"
      style={{ padding: expanded ? '14px 20px 14px 16px' : '16px' }}
    >
      {/* Messenger icon */}
      <svg className="w-7 h-7 shrink-0" viewBox="0 0 36 36" fill="currentColor">
        <path d="M18 2.1C9.2 2.1 2.1 8.6 2.1 16.8c0 4.6 2.2 8.7 5.8 11.4v5.6l5.3-2.9c1.4.4 2.9.6 4.5.6 8.8 0 15.9-6.5 15.9-14.7S26.8 2.1 18 2.1zm1.7 19.8l-4.1-4.3-7.9 4.3 8.7-9.2 4.2 4.3 7.8-4.3-8.7 9.2z"/>
      </svg>

      {/* Expandable text */}
      <span
        className={`whitespace-nowrap font-semibold text-sm overflow-hidden transition-all duration-300 ${
          expanded ? 'max-w-[300px] opacity-100' : 'max-w-0 opacity-0'
        }`}
      >
        {buttonText}
      </span>

      {/* Static ring keeps attention on the inventory. */}
      <span aria-hidden="true" className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20 pointer-events-none" />
    </a>
  )
}
