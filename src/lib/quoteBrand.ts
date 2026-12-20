export const quoteBrands = {
  edaldekk: {
    name: 'Eðaldekk',
    item: 'dekk',
    home: 'https://www.edaldekk.is',
    origins: ['https://www.edaldekk.is', 'https://edaldekk.is'],
    prompt: 'Hvaða stærð, tegund og fjölda dekkja þarftu?',
  },
  edalpartar: {
    name: 'Eðalpartar',
    item: 'varahluti',
    home: 'https://edalpartar.is',
    origins: ['https://edalpartar.is', 'https://www.edalpartar.is'],
    prompt: 'Hvaða varahlut vantar þig? Tilgreindu gerð bíls, árgerð og útfærslu.',
  },
} as const

export type QuoteBrand = keyof typeof quoteBrands

export function isQuoteBrand(value: unknown): value is QuoteBrand {
  return value === 'edaldekk' || value === 'edalpartar'
}

/** Only accept a plain-text draft from the corresponding shop. Never a send command. */
export function readQuoteDraft(brand: QuoteBrand, origin: string, data: unknown): string | null {
  if (!quoteBrands[brand].origins.some(allowed => allowed === origin)) return null
  if (!data || typeof data !== 'object' ||
      !('type' in data) || data.type !== 'quote:review' ||
      !('brand' in data) || data.brand !== brand ||
      !('message' in data) || typeof data.message !== 'string') return null
  const draft = data.message.trim()
  return draft.length > 0 && draft.length <= 4000 ? draft : null
}
