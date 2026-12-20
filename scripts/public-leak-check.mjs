#!/usr/bin/env node
// Fails (exit 1) if an admin-only field reaches anything the public can fetch.
//
//   node scripts/public-leak-check.mjs <base-url> [--sentinel TEXT]... [--static .next/static]
//
// For every URL in /sitemap.xml plus a few fixed pages it fetches the HTML and the RSC
// payload (`RSC: 1`) and looks for the keys `source_url` / `internal_note` (and camelCase)
// and any --sentinel value. It also checks that /api/admin/cars refuses an unauthenticated
// GET without echoing the fields, and (with --static) scans the shipped client chunks.
// Chunks that only the password-gated /stjorn admin pages load contain the field *names*
// (form labels) and are skipped; they never contain values.
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const base = (args.find((a) => /^https?:\/\//.test(a)) || 'http://127.0.0.1:3000').replace(/\/$/, '')
const sentinels = []
let staticDir = null
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--sentinel') sentinels.push(args[++i])
  if (args[i] === '--static') staticDir = args[++i]
}
const KEYS = ['source_url', 'internal_note', 'sourceUrl', 'internalNote']
const needles = [...KEYS, ...sentinels]
const UA = { 'user-agent': 'Mozilla/5.0 (public-leak-check)' }
const failures = []
let checked = 0

function scan(label, text) {
  checked++
  for (const needle of needles) if (text.includes(needle)) failures.push(`${label} contains ${JSON.stringify(needle)}`)
}

const sitemap = await (await fetch(`${base}/sitemap.xml`, { headers: UA })).text()
scan('/sitemap.xml', sitemap)
const robots = await (await fetch(`${base}/robots.txt`, { headers: UA })).text()
scan('/robots.txt', robots)

const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname || '/')
const paths = [...new Set(['/', '/bilar', '/gmc-sierra-ev', '/manifest.webmanifest',
  '/fyrirspurn/edaldekk', '/fyrirspurn/edalpartar', ...urls])]
const suggestions = ['allir', 'rafmagnspallbilar', 'rafmagnsbilar', 'pallbilar', 'jeppar', 'sendibilar']
for (const group of suggestions) {
  const url = '/api/valkostir/' + group
  const res = await fetch(base + url, { headers: UA })
  if (!res.ok) failures.push(url + ' failed to load: ' + res.status)
  scan(url, await res.text())
}
const adminChunkSources = new Set()
for (const p of paths) {
  for (const [kind, headers] of [['html', UA], ['rsc', { ...UA, RSC: '1' }]]) {
    const res = await fetch(base + p, { headers, redirect: 'manual' })
    // A redirect (UUID to pretty slug) has no body; the target page is crawled on its own.
    if (res.status >= 300 && res.status < 400) continue
    scan(`${p} [${kind}]`, await res.text())
  }
}
// Public JSON a visitor can reach: the admin API must refuse without the password.
const api = await fetch(`${base}/api/admin/cars?status=live`, { headers: UA })
if (api.status !== 401) failures.push(`/api/admin/cars without a password returned ${api.status}, expected 401`)
scan('/api/admin/cars (no password)', await api.text())
const apiPatch = await fetch(`${base}/api/admin/cars`, {
  method: 'PATCH',
  headers: { ...UA, 'content-type': 'application/json' },
  body: JSON.stringify({ id: 'x', internal_note: 'x' }),
})
if (apiPatch.status !== 401) failures.push(`PATCH /api/admin/cars without a password returned ${apiPatch.status}, expected 401`)

if (staticDir) {
  // Webpack emits route groups literally (e.g. "(site)") and may percent-encode
  // dynamic segments. Compare full paths in both sets, not just filenames.
  function chunks(html) {
    return Array.from(html.matchAll(/\/_next\/static\/([A-Za-z0-9_~./%()\[\]\-]+)/g), match => {
      try { return decodeURIComponent(match[1]) } catch { return match[1] }
    })
  }
  for (const p of ['/stjorn', '/stjorn/nyr']) {
    const html = await (await fetch(base + p, { headers: UA })).text()
    for (const chunk of chunks(html)) adminChunkSources.add(chunk)
  }
  const publicHtml = (await Promise.all(paths.filter((p) => !p.startsWith('/stjorn')).map(async (p) => (await fetch(base + p, { headers: UA, redirect: 'manual' })).text()))).join('\n')
  const publicChunkSources = new Set(chunks(publicHtml))
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  for (const file of walk(staticDir)) {
    if (!/\.(js|css|json|html)$/.test(file)) continue
    const rel = path.relative(staticDir, file).split(path.sep).join('/')
    const text = fs.readFileSync(file, 'utf8')
    const hit = needles.find((n) => text.includes(n))
    if (!hit) { checked++; continue }
    const adminOnly = adminChunkSources.has(rel) && !publicChunkSources.has(rel) && !publicHtml.includes(`/_next/static/${rel}`)
    if (sentinels.some((s) => text.includes(s))) failures.push(`client chunk ${rel} contains a sentinel value`)
    else if (!adminOnly) failures.push(`client chunk ${rel} contains ${JSON.stringify(hit)} and was not proven exclusive to admin pages`)
    checked++
  }
}

if (failures.length) {
  console.error(`LEAK: ${failures.length} problem(s) in ${checked} responses/files`)
  for (const f of failures) console.error(' - ' + f)
  process.exit(1)
}
console.log(`OK: ${checked} responses/files checked (${paths.length} pages x html+rsc, public suggestions, sitemap, robots, admin API${staticDir ? ', client chunks' : ''}); none contain ${needles.join(', ')}`)
