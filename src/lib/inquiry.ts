import type { QuoteBrand } from './quoteBrand'

export type InquirySource = QuoteBrand | 'forsida' | 'gluggi' | 'bilur' | 'samband' | 'innflutningur'

export const vehicleQuestions = [
  { label: 'Framboð og afhending', text: 'Er bíllinn enn laus? Hvar er hann núna og hvenær gæti ég fengið hann afhentan?' },
  { label: 'Heildarverð', text: 'Hvert er heildarverðið við afhendingu á Íslandi og hvað er innifalið í því?' },
  { label: 'Ástand og saga', text: 'Getið þið sent mér nánari upplýsingar um ástand bílsins, þjónustusögu og fyrri skemmdir, ef einhverjar eru?' },
  { label: 'Skoðun', text: 'Er hægt að skoða bílinn? Ef svo er, hvar og hvenær hentar ykkur?' },
] as const

/** Add or remove just the chosen complete question. Typed lines stay intact. */
export function toggleQuestion(draft: string, question: string): string {
  const lines = draft.split('\n')
  if (lines.includes(question)) return lines.filter(line => line !== question).join('\n')
  return draft + (draft && !draft.endsWith('\n') ? '\n' : '') + question
}

export function inquiryAccepted(response: unknown): boolean {
  return !!response && typeof response === 'object' && 'ok' in response && response.ok === true
}
