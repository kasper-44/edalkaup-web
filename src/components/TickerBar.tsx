import CallLink from '@/components/CallLink'
import NavLink from '@/components/NavLink'
import InventoryIcon from '@/components/InventoryIcon'
import type { TickerFact } from '@/lib/tickerFacts'

/** Keep every action still, in view and reachable once in the tab order. */
export default function TickerBar({ facts, savedCount }: { facts: TickerFact[]; savedCount: number }) {
  return (
    <div className="hidden bg-navy-900 text-white lg:block dark:bg-navy-800">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-8 text-[13px] font-medium">
        <ul className="flex items-center gap-6">
          {facts.map(fact => (
            <li key={fact.id}>
              {fact.phone ? (
                <CallLink placement="header" className="inline-flex h-9 items-center font-bold text-accent-light hover:underline">
                  {fact.text}
                </CallLink>
              ) : fact.href ? (
                <NavLink href={fact.href} className="inline-flex h-9 items-center hover:underline">
                  {fact.text}
                </NavLink>
              ) : <span className="text-slate-200">{fact.text}</span>}
            </li>
          ))}
        </ul>
        <NavLink href="/bilar?saved=1" prefetch={false} className="inline-flex h-9 items-center gap-2 hover:underline">
          <InventoryIcon name="heart" filled={savedCount > 0} className="size-4 text-accent-light" />
          Vistaðir bílar{savedCount > 0 && ' (' + savedCount + ')'}
        </NavLink>
      </div>
    </div>
  )
}
