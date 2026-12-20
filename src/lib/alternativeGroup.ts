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

export function recommendCards(cars: AlternativeCard[], model: string) {
  const sameModel = (c: AlternativeCard) => Boolean(model && c.title.toLowerCase().includes(model.toLowerCase()))
  return [...cars].sort((a, b) => Number(sameModel(b)) - Number(sameModel(a))).slice(0, 3)
}
