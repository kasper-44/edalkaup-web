/**
 * Examples of cars we can look for. These must stay separate from live inventory,
 * trade prices, VINs and suppliers. A search target is never a confirmed offer.
 */
export const orderExamples = [
  {
    slug: 'kia-ev9',
    name: 'Kia EV9',
    trim: 'Land AWD',
    year: 2024,
    colour: 'Grár',
    km: 52137,
    target: 9490000,
    ref: 'K9-24',
    photo: {
      name: 'Kia EV9 Land AWD Plus, árgerð 2025, rauður',
      width: 2695, height: 1691,
      source: 'https://commons.wikimedia.org/wiki/File:2025_Kia_EV9_Land_AWD_Plus_Pkg_in_Flare_Red,_front_left,_2025-04-18.jpg',
    },
  },
  {
    slug: 'hyundai-ioniq-9',
    name: 'Hyundai IONIQ 9',
    trim: 'Preferred AWD',
    year: 2026,
    colour: 'Svartur',
    km: 35315,
    target: 10390000,
    ref: 'H9-26',
    photo: {
      name: 'Hyundai IONIQ 9 Preferred AWD+ Ultimate Calligraphy, árgerð 2026, grágrænn',
      width: 5092, height: 2861,
      source: 'https://commons.wikimedia.org/wiki/File:2026_Hyundai_IONIQ_9_Preferred_AWD%2B_Ultimate_Calligraphy_Package_in_Celadon_Grey,_front_right,_2025-09-07.jpg',
    },
  },
] as const

export type OrderExample = typeof orderExamples[number]

export const examplePath = (car: OrderExample) => '/serpontun/' + car.slug
export const examplePhoto = (car: OrderExample) => '/images/serpontun/' + car.slug + '.jpg'
export const orderTitle = (car: OrderExample) => [car.name, car.trim, car.year].join(' ')

// Retire the dated budgets by default. Keep the shareable model enquiries working.
export function currentOrderExamples(now = Date.now()) {
  return now >= Date.UTC(2026, 11, 21) && now < Date.UTC(2027, 0, 1)
}

// Only match the two named models. Never carry the visitor's raw search into a lead.
export function findOrderExample(query: string, make = '') {
  const brand = make.trim().toLowerCase()
  const q = query.toLowerCase().replace(/[\s‐‑–-]+/g, '')
  if ((!brand || brand === 'kia') && /^(kia)?ev9(land)?(awd)?$/.test(q)) return orderExamples[0]
  if ((!brand || brand === 'hyundai') && /^(hyundai)?ioniq9(preferred)?(awd)?$/.test(q)) return orderExamples[1]
}
