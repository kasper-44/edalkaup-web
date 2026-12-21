import CarCard from '@/components/CarCard'
import type { Car } from '@/data/cars'
import { withCardImages } from '@/lib/withCardImages'

/** Lead with the dealer's selection, then fill the grid with the latest priced ads. */
export default async function FeaturedCars({ cars, cover }: { cars: Car[]; cover: Car | null }) {
  const recent = cars.filter(car => car.price > 0 && car.id !== cover?.id)
  const listings = await withCardImages((cover ? [cover, ...recent] : recent).slice(0, 6))
  if (!listings.length) return <p className="text-gray-600 dark:text-slate-300 py-6">Engir bílar til sýnis í augnablikinu. Skoðaðu síðuna aftur síðar eða hafðu samband um auglýstan bíl.</p>
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {listings.map((car, index) => <CarCard key={car.id} car={car} eagerLink={index === 0} />)}
    </div>
  )
}
