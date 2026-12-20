import assert from 'node:assert/strict'
import { sitePathname } from './sitePathname'

for (const path of ['/', '/index', '/index/']) {
  assert.equal(sitePathname(path), '/')
}
for (const path of ['/bilar', '/bilar/index', '/indexing', '/um-okkur', '/hafa-samband', '/volvo-ex60/edalkaup']) {
  assert.equal(sitePathname(path), path)
}
