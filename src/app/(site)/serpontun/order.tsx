import Image from 'next/image'
import Link from 'next/link'
import { examplePath, examplePhoto, type OrderExample } from '@/lib/specialOrder'
import { formatIsk, formatIskNumber } from '@/lib/formatIsk'
import ArrowIcon from '@/components/ArrowIcon'
import styles from './order.module.css'

export function Illustration({ car, priority = false, full = false }: { car: OrderExample; priority?: boolean; full?: boolean }) {
  return (
    <figure className={styles.figure}>
      <Image src={examplePhoto(car)} alt={'Sýnismynd af annarri bifreið. ' + car.photo.name + '.'}
        width={car.photo.width} height={car.photo.height} preload={priority}
        sizes={full ? '(min-width: 1200px) 670px, (min-width: 960px) 55vw, 100vw' : '(min-width: 1200px) 567px, (min-width: 740px) 47vw, 100vw'} />
      <figcaption>Sýnismynd · annar bíll</figcaption>
    </figure>
  )
}

export function PhotoCredit({ car }: { car: OrderExample }) {
  return (
    <p className={styles.credit}>
      {car.photo.name}. Ljósmynd © <a href={car.photo.source} rel="noreferrer">Elise240SX á Wikimedia Commons</a>.{' '}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer" lang="en">CC BY-SA 4.0</a>. Stærð aðlöguð að skjá.
    </p>
  )
}

export function OrderGoal({ car, current }: { car: OrderExample; current: boolean }) {
  return current ? (
    <div className={styles.budget}>
      <span>Verðviðmið með VSK</span>
      <strong>{formatIsk(car.target)}</strong>
      <p>Viðmiðið nær til flutnings, skráningar og gjalda á Íslandi.</p>
    </div>
  ) : (
    <div className={styles.budget}>
      <strong>Fáðu heildarverð</strong>
      <p>Við könnum verð með VSK, flutningi, skráningu og gjöldum á Íslandi.</p>
    </div>
  )
}

export function OrderCard({ car, current, priority = false }: { car: OrderExample; current: boolean; priority?: boolean }) {
  return (
    <article className={styles.tile}>
      <Link href={examplePath(car)} prefetch={false} className={styles.card}>
        <Illustration car={car} priority={priority} />
        <div className={styles.content}>
          <h2>{car.name}</h2>
          <span className={styles.trim}>{car.trim}</span>
          <p className={styles.facts}>
            {current && <><span>{car.year}</span><span>{formatIskNumber(car.km)} km</span></>}
            <span>7 sæti</span><span>4×4</span>
          </p>
          <OrderGoal car={car} current={current} />
          <span className={styles.action}>Skoða {car.name} <ArrowIcon direction="right" /></span>
        </div>
      </Link>
      <PhotoCredit car={car} />
    </article>
  )
}
