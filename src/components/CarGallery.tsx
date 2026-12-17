'use client'
import Image from 'next/image'
import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react'

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === 'left' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  )
}

export default function CarGallery({ images, alt, overlay }: { images: string[]; alt: string; overlay?: ReactNode }) {
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [loadedIndex, setLoadedIndex] = useState<number | null>(0)
  const [failedIndex, setFailedIndex] = useState<number | null>(null)
  const [retry, setRetry] = useState(0)
  const [retryingIndex, setRetryingIndex] = useState<number | null>(null)
  const mainImage = useRef<HTMLImageElement>(null)
  const mainButton = useRef<HTMLButtonElement>(null)
  const retryButton = useRef<HTMLButtonElement>(null)
  const [dialogLoadedIndex, setDialogLoadedIndex] = useState<number | null>(null)
  const [dialogFailedIndex, setDialogFailedIndex] = useState<number | null>(null)
  const [dialogRetry, setDialogRetry] = useState(0)
  const [dialogRetryingIndex, setDialogRetryingIndex] = useState<number | null>(null)
  const dialogRetryButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const next = useCallback((direction: number) => setSelected((index) => (index + direction + images.length) % images.length), [images.length])
  // The first image can finish before hydration.
  useEffect(() => {
    const image = mainImage.current
    if (!image?.complete) return
    if (image.naturalWidth > 0) {
      setReady(true)
      setLoadedIndex(0)
    } else {
      setFailedIndex(0)
    }
  }, [])
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    else if (!open && dialog.current?.open) dialog.current.close()
    if (!open) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = old }
  }, [open])
  const key = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); next(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); next(-1) }
  }
  const touchStart = (event: React.TouchEvent) => { start.current = { x: event.touches[0].clientX, y: event.touches[0].clientY } }
  const touchEnd = (event: React.TouchEvent) => {
    if (!start.current) return
    const dx = event.changedTouches[0].clientX - start.current.x
    const dy = event.changedTouches[0].clientY - start.current.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) next(dx < 0 ? 1 : -1)
    start.current = null
  }
  const arrowClass = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-navy-900/80 text-white hover:bg-navy-900'
  const counter = `${selected + 1}/${images.length}`
  return <div onKeyDown={key}>
    {ready && loadedIndex === selected && failedIndex !== selected && images.length > 1 && [...new Set([(selected + 1) % images.length, (selected - 1 + images.length) % images.length])].map(index => <Image key={index} src={images[index]} alt="" width={1} height={1} sizes="(min-width: 1280px) 720px, (min-width: 1024px) 57vw, 100vw" loading="eager" fetchPriority="low" aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />)}
    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100  dark:bg-navy-800" onTouchStart={touchStart} onTouchEnd={touchEnd}>
      {overlay}
      <button ref={mainButton} onClick={() => { setDialogLoadedIndex(null); setDialogFailedIndex(null); setDialogRetryingIndex(null); setOpen(true) }} className="peer/gallery absolute inset-0 h-full w-full focus-visible:outline-none" aria-label={`Stækka mynd ${selected + 1} af ${images.length}: ${alt}`}>
        <Image ref={mainImage} key={selected + ":" + retry} src={images[selected]} alt={`${alt} — mynd ${selected + 1}`} fill sizes="(min-width: 1280px) 720px, (min-width: 1024px) 57vw, 100vw" priority onLoad={() => { if (document.activeElement === retryButton.current) mainButton.current?.focus(); setReady(true); setLoadedIndex(selected); setFailedIndex(null); setRetryingIndex(null) }} onError={() => { setReady(true); setFailedIndex(selected); setRetryingIndex(null) }} className="object-contain" />
      </button>
      <span aria-hidden="true" className="pointer-events-none absolute inset-1 z-10 hidden rounded-sm border-2 border-accent peer-focus-visible/gallery:block" />
      {(loadedIndex !== selected || failedIndex === selected) && <div className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center gap-2 bg-gray-100 text-sm font-semibold text-navy-900 dark:bg-navy-800 dark:text-white">
        <span role="status">{failedIndex === selected ? "Ekki tókst að hlaða mynd" : "Hleð mynd…"}</span>
        {(failedIndex === selected || retryingIndex === selected) && <button ref={retryButton} type="button" aria-disabled={retryingIndex === selected} className="pointer-events-auto rounded-full bg-navy-900 px-4 py-2 text-white aria-disabled:opacity-50" onClick={() => { if (retryingIndex === selected) return; setRetryingIndex(selected); setFailedIndex(null); setLoadedIndex(null); setRetry(value => value + 1) }}>Reyna aftur</button>}
      </div>}
      {images.length > 1 && <><button type="button" aria-label="Fyrri mynd" onClick={() => next(-1)} className={`${arrowClass} left-3`}><Chevron direction="left" /></button><button type="button" aria-label="Næsta mynd" onClick={() => next(1)} className={`${arrowClass} right-3`}><Chevron direction="right" /></button></>}
      <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-navy-900/80 px-3 py-1.5 text-xs font-semibold text-white" aria-live="polite">{counter}</span>
    </div>
    {images.length > 1 && <div className="mx-auto mt-3 hidden max-w-7xl gap-2 overflow-x-auto px-4 py-2 lg:flex lg:px-8" aria-label="Velja mynd">{images.map((image, index) => <button type="button" key={`${image}-${index}`} aria-label={`Sýna mynd ${index + 1}`} aria-pressed={index === selected} onClick={() => setSelected(index)} className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${index === selected ? 'border-accent-dark dark:border-accent' : 'border-transparent'}`}><Image src={image} alt="" fill sizes="96px" className="object-cover" /></button>)}</div>}
    <dialog ref={dialog} aria-label={`Myndir af ${alt}`} onClose={() => setOpen(false)} className="m-auto h-[90svh] w-[95vw] max-w-6xl rounded-xl border-0 bg-navy-900 p-0 text-white backdrop:bg-black/85" onTouchStart={touchStart} onTouchEnd={touchEnd}>
      <div className="relative h-full w-full">
        <div className="absolute top-4 right-4 left-5 z-10 flex items-center justify-between gap-3"><p className="text-sm">Mynd {counter}</p><button ref={closeButton} type="button" autoFocus onClick={() => setOpen(false)} className="rounded-lg bg-navy-800 px-4 py-3 font-semibold">Loka</button></div>
        {open && <Image key={selected + ":" + dialogRetry} src={images[selected]} alt={`${alt} — mynd ${selected + 1}`} fill sizes="95vw" onLoad={() => { if (document.activeElement === dialogRetryButton.current) closeButton.current?.focus(); setDialogLoadedIndex(selected); setDialogFailedIndex(null); setDialogRetryingIndex(null) }} onError={() => { setDialogFailedIndex(selected); setDialogRetryingIndex(null) }} className="object-contain px-4 py-20 md:px-12" />}
        {open && (dialogLoadedIndex !== selected || dialogFailedIndex === selected) && <div className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center gap-2 bg-navy-900 text-sm font-semibold text-white">
          <span role="status">{dialogFailedIndex === selected ? "Ekki tókst að hlaða mynd" : "Hleð mynd…"}</span>
          {(dialogFailedIndex === selected || dialogRetryingIndex === selected) && <button ref={dialogRetryButton} type="button" aria-disabled={dialogRetryingIndex === selected} className="pointer-events-auto rounded-full bg-navy-800 px-4 py-2 text-white aria-disabled:opacity-50" onClick={() => { if (dialogRetryingIndex === selected) return; setDialogRetryingIndex(selected); setDialogFailedIndex(null); setDialogLoadedIndex(null); setDialogRetry(value => value + 1) }}>Reyna aftur</button>}
        </div>}
        {images.length > 1 && <><button type="button" aria-label="Fyrri mynd í stækkuðum glugga" onClick={() => next(-1)} className={`${arrowClass} left-2 !flex`}><Chevron direction="left" /></button><button type="button" aria-label="Næsta mynd í stækkuðum glugga" onClick={() => next(1)} className={`${arrowClass} right-2 !flex`}><Chevron direction="right" /></button></>}
      </div>
    </dialog>
  </div>
}
