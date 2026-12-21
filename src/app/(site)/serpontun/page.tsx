import Link from 'next/link'
import ArrowIcon from '@/components/ArrowIcon'
import { currentOrderExamples, examplePath, orderExamples } from '@/lib/specialOrder'
import { formatIsk, formatIskNumber } from '@/lib/formatIsk'
import { pageMetadata } from '@/lib/pageSeo'
import { SITE_ORIGIN } from '@/lib/site'
import { jsonLdScript } from '@/lib/listingSeo'
import { OrderCard } from './order'
import styles from './order.module.css'

export const dynamic = 'force-dynamic'

const title = 'Sjö sæta rafjeppar í sérpöntun'
const description = 'Kia EV9 og Hyundai IONIQ 9 með fjórhjóladrifi. Berðu saman sjö sæta rafjeppa og fáðu óbindandi tilboð í innflutning til Íslands.'
const meta = pageMetadata(title, description, '/serpontun')
const preview = {
  url: '/images/serpontun/rafjeppar-deila.jpg', type: 'image/jpeg', width: 1200, height: 630,
  alt: 'Kia EV9 og Hyundai IONIQ 9 í sérpöntun. Sýnismyndir © Elise240SX, CC BY-SA 4.0.',
}
export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, images: [preview] },
  twitter: { ...meta.twitter, images: [preview] },
}

export default function OrderPage() {
  const current = currentOrderExamples()
  const schema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, inLanguage: 'is',
    url: SITE_ORIGIN + '/serpontun',
    mainEntity: {
      '@type': 'ItemList', numberOfItems: orderExamples.length,
      itemListElement: orderExamples.map((car, i) => ({
        '@type': 'ListItem', position: i + 1, name: car.name + ' ' + car.trim, url: SITE_ORIGIN + examplePath(car),
      })),
    },
  }
  return (
    <div className={styles.orders + ' site-offset'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }} />
      <div className="dealer-container">
        <nav aria-label="Brauðmolar" className={styles.crumbs}>
          <Link href="/bilar" prefetch={false}>Bílar til sölu</Link><span>/</span>Sérpöntun
        </nav>
        <header className={styles.lead}>
          <h1>Sjö sæta rafjeppar <em>í sérpöntun</em></h1>
          <p>Báðir eru með fjórhjóladrifi. Við leitum að bíl fyrir þig erlendis og gerum þér óbindandi tilboð.</p>
          {current && <p className={styles.notice}>Dæmi frá Kanada · 21. desember 2026. Bílarnir eru ekki á lager. Verð og framboð eru óstaðfest.</p>}
        </header>
        {current && (
          <section id="samanburdur" className={styles.compare} aria-labelledby="verdvidmid">
            <h2 id="verdvidmid">Verðviðmið með VSK, flutningi og skráningu á Íslandi</h2>
            <div>
              {orderExamples.map(car => (
                <Link key={car.slug} href={examplePath(car)} prefetch={false}>
                  <span>{car.name}<small>{car.year} · {formatIskNumber(car.km)} km</small></span>
                  <strong>{formatIsk(car.target)} <ArrowIcon direction="right" /></strong>
                </Link>
              ))}
            </div>
          </section>
        )}
        <div className={styles.grid}>
          {orderExamples.map((car, i) => <OrderCard key={car.slug} car={car} current={current} priority={i === 0} />)}
        </div>
        <div className={styles.options}>
          <Link href="/bilar?q=Kia+EV5" prefetch={false}>Skoða fimm sæta Kia EV5 <ArrowIcon direction="right" /></Link>
          <Link href="/bilar?q=Volvo+EX90" prefetch={false}>Skoða Volvo EX90 <ArrowIcon direction="right" /></Link>
          <Link href="/bilainnflutningur" prefetch={false}>Um innflutning <ArrowIcon direction="right" /></Link>
        </div>
      </div>
    </div>
  )
}
