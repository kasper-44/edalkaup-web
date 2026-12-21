'use client'

import type { InventoryFilters } from '@/lib/inventory'
import { availabilityMessage, openInquiryModal } from '@/lib/goToInquiry'

export default function AvailabilityInquiry({ filters, className }: {
  filters: Pick<InventoryFilters, 'make' | 'model' | 'q'>
  className: string
}) {
  const message = availabilityMessage(filters)
  return (
    <a href="/hafa-samband" referrerPolicy="no-referrer" aria-haspopup="dialog" className={className}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
        if (openInquiryModal(message ? { source: 'gluggi', message } : undefined)) event.preventDefault()
      }}>
      {message ? 'Getið þið útvegað bílinn?' : 'Spyrja um framboð'}
    </a>
  )
}
