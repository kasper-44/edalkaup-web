'use client'
import { useLayoutEffect, useRef } from 'react'

/** Native focus trap, Escape and restoration, with no scrolling behind a sheet. */
export function useInventoryDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const root = document.documentElement
    const overflow = root.style.overflow
    dialog.showModal()
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = overflow
      // Close while the dialog is still mounted so focus returns to the opener.
      dialog.close()
    }
  }, [])
  return ref
}
