'use client'

import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import InventoryIcon from '@/components/InventoryIcon'
import { illustration, photoCaption } from '@/lib/illustration'

const mainSizes = '(min-width: 1280px) 720px, (min-width: 1024px) 57vw, 100vw'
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
  onClick: React.MouseEventHandler<HTMLButtonElement>
  onReady: (image: HTMLImageElement) => void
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
          onLoad={event => {
            if (retry.current && document.activeElement === retry.current) photoButton.current?.focus({ preventScroll: true })
            setState('ready')
            onReady(event.currentTarget)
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

export default function CarGallery({ images, alt, overlay, colour }: {
  images: string[]
  alt: string
  overlay?: ReactNode
  colour?: string | null
}) {
  const [selected, setSelected] = useState(0)
  const [loaded, setLoaded] = useState<number | null>(null)
  const [viewer, setViewer] = useState<number | null>(null)
  const [overview, setOverview] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [aspect, setAspect] = useState(0)
  const zoomed = zoom > 1
  const origin = useRef({ x: 0, y: 0, dx: 0, dy: 0 })
  const pinch = useRef<{ distance: number; scale: number } | null>(null)
  const currentTile = useRef<HTMLButtonElement>(null)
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
  const sample = illustration(images[current])
  const caption = photoCaption(images[current])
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
    // Reopen the grid at the current photo. Scroll only the grid itself.
    const tile = currentTile.current
    const grid = tile?.offsetParent
    if (tile && grid) grid.scrollTop = tile.offsetTop - (grid.clientHeight - tile.offsetHeight) / 2
    const target = tile ?? closeButton.current
    target?.focus({ preventScroll: true })
  }, [open, overview])

  useLayoutEffect(() => {
    const viewport = stage.current
    if (!viewport || zoom === 1) return
    const { x, y, dx, dy } = origin.current
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2 + x * zoom - dx
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2 + y * zoom - dy
  }, [zoom, aspect])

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
    setZoom(1)
    setViewer(current)
  }

  function choose(index: number) {
    setZoom(1)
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

  function ready(index: number) {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    setLoaded(connection?.saveData || connection?.effectiveType?.includes('2g') ? null : index)
  }

  // Keep the tapped detail (or the midpoint of a pinch) beneath the fingers.
  function focusPoint(x: number, y: number) {
    const viewport = stage.current
    if (!viewport) return
    const rect = viewport.getBoundingClientRect()
    const dx = x - rect.left - rect.width / 2
    const dy = y - rect.top - rect.height / 2
    origin.current = {
      x: (dx + viewport.scrollLeft - (viewport.scrollWidth - viewport.clientWidth) / 2) / zoom,
      y: (dy + viewport.scrollTop - (viewport.scrollHeight - viewport.clientHeight) / 2) / zoom,
      dx, dy,
    }
  }

  function toggleZoom(event?: React.MouseEvent) {
    if (event?.detail) focusPoint(event.clientX, event.clientY)
    else origin.current = { x: 0, y: 0, dx: 0, dy: 0 }
    setZoom(zoomed ? 1 : 2)
  }

  function startGesture(event: React.TouchEvent) {
    const touch = event.touches[0]
    pinch.current = null
    if (event.currentTarget === stage.current && event.touches.length === 2) {
      const second = event.touches[1]
      focusPoint((touch.clientX + second.clientX) / 2, (touch.clientY + second.clientY) / 2)
      pinch.current = { distance: Math.hypot(touch.clientX - second.clientX, touch.clientY - second.clientY), scale: zoom }
    }
    swipe.current = !zoomed && event.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1
      ? { x: touch.clientX, y: touch.clientY } : null
  }

  function pinchZoom(event: React.TouchEvent) {
    const start = pinch.current
    if (!start?.distance || event.touches.length !== 2) return
    const first = event.touches[0]
    const second = event.touches[1]
    const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
    setZoom(Math.max(1, Math.min(2, start.scale * distance / start.distance)))
  }

  function endSwipe(event: React.TouchEvent) {
    pinch.current = null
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

  const touch = { onTouchStart: startGesture, onTouchEnd: endSwipe, onTouchCancel: () => { swipe.current = null; pinch.current = null } }
  const adjacent = many && !overview && loaded === current ? [...new Set([next, previous])] : []
  return (
    <div role="region" aria-label={`Myndasafn, ${alt}`} onKeyDown={keys}>
      {adjacent.map(index => (
        <Image key={index} src={images[index]} alt="" width={1} height={1} sizes={open ? '100vw' : mainSizes} loading="eager" fetchPriority="low" aria-hidden="true" className="pointer-events-none absolute size-px opacity-0" />
      ))}
      <div ref={frame} {...touch} className="showroom-gallery relative aspect-[16/10] touch-pan-y touch-pinch-zoom overflow-hidden bg-gray-100 lg:rounded-xl dark:bg-navy-800">
        {overlay}
        <Photo
          key={selected} src={images[selected]} alt={photoCaption(images[selected])?.title ?? `${alt} — mynd ${selected + 1}`} sizes={mainSizes}
          label={`Stækka mynd ${selected + 1} af ${count}: ${alt}`}
          initial={selected === 0} onClick={() => showGrid(false)}
          onReady={() => ready(selected)}
        />
        {illustration(images[selected]) && (
          <span className="pointer-events-none absolute bottom-2 left-3 max-w-[calc(100%-1.5rem)] rounded bg-navy-900/90 px-2.5 py-1.5 text-xs font-medium text-white">
            Sýnismynd · {colour ? 'Auglýstur bíll er ' + colour : 'annar bíll'}
          </span>
        )}
      </div>
      {many && (
        <div className="showroom-photo-controls">
          <button type="button" aria-haspopup="dialog" onClick={() => showGrid(true)}>
            <InventoryIcon name="grid" className="size-4" /> Allar myndir <span>{selected + 1}/{count}</span>
          </button>
          <span aria-hidden="true" className="mr-2.5 ml-4 grow overflow-hidden rounded bg-white/20">
            <span className="block h-0.5 bg-accent" style={{ width: `${(selected + 1) / count * 100}%` }} />
          </span>
          <button type="button" aria-label="Fyrri mynd" onClick={() => choose(previous)}><Chevron direction="left" /></button>
          <button type="button" aria-label="Næsta mynd" onClick={() => choose(next)}><Chevron direction="right" /></button>
          <span className="sr-only" role="status">Mynd {selected + 1} af {count} {photoCaption(images[selected])?.label}</span>
        </div>
      )}

      {many && (
        <div ref={rail} role="group" aria-label="Velja mynd" className="relative flex gap-1.5 overflow-x-auto overscroll-x-contain bg-[#09131d] px-2 pb-2 lg:mt-2 lg:gap-2 lg:bg-transparent lg:px-0 lg:py-1">
          {images.map((image, index) => (
            <button
              key={index} type="button" aria-label={[`Sýna mynd ${index + 1}`, photoCaption(image)?.label].filter(Boolean).join(' · ')} aria-pressed={index === selected}
              ref={index === selected ? selectedThumb : undefined} tabIndex={index === selected ? 0 : -1} onClick={() => choose(index)}
              className="relative h-14 w-[5.25rem] shrink-0 overflow-hidden rounded-lg border-2 border-transparent focus-visible:-outline-offset-4 aria-pressed:border-accent lg:h-16 lg:w-24"
            >
              <Image src={image} alt="" width={96} height={64} fetchPriority="low" className="size-full object-cover" />
              {photoCaption(image)?.label && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent pt-2 pb-0.5 text-[11px] font-semibold leading-tight text-white">
                  {photoCaption(image)?.label}
                </span>
              )}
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
          setZoom(1)
          setOverview(false)
        }}
        className="m-auto h-dvh max-h-dvh w-screen max-w-none overscroll-contain border-0 bg-navy-900 p-0 text-white backdrop:bg-black/90"
      >
        {open && (
          <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="flex min-h-14 shrink-0 items-center justify-between gap-2 px-3">
              <p className="min-w-0 truncate text-sm font-medium">
                {overview || !caption ? alt : (sample ? 'Sýnismynd · ' : '') + caption.title}
              </p>
              <button type="button" className={viewerAction} ref={closeButton} onClick={() => dialog.current?.close()}>
                Loka <InventoryIcon name="close" className="size-6" />
              </button>
            </div>
            {overview ? (
              <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-5">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                  {images.map((image, index) => (
                    <button
                      key={index} type="button" aria-label={`Skoða mynd ${index + 1} af ${count}`} aria-pressed={index === current}
                      ref={index === current ? currentTile : undefined} onClick={() => choose(index)}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg border-2 border-transparent bg-navy-800 focus-visible:outline-white aria-pressed:border-accent"
                    >
                      <OverviewPhoto src={image} />
                      <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/80 px-2 py-1 text-xs font-medium">
                        {index + 1}{illustration(image) && ' · Sýnismynd'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div ref={stage} {...touch} onTouchMove={pinchZoom}
                className={`min-h-0 flex-1 overscroll-contain [container-type:size] ${zoomed ? 'touch-pan-x touch-pan-y overflow-auto' : 'touch-none overflow-hidden'}`}>
                {/* Scale the contained photo, leaving no scrollable space beyond its edges. */}
                <div className="relative size-full min-h-full min-w-full bg-navy-900 transition-none"
                  style={zoomed && aspect ? {
                    width: `min(${zoom * 100}cqw, ${zoom * 100 * aspect}cqh)`,
                    height: `min(${zoom * 100}cqh, ${zoom * 100 / aspect}cqw)`,
                  } : undefined}>
                  <Photo
                    key={current} src={images[current]} alt={caption?.title ?? `${alt} — mynd ${current + 1}`}
                    label={`${zoomed ? 'Minnka' : 'Stækka'} mynd ${current + 1} af ${count}: ${alt}`}
                    sizes={zoomed ? '200vw' : '100vw'} zoomed={zoomed} onClick={toggleZoom}
                    onReady={image => {
                      setAspect(image.naturalWidth / image.naturalHeight)
                      ready(current)
                    }}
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
              {!overview && <button type="button" className={viewerAction} onClick={() => toggleZoom()}>{zoomed ? '1×' : '2×'}</button>}
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}

// Reuse the gallery's first image at the same responsive URL. A tiny portrait
// is hard to recognise in a landscape slot, so leave the title room instead.
export function InquiryPhoto({ src }: { src: string }) {
  const [unusable, setUnusable] = useState(false)
  if (unusable) return null
  return (
    <span className="inquiry-photo">
      <Image src={src} alt="" fill sizes={mainSizes} loading="lazy" fetchPriority="low"
        onLoad={({ currentTarget: image }) => {
          if (image.naturalWidth < image.naturalHeight) setUnusable(true)
        }}
        onError={() => setUnusable(true)} />
      {illustration(src) && (
        <span className="absolute inset-x-0 bottom-0 bg-navy-900/90 text-center text-[11px] font-medium leading-4 text-white">
          Sýnismynd
        </span>
      )}
    </span>
  )
}
