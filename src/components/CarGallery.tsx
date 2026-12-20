'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import InventoryIcon from '@/components/InventoryIcon'

const mainSizes = '(min-width: 1280px) 720px, (min-width: 1024px) 57vw, 100vw'
const arrowClass = 'absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-navy-900/75 text-white hover:bg-navy-900 focus-visible:outline-white'
const viewerAction = 'inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-white hover:bg-white/15 focus-visible:outline-white'

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === 'left' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  )
}

function OverviewPhoto({ src }: { src: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  return (
    <>
      <Image src={src} alt="" fill sizes="(min-width: 1024px) 285px, (min-width: 640px) 32vw, 47vw"
        className="object-contain" onLoad={() => setState('ready')} onError={() => setState('failed')} />
      {state !== 'ready' && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy-800 text-xs text-slate-300">
          <InventoryIcon name="camera" className="size-6" />
          {state === 'failed' ? 'Opna mynd' : 'Hleð mynd…'}
        </span>
      )}
    </>
  )
}

type PhotoProps = {
  src: string
  alt: string
  label: string
  sizes: string
  onClick: () => void
  onReady?: () => void
  initial?: boolean
  zoomed?: boolean
}

// Keyed by image number. A late load or failure cannot cover a newer photo.
function Photo({ src, alt, label, sizes, onClick, onReady, initial, zoomed }: PhotoProps) {
  const [state, setState] = useState<'initial' | 'loading' | 'ready' | 'failed' | 'retrying'>(initial ? 'initial' : 'loading')
  const [attempt, setAttempt] = useState(0)
  const photoButton = useRef<HTMLButtonElement>(null)
  const retry = useRef<HTMLButtonElement>(null)
  const failed = state === 'failed'
  const retrying = state === 'retrying'

  return (
    <>
      <button
        type="button" ref={photoButton} data-gallery-photo aria-label={label} aria-haspopup={zoomed === undefined ? 'dialog' : undefined} onClick={onClick}
        className={`absolute inset-0 size-full focus-visible:-outline-offset-4 ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
      >
        <Image
          key={attempt} src={src} alt={alt} fill sizes={sizes}
          preload={initial} loading="eager"
          className="object-contain"
          onLoad={() => {
            if (retry.current && document.activeElement === retry.current) photoButton.current?.focus({ preventScroll: true })
            setState('ready')
            onReady?.()
          }}
          onError={() => setState('failed')}
        />
      </button>
      {(failed || retrying || state === 'loading') && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-inherit px-14 text-center text-sm font-medium">
          <span role="status">{failed ? 'Ekki tókst að hlaða mynd' : 'Hleð mynd…'}</span>
          {(failed || retrying) && (
            <button
              type="button" ref={retry} aria-disabled={retrying}
              className="pointer-events-auto min-h-11 rounded-lg bg-accent px-4 py-2 font-semibold text-navy-900 aria-disabled:opacity-50"
              onClick={() => {
                if (retrying) return
                setState('retrying')
                setAttempt(count => count + 1)
              }}
            >
              Reyna aftur
            </button>
          )}
        </div>
      )}
    </>
  )
}

export default function CarGallery({ images, alt, overlay }: { images: string[]; alt: string; overlay?: ReactNode }) {
  const [selected, setSelected] = useState(0)
  const [loaded, setLoaded] = useState<number | null>(null)
  const [viewer, setViewer] = useState<number | null>(null)
  const [overview, setOverview] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const restorePhotoFocus = useRef(false)
  const rail = useRef<HTMLDivElement>(null)
  const selectedThumb = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const count = images.length
  const many = count > 1
  const open = viewer !== null
  const current = viewer ?? selected
  const previous = (current + count - 1) % count
  const next = (current + 1) % count

  useEffect(() => {
    if (!open) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.current?.open) dialog.current?.showModal()
    return () => { document.body.style.overflow = old }
  }, [open])

  useEffect(() => {
    if (!open) return
    // Changing from the overview removes the focused thumbnail. Return
    // keyboard focus to the always available close button.
    closeButton.current?.focus({ preventScroll: true })
  }, [open, overview])

  useEffect(() => {
    const viewport = stage.current
    if (!zoomed || !viewport) return
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2
  }, [zoomed])

  useEffect(() => {
    // Each image owns its loading state. Preserve focus when a keyboard
    // request replaces the image button or returns from full screen.
    if (!restorePhotoFocus.current) return
    restorePhotoFocus.current = false
    const root = open ? stage.current : frame.current
    root?.querySelector<HTMLButtonElement>('[data-gallery-photo]')?.focus({ preventScroll: true })
  }, [current, open])

  useEffect(() => {
    const item = selectedThumb.current
    const strip = rail.current
    if (!item || !strip) return
    // Scroll the strip only. scrollIntoView could also scroll the page.
    if (strip.contains(document.activeElement)) item.focus({ preventScroll: true })
    strip.scrollLeft = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2
  }, [selected])

  function showGrid(grid: boolean) {
    setOverview(grid)
    setZoomed(false)
    setViewer(current)
  }

  function choose(index: number) {
    setZoomed(false)
    setOverview(false)
    if (open) setViewer(index)
    else setSelected(index)
  }

  function keys(event: React.KeyboardEvent) {
    if (!many || overview || zoomed || event.altKey || event.ctrlKey || event.metaKey) return
    const index = { ArrowLeft: previous, ArrowRight: next, Home: 0, End: count - 1 }[event.key]
    if (typeof index === 'number') {
      event.preventDefault()
      if (index !== current && document.activeElement?.hasAttribute('data-gallery-photo')) restorePhotoFocus.current = true
      choose(index)
    }
  }

  function startSwipe(event: React.TouchEvent) {
    const touch = event.touches[0]
    swipe.current = !zoomed && event.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1
      ? { x: touch.clientX, y: touch.clientY } : null
  }

  function endSwipe(event: React.TouchEvent) {
    const start = swipe.current
    swipe.current = null
    if (!start || !many || event.touches.length || !event.changedTouches.length) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (event.cancelable) event.preventDefault()
      choose(dx < 0 ? next : previous)
    }
  }

  const touch = { onTouchStart: startSwipe, onTouchEnd: endSwipe, onTouchCancel: () => { swipe.current = null } }
  const adjacent = many && !open && loaded === selected ? [...new Set([next, previous])] : []
  return (
    <div role="region" aria-label={`Myndasafn, ${alt}`} onKeyDown={keys}>
      {adjacent.map(index => (
        <Image key={index} src={images[index]} alt="" width={1} height={1} sizes={mainSizes} loading="eager" fetchPriority="low" aria-hidden="true" className="pointer-events-none absolute size-px opacity-0" />
      ))}
      <div ref={frame} {...touch} className="relative aspect-[16/10] touch-pan-y touch-pinch-zoom overflow-hidden bg-gray-100 lg:rounded-xl dark:bg-navy-800">
        {overlay}
        <Photo
          key={selected} src={images[selected]} alt={`${alt} — mynd ${selected + 1}`} sizes={mainSizes}
          label={`Stækka mynd ${selected + 1} af ${count}: ${alt}`}
          initial={selected === 0} onClick={() => showGrid(false)}
          onReady={() => {
            const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
            if (!connection?.saveData && !connection?.effectiveType?.includes('2g')) setLoaded(selected)
          }}
        />
        {many && (
          <>
            <button type="button" aria-label="Fyrri mynd" onClick={() => choose(previous)} className={arrowClass + ' left-2'}><Chevron direction="left" /></button>
            <button type="button" aria-label="Næsta mynd" onClick={() => choose(next)} className={arrowClass + ' right-2'}><Chevron direction="right" /></button>
            <button
              type="button" aria-haspopup="dialog" aria-label={`Allar myndir (${count})`} onClick={() => showGrid(true)}
              className="absolute right-2 bottom-1 z-10 flex min-h-11 items-center rounded-lg focus-visible:outline-white"
            >
              <span className="inline-flex items-center gap-2 rounded-lg bg-navy-900/85 px-3 py-2 text-xs font-semibold text-white tabular-nums hover:bg-navy-900">
                <InventoryIcon name="grid" className="size-4" /> Allar myndir <span>{selected + 1}/{count}</span>
              </span>
            </button>
            <span className="sr-only" role="status">Mynd {selected + 1} af {count}</span>
          </>
        )}
      </div>

      {many && (
        <div ref={rail} role="group" aria-label="Velja mynd" className="relative mt-2 hidden gap-2 overflow-x-auto py-1 lg:flex">
          {images.map((image, index) => (
            <button
              key={index} type="button" aria-label={`Sýna mynd ${index + 1}`} aria-pressed={index === selected}
              ref={index === selected ? selectedThumb : undefined} tabIndex={index === selected ? 0 : -1} onClick={() => choose(index)}
              className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 border-transparent focus-visible:-outline-offset-4 aria-pressed:border-accent-dark dark:aria-pressed:border-accent"
            >
              <Image src={image} alt="" width={96} height={64} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialog} aria-label={`Myndir af ${alt}`}
        onClose={() => {
          if (selected !== current && frame.current?.querySelector('[data-gallery-photo]') === document.activeElement) restorePhotoFocus.current = true
          setSelected(current)
          setViewer(null)
          setZoomed(false)
          setOverview(false)
        }}
        className="m-auto h-dvh max-h-dvh w-screen max-w-none overscroll-contain border-0 bg-navy-900 p-0 text-white backdrop:bg-black/90"
      >
        {open && (
          <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="flex min-h-14 shrink-0 items-center justify-between gap-2 px-3">
              <p className="min-w-0 truncate text-sm font-medium">{alt}</p>
              <button type="button" className={viewerAction} ref={closeButton} onClick={() => dialog.current?.close()}>
                Loka <InventoryIcon name="close" className="size-6" />
              </button>
            </div>
            {overview ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {images.map((image, index) => (
                    <button
                      key={index} type="button" aria-label={`Skoða mynd ${index + 1} af ${count}`} aria-pressed={index === current}
                      onClick={() => choose(index)}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border-2 border-transparent bg-navy-800 focus-visible:outline-white aria-pressed:border-accent"
                    >
                      <OverviewPhoto src={image} />
                      <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-2 py-1 text-xs font-medium">{index + 1}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div ref={stage} {...touch} className={`min-h-0 flex-1 overscroll-contain ${zoomed ? 'overflow-auto' : 'touch-pan-y touch-pinch-zoom overflow-hidden'}`}>
                <div className={`relative bg-navy-900 ${zoomed ? 'size-[200%]' : 'size-full'}`}>
                  <Photo
                    key={current} src={images[current]} alt={`${alt} — mynd ${current + 1}`}
                    label={zoomed ? 'Minnka mynd' : 'Stækka mynd tvöfalt'}
                    sizes={zoomed ? '200vw' : '100vw'} zoomed={zoomed} onClick={() => setZoomed(value => !value)}
                  />
                </div>
              </div>
            )}
            <div className="flex min-h-16 shrink-0 items-center justify-center gap-2 px-2 sm:gap-6">
              {many && <button type="button" className={viewerAction} onClick={() => showGrid(!overview)}>
                <InventoryIcon name="grid" className="size-4" /> <span className="max-sm:sr-only">{overview ? 'Til baka í mynd' : 'Allar myndir'}</span>
              </button>}
              {!overview && many && <button type="button" aria-label="Fyrri mynd í stækkuðum glugga" onClick={() => choose(previous)} className={viewerAction}><Chevron direction="left" /></button>}
              <p aria-live="polite" className="text-center text-sm tabular-nums">{overview ? `Allar myndir (${count})` : `Mynd ${current + 1}/${count}`}</p>
              {!overview && many && <button type="button" aria-label="Næsta mynd í stækkuðum glugga" onClick={() => choose(next)} className={viewerAction}><Chevron direction="right" /></button>}
              {!overview && <button type="button" className={viewerAction} aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>{zoomed ? '1×' : '2×'}</button>}
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
