'use client'

import { useRef, useState } from 'react'
import { searchVehicleDescription, type VehicleParagraph } from '@/lib/vehicleDescription'
import { goToInquiry } from '@/lib/goToInquiry'

type Match = (word: string) => boolean

function markedText(value: string, highlight?: Match) {
  if (!highlight) return value
  return value.split(/(\s+)/).map((word, index) => index % 2 === 0 && highlight(word)
    ? <mark key={index} className="rounded-sm bg-accent-light/60 font-semibold text-inherit dark:bg-accent/35">{word}</mark>
    : word)
}

function ParagraphBody({ lines, highlight }: { lines: string[]; highlight?: Match }) {
  // A paragraph can start or end with a caveat outside of the bullet list.
  const groups: { bullets: boolean; lines: string[] }[] = []
  for (const line of lines) {
    const bullets = /^[•●]\s*/.test(line)
    let group = groups.at(-1)
    if (!group || group.bullets !== bullets) {
      group = { bullets, lines: [] }
      groups.push(group)
    }
    group.lines.push(line)
  }
  return (
    <div className="space-y-2 leading-relaxed text-gray-700 dark:text-slate-300">
      {groups.map((group, index) => group.bullets
        ? <ul key={index} className="list-disc space-y-1.5 pl-5 marker:text-accent-dark dark:marker:text-accent">
            {group.lines.map((line, i) => <li key={i}>{markedText(line.replace(/^[•●]\s*/, ''), highlight)}</li>)}
          </ul>
        : <p key={index} className="whitespace-pre-wrap">{markedText(group.lines.join('\n'), highlight)}</p>)}
    </div>
  )
}

export default function VehicleDescription({ paragraphs }: { paragraphs: VehicleParagraph[] }) {
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const searchable = paragraphs.length >= 3 && paragraphs.some(p => p.heading) &&
    paragraphs.reduce((size, p) => size + p.lines.join(' ').length, 0) > 650
  const { matches, highlight } = searchVehicleDescription(paragraphs, query)
  const searching = query.trim() !== ''
  const firstTopic = paragraphs.find(p => p.heading)
  return (
    <section id="lysing" aria-labelledby="lysing-heading" className="min-w-0 [overflow-wrap:anywhere]">
      <h2 id="lysing-heading" className="mb-4 text-2xl font-semibold tracking-tight">Lýsing og búnaður</h2>
      {searchable && (
        <div className="mb-5">
          <div className="flex items-center gap-2 rounded-lg border border-black/20 bg-white px-3 focus-within:border-accent-dark dark:border-white/25 dark:bg-navy-800 dark:focus-within:border-accent">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="h-5 w-5 shrink-0"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
            <input ref={search} type="search" aria-label="Leita í lýsingu og búnaði" maxLength={100} placeholder="Leita í lýsingu og búnaði" className="min-h-12 min-w-0 flex-1 bg-transparent text-base [&::-webkit-search-cancel-button]:hidden" value={query} onChange={e => setQuery(e.target.value)} />
            {query && <button type="button" className="min-h-11 px-1 text-sm font-semibold" onClick={() => { setQuery(''); search.current?.focus() }}>Hreinsa</button>}
          </div>
          <p role="status" className="mt-2 text-sm text-gray-600 dark:text-slate-300">
            {searching && (matches.length
              ? `Kaflar sem passa við leitina: ${matches.length} af ${paragraphs.length}`
              : <>Ekkert fannst í lýsingunni. <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href="#fyrirspurn"
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  goToInquiry()
                }}>Spyrja um búnað</a></>)}
          </p>
        </div>
      )}
      <div className="space-y-4">
        {matches.map((paragraph, index) => {
          const { heading, lines } = paragraph
          const body = <ParagraphBody lines={lines} highlight={highlight} />
          if (!heading) return <div key={index}>{body}</div>
          if (!searchable || searching) {
            return <div key={index}><h3 className="mb-2 font-semibold">{markedText(heading, highlight)}</h3>{body}</div>
          }
          return (
            <details key={index} open={paragraph === firstTopic} className="group border-b border-black/10 pb-3 dark:border-white/15">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {heading}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
              </summary>
              <div className="pt-2 pb-3">{body}</div>
            </details>
          )
        })}
      </div>
    </section>
  )
}
