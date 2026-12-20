import Image from 'next/image'
import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'

type Example = {
  config: string
  exteriorColor: string
  interiorColor: string
  packages: string[]
  image: string
}

type Props = { model: string; hero: string; examples: readonly Example[] }

// Old direct links still open when the campaign is off. A colour or a trim is
// useful for browsing, but the campaign data is not a live stock feed.
export default function VolvoExamples({ model, hero, examples }: Props) {
  const finishes = new Map<string, { image: string; options: Set<string> }>()
  for (const { exteriorColor, image, config, interiorColor, packages } of examples) {
    const finish = finishes.get(exteriorColor) ?? { image, options: new Set<string>() }
    finish.options.add([config, interiorColor, ...packages].filter(Boolean).join(' · '))
    finishes.set(exteriorColor, finish)
  }
  return (
    <div className="site-offset wrap-anywhere" data-volvo-examples>
      <section className="dealer-hero" aria-labelledby="model-title">
        <div className="dealer-container grid items-center gap-7 py-8 sm:py-12 lg:grid-cols-[1fr_1.12fr] lg:gap-12 lg:py-16">
          <div>
            <p className="dealer-eyebrow mb-3">Litir og búnaður</p>
            <h1 id="model-title" className="text-balance text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-6xl">Volvo {model}</h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-700 dark:text-slate-200">
              Hér sérðu dæmi um liti, innréttingar og búnað. Á söluskránni finnurðu auglýsta bíla og verð.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link className="dealer-button" href="/bilar?make=Volvo">Skoða Volvo á söluskrá <ArrowIcon direction="right" /></Link>
              <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href="/hafa-samband">Hafa samband</Link>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
            <Image src={hero} alt={'Volvo ' + model} fill sizes="(min-width:1280px) 620px, (min-width:1024px) 50vw, 100vw" priority className="object-cover" />
          </div>
        </div>
      </section>
      <section className="dealer-container py-9 sm:py-14" aria-labelledby="finishes">
        <h2 id="finishes" className="dealer-heading">Dæmi um útfærslur</h2>
        <div className="mt-6 grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from(finishes, ([colour, finish]) => (
            <article key={colour}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-gray-100 dark:bg-navy-800">
                <Image src={finish.image} alt={'Volvo ' + model + ' · ' + colour} fill className="object-cover" sizes="(min-width:1280px) 398px, (min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">{colour}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{Array.from(finish.options)[0]}</p>
              {finish.options.size > 1 && (
                <details className="mt-1">
                  <summary className="cursor-pointer py-3 text-sm font-semibold">Fleiri útfærslur<span className="sr-only"> · {colour}</span></summary>
                  <ul className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {Array.from(finish.options).slice(1).map(option => <li key={option}>{option}</li>)}
                  </ul>
                </details>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
