import Image from 'next/image'
import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import CallLink from '@/components/CallLink'
import { pageMetadata } from '@/lib/pageSeo'
import {
  DEALER_EMAIL,
  DEALER_LEGAL_NAME,
  DEALER_LOCALITY,
  DEALER_PHONE_DISPLAY,
  DEALER_POSTAL_CODE,
  DEALER_STREET,
} from '@/lib/site'

export const metadata = pageMetadata(
  'Um Eðalkaup og fólkið á bak við bílana',
  'Eðalkaup hefur yfir 25 ára reynslu af bílainnflutningi til Íslands. Kynntu þér fyrirtækið, fólkið á bak við það og hvernig þú nærð í okkur.',
  '/um-okkur',
)

const team = [
  { name: 'Sigurður Róbertsson', role: 'Framkvæmdastjóri', image: '/images/siggi.jpg' },
  { name: 'Ylfa Sigurðardóttir', role: 'Stafrænn markaðsstjóri', image: '/images/ylfa.jpg' },
]

const tools = [
  ['Skoðaðu úrvalið', 'Í söluskránni geturðu valið bíla eftir eiginleikum og verði. Auglýsingarnar sýna myndir og skráðar upplýsingar um hvern bíl.'],
  ['Vistaðu uppáhaldsbílana', 'Veldu hjartað við bílinn til að vista hann í vafranum. Þú þarft ekki að stofna aðgang.'],
  ['Berðu saman', 'Veldu tvo eða þrjá bíla í söluskránni til að bera saman verð, akstur og tæknilegar upplýsingar.'],
]

const textLink = 'inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-accent underline-offset-4 hover:decoration-current'

export default function UmOkkurPage() {
  return (
    <div className="site-offset wrap-anywhere">
      <div className="dealer-hero">
        <div className="dealer-container grid items-center gap-8 py-8 sm:py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16">
          <div className="max-w-xl">
            <p className="dealer-eyebrow mb-3">Bílainnflutningur</p>
            <h1 className="text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-6xl">Um Eðalkaup</h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-200">
              Við höfum yfir 25 ára reynslu af bílainnflutningi til Íslands. Hér geturðu skoðað bílana okkar og haft beint samband við okkur um kaup og skoðun.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
              <CallLink placement="about" className="inline-flex min-h-12 items-center text-2xl font-bold tracking-tight underline decoration-accent underline-offset-4">
                <span className="sr-only">Hringja í </span>{DEALER_PHONE_DISPLAY}
              </CallLink>
              <span className="text-sm text-slate-700 dark:text-slate-200">Mán.–fös. kl. 9–17</span>
            </div>
            <div data-contact-actions className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link href="/hafa-samband#fyrirspurn" className="dealer-button">Senda fyrirspurn <ArrowIcon direction="right" /></Link>
              <a href={'mailto:' + DEALER_EMAIL} className={textLink}>{DEALER_EMAIL}</a>
            </div>
            <section aria-labelledby="seller" className="mt-6 border-t border-black/15 pt-5 dark:border-white/20">
              <h2 id="seller" className="text-lg font-semibold">Seljandi og heimilisfang</h2>
              <p className="mt-2 leading-relaxed">Öll viðskipti eru við {DEALER_LEGAL_NAME}, kt. <span className="whitespace-nowrap tabular-nums">5010963189</span>.</p>
              <address className="mt-1 not-italic">{DEALER_STREET}, {DEALER_POSTAL_CODE} {DEALER_LOCALITY}</address>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">Þetta er heimilisfang fyrirtækisins. Skoðun bíla fer fram eftir samkomulagi.</p>
              <a href="https://www.skatturinn.is/fyrirtaekjaskra/leit/" target="_blank" rel="noopener noreferrer" className={textLink + ' mt-1 text-sm'}>
                Leita eftir kennitölu í fyrirtækjaskrá <ArrowIcon />
              </a>
            </section>
          </div>
          <section aria-labelledby="team">
            <h2 id="team" className="sr-only">Fólkið á bak við Eðalkaup</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {team.map(({ name, role, image }) => (
                <article key={name}>
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-200 dark:bg-navy-700">
                    <Image src={image} alt={name} fill sizes="(min-width: 1280px) 273px, (min-width: 1024px) 22vw, 46vw" className="object-cover" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold leading-tight tracking-tight sm:text-xl">{name}</h3>
                  <p className="mt-1 text-sm leading-snug text-slate-700 dark:text-slate-300">{role}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="dealer-container py-9 sm:py-14" aria-labelledby="before-buying">
        <h2 id="before-buying" className="dealer-heading text-balance">Finndu bíl sem hentar þér</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
          {tools.map(([label, text]) => (
            <div key={label} className="border-t border-black/15 pt-4 dark:border-white/20">
              <h3 className="text-xl font-semibold tracking-tight">{label}</h3>
              <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-300">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/bilar" className="dealer-button">Skoða bíla til sölu <ArrowIcon direction="right" /></Link>
          <Link href="/bilainnflutningur" className={textLink}>Bílainnflutningur <ArrowIcon direction="right" /></Link>
        </div>
      </section>
    </div>
  )
}
