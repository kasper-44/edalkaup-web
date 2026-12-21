import CallLink from '@/components/CallLink'
import NavLink from '@/components/NavLink'
import InventoryIcon from '@/components/InventoryIcon'
import { DEALER_HOURS_SHORT } from '@/lib/tickerFacts'
import { DEALER_PHONE_DISPLAY } from '@/lib/site'

/** One set of contact and saved-car actions for all screen sizes. */
export default function TickerBar({ savedCount, onNavigate }: { savedCount: number; onNavigate: () => void }) {
  return (
    <>
      <CallLink placement="header" className="showroom-phone">
        <InventoryIcon name="phone" className="size-[1.125rem] max-[374px]:hidden" />
        <span>
          <span className="sr-only">Hringja í </span>{DEALER_PHONE_DISPLAY}
          <span className="hidden text-[.68rem] font-medium tracking-normal text-slate-300 lg:block">{DEALER_HOURS_SHORT}</span>
        </span>
      </CallLink>
      <NavLink href="/bilar?saved=1" prefetch={false} onClick={onNavigate}
        aria-label={'Vistaðir bílar' + (savedCount ? ' (' + savedCount + ')' : '')}
        title="Vistaðir bílar"
        className="relative hidden size-11 items-center justify-center rounded-lg hover:bg-white/10 min-[375px]:inline-flex">
        <InventoryIcon name="heart" className="size-5" filled={savedCount > 0} />
        {savedCount > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-accent-light px-1 text-center text-[10px] font-bold leading-4 text-navy-900">{savedCount}</span>}
      </NavLink>
    </>
  )
}
