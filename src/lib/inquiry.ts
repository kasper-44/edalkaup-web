import type { QuoteBrand } from './quoteBrand'

export type InquirySource = QuoteBrand | 'samanburdur' | 'eldri_auglysing' | 'forsida' | 'gluggi' | 'bilur' | 'samband' | 'innflutningur'

export const vehicleQuestions = [
  { label: 'Framboð og afhending', text: 'Er bíllinn enn laus? Hvar er hann núna og hvenær gæti ég fengið hann afhentan?' },
  { label: 'Heildarverð', text: 'Hvert er heildarverðið við afhendingu á Íslandi og hvað er innifalið í því?' },
  { label: 'Ástand og saga', text: 'Getið þið sent mér gögn um ástand bílsins, þjónustusögu og fyrri skemmdir, ef einhverjar eru? Hvaða ábyrgð er eftir og hvað nær hún yfir?' },
  { label: 'Skoðun', text: 'Er hægt að skoða bílinn? Ef svo er, hvar og hvenær hentar ykkur?' },
  { label: 'Sæti og búnaður', text: 'Hve mörg skráð sæti eru í bílnum og hvaða búnaður fylgir honum?' },
  { label: 'Rafhlaða', text: 'Er til mæling á heilsu rafhlöðunnar og hvaða ábyrgð er eftir á henni?' },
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
