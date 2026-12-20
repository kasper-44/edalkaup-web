import assert from 'node:assert/strict'
import { inventoryListJsonLd, websiteJsonLd } from '@/lib/pageSeo'
import { jsonLdScript } from '@/lib/listingSeo'
import { DEALER_NAME, SITE_ORIGIN } from '@/lib/site'

const site = websiteJsonLd()
assert.equal(site['@type'], 'WebSite')
assert.equal(site.name, DEALER_NAME)
assert.equal(site.url, SITE_ORIGIN + '/')
assert.equal(site['@id'], SITE_ORIGIN + '#website')
for (const [path, title, viaCatalogue] of [
  ['/bilar', 'Bílar til sölu', false],
  ['/bilar/framleidandi/gmc', 'GMC bílar til sölu', false],
  ['/bilar/flokkur/pallbilar', 'Pallbílar til sölu', true],
] as const) {
  const page = inventoryListJsonLd([], path, title)
  assert.equal(page.isPartOf['@id'], site['@id'])
  assert.equal(page.breadcrumb['@type'], 'BreadcrumbList')
  const items = page.breadcrumb.itemListElement
  assert.deepEqual(items.map(i => i.item), [site.url, ...(viaCatalogue ? [SITE_ORIGIN + '/bilar'] : []), page.url])
  assert.equal(items[items.length - 1].name, title)
  assert.ok(items.every((i, n) => i.position === n + 1 && i['@type'] === 'ListItem'))
  assert.equal(page.mainEntity.numberOfItems, 0)
}
assert.ok(!jsonLdScript(inventoryListJsonLd([], '/bilar', '</script>')).includes('<'))
console.log('site name and breadcrumb tests passed')
