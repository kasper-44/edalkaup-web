import Image from 'next/image'
import Link from 'next/link'
import { pageMetadata, websiteJsonLd } from '@/lib/pageSeo'
import { jsonLdScript, vehicleTitle } from '@/lib/listingSeo'
import { getPublicCars } from '@/lib/publicInventory'
import { INVENTORY_CATEGORIES, brandSlug } from '@/lib/inventory'
import HomeSearch from '@/components/HomeSearch'
import { homeCover, lowestAdvertised } from '@/lib/homeInventory'
import FeaturedCars from '@/components/FeaturedCars'
import ContactForm from '@/components/ContactForm'
import ArrowIcon from '@/components/ArrowIcon'
import CallLink from '@/components/CallLink'
import { SHOW_NEW_VOLVO } from '@/lib/features'
import { formatIsk } from '@/lib/formatIsk'
import { vatIncludedPriceSubtitle, withVatFlag } from '@/lib/priceVat'

export const metadata = pageMetadata('Bílainnflutningur og bílar til sölu', 'Eðalkaup flytur inn bíla til Íslands og býður þá til sölu. Skoðaðu auglýsta bíla, myndir, verð og upplýsingar um búnað. Yfir 25 ára reynsla.', '/')

export default async function Home() {
  const cars = await getPublicCars()
  const cover = homeCover(cars)
  const lowest = lowestAdvertised(cars)
  const lowVat = lowest ? vatIncludedPriceSubtitle(withVatFlag(lowest)) : null
  const makes = [...new Set(cars.map((car) => car.make))].sort()
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }} />
    <HomeSearch cars={cars} makes={makes} />
    {SHOW_NEW_VOLVO && <section className="dealer-container py-8"><p className="dealer-eyebrow mb-3">Volvo</p><h2 className="dealer-heading mb-8">Pantaðu nýjan Volvo í gegnum okkur</h2><div className="grid md:grid-cols-3 gap-6">{[
      { href: '/volvo-xc90', name: 'XC90 T8 Ultra', price: formatIsk(15990000), image: '/images/xc90/crystal-white.jpg' },
      { href: '/volvo-ex40', name: 'EX40', price: `Frá ${formatIsk(7690000)}`, image: '/images/ex40/crystal-white.jpg' },
      { href: '/volvo-ex60', name: 'EX60 P12 Long Range', price: `Frá ${formatIsk(12390000)}`, image: '/images/ex60/crystal-white.jpg' },
    ].map((model) => <Link href={model.href} key={model.href} className="rounded-xl border border-black/10 dark:border-white/10 overflow-hidden"><div className="relative aspect-[16/10]"><Image src={model.image} alt={`Volvo ${model.name}`} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" /></div><div className="p-5"><h3 className="text-xl font-semibold">{model.name}</h3><p className="mt-2">{model.price}</p></div></Link>)}</div></section>}
    <div className="showroom-order">
      <Link href="/serpontun" prefetch={false} className="dealer-container">
        <span>Sjö sæta rafjeppar í sérpöntun</span>
        <strong>Kia EV9 og Hyundai IONIQ 9 <ArrowIcon direction="right" /></strong>
      </Link>
    </div>
    <section className="showroom-stock">
      <div className="dealer-container">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
          <h2 className="text-3xl font-bold tracking-[-.045em] sm:text-4xl">
            Bílar til sölu <span className="showroom-stock-scope ml-1 align-middle text-sm font-medium tracking-normal text-slate-600 dark:text-slate-300">Án leitarsía</span>
          </h2>
          {lowest && (
            <Link href="/bilar?sort=price-low" prefetch={false}
              className="group inline-flex min-h-11 flex-wrap items-center gap-x-2 text-sm font-semibold">
              <span className="group-hover:underline">Lægsta verð allra bíla</span>
              <span className="hidden font-normal text-slate-600 dark:text-slate-300 sm:inline">{vehicleTitle(lowest)}</span>
              <span className="text-accent-dark dark:text-accent-light">{formatIsk(lowest.price)}{lowVat && ' ' + lowVat}</span>
              <ArrowIcon direction="right" />
            </Link>
          )}
        </div>
        <FeaturedCars cars={cars} cover={cover} />
        <div className="mt-8 flex justify-center">
          <Link href="/bilar" className="showroom-primary">Sjá alla bíla <ArrowIcon direction="right" /></Link>
        </div>
      </div>
    </section>
    <section className="dealer-container py-6 sm:py-8">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h2 className="text-lg font-bold tracking-tight">Skoða eftir flokki</h2>
        <nav aria-label="Skoða eftir bílaflokki" className="flex flex-wrap gap-2">
          {INVENTORY_CATEGORIES.map(category => {
            const count = cars.filter(category.matches).length
            return count > 0 ? (
              <Link key={category.slug} href={'/bilar/flokkur/' + category.slug} prefetch={false}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold transition-colors hover:border-accent-dark dark:border-slate-600 dark:hover:border-accent">
                {category.short}<span className="text-xs text-slate-600 dark:text-slate-300">{count}</span>
              </Link>
            ) : null
          })}
        </nav>
      </div>
      {makes.length > 0 && <details className="mt-4 border-t border-slate-200 pt-2 dark:border-white/15 sm:hidden">
        <summary className="cursor-pointer py-3 text-sm font-semibold">Framleiðendur ({makes.length})</summary>
        <nav className="grid grid-cols-2 gap-x-3" aria-label="Leita eftir merki">
          {makes.map(make => <Link key={make} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4" href={'/bilar/framleidandi/' + brandSlug(make)}>{make}</Link>)}
        </nav>
      </details>}

      {makes.length > 0 && <nav aria-label="Leita eftir framleiðanda" className="mt-10 pt-8 border-t border-black/10 dark:border-white/10 hidden sm:flex flex-wrap items-center gap-x-7 gap-y-4"><span className="text-xs uppercase tracking-widest text-gray-600 dark:text-slate-300">Framleiðendur</span>{makes.map((make) => <Link key={make} prefetch={false} href={`/bilar/framleidandi/${brandSlug(make)}`} className="font-semibold hover:text-accent-dark dark:hover:text-accent">{make}</Link>)}</nav>}
    </section>
    <section className="dealer-container py-16 sm:py-24 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
      <div className="flex flex-col justify-center border-y border-black/10 py-12 dark:border-white/10 lg:pr-16"><p className="dealer-eyebrow mb-6">Eðalkaup</p><p className="text-5xl font-semibold tracking-[-0.055em] leading-[1.05] sm:text-7xl">25+ <span className="text-accent-dark dark:text-accent">ár</span></p><p className="mt-6 max-w-sm text-lg leading-relaxed text-gray-600 dark:text-slate-300">Reynsla af bílainnflutningi til Íslands.</p></div>
      <div><p className="dealer-eyebrow mb-4">Kaup hjá Eðalkaup</p><h2 className="dealer-heading">Frá leit að bíl<br />til kaupa.</h2><p className="mt-5 text-gray-600 dark:text-slate-300 leading-relaxed">Við sérhæfum okkur í bílainnflutningi. Þú getur borið saman allt að þrjá bíla í einu og vistað þá sem þér líst best á.</p><ol className="mt-7 space-y-5">{[
        ['Finndu bíl', 'Skoðaðu myndir, verð og upplýsingar í auglýsingunum.'],
        ['Fáðu upplýsingar', 'Við förum yfir búnað, verð og framboð á þeim bíl sem þú hefur áhuga á.'],
        ['Skoðun og kaup', 'Hafðu samband til að ákveða tíma fyrir skoðun og fara yfir næstu skref.'],
      ].map(([title, description], i) => <li key={title} className="flex gap-4"><span className="text-accent-dark dark:text-accent text-sm font-semibold pt-1">0{i+1}</span><div><h3 className="font-semibold">{title}</h3><p className="text-sm text-gray-600 dark:text-slate-400 mt-1 leading-relaxed">{description}</p></div></li>)}</ol><Link href="/bilainnflutningur" className="dealer-button mt-8">Bílainnflutningur <ArrowIcon /></Link></div>
    </section>
    <section id="fyrirspurn" className="dealer-hero scroll-mt-[calc(var(--site-header-offset)+0.5rem)]"><div className="dealer-container py-16 sm:py-20 grid lg:grid-cols-2 gap-10 lg:gap-20 items-center"><div><p className="dealer-eyebrow mb-4">Tökum næsta skref</p><h2 className="dealer-heading">Spurning um<br />bíl hjá okkur?</h2><p className="mt-5 text-gray-600 dark:text-slate-300 leading-relaxed max-w-md">Hafðu samband um bíl sem þú hefur séð hjá okkur. Við svörum spurningum um búnað, verð, framboð og skoðun.</p><CallLink placement="home_cta" className="inline-block text-2xl font-semibold mt-7 underline underline-offset-8">699 2011</CallLink><p className="text-sm text-gray-600 dark:text-slate-300 mt-3">Mán.–fös. kl. 9–17</p></div><ContactForm variant="compact" source="forsida" heading="Sendu okkur fyrirspurn" /></div></section>
  </>
}
