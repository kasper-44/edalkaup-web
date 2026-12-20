import Image from 'next/image'
import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import VolvoExamples from '@/components/VolvoExamples'
import { SHOW_NEW_VOLVO } from '@/lib/features'
import { pageMetadata } from '@/lib/pageSeo'
import { xc90Cars, formatXC90Price, colorHex } from '@/data/xc90'
import type { Metadata } from 'next'

export const metadata: Metadata = !SHOW_NEW_VOLVO
  ? pageMetadata('Volvo XC90 T8 Ultra – litir og búnaður', 'Skoðaðu dæmi um liti, innréttingar og búnað á Volvo XC90 T8 Ultra og finndu auglýsta Volvo bíla hjá Eðalkaup.', '/volvo-xc90', false)
  : {
      title: 'Volvo XC90 T8 Ultra | Eðalkaup',
      description:
        'Volvo XC90 T8 Ultra tengiltvinnbílar — pantaðir frá Evrópu. Skoðaðu úrvalið og pantaðu þinn.',
    }

function StatusBadge({ status }: { status: 'available' | 'reserved' | 'sold' }) {
  const styles = {
    available:
      'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
    reserved:
      'bg-amber-50 text-accent-dark border-accent/60 dark:bg-navy-800 dark:text-accent dark:border-accent/60',
    sold: 'bg-red-50 text-red-900 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-700',
  }
  const labels = {
    available: 'Laus',
    reserved: 'Frátekinn',
    sold: 'Selt',
  }
  return (
    <span
      className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  )
}

function ColorDot({ color }: { color: string }) {
  const hex = colorHex[color] ?? '#999'
  return (
    <span
      className="inline-block w-4 h-4 rounded-full border border-black/10 dark:border-white/20 shrink-0"
      style={{ backgroundColor: hex }}
      title={color}
    />
  )
}

export default function VolvoXC90Page() {
  if (!SHOW_NEW_VOLVO) return <VolvoExamples model="XC90 T8 Ultra" hero="/images/xc90/hero.jpg" examples={xc90Cars} />
  return (
    <>
      {/* ─── Hero ─── */}
      <section className="relative pt-[calc(7rem+var(--ticker-height))] pb-16 sm:pt-[calc(9rem+var(--ticker-height))] sm:pb-24 overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white dark:from-navy-900 dark:to-navy-800" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,168,76,0.08),transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Text */}
            <div>
              <p className="text-accent-dark dark:text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-3">
                Nýtt á boðstólum
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
                Volvo XC90
                <br />
                <span className="text-accent-dark dark:text-accent">T8 Ultra</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-slate-300 leading-relaxed mb-6 max-w-lg">
                Bílar með öllum búnaði eins og: Loftpúðafjöðrun, Bowers &amp; Wilkins hljóðkerfi, krók, Nappa leðri.
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="bg-white dark:bg-navy-700/60 rounded-xl border border-black/5 dark:border-white/5 px-5 py-3 text-center">
                  <p className="text-2xl font-bold text-accent-dark dark:text-accent">455 hö</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Samtals afl</p>
                </div>
                <div className="bg-white dark:bg-navy-700/60 rounded-xl border border-black/5 dark:border-white/5 px-5 py-3 text-center">
                  <p className="text-2xl font-bold text-accent-dark dark:text-accent">71 km</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Rafmagnsakdrif</p>
                </div>
                <div className="bg-white dark:bg-navy-700/60 rounded-xl border border-black/5 dark:border-white/5 px-5 py-3 text-center">
                  <p className="text-2xl font-bold text-accent-dark dark:text-accent">7 sæti</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Staðalbúnaður</p>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                Verð: {formatXC90Price(15990000)}
              </p>
            </div>

            {/* Hero image */}
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/40">
              <Image
                src="/images/xc90/hero.jpg"
                alt="Volvo XC90 T8 Ultra"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Car Grid ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <p className="text-accent-dark dark:text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Veldu þinn
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            {xc90Cars.length} bílar í boði
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {xc90Cars.map((car) => (
            <article
              key={car.id}
              className={`group bg-white dark:bg-navy-800 rounded-2xl overflow-hidden border border-black/5 dark:border-white/5 hover:border-accent/20 transition-all duration-300 hover:shadow-2xl hover:shadow-accent/5 flex flex-col ${
                car.status === 'sold' ? '[&_img]:opacity-60' : ''
              }`}
            >
              {/* Image */}
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={car.image}
                  alt={`Volvo XC90 T8 Ultra — ${car.exteriorColor}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute top-3 right-3">
                  <StatusBadge status={car.status} />
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <p className="text-xs font-medium text-accent-dark dark:text-accent uppercase tracking-wider">
                  Volvo
                </p>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mt-0.5 mb-1">
                  XC90 T8 Ultra
                </h3>
                <p className="text-sm text-gray-500 dark:text-slate-400 mb-3">
                  {car.config}
                </p>

                {/* Color */}
                <div className="flex items-center gap-2 mb-3">
                  <ColorDot color={car.exteriorColor} />
                  <span className="text-sm text-gray-600 dark:text-slate-300">
                    {car.exteriorColor}
                  </span>
                </div>

                {/* Specs */}
                <p className="text-xs text-gray-600 dark:text-slate-400 mb-4">
                  Sjálfskipting · Raf.tengill / Bensín · Fjórhjóladrif · 7 sæti
                </p>

                {/* Packages */}
                {car.packages.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {car.packages.map((pkg) => (
                      <span
                        key={pkg}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 dark:bg-navy-700 text-gray-600 dark:text-slate-400 border border-black/5 dark:border-white/5"
                      >
                        {pkg}
                      </span>
                    ))}
                  </div>
                )}

                {/* Spacer */}
                <div className="mt-auto" />

                {/* Delivery */}
                <p className="text-xs text-gray-600 dark:text-slate-400 mb-3">
                  Áætluð afhending:{' '}
                  <span className="text-gray-600 dark:text-slate-300 font-medium">
                    {car.deliveryEstimate}
                  </span>
                </p>

                {/* Price + CTA */}
                <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-end justify-between">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatXC90Price(car.price)}
                  </p>
                  {car.status !== 'sold' && (
                    <Link
                      href="/hafa-samband"
                      className="inline-flex items-center gap-1 text-accent-dark dark:text-accent text-sm font-medium hover:underline dark:hover:text-accent-light transition-colors"
                    >
                      Skoða nánar <ArrowIcon direction="right" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── Bottom CTA ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative bg-gradient-to-r from-accent/10 to-accent/5 rounded-3xl border border-accent/20 p-10 sm:p-16 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(201,168,76,0.1),transparent_70%)]" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Hefur þú áhuga?
            </h2>
            <p className="text-gray-600 dark:text-slate-300 max-w-xl mx-auto mb-8">
              Hafðu samband og við aðstoðum þig við að velja réttan XC90 T8 Ultra.
              Einnig hægt að panta sérsniðna útgáfu.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/hafa-samband"
                className="inline-block px-8 py-4 text-base font-semibold bg-accent text-navy-900 rounded-xl hover:bg-accent-light transition-all hover:scale-105"
              >
                Hafa samband
              </Link>
              <a
                href="https://m.me/edalkaup"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold border border-accent-dark dark:border-accent text-accent-dark dark:text-accent rounded-xl hover:bg-accent/10 hover:text-navy-900 dark:hover:text-accent-light transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.907 1.45 5.499 3.716 7.19V22l3.427-1.88A11.26 11.26 0 0012 20.485c5.523 0 10-4.144 10-9.242C22 6.145 17.523 2 12 2zm1.07 12.448l-2.545-2.714-4.97 2.714 5.467-5.8 2.609 2.714 4.905-2.714-5.466 5.8z" />
                </svg>
                Messenger
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
