import assert from 'node:assert/strict'
import { formatPrice } from '@/lib/formatIsk'
import {
  breadcrumbJsonLd,
  carJsonLd,
  isNorthAmericanOrigin,
  jsonLdScript,
  listingCanonical,
  listingDocumentTitle,
  listingMetaDescription,
  siteDealerJsonLd,
  vehicleItemCondition,
  vehicleTitle,
} from '@/lib/listingSeo'
import { DEALER_PHONE_TEL } from '@/lib/site'
import type { ListingCar } from '@/lib/listingSeo'

const sierraWhite: ListingCar = {
  year: 2026,
  make: 'GMC',
  model: 'Sierra',
  trim: 'Denali MAX RANGE',
  exterior_colour: 'Hvítur',
  colour: 'Hvítur',
  mileage_km: 5000,
  location_country: 'US',
  price_isk: 1,
}

const sierraRed: ListingCar = {
  ...sierraWhite,
  exterior_colour: 'Dökkrautt',
  colour: 'Dökkrautt',
  mileage_km: 44000,
  price_isk: 1,
}

const grenadier: ListingCar = {
  year: 2023,
  make: 'Ineos',
  model: 'Grenadier',
  trim: 'Off-Road pakki',
  exterior_colour: 'Ljósbrúnn',
  colour: 'Ljósbrúnn',
  mileage_km: 36000,
  location_country: null,
  price_isk: 14990000,
  fuel_type: 'Dísel',
  body_type: 'Jeppi',
}

const transit: ListingCar = {
  year: 2020,
  make: 'Ford',
  model: 'Transit Custom',
  trim: 'L1H1',
  exterior_colour: 'Dökkgrár / charcoal metallic',
  colour: 'Dökkgrár',
  mileage_km: 182000,
  location_country: 'IS',
  price_isk: 2890000,
  fuel_type: 'Dísel',
  body_type: 'Sendibíll',
}

const sequoia: ListingCar = {
  year: 2026,
  make: 'Toyota',
  model: 'Sequoia',
  trim: 'TRD Pro',
  exterior_colour: 'Magnetic Gray Metallic',
  colour: 'Magnetic Gray Metallic',
  mileage_km: 9,
  location_country: 'US',
  price_isk: 25490000,
  fuel_type: 'Hybrid',
  body_type: 'SUV',
}

assert.equal(
  listingDocumentTitle(sierraWhite),
  'GMC Sierra Denali MAX RANGE 2026, hvítur, 5.000 km | Til sölu á Íslandi',
)
assert.equal(
  listingDocumentTitle(sierraRed),
  'GMC Sierra Denali MAX RANGE 2026, dökkrautt, 44.000 km | Til sölu á Íslandi',
)
assert.notEqual(listingDocumentTitle(sierraWhite), listingDocumentTitle(sierraRed))

assert.equal(
  listingDocumentTitle(grenadier),
  'Ineos Grenadier Off-Road pakki 2023, ljósbrúnn, 36.000 km | Til sölu á Íslandi',
)
assert.equal(
  listingMetaDescription(grenadier),
  `Ineos Grenadier Off-Road pakki 2023 til sölu hjá Eðalkaup — ${formatPrice(14990000)} · 36.000 km · ljósbrúnn. Hringdu í 699 2011.`,
)
assert.equal(listingMetaDescription(grenadier).includes('Norður-Ameríku'), false)
assert.equal(listingMetaDescription(grenadier).includes(formatPrice(grenadier.price_isk)), true)

assert.equal(
  listingDocumentTitle(transit),
  'Ford Transit Custom L1H1 2020, dökkgrár, 182.000 km | Til sölu á Íslandi',
)
assert.equal(listingDocumentTitle({ ...sierraWhite, year: 0 }), 'GMC Sierra Denali MAX RANGE, hvítur, 5.000 km | Til sölu á Íslandi')
assert.equal(listingDocumentTitle({ ...sierraWhite, model: 'Sierra 2026' }), 'GMC Sierra 2026 Denali MAX RANGE, hvítur, 5.000 km | Til sölu á Íslandi')
assert.equal(listingMetaDescription(transit).includes('Norður-Ameríku'), false)
assert.equal(listingMetaDescription(transit).includes('2.890.000 kr.'), true)
assert.equal(listingMetaDescription(transit).includes('kr..'), false)

assert.equal(listingMetaDescription(sequoia).includes('Í boði frá Bandaríkjunum.'), true)
assert.equal(listingMetaDescription(sequoia).includes('25.490.000 kr.'), true)
assert.equal(isNorthAmericanOrigin('US'), true)
assert.equal(isNorthAmericanOrigin('CA'), true)
assert.equal(isNorthAmericanOrigin('Canada'), true)
assert.equal(isNorthAmericanOrigin('IS'), false)
assert.equal(isNorthAmericanOrigin(null), false)
assert.equal(isNorthAmericanOrigin('UK'), false)

assert.equal(listingDocumentTitle({ ...grenadier, mileage_km: 0 }).endsWith('0 km | Til sölu á Íslandi'), true)
assert.equal(listingDocumentTitle({ ...grenadier, mileage_km: null }).includes('akstur ótilgreindur'), true)

const slug = '0678ccc0-da40-4524-9835-d6998911dd16'
const poisoned = {
  ...grenadier,
  title: '2023 Ineos Grenadier [SHOULDNOTAPPEARVIN123]',
  vin: 'SHOULDNOTAPPEARVIN123',
  price_isk: 14990000,
}
const carLd = carJsonLd(poisoned, slug)
const serialized = jsonLdScript(carLd)
assert.equal(carLd.name, '2023 Ineos Grenadier')
assert.equal(serialized.includes('SHOULDNOTAPPEARVIN123'), false)
assert.equal('vehicleIdentificationNumber' in carLd, false)
assert.equal(carLd.url, 'https://www.edalkaup.is/bilar/' + slug)
assert.equal(carLd.itemCondition, 'https://schema.org/UsedCondition')
const offer = carLd.offers as { price: number; seller: Record<string, string> }
assert.equal(offer.price, 14990000)
assert.equal('availability' in offer, false)
assert.equal(carLd.color, 'Ljósbrúnn')
assert.equal(carLd.vehicleConfiguration, 'Off-Road pakki')
assert.equal('additionalProperty' in carLd, false)
assert.equal('vehicleInteriorColor' in carLd, false)
assert.equal(carLd.bodyType, 'Jeppi')
assert.equal(carLd.fuelType, 'Dísel')
assert.deepEqual(carLd.vehicleEngine, { '@type': 'EngineSpecification', fuelType: 'Dísel' })
assert.equal('vehicleTransmission' in carLd, false)
assert.equal('numberOfDoors' in carLd, false)

const rich = carJsonLd(
  {
    ...grenadier,
    transmission: 'Sjálfskipting',
    engine: '3.0 dísel',
    doors: 5,
    vin: 'SALLAAA146A123456',
    in_transit: true,
  },
  slug,
)
assert.equal(rich.vehicleTransmission, 'Sjálfskipting')
assert.equal(rich.numberOfDoors, 5)
assert.equal('vehicleIdentificationNumber' in rich, false)
assert.deepEqual(rich.vehicleEngine, { '@type': 'EngineSpecification', name: '3.0 dísel', fuelType: 'Dísel' })
assert.equal('availability' in (rich.offers as object), false)

const unspecified = carJsonLd(
  { ...sierraWhite, transmission: 'Ótilgreint', doors: 0, engine: '  ', vin: '' },
  slug,
)
assert.equal('vehicleTransmission' in unspecified, false)
assert.equal('numberOfDoors' in unspecified, false)
assert.equal('vehicleEngine' in unspecified, false)
assert.equal('vehicleIdentificationNumber' in unspecified, false)
assert.equal(unspecified.vehicleConfiguration, 'Denali MAX RANGE')
assert.equal('vehicleConfiguration' in carJsonLd({ ...grenadier, trim: '  ' }, slug), false)
assert.equal('vehicleConfiguration' in carJsonLd({ ...grenadier, trim: 'Ótilgreint' }, slug), false)
assert.equal(offer.seller.name, 'Eðalkaup')
assert.equal(offer.seller.legalName, 'Úranus ehf.')
assert.equal(offer.seller.telephone, '+354 699 2011')
assert.equal(offer.seller.url, 'https://www.edalkaup.is')
assert.equal(offer.seller.areaServed, 'Iceland')

const fresh = carJsonLd({ ...grenadier, mileage_km: null, price_isk: 14990000 }, slug)
assert.equal('itemCondition' in fresh, false)
assert.deepEqual(fresh['@type'], ['Product', 'Car'])
assert.equal('mileageFromOdometer' in fresh, false)
assert.equal((fresh.offers as { price: number }).price, 14990000)

const crumbs = breadcrumbJsonLd(grenadier, slug)
assert.deepEqual(
  crumbs.itemListElement.map((item) => item.name),
  ['Forsíða', 'Bílar til sölu', 'Ineos Grenadier Off-Road pakki'],
)

assert.equal(
  vehicleTitle({
    make: 'Chevrolet',
    model: 'Silverado EV',
    trim: 'e4WD Crew Cab Max Range Trail Boss',
    title: 'Chevrolet Silverado EV e4WD Crew Cab Max Range Trail Boss',
    year: 2026,
  } as ListingCar),
  'Chevrolet Silverado EV e4WD Crew Cab Max Range Trail Boss',
)
assert.equal(
  vehicleTitle({
    make: 'Toyota',
    model: 'Sequoia',
    trim: 'TRD Pro',
    title: '2026 Toyota Sequoia TRD Pro',
    year: 2026,
  } as ListingCar),
  '2026 Toyota Sequoia TRD Pro',
)
assert.equal(
  vehicleTitle({
    make: 'Toyota',
    model: 'Sequoia',
    trim: 'TRD Pro',
    title: '2026 Toyota Sequoia TRD Pro [7SVAAABA1TX096896]',
    vin: '7SVAAABA1TX096896',
    year: 2026,
  } as ListingCar),
  '2026 Toyota Sequoia TRD Pro',
)
assert.equal(vehicleTitle(grenadier).startsWith('2023'), false)
assert.equal(listingCanonical(slug).startsWith('https://www.edalkaup.is/bilar/'), true)

const dealer = siteDealerJsonLd()
assert.equal(dealer['@type'], 'AutoDealer')
assert.deepEqual(dealer.sameAs, ['https://m.me/Edalkaup'])
assert.equal(dealer.address.streetAddress, 'Laugavegur 44')
assert.equal(dealer.address.postalCode, '101')
assert.equal(dealer.address.addressLocality, 'Reykjavík')
assert.equal(dealer.address.addressCountry, 'IS')
assert.equal(dealer.geo.latitude, 64.1446994)
assert.equal(dealer.geo.longitude, -21.9248892)
assert.equal(dealer.openingHours, 'Mo-Fr 09:00-17:00')
assert.deepEqual(dealer.openingHoursSpecification.dayOfWeek, [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
])
assert.equal(dealer.openingHoursSpecification.opens, '09:00')
assert.equal(dealer.openingHoursSpecification.closes, '17:00')
assert.equal(dealer.logo, 'https://www.edalkaup.is/logo.svg')
assert.equal('aggregateRating' in dealer, false)
assert.equal(JSON.stringify(dealer).toLowerCase().includes('aggregaterating'), false)
assert.equal(JSON.parse(jsonLdScript(dealer))['@type'], 'AutoDealer')
assert.equal(DEALER_PHONE_TEL, 'tel:+3546992011')

const zeroOffer = carJsonLd({ ...grenadier, price_isk: 0 }, slug)
assert.equal('offers' in zeroOffer, false)

const vistiq = carJsonLd(
  {
    id: 'd4697aa7-e980-483f-962d-690ffc0d1f2c',
    year: 2026,
    make: 'Cadillac',
    model: 'Vistiq',
    trim: 'Luxury AWD',
    mileage_km: 25,
    price_isk: 15990000,
  },
  'cadillac-vistiq-luxury-awd-d4697a',
)
assert.equal(vistiq.itemCondition, 'https://schema.org/NewCondition')
assert.equal(vehicleItemCondition({ id: 'D4697AA7-E980-483F-962D-690FFC0D1F2C', mileage_km: 25 }), 'https://schema.org/NewCondition')

const sequoiaLd = carJsonLd(
  { ...sequoia, id: '4a49453d-38c0-4f25-9968-dd1ce0c258db' },
  'toyota-sequoia-trd-pro-4a4945',
)
assert.equal(sequoia.mileage_km, 9)
assert.equal(sequoiaLd.itemCondition, 'https://schema.org/UsedCondition')

const volvo = carJsonLd(
  {
    id: '29697a67-a730-4120-8e1b-449541243557',
    year: 2026,
    make: 'Volvo',
    model: 'XC60',
    trim: 'T8 Ultra Ultimate Dark Plus',
    mileage_km: 4000,
    price_isk: 10890000,
  },
  'volvo-xc60-t8-ultra-ultimate-dark-plus-29697a',
)
assert.equal(volvo.itemCondition, 'https://schema.org/UsedCondition')

const unmeasured = carJsonLd(
  {
    id: '3740743b-86e6-4efe-8da1-14ea7049189e',
    year: 2026,
    make: 'Dacia',
    model: 'Duster',
    mileage_km: null,
    price_isk: 1,
  },
  'dacia-duster-expression-hybrid-awd-374074',
)
assert.equal('itemCondition' in unmeasured, false)
assert.equal(vehicleItemCondition({ id: '3740743b-86e6-4efe-8da1-14ea7049189e', mileage_km: null }), undefined)
assert.equal(vehicleItemCondition({ mileage_km: 0 }), undefined)

console.log('listingSeo tests passed')
