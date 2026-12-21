import Link from 'next/link'
import { pageMetadata } from '@/lib/pageSeo'
import { DEALER_EMAIL, DEALER_PHONE_DISPLAY, DEALER_SAME_AS, DEALER_STREET, DEALER_POSTAL_CODE, DEALER_LOCALITY, DEALER_LEGAL_NAME } from '@/lib/site'
import ContactForm from '@/components/ContactForm'
import CallLink from '@/components/CallLink'
import ArrowIcon from '@/components/ArrowIcon'

export const metadata = pageMetadata(
  'Hafa samband við Eðalkaup',
  'Hringdu í 699 2011 mánudaga til föstudaga kl. 9–17 eða sendu skilaboð til Eðalkaupa í gegnum eyðublaðið hér.',
  '/hafa-samband',
)

const direct = 'inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-accent underline-offset-4 hover:decoration-current'

export default function HafaSambandPage() {
  return (
    <div className="showroom-contact site-offset">
      <div className="dealer-container grid gap-4 py-5 sm:gap-6 sm:py-12 lg:grid-cols-[.95fr_1.05fr] lg:gap-x-16 lg:gap-y-9">
        <div className="dark text-white">
          <p className="showroom-eyebrow mb-3 hidden sm:flex">Eðalkaup</p>
          <h1 className="text-4xl font-bold tracking-[-.05em] sm:text-6xl">Hafa samband</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 sm:mt-4">
            <CallLink placement="contact" className="inline-flex min-h-12 items-center text-2xl font-bold tracking-tight underline decoration-accent underline-offset-4">
              <span className="sr-only">Hringja í </span>{DEALER_PHONE_DISPLAY}
            </CallLink>
            <p className="text-sm text-slate-700 dark:text-slate-200">Mán.–fös. kl. 9–17</p>
          </div>
          <div className="flex flex-wrap items-start gap-x-6 text-sm sm:text-base">
            <a href={'mailto:' + DEALER_EMAIL} className={direct}>{DEALER_EMAIL}</a>
            <a href={DEALER_SAME_AS[0]} target="_blank" rel="noopener noreferrer" className={direct}>Messenger <ArrowIcon /></a>
          </div>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
            Skoðun bíla er eftir samkomulagi. Láttu heiti bíls eða tengil á auglýsinguna fylgja ef þú getur.
          </p>
        </div>
        <div id="fyrirspurn" className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <ContactForm source="samband" heading="Sendu fyrirspurn" variant="compact" />
        </div>
        <div className="dark border-t border-white/25 pt-5 text-white lg:col-start-1 lg:row-start-2">
          <h2 className="text-xl font-bold tracking-tight">Heimilisfang fyrirtækisins</h2>
          <address className="mt-2 not-italic leading-relaxed">{DEALER_LEGAL_NAME} · Eðalkaup<br />{DEALER_STREET}, {DEALER_POSTAL_CODE} {DEALER_LOCALITY}</address>
          <p className="mt-3 text-sm leading-relaxed">Staðsetning bíla getur verið önnur. Hafðu samband við Eðalkaup til að ákveða stað og tíma fyrir skoðun.</p>
          <a className={direct + ' mt-1 text-sm'} href="https://www.google.com/maps/search/?api=1&query=Laugavegur%2044%2C%20101%20Reykjav%C3%ADk%2C%20Iceland" target="_blank" rel="noopener noreferrer">
            Opna í Google Maps <ArrowIcon />
          </a>
          <div className="mt-5 flex flex-wrap gap-x-5 border-t border-slate-300 pt-3 text-sm dark:border-white/15">
            <Link className={direct} href="/bilar">Bílar til sölu</Link>
            <Link className={direct} href="/bilainnflutningur">Bílainnflutningur</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
