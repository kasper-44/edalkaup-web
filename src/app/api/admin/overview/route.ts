import { isAuthorized } from '@/lib/supabaseAdmin'
import overview from './data.json'

export const dynamic = 'force-dynamic'

export function GET(req: Request) {
  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }
  if (!isAuthorized(req)) return Response.json({ error: 'Óheimilt' }, { status: 401, headers })
  return Response.json(overview, { headers })
}
