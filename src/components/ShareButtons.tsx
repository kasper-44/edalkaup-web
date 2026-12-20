'use client'

import { useId, useRef, useState } from 'react'
import InventoryIcon from '@/components/InventoryIcon'

interface ShareButtonsProps {
  url: string
  title: string
}

function ShareIcon() {
  return (
    <svg className="size-[1.1rem]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.7 13.3a3 3 0 1 1 0-2.6m0 2.6a3 3 0 0 0 0-2.6m0 2.6 6.6 3.4m-6.6-6 6.6-3.4M21 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
}

export default function ShareButtons({ url, title }: ShareButtonsProps) {
  const [message, setMessage] = useState('')
  const [native, setNative] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const label = useId()

  const selectUrl = () => {
    field.current?.focus()
    field.current?.select()
    field.current?.setSelectionRange(0, url.length)
  }

  async function copy() {
    // Keep the field in the modal so it can be selected on in-app browsers
    // even when the Clipboard API is unavailable or permission is refused.
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        selectUrl()
        if (!document.execCommand('copy')) throw new Error('Copy unavailable')
      }
      setMessage('Hlekkur afritaður.')
    } catch {
      selectUrl()
      setMessage('Afritaðu valda hlekkinn handvirkt.')
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url })
      dialog.current?.close()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setMessage('Ekki tókst að deila. Prófaðu að afrita hlekkinn.')
    }
  }

  const buttonClass = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-black/20 px-3 text-sm font-semibold hover:border-accent-dark dark:border-white/25 dark:hover:border-accent'
  return (
    <>
      <button
        type="button" aria-haspopup="dialog"
        onClick={() => {
          setMessage('')
          setNative(typeof navigator.share === 'function')
          dialog.current?.showModal()
        }}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-accent/10"
      >
        <ShareIcon /> <span className="max-[350px]:sr-only">Deila</span>
      </button>
      <dialog
        ref={dialog} aria-labelledby={label}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
        className="m-auto max-h-[90dvh] w-[92vw] max-w-md overscroll-contain rounded-2xl bg-white p-0 text-left text-gray-950 backdrop:bg-black/65 dark:bg-navy-800 dark:text-white"
      >
        <div className="p-5">
          <div className="flex items-center justify-between">
            <h2 id={label} className="text-xl font-semibold tracking-tight">Deila auglýsingu</h2>
            <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-black/10 dark:hover:bg-white/10" aria-label="Loka deilingu" onClick={() => dialog.current?.close()}>
              <InventoryIcon name="close" className="size-6" />
            </button>
          </div>
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">{title}</p>
          <input ref={field} aria-label="Hlekkur á auglýsingu" value={url} readOnly onFocus={event => event.target.select()} className="min-h-11 w-full rounded-lg bg-slate-100 px-3 text-base dark:bg-navy-700" />
          <div className="mt-3 grid gap-2">
            <button type="button" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-accent px-3 text-sm font-semibold text-navy-900 hover:bg-accent-light" onClick={copy}>
              <InventoryIcon name="copy" /> Afrita hlekk
            </button>
            {native && <button type="button" onClick={share} className={buttonClass}><ShareIcon /> Deila í öðru forriti</button>}
            <a className={buttonClass} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}>Deila á Facebook</a>
          </div>
          <p role="status" className="text-sm font-medium not-empty:mt-3">{message}</p>
        </div>
      </dialog>
    </>
  )
}
