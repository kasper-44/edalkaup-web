'use client'

import { useLayoutEffect, useState } from 'react'

/** Let a shopper review a long request without having to scroll inside a text box.
 * Keep the same field and selection, and leave room for the submit button in
 * the embedded document. Very long messages still scroll within the field. */
export default function MessageSize({ fieldId, message }: { fieldId: string; message: string }) {
  const [expanded, setExpanded] = useState(false)
  const [action, setAction] = useState('')

  useLayoutEffect(() => {
    const field = document.getElementById(fieldId)
    if (!(field instanceof HTMLTextAreaElement)) return

    const measure = () => {
      const top = field.scrollTop
      field.style.removeProperty('height')
      const extra = field.scrollHeight - field.clientHeight
      const full = field.scrollHeight + field.offsetHeight - field.clientHeight
      const max = 1100
      // Give the draft up to two extra lines automatically. Longer messages
      // get an explicit control, labelled according to what actually fits.
      const short = extra <= 2 * parseFloat(getComputedStyle(field).lineHeight) + 1
      if (extra > 0 && (short || expanded)) field.style.height = Math.min(max, full) + 'px'
      field.scrollTop = top
      setAction(short ? '' : full <= max ? 'Sjá öll skilaboð' : 'Stækka')
      if (short && expanded) setExpanded(false)
    }
    measure()
    let width = field.clientWidth
    const observer = new ResizeObserver(() => {
      if (width === field.clientWidth) return
      width = field.clientWidth
      measure()
    })
    observer.observe(field)
    return () => observer.disconnect()
  }, [fieldId, message, expanded])

  if (!action) return null
  return (
    <button type="button" aria-controls={fieldId} aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
      {expanded ? 'Minnka' : action}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={expanded ? 'M4 12l6-6 6 6' : 'M4 8l6 6 6-6'} />
      </svg>
    </button>
  )
}
