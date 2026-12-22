// The server role bypasses RLS. Only authorised admin handlers and the
// fixed live-inventory query may use this client. Never forward a user token.
import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = 'https://fakjyfokweehxsonfbez.supabase.co'
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Keep module discovery independent from network and credential availability.
let client: SupabaseClient | undefined
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, property) {
    if (!serviceKey) throw new Error('Supabase server configuration is missing.')
    client ??= createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    })
    const value = Reflect.get(client, property)
    return typeof value === 'function' ? value.bind(client) : value
  },
})

// Simple shared-secret check for admin API routes.
export function isAuthorized(req: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return false
  const header = req.headers.get('x-admin-password')
  return header === expected
}
