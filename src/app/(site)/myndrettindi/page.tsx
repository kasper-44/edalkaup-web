import Image from 'next/image'
import { pageMetadata } from '@/lib/pageSeo'
import sources from '@/lib/illustrations.json'

export const metadata = pageMetadata('Myndréttindi', 'Höfundar og leyfi ljósmynda frá Wikimedia Commons.', '/myndrettindi', false)

const models: Record<string, string> = {
  'kia-ev9': 'Kia EV9',
  'volvo-ex90': 'Volvo EX90',
  'hyundai-ioniq-9': 'Hyundai IONIQ 9',
}
const images = Object.entries(sources)
const groups = Array.from(new Set(images.map(([, photo]) => photo.group))).sort()
const link = 'inline-flex min-h-8 items-center underline underline-offset-4 hover:decoration-accent'

export default function ImageLicences() {
  return (
    <div className="site-offset wrap-anywhere">
      <div className="mx-auto max-w-4xl px-5 py-10 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Myndréttindi</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-700 dark:text-slate-300">
          Myndirnar hér að neðan eru frá Wikimedia Commons. Stærð og skurður eru aðlöguð að birtingu á vefnum.
          Önnur myndvinnsla er tilgreind við hverja mynd. Sama leyfi gildir um breyttar útgáfur.
        </p>
        <nav aria-label="Bílgerðir" className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          {groups.map(group => <a key={group} href={'#' + group} className={link}>{models[group] ?? group}</a>)}
        </nav>
        {groups.map(group => (
          <section key={group} className="mt-10 scroll-mt-28" id={group} aria-labelledby={group + '-title'}>
            <h2 id={group + '-title'} className="mb-3 text-2xl font-semibold tracking-tight">{models[group] ?? group}</h2>
            <ul className="divide-y divide-current/15 border-y border-current/15">
              {images.filter(([, photo]) => photo.group === group).map(([src, photo]) => (
                <li key={src} className="flex items-center gap-4 py-4 text-sm">
                  <Image src={src} alt="" width={120} height={80} sizes="(max-width: 640px) 76px, 120px"
                    className="aspect-[3/2] w-[76px] shrink-0 rounded-lg object-contain sm:w-[120px]" />
                  <div className="min-w-0">
                    <p className="font-semibold">{photo.title}</p>
                    <div className="flex flex-wrap items-center gap-x-4 text-slate-700 dark:text-slate-300">
                      <a className={link} href={photo.source} rel="noreferrer">© {photo.author}<span className="sr-only"> · {photo.title}</span></a>
                      <a className={link} href={photo.licenseUrl} rel="noreferrer">{photo.license}</a>
                    </div>
                    {photo.edited && <p className="text-xs">Númeraplötur eða sölumerkingar fjarlægðar.</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
