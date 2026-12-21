import type { Car } from '@/data/cars'
import { formatIskNumber } from '@/lib/formatIsk'

export const EMPTY_FILTERS = {
  q: '', make: '', model: '', bodyType: '', fuel: '', drivetrain: '', minSeats: '', exactSeats: '',
  minPrice: '', maxPrice: '', includeVat: '',
  minYear: '', maxYear: '', maxMileage: '',
}
export type InventoryFilters = typeof EMPTY_FILTERS
export type InventorySort = 'newest' | 'price-low' | 'price-high' | 'year' | 'mileage'
export const SORTS: InventorySort[] = ['newest', 'price-low', 'price-high', 'year', 'mileage']

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ð/g, 'd').replace(/þ/g, 'th')
}

/** Slug for /bilar/framleidandi/[brand]. Shared by the page, the homepage links, and the sitemap. */
export function brandSlug(make: string): string {
  return normalizeSearch(make).replace(/\s+/g, '-')
}

export function carsForBrand<T extends { make: string }>(cars: T[], brand: string): T[] {
  return cars.filter((car) => brandSlug(car.make) === brand)
}

/** One path per make, in first-seen order. Makes with no public car are absent. */
export function brandPaths(makes: string[]): string[] {
  return [...new Set(makes.map((make) => `/bilar/framleidandi/${brandSlug(make)}`))]
}
export function fuelLabel(value: string): string {
  const fuel = normalizeSearch(value)
  if (/plug|phev|tengil/.test(fuel)) return 'Tengiltvinn'
  if (/hybrid|tvinn/.test(fuel) || (/electric|rafmagn/.test(fuel) && /gas|petrol|bensin|diesel|dis[ei]l/.test(fuel))) return 'Tvinn'
  if (/electric|rafmagn|^ev$/.test(fuel)) return 'Rafmagn'
  if (/diesel|dis[ei]l/.test(fuel)) return 'Dísil'
  if (/gas|petrol|bensin/.test(fuel)) return 'Bensín'
  return value || 'Ótilgreint'
}

// Source listings mix Icelandic and North American names. Keep the original
// fields for specifications, but group equivalent entries in the finder.
export function bodyLabel(value: string): string {
  const body = normalizeSearch(value).trim()
  if (/^(pick[- ]?up( truck)?|pallbill)$/.test(body)) return 'Pallbíll'
  if (/^(van|commercial van|sendibill)$/.test(body)) return 'Sendibíll'
  if (/^(suv|jeppi|jeppar)$/.test(body)) return 'Jeppi / SUV'
  return value
}

export function driveKey(value: string): string {
  const drive = normalizeSearch(value).replace(/[ -]/g, '')
  if (/^(4[x×]4|e?4wd|awd|allwheeldrive|fourwheeldrive|fjorhjoladrif)$/.test(drive)) return '4x4'
  if (/^(fwd|frontwheeldrive|framhjoladrif|framdrif)$/.test(drive)) return 'fwd'
  if (/^(rwd|rearwheeldrive|afturhjoladrif|afturdrif)$/.test(drive)) return 'rwd'
  return value
}

export function driveLabel(value: string): string {
  switch (driveKey(value)) {
    case '4x4': return 'Fjórhjóladrif'
    case 'fwd': return 'Framhjóladrif'
    case 'rwd': return 'Afturhjóladrif'
    default: return value
  }
}

export function carCount(count: number, accusative = false): string {
  const singular = count % 10 === 1 && count % 100 !== 11
  if (accusative) return count + (singular ? ' bíl' : ' bíla')
  return count + (singular ? ' bíll' : ' bílar')
}

/** Accept pasted ISK/km amounts with local grouping, never exponents or negatives. */
export function wholeNumber(value: string): string {
  const input = value.trim().replace(/\s*(kr\.?|km)$/i, '')
  if (!/^(?:\d{1,12}|\d{1,3}(?:[.\s]\d{3}){1,3})$/.test(input)) return ''
  return String(Number(input.replace(/[.\s]/g, '')))
}

export function parseInventoryFilters(params: Record<string, string | string[] | undefined>): InventoryFilters {
  const filters = { ...EMPTY_FILTERS }
  for (const key of Object.keys(filters) as (keyof InventoryFilters)[]) {
    const value = params[key]
    if (typeof value !== 'string') continue
    if (['minPrice', 'maxPrice', 'minYear', 'maxYear', 'maxMileage', 'minSeats'].includes(key)) {
      filters[key] = wholeNumber(value)
    } else if (key === 'includeVat' || key === 'exactSeats') filters[key] = value === '1' ? '1' : ''
    else if (key === 'bodyType') filters[key] = bodyLabel(value.slice(0, 100))
    else if (key === 'drivetrain') filters[key] = driveKey(value.slice(0, 100))
    else filters[key] = value.slice(0, 100)
  }
  if (!filters.minSeats) filters.exactSeats = ''
  return filters
}

const fuelTerms: Record<string, string> = {
  Rafmagn: 'electric rafmagnsbíll rafmagnsbílar',
  Dísil: 'diesel dísel',
  Bensín: 'gasoline petrol',
  Tengiltvinn: 'plug-in hybrid phev tengiltvinnbíll',
  Tvinn: 'hybrid tvinnbíll',
}
const bodyTerms: Record<string, string> = {
  'Pallbíll': 'pickup pallbílar',
  'Sendibíll': 'van sendibílar',
  'Jeppi / SUV': 'jeppar',
  'Fjölnotabíll': 'fjölnotabílar',
}

function searchTerms(value: string): string[] {
  return normalizeSearch(value)
    .replace(/æ/g, 'ae')
    .replace(/(\d+)[\s-]*(?:saeta|saeti|manna)\b/g, '$1saeta')
    .replace(/4\s*[×x]\s*4/g, '4x4')
    // Keep model numbers together. "EV 9" otherwise finds every EV with a 9
    // anywhere in the ad. Seat counts like "EV 7 sæta" are already grouped.
    .replace(/\b(ev|ioniq)[\s‐‑–-]+([1-9])\b/g, '$1$2')
    .replace(/\bex[\s‐‑–-]+([3469]0)\b/g, 'ex$1')
    .replace(/[-‐‑–]/g, '').split(/\s+/).filter(Boolean)
}

// The homepage searches a compact public projection. It has no mileage filter.
type SearchCar = Pick<Car,
  'title' | 'make' | 'model' | 'trim' | 'year' | 'exteriorColor' | 'bodyType' | 'fuelType' |
  'transmission' | 'drivetrain' | 'seats' | 'price' | 'vatLabel'
> & Partial<Pick<Car, 'mileage'>>

function matchesSearch(car: SearchCar, terms: string[]): boolean {
  if (!terms.length) return true
  const body = bodyLabel(car.bodyType)
  const fuel = fuelLabel(car.fuelType)
  const drive = driveKey(car.drivetrain)
  const haystack = searchTerms([
    car.title, car.make, car.model, car.trim, car.year, car.exteriorColor,
    body, bodyTerms[body], fuel, fuelTerms[fuel], car.transmission,
    car.drivetrain, drive, driveLabel(drive),
    car.seats > 0 ? `${car.seats}sæta` : '',
  ].join(' ')).join(' ')
  // "EV" is also a substring of Chevrolet. Use the actual fuel for EV queries.
  return terms.every(term => {
    if (/^(ev|electric|rafmagn|rafmagnsbil(?:l|ar)?)$/.test(term)) return fuel === 'Rafmagn'
    if (term === 'awd' || term === '4wd') return drive === '4x4' || haystack.includes(term)
    return haystack.includes(term)
  })
}

/**
 * Filtering and sorting by this estimate is opt-in. The general rate is 24% per art. 14,
 * https://www.althingi.is/lagas/nuna/1988050.html. The tax basis can differ
 * for used cars (art. 10), so never infer it from a body type or a hidden flag.
 */
export function estimatedVatTotal(car: Pick<Car, 'price' | 'vatLabel'>): number | null {
  return car.vatLabel === '+ VSK' && Number.isSafeInteger(car.price) && car.price > 0 ? Math.round(car.price * 124 / 100) : null
}

function budgetPrice(car: SearchCar, includeVat: boolean) {
  return includeVat ? (estimatedVatTotal(car) ?? car.price) : car.price
}

export function filterCars<T extends SearchCar>(cars: T[], filters: InventoryFilters): T[] {
  const terms = searchTerms(filters.q)
  return cars.filter((car) => {
    if (!matchesSearch(car, terms)) return false
    if (filters.make && car.make !== filters.make) return false
    if (filters.model && car.model !== filters.model) return false
    if (filters.bodyType && bodyLabel(car.bodyType) !== bodyLabel(filters.bodyType)) return false
    if (filters.fuel && fuelLabel(car.fuelType) !== filters.fuel) return false
    if (filters.drivetrain && driveKey(car.drivetrain) !== driveKey(filters.drivetrain)) return false
    if (filters.minSeats && (!car.seats || car.seats < Number(filters.minSeats))) return false
    if (filters.exactSeats === '1' && filters.minSeats && car.seats !== Number(filters.minSeats)) return false
    // Unknown prices and mileage must not masquerade as cheap or low-mileage cars.
    const price = budgetPrice(car, filters.includeVat === '1')
    if ((filters.minPrice || filters.maxPrice) && !(price > 0)) return false
    if (filters.minPrice && price < Number(filters.minPrice)) return false
    if (filters.maxPrice && price > Number(filters.maxPrice)) return false
    if (filters.minYear && car.year < Number(filters.minYear)) return false
    if (filters.maxYear && car.year > Number(filters.maxYear)) return false
    if (filters.maxMileage && (car.mileage == null || car.mileage > Number(filters.maxMileage))) return false
    return true
  })
}
export function sortCars(cars: Car[], sort: InventorySort, includeVat = false): Car[] {
  return [...cars].sort((a, b) => {
    if (sort === 'price-low' || sort === 'price-high') {
      if (!(a.price > 0)) return b.price > 0 ? 1 : 0
      if (!(b.price > 0)) return -1
      const difference = budgetPrice(a, includeVat) - budgetPrice(b, includeVat)
      return sort === 'price-low' ? difference : -difference
    }
    if (sort === 'year') return b.year - a.year
    if (sort === 'mileage') return (a.mileage ?? Infinity) - (b.mileage ?? Infinity)
    return 0 // The server supplies the authoritative listing order.
  })
}
export const INVENTORY_CATEGORIES = [
  { slug: 'rafmagnspallbilar', title: 'EV pallbílar til sölu á Íslandi', short: 'EV pallbílar', description: 'EV pallbílar til sölu hjá Eðalkaup. Skoðaðu verð, myndir, rafhlöðu, drægni og dráttargetu í auglýsingum rafmagnspallbílanna okkar.', intro: 'Skoðaðu rafmagnspallbíla til sölu. Berðu saman útfærslur og skoðaðu upplýsingar um rafhlöðu, hleðslu og dráttargetu þar sem þær liggja fyrir.', matches: (car: Car) => fuelLabel(car.fuelType) === 'Rafmagn' && /pick.?up|pall/i.test(car.bodyType) },
  { slug: 'rafmagnsbilar', title: 'Rafmagnsbílar til sölu', short: 'Rafmagnsbílar', description: 'Skoðaðu rafmagnsbíla til sölu hjá Eðalkaup. Berðu saman verð, árgerð og akstur og kynntu þér rafhlöðu og drægni á síðu hvers bíls.', intro: 'Berðu saman rafmagnsbílana okkar og skoðaðu upplýsingar um rafhlöðu, drægni og hleðslu þar sem þær liggja fyrir.', matches: (car: Car) => fuelLabel(car.fuelType) === 'Rafmagn' },
  { slug: 'jeppar', title: 'Jeppar og SUV til sölu', short: 'Jeppar og SUV', description: 'Jeppar og SUV til sölu hjá Eðalkaup. Skoðaðu myndir, akstur, verð og búnað og finndu bíl sem hentar þínum þörfum.', intro: 'Skoðaðu jeppa og SUV fyrir fjölskylduna, ferðalög eða daglegan akstur. Upplýsingar um drif, sætafjölda og búnað fylgja hverri auglýsingu eftir því sem þær liggja fyrir.', matches: (car: Car) => /suv|jeppi|jeppar/i.test(car.bodyType) },
  { slug: 'pallbilar', title: 'Pallbílar til sölu á Íslandi', short: 'Pallbílar', description: 'Skoðaðu pallbíla til sölu hjá Eðalkaup. Berðu saman árgerð, verð og akstur og skoðaðu upplýsingar um dráttargetu og búnað.', intro: 'Finndu pallbíl fyrir vinnu eða ferðalög. Skoðaðu dráttargetu, drif og búnað í auglýsingunni og hafðu samband til að staðfesta að bíllinn henti verkefninu.', matches: (car: Car) => /pick.?up|pall/i.test(car.bodyType) },
  { slug: 'sendibilar', title: 'Sendibílar til sölu', short: 'Sendibílar', description: 'Sendibílar til sölu hjá Eðalkaup. Skoðaðu verð, akstur, árgerð og gerðir fyrir reksturinn þinn.', intro: 'Skoðaðu sendibíla fyrir reksturinn. Berðu saman gerðir, akstur og eldsneyti og athugaðu sérstaklega hvort verð sé með eða án virðisaukaskatts.', matches: (car: Car) => /van|sendibil|sendibíl/i.test(car.bodyType) },
]

/** Removable filters use the same values as the result list and shared URL. */
export function activeInventoryFilters(filters: InventoryFilters): { key: keyof InventoryFilters; label: string }[] {
  const labels: Record<keyof InventoryFilters, (value: string) => string> = {
    q: (value) => `Leit: ${value}`,
    make: (value) => `Framleiðandi: ${value}`,
    model: (value) => `Gerð: ${value}`,
    bodyType: (value) => `Tegund: ${bodyLabel(value)}`,
    fuel: (value) => `Eldsneyti: ${value}`,
    drivetrain: (value) => `Drif: ${driveLabel(value)}`,
    minSeats: (value) => filters.exactSeats ? `Nákvæmlega ${value} sæti` : `${value}+ sæti`,
    exactSeats: () => '', // Part of the seat label above.
    includeVat: () => 'Áætlaður 24% VSK á verð merkt „+ VSK“',
    minPrice: (value) => `Verð frá ${formatIskNumber(Number(value))} kr.`,
    maxPrice: (value) => `Verð til ${formatIskNumber(Number(value))} kr.`,
    minYear: (value) => `Árgerð frá ${value}`,
    maxYear: (value) => `Árgerð til ${value}`,
    maxMileage: (value) => `Akstur til ${formatIskNumber(Number(value))} km`,
  }
  return (Object.keys(filters) as (keyof InventoryFilters)[])
    .filter((key) => key !== 'exactSeats' && filters[key] !== '')
    .map((key) => ({ key, label: labels[key](filters[key]) }))
}
