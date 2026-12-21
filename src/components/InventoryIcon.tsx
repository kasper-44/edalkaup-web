const paths = {
  phone: 'M4 3h4l2 5-3 2a17 17 0 0 0 7 7l2-3 5 2v4a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1Z',
  down: 'm6 9 6 6 6-6',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  moon: 'M20 15.4A9 9 0 0 1 8.6 4 9 9 0 1 0 20 15.4Z',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  seats: 'M8 7V3h4v4zM6 9H4v5l2 5h13v-3H9L6 9Zm2 10v2m8-2v2',
  drive: 'M4 3h3v5H4zM17 3h3v5h-3zM4 16h3v5H4zM17 16h3v5h-3zM7 5.5h10m-10 13h10M12 5.5v13',
  search: 'M17 10a7 7 0 1 1 -14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  heart: 'M12 21 3.7 12.5C-1 7.3 5.9-.5 12 5.6 18.1-.5 25 7.3 20.3 12.5Z',
  compare: 'M3 5h7v14H3zM14 5h7v14h-7z',
  list: 'M3 6h3v3H3zM10 7.5h11M3 15h3v3H3zM10 16.5h11',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  check: 'm5 12 4 4L19 6',
  filter: 'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1 -8 0 4 4 0 1 1 8 0Z',
  close: 'm6 6 12 12M18 6 6 18',
  copy: 'M8 8h12v13H8zM4 15V3h11',
}

export default function InventoryIcon({ name, filled = false, className = 'size-[1.1rem]' }: {
  name: keyof typeof paths
  filled?: boolean
  className?: string
}) {
  return (
    <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} fill={filled ? 'currentColor' : 'none'} strokeLinecap="round" strokeLinejoin="round" className={className} focusable="false" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
