import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import CallLink from '@/components/CallLink'
import ContactForm from '@/components/ContactForm'
import { jsonLdScript } from '@/lib/listingSeo'
import { DEALER_PHONE_DISPLAY } from '@/lib/site'
import { pageMetadata } from '@/lib/pageSeo'

export const metadata = pageMetadata(
  'Bílainnflutningur til Íslands, gjöld og rafbílastyrkir',
  'Eðalkaup flytur inn bíla til Íslands. Kynntu þér verð, skráningu, virðisaukaskatt, vörugjald og reglur um rafbílastyrki fyrir innflutta bíla.',
  '/bilainnflutningur',
)

const steps = [
  ['Skoðaðu úrvalið', 'Síaðu eftir verði, árgerð, fjölda sæta eða orkugjafa. Í hverri auglýsingu finnurðu myndir og upplýsingar um bílinn.'],
  ['Berðu saman bíla', 'Veldu „Bera saman“ við tvo eða þrjá bíla. Þá sérðu verð, akstur og helstu tæknilegar upplýsingar hlið við hlið.'],
  ['Farðu yfir tilboðið', 'Við förum með þér yfir verð og greiðslufyrirkomulag. Athugaðu hvaða kostnaður við flutning, tryggingar, tollafgreiðslu og skráningu er innifalinn í verðinu. Teldu hvern lið aðeins einu sinni.'],
  ['Frágangur og afhending', 'Ferlið fer eftir því hvar bíllinn er og hvaða skráningu vantar. Við skipuleggjum afhendingu í samráði við þig.'],
]

const topics = [
  ['#tid-heading', 'Skráning og gjöld'],
  ['#vorugjald-heading', 'Vörugjald af rafbílum'],
  ['#n2-heading', 'Rafbílastyrkir'],
  ['#algengar-spurningar', 'Algengar spurningar'],
]

const textLink = 'inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-accent underline-offset-4 hover:decoration-current'
const subheading = 'pt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white'

const questions = [
  ['Hvar sé ég bíla sem eru til sölu?', 'Núverandi auglýsingar eru undir „Bílar til sölu“. Þar er hægt að skoða myndir og upplýsingar og sía eftir verði, árgerð og öðrum eiginleikum.'],
  ['Hvernig sendi ég fyrirspurn um ákveðinn bíl?', 'Veldu „Senda fyrirspurn“ í auglýsingunni og skrifaðu skilaboðin þín. Bíllinn og tengill á auglýsinguna fylgja sjálfkrafa.'],
  ['Hvar sé ég rafbíla til sölu?', 'Veldu „Rafbílar“ á forsíðunni til að skoða auglýsta rafbíla. Þar geturðu þrengt leitina eftir verði, framleiðanda eða fjölda sæta.'],
  ['Er verð með virðisaukaskatti?', 'Athugaðu merkingu við verð hvers bíls. „m/VSK“ merkir að VSK er innifalinn og „+ VSK“ að hann bætist við. Ef merkingu vantar skaltu fá staðfest hvað er innifalið í verðinu.'],
  ['Hvernig ber ég saman tvo bíla?', 'Veldu „Bera saman“ við hvorn bíl í söluskránni og opnaðu „Samanburður“. Veldu „Spyrja um þessa bíla“ ef þú vilt senda eina fyrirspurn um báða. Tenglar á auglýsingarnar fylgja skilaboðunum.'],
  ['Eru rafbílar undanþegnir vörugjaldi?', 'Ökutæki sem ganga eingöngu fyrir rafmagni, metani eða vetni eru undanþegin vörugjaldi. Tengiltvinnbílar falla ekki undir undanþáguna vegna rafmagns. Undanþágan nær ekki til virðisaukaskatts eða úrvinnslugjalds. Fáðu heildarverðið staðfest fyrir kaup.'],
  ['Er styrkur fyrir stóra rafmagnspallbíla?', 'Stærð pallbílsins ein og sér segir ekki til um styrkhæfi. Fáðu staðfest í hvaða flokk Samgöngustofa skráir bílinn. Athugaðu skilyrði fyrir N2 hjá Loftslags- og orkusjóði, meðal annars um atvinnurekstur, notkun, fyrstu skráningu og umsóknarfrest. Fáðu staðfest hvort opið sé fyrir umsóknir og hvaða fjárhæðir gilda áður en þú reiknar með styrk.'],
]

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map(([question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="font-medium underline decoration-accent underline-offset-4 hover:decoration-current" target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

export default function ImportPage() {
  return (
    <div className="site-offset wrap-anywhere">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd) }} />
      <div className="dealer-hero">
        <div className="dealer-container grid items-center gap-7 py-8 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <p className="dealer-eyebrow mb-3">Bílainnflutningur</p>
            <h1 className="max-w-xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-.05em] sm:text-5xl lg:text-6xl">
              Bílainnflutningur til Íslands
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-700 sm:text-lg dark:text-slate-200">
              Við flytjum inn bíla til Íslands. Hér sérðu hvernig þú getur borið saman verð í auglýsingum og hvaða kostnaður getur fylgt innflutningi og skráningu.
            </p>
            <div data-contact-actions className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
              <a href="#fyrirspurn" className="dealer-button">Spyrja um bíl <ArrowIcon direction="right" /></a>
              <Link href="/bilar" className={textLink}>Skoða bíla <ArrowIcon direction="right" /></Link>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm">
              <CallLink placement="hero" className={textLink}>Hringja í {DEALER_PHONE_DISPLAY}</CallLink>
              <span className="text-slate-700 dark:text-slate-300">Mán.–fös. kl. 9–17</span>
            </div>
          </div>

          <section aria-labelledby="verd" className="dealer-card p-5 sm:p-7">
            <h2 id="verd" className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">Verð og virðisaukaskattur</h2>
            <dl className="my-4 divide-y divide-black/10 border-y border-black/10 text-sm sm:text-base dark:divide-white/15 dark:border-white/15">
              <div className="grid grid-cols-[4.25rem_1fr] gap-2 py-3">
                <dt className="font-bold">m/VSK</dt>
                <dd>Virðisaukaskattur er innifalinn.</dd>
              </div>
              <div className="grid grid-cols-[4.25rem_1fr] gap-2 py-3">
                <dt className="font-bold">+ VSK</dt>
                <dd>Virðisaukaskattur bætist við verðið.</dd>
              </div>
              <div className="grid grid-cols-[4.25rem_1fr] gap-2 py-3">
                <dt className="font-bold">Án merkis</dt>
                <dd>VSK er ekki tilgreindur sérstaklega.</dd>
              </div>
            </dl>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              Berðu saman heildarverð í krónum með VSK og öllum gjöldum sem þú þarft að greiða.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              Í söluskránni geturðu valið að áætla verð með 24% VSK fyrir suma bíla merkta „+ VSK“. Þar sem áætlun vantar miðast verðsíur og röðun áfram við auglýst verð.
            </p>
            <Link href="/bilar?includeVat=1" prefetch={false} className={textLink + ' mt-2 mr-5 text-sm'}>Opna söluskrá með VSK-áætlun <ArrowIcon direction="right" /></Link>
            <a href="#innflutningur" className={textLink + ' mt-1 text-sm'}>Skráning, gjöld og styrkir <ArrowIcon direction="right" /></a>
          </section>
        </div>
      </div>

      <div className="dealer-container grid items-start gap-8 py-9 sm:py-14 lg:grid-cols-2 lg:gap-14">
        <section aria-labelledby="kaup">
          <h2 id="kaup" className="dealer-heading text-balance">Frá vali bíls til afhendingar</h2>
          <ol className="mt-6 space-y-5">
            {steps.map(([title, description], index) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="pt-1 text-sm font-semibold tabular-nums text-accent-dark dark:text-accent">0{index + 1}</span>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/bilar" className={textLink + ' mt-4'}>Skoða bíla til sölu <ArrowIcon direction="right" /></Link>
        </section>
        <section id="fyrirspurn" aria-labelledby="spyrja" className="min-w-0">
          <h2 id="spyrja" className="text-2xl font-semibold tracking-tight">Hafðu samband</h2>
          <p className="mb-4 mt-2 leading-relaxed text-slate-700 dark:text-slate-300">
            Láttu heiti bílsins eða tengil á auglýsinguna fylgja. Ef þú sendir fyrirspurn beint úr auglýsingu fylgir tengillinn sjálfkrafa.
          </p>
          <ContactForm variant="compact" source="innflutningur" heading="Fyrirspurn um auglýstan bíl" />
        </section>
      </div>

      <div className="dealer-stock">
        <div className="dealer-container grid items-start gap-7 py-9 sm:py-14 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,3fr)] lg:gap-14">
          <nav id="innflutningur" aria-label="Kaflar um innflutning" className="lg:sticky lg:top-[calc(var(--site-header-offset)+1.5rem)]">
            <p className="dealer-eyebrow mb-2">Innflutningur til Íslands</p>
            <div className="grid grid-cols-2 gap-x-4 text-sm sm:text-base lg:grid-cols-1">
              {topics.map(([href, label]) => <a key={href} href={href} className={textLink}>{label}</a>)}
            </div>
            <div className="mt-5 hidden lg:block">
              <a href="#fyrirspurn" className="dealer-button">Spyrja um bíl <ArrowIcon direction="right" /></a>
            </div>
          </nav>
          <div className="max-w-3xl space-y-12">
            <section aria-labelledby="tid-heading">
              <h2 id="tid-heading" className="dealer-heading mb-4 text-balance">Frá pöntun að númeraplötum</h2>
              <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                <p>Sé bíllinn þegar skráður á Íslandi geta þessi skref verið að baki. Fyrir bíl sem á að nýskrá hér skiptir máli hvaðan hann kemur og hvaða gögn fylgja.</p>
                <ol className="list-decimal pl-5 space-y-3">
                  <li><strong className="block text-slate-900 dark:text-white">Skráningarhæfi og forskráning</strong>Fyrst þarf að kanna hvort skrá megi ökutækið á Íslandi. Við forskráningu hjá Samgöngustofu fær ökutækið fastanúmer. Gögnin sem þarf geta verið ólík eftir uppruna bílsins.</li>
                  <li><strong className="block text-slate-900 dark:text-white">Flutningur og tollafgreiðsla</strong>Flutningsgjöld og flutningstrygging geta haft áhrif á tollverð. Hægt er að fá tollmiðlara til að útbúa tollskýrslu. Aðflutningsgjöld eru greidd við tollafgreiðslu.</li>
                  <li><strong className="block text-slate-900 dark:text-white">Skoðun, skráning og númeraplötur</strong>Ganga þarf frá tryggingu, færa bílinn til skráningarskoðunar og ljúka nýskráningu. Númeraplöturnar fara á skoðunarstöðina sem var valin.</li>
                </ol>
                <p>Gjöld fyrir forskráningu, númeraplötur og skammtímamerki fara eftir gildandi gjaldskrá. Kostnaður við skráningarskoðun og nýskráningu fer eftir skoðunarstöð. Teldu þessi gjöld aðeins með ef þau eru ekki þegar innifalin í tilboðinu.</p>
                <p>Sjá <SourceLink href="https://island.is/forskra-okutaeki-i-umferd">forskráningu ökutækis</SourceLink> hjá Samgöngustofu og <SourceLink href="https://island.is/innflutningur-a-nyju-eda-notudu-okutaeki">innflutning ökutækis</SourceLink> hjá Skattinum.</p>
              </div>
            </section>

            <section aria-labelledby="vorugjald-heading">
              <h2 id="vorugjald-heading" className="dealer-heading mb-4 text-balance">Vörugjald og rafbílar</h2>
              <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                <p>Vörugjald leggst almennt á skráningarskyld ökutæki sem eru flutt inn eða framleidd á Íslandi, ný jafnt sem notuð. Ökutæki sem ganga eingöngu fyrir rafmagni, metani eða vetni eru <SourceLink href="https://www.althingi.is/lagas/nuna/1993029.html#G4">undanþegin vörugjaldi</SourceLink> (0%). Tengiltvinnbílar falla ekki undir undanþáguna fyrir bíla sem ganga eingöngu fyrir rafmagni.</p>
                <p>Undanþágan nær ekki til virðisaukaskatts eða úrvinnslugjalds. Við ákvörðun <SourceLink href="https://www.althingi.is/lagas/nuna/2005088.html#G14">tollverðs</SourceLink> er meðal annars tekið mið af kaupverði, flutningskostnaði og flutningstryggingu. <SourceLink href="https://www.althingi.is/lagas/nuna/1988050.html#G34">Virðisaukaskattur við innflutning</SourceLink> miðast almennt við tollverð að viðbættum tolli og öðrum gjöldum sem lögð eru á við tollafgreiðslu.</p>
                <p>Athugaðu hvaða <SourceLink href="https://www.althingi.is/lagas/nuna/2002162.html#G8">úrvinnslugjöld</SourceLink> eiga við, meðal annars vegna rafgeyma og hjólbarða. Taktu tillit til gjalda sem eru þegar innifalin í verði.</p>
                <p>Skatturinn fjallar nánar um <SourceLink href="https://island.is/s/skatturinn/utreikningur-vorugjalds-af-innfluttum-okutaekjum">útreikning vörugjalds</SourceLink> og <SourceLink href="https://island.is/innflutningur-a-nyju-eda-notudu-okutaeki">innflutning á nýju eða notuðu ökutæki</SourceLink>.</p>
              </div>
            </section>

            <section aria-labelledby="n2-heading">
              <h2 id="n2-heading" className="dealer-heading mb-4 text-balance">Rafbílastyrkir og innfluttir bílar</h2>
              <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed">
                <p className="border-l-2 border-accent pl-4"><strong className="block text-slate-900 dark:text-white">Berðu saman verð án styrks</strong> Ekki draga óstaðfestan styrk frá verði bíls. Skráningarflokkur, kaupverð og dagsetning fyrstu skráningar skipta máli.</p>
                <h3 className={subheading}>Fólksbílar (M1) og sendibílar (N1)</h3>
                <p>Í <SourceLink href="https://uos.is/orka/orkuskipti/loftslags-og-orkusjodur/rafbilastyrkir">leiðbeiningum Loftslags- og orkusjóðs</SourceLink> frá 2026 er verðþak fyrir fólksbíla 8 milljónir króna frá 1. nóvember. Miðað er við gildandi reglur þegar umsókn er samþykkt. Fyrir bíl sem var fyrst skráður erlendis miðast kaupverð við heildarverð með öllum aukahlutum.</p>
                <dl className="divide-y divide-black/15 border-y border-black/15 text-sm sm:text-base dark:divide-white/20 dark:border-white/20">
                  <div className="py-4">
                    <dt className="font-semibold text-slate-900 dark:text-white">Fyrsta skráning á Íslandi</dt>
                    <dd className="mt-1">Hámarksstyrkur fyrir fólksbíl var 400.000 kr. samkvæmt reglum frá 1. nóvember 2026.</dd>
                  </div>
                  <div className="py-4">
                    <dt className="font-semibold text-slate-900 dark:text-white">Fyrsta skráning erlendis</dt>
                    <dd className="mt-1">Hámarksstyrkur fyrir fólksbíl var 320.000 kr. ef bíllinn var nýskráður á Íslandi innan 12 mánaða frá fyrstu skráningu erlendis. Lengra bil útilokaði styrk samkvæmt sömu reglum.</dd>
                  </div>
                </dl>
                <p>Skráður eigandi sækir um á Ísland.is innan 12 mánaða frá nýskráningu á Íslandi. Þetta er annar frestur en sá sem gildir frá fyrstu skráningu erlendis. Staðfestu gildandi skilyrði og fjárhæðir hjá sjóðnum fyrir kaup.</p>
                <h3 className={subheading}>Rafknúnar vörubifreiðar (N2)</h3>
                <p>Stór pallbíll fellur aðeins hér undir ef hann er skráður í flokki N2. Aðrar reglur gilda um þennan flokk. Skoðaðu skilyrði um þyngd, atvinnunotkun, fyrstu skráningu og umsóknarfrest í <SourceLink href="https://island.is/styrkir-til-kaupa-a-hreinorku-eda-losunarfrium-voeru-og-hopferdaoekutaekjum">leiðbeiningum um styrki fyrir N2 og M2</SourceLink>.</p>
                <p>Sjá <SourceLink href="https://island.is/reglugerdir/nr/1090-2026">reglugerð nr. 1090/2026</SourceLink> og <SourceLink href="https://uos.is/orka/orkuskipti/loftslags-og-orkusjodur">umsóknarleiðir Loftslags- og orkusjóðs</SourceLink>. Styrkur er háður skilyrðum sjóðsins og fjárheimildum.</p>
                <Link href="/bilar/flokkur/rafmagnsbilar" prefetch={false} className={textLink}>Skoða rafbíla til sölu <ArrowIcon direction="right" /></Link>
              </div>
            </section>

            <section aria-labelledby="algengar-spurningar">
              <h2 id="algengar-spurningar" className="dealer-heading mb-5">Algengar spurningar</h2>
              {questions.map(([question, answer]) => (
                <details key={question} className="border-b border-black/15 dark:border-white/20">
                  <summary className="cursor-pointer py-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark dark:focus-visible:outline-accent">
                    {question}
                  </summary>
                  <p className="pb-5 leading-relaxed text-slate-700 dark:text-slate-300">{answer}</p>
                </details>
              ))}
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a href="#fyrirspurn" className="dealer-button">Spyrja um bíl <ArrowIcon direction="right" /></a>
                <Link href="/um-okkur" className={textLink}>Um Eðalkaup <ArrowIcon direction="right" /></Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
