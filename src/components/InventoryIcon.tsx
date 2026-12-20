const paths = {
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
