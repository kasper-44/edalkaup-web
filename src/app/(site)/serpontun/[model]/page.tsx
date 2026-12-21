import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CallLink from '@/components/CallLink'
import ArrowIcon from '@/components/ArrowIcon'
import { formatIskNumber } from '@/lib/formatIsk'
import { pageMetadata } from '@/lib/pageSeo'
import { SITE_ORIGIN } from '@/lib/site'
import { currentOrderExamples, examplePath, orderExamples, orderTitle } from '@/lib/specialOrder'
import { Illustration, OrderGoal, PhotoCredit } from '../order'
import { OrderAction, OrderInquiry } from '../inquiry'
import styles from '../order.module.css'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ model: string }> }

async function selected({ params }: Props) {
  const { model } = await params
  return orderExamples.find(car => car.slug === model) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const car = await selected(props)
  const title = car.name + ' ' + car.trim + ' í sérpöntun'
  const description = 'Sjö sæta rafjeppi með fjórhjóladrifi. Fáðu óbindandi tilboð með VSK, flutningi og skráningu á Íslandi. Framboð er kannað fyrir hverja beiðni.'
  const meta = pageMetadata(title, description, examplePath(car))
  const preview = {
    url: '/images/serpontun/' + car.slug + '-deila.jpg', type: 'image/jpeg', width: 1200, height: 630,
    alt: title + '. Sýnismynd af annarri bifreið. Ljósmynd © Elise240SX, CC BY-SA 4.0.',
  }
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [preview] },
    twitter: { ...meta.twitter, images: [preview] },
  }
}

export default async function SpecialOrderPage(props: Props) {
  const car = await selected(props)
  const current = currentOrderExamples()
  const other = orderExamples.find(item => item.slug !== car.slug)!
  return (
    <div className={styles.orders + ' site-offset'}>
      <div className="dealer-container">
        <nav aria-label="Brauðmolar" className={styles.crumbs}>
          <Link href="/bilar" prefetch={false}>Bílar til sölu</Link><span>/</span>
          <Link href="/serpontun" prefetch={false}>Sérpöntun</Link>
        </nav>
        <div className={styles.feature}>
          <Illustration car={car} full priority />
          <div className={styles.summary}>
            <div className={styles.label}>Sérpöntun · Rafjeppi</div>
            <h1>{car.name}</h1>
            <p className={styles.trim}>{car.trim} · 7 sæti · 4×4</p>
            {current && (
              <p className={styles.facts}><span>Dæmi frá Kanada</span><span>{car.year}</span><span>{formatIskNumber(car.km)} km</span></p>
            )}
            <OrderGoal car={car} current={current} />
            <p className={styles.explainer}>Bíllinn er ekki á lager. Verð og framboð eru óstaðfest. Fyrirspurnin er óbindandi.</p>
            <div data-contact-actions className={styles.actions}>
              <OrderAction />
              <CallLink placement="car_detail" className={styles.phone}>699 2011</CallLink>
            </div>
            <Link href="/serpontun" prefetch={false} className={styles.moreLink}>Bera saman við {other.name} <ArrowIcon direction="right" /></Link>
          </div>
        </div>
        <div className={styles.more}>
          <section className={styles.fine}>
            {current ? <>
              <h2>Viðmið fyrir leitina</h2>
              <p>Við miðum við {car.name} {car.trim} sem var auglýstur í Kanada 21. desember 2026. Bíllinn er ekki frátekinn.</p>
              <dl>
                <div><dt>Árgerð</dt><dd>{car.year}</dd></div>
                <div><dt>Akstur</dt><dd>{formatIskNumber(car.km)} km</dd></div>
                <div><dt>Litur</dt><dd>{car.colour}</dd></div>
              </dl>
            </> : <h2>Leit að {car.name}</h2>}
            <h2>Áður en þú pantar</h2>
            <p>Norður-amerískar útgáfur geta verið með önnur hleðslutengi en evrópskar. Við könnum hvort hægt sé að skrá bílinn og hlaða hann heima og á hraðhleðslustöðvum á Íslandi.</p>
            <p>{car.slug === 'kia-ev9'
              ? <>Ábyrgð Kia Canada gildir ekki við varanlega notkun á Íslandi. <a className={styles.terms} href="https://www.kia.ca/content/dam/marketing/documents/en/warranty/2024-2025.pdf#page=11" rel="noreferrer">Skilmálar Kia Canada (PDF á ensku)</a>.</>
              : <>Við gerum ekki ráð fyrir að kanadísk verksmiðjuábyrgð Hyundai gildi á Íslandi. <a className={styles.terms} href="https://www.hyundaicanada.com/content/dam/hac/images/Feature/OwnersSection/Manuals/English/2023/2022%20Service%20Passport/Hyundai%20Canada%20Passport%20ENG.pdf#page=8" rel="noreferrer">Skilmálar Hyundai Canada (PDF á ensku)</a>.</>}{' '}
              Við förum yfir ábyrgðina með þér. Lögbundinn réttur þinn sem neytanda stendur óbreyttur.
            </p>
            <p>Þú færð upplýsingar um tiltekinn bíl, myndir af honum, heildarverð og áætlaðan afhendingartíma áður en þú ákveður þig.</p>
            <PhotoCredit car={car} />
          </section>
          <div id="fyrirspurn" className={styles.form}>
            <h2 className="sr-only">Óbindandi fyrirspurn um {car.name}</h2>
            <OrderInquiry key={car.slug} carTitle={current ? orderTitle(car) : car.name + ' ' + car.trim}
              carReference={car.ref} carUrl={SITE_ORIGIN + examplePath(car)} other={other.name} />
          </div>
        </div>
        <div className={styles.options}>
          <Link href={examplePath(other)} prefetch={false}>Skoða {other.name} <ArrowIcon direction="right" /></Link>
          <Link href="/serpontun" prefetch={false}>Bera saman rafjeppana <ArrowIcon direction="right" /></Link>
          <Link href="/bilainnflutningur" prefetch={false}>Um innflutning <ArrowIcon direction="right" /></Link>
        </div>
      </div>
    </div>
  )
}
