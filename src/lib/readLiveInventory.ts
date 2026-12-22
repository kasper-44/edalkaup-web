import type { SupabaseClient } from '@supabase/supabase-js'
import { orderByNewestListing } from './publicCarOrder'
import { preparePublicRows } from './publicRows'

// Request only the fields available on the deployed schema. The VIN and
// original images are inputs to the redaction and gallery steps and must
// never be returned to a browser. Additional display fields need review.
const listingFields = [
  'id', 'title', 'make', 'model', 'year', 'trim', 'price_isk', 'mileage_km',
  'fuel_type', 'transmission', 'body_type', 'colour', 'exterior_colour',
  'interior_colour', 'drivetrain', 'engine', 'doors', 'seats', 'description_is',
  'images', 'status', 'location_country', 'vin', 'images_original', 'created_at',
  'battery_kwh', 'horsepower_hp', 'range_km', 'towing_kg', 'vat_label',
].join(',')

// No user input can select columns, tables, filters or ordering. A privileged
// client bypasses RLS so enforce publication again before any cache or render.
export async function readLiveInventory(client: Pick<SupabaseClient, 'from'>) {
  const query = client.from('cars').select(listingFields).eq('status', 'live')
  const { data, error } = await orderByNewestListing(query)
  if (error || !Array.isArray(data)) throw new Error('Ekki tókst að sækja bíla til sölu.')
  return preparePublicRows(data.filter(row => row?.status === 'live'))
}
