import { transliterateIcelandic } from '@/lib/carPath'
import { listingCopy } from '@/lib/listingCopy'

export interface VehicleParagraph {
  heading: string | null
  lines: string[]
}

// Keep the dealer's order, qualifications and wording. Only a short,
// standalone first line before more text can become a section heading.
export function vehicleParagraphs(raw: unknown): VehicleParagraph[] {
  const copy = listingCopy(raw)
  if (!copy) return []
  return copy.split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph) => {
    const lines = paragraph.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    const first = lines[0] || ''
    const hasHeading = lines.length > 1 && first.length <= 72 &&
      /^\p{L}[^.!:]*:?$/u.test(first)
    return { heading: hasHeading ? first : null, lines: hasHeading ? lines.slice(1) : lines }
  })
}

// Quote complete, labelled history bullets only from the seller's existing
// factual lists. Leave prose, optional equipment and separate caveats intact
// in the full description. No status, dates or values are inferred.
export function historyBullets(paragraphs: VehicleParagraph[]) {
  const facts = new Set<string>()
  for (const { heading, lines } of paragraphs) {
    if (!heading || !/^(?:helstu atriði|tæknilýsing(?: \([^()]+\))?|búnaður|skráning og skoðun|þjónustusaga):?$/iu.test(heading)) continue
    if (!lines.every(line => /^[•●]/.test(line))) continue
    for (const line of lines) {
      const text = line.replace(/^[•●]\s*/, '')
      if (/^(?:fyrst skráður|fyrsta skráning|næsta skoðun|síðasta skoðun|síðasta þjónusta|þjónustubók|þjónustusaga)(?:[:\s]|$)/iu.test(text)) facts.add(text)
    }
  }
  return [...facts]
}

function simplify(value: string) {
  return transliterateIcelandic(value).toLowerCase()
}

// Show the entire paragraph so a feature and its caveat stay together.
// Highlight matching words in the original copy, preserving accents.
export function searchVehicleDescription(paragraphs: VehicleParagraph[], query: string) {
  const words = simplify(query).trim().split(/\s+/).filter(Boolean)
  const matches = words.length ? paragraphs.filter(({ heading, lines }) => {
    const text = simplify([heading, ...lines].join(' '))
    return words.every(word => text.includes(word))
  }) : paragraphs
  function highlight(value: string) {
    const token = simplify(value)
    return words.some(word => token.includes(word))
  }
  return { matches, highlight: words.length ? highlight : undefined }
}
