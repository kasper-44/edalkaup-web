/**
 * Use only fixed model families as navigation hints. A missing URL is never
 * evidence of a sale, an exact vehicle or its location. Don't print the URL,
 * use it in a message, or look up any non-public row.
 */
export const groups = {
  allir: 'Bílar til sölu',
  rafmagnspallbilar: 'Rafknúnir pallbílar',
  rafmagnsbilar: 'Rafmagnsbílar',
  jeppar: 'Jeppar og SUV',
  pallbilar: 'Pallbílar',
  sendibilar: 'Sendibílar',
}
export type AlternativeGroup = keyof typeof groups
export type AlternativeCard = { slug: string; title: string; image: string; specs: string; price: string }
export function validGroup(key: string): key is AlternativeGroup {
  return Object.hasOwn(groups, key)
}

const families: [RegExp, string, AlternativeGroup][] = [
  [/^gmc-hummer-ev-(?:pickup|pick-up)\b/, 'GMC Hummer EV Pickup', 'rafmagnspallbilar'],
  [/^gmc-sierra-ev\b/, 'GMC Sierra EV', 'rafmagnspallbilar'],
  [/^chevrolet-silverado-ev\b/, 'Chevrolet Silverado EV', 'rafmagnspallbilar'],
  [/^ford-transit\b/, 'Ford Transit', 'sendibilar'],
  [/^maxus-e?deliver\b/, 'Maxus Deliver', 'sendibilar'],
  [/^volvo-xc60\b/, 'Volvo XC60', 'jeppar'],
  [/^volvo-xc90\b/, 'Volvo XC90', 'jeppar'],
  [/^volvo-ex90\b/, 'Volvo EX90', 'rafmagnsbilar'],
  [/^tesla-model-y\b/, 'Tesla Model Y', 'rafmagnsbilar'],
  [/^cadillac-lyriq\b/, 'Cadillac Lyriq', 'rafmagnsbilar'],
  [/^gmc-canyon\b/, 'GMC Canyon', 'pallbilar'],
  [/^gmc-sierra\b/, 'GMC Sierra', 'pallbilar'],
  [/^ford-f-?150\b/, 'Ford F-150', 'pallbilar'],
  [/^ford-expedition\b/, 'Ford Expedition', 'jeppar'],
  [/^ford-explorer\b/, 'Ford Explorer', 'jeppar'],
  [/^toyota-sequoia\b/, 'Toyota Sequoia', 'jeppar'],
  [/^toyota-hilux\b/, 'Toyota Hilux', 'pallbilar'],
  [/^ram-1500\b/, 'Ram 1500', 'pallbilar'],
  [/^land-rover-discovery\b/, 'Land Rover Discovery', 'jeppar'],
]

export function alternativeIntent(path: string): { model: string; group: AlternativeGroup } {
  const slug = path.match(/^\/bilar\/([a-z0-9-]{1,150})-[a-f0-9]{6}\/?$/)?.[1]
  if (slug) {
    const choice = families.find(([pattern]) => pattern.test(slug))
    if (choice) return { model: choice[1], group: choice[2] }
  }
  return { model: '', group: 'allir' }
}

// These are navigation hints, never inventory. Each link, photo, spec and
// price must come from the current public category. A short list is fine.
const electricSUVs = ['Kia EV5', 'Audi Q6 e-tron', 'Volvo EX90', 'Cadillac Vistiq', 'Cadillac Lyriq', 'Tesla Model Y']
const familySUVs = ['Volvo XC90', 'Toyota Sequoia', 'Cadillac Vistiq', 'Volvo EX90', 'Land Rover Discovery', 'Ford Explorer']
const pickups = ['Ford F-150', 'Chevrolet Silverado 1500', 'Toyota Tundra', 'GMC Sierra 1500', 'Ram 1500']

export function sameFamily(car: AlternativeCard, family: string) {
  const name = car.title.replace(/^(?:19|20)\d\d\s+/, '').toLowerCase()
  return Boolean(family && (name + ' ').startsWith(family.toLowerCase() + ' '))
}

export function recommendCards(cars: AlternativeCard[], model: string) {
  const exact = cars.filter(car => sameFamily(car, model))
  if (exact.length) return exact.slice(0, 3)
  // Use comparable model families for these requests. Do not fill a missing
  // Model Y with an electric van, or a Ram 1500 with a heavy-duty chassis.
  const peers = [electricSUVs, familySUVs, pickups].find(list => list.includes(model))
  if (!peers) return []
  const make = model.split(' ')[0]
  const priority = (name: string) => Number(name.startsWith(make + ' '))
  return [...peers].sort((a, b) => priority(b) - priority(a))
    .flatMap(name => cars.filter(car => sameFamily(car, name)).slice(0, 1))
    .slice(0, 3)
}
