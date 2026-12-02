import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { samePageNavClick, shouldScrollCurrentPage } from '@/lib/samePageNav'

const here = (pathname: string, search = '') => ({ pathname, search })

function click(overrides: Partial<{
  defaultPrevented: boolean
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
  button: number
}> = {}) {
  const state = { prevented: false, scrolled: null as { top: number } | null }
  const event = {
    defaultPrevented: overrides.defaultPrevented ?? false,
    metaKey: overrides.metaKey,
    ctrlKey: overrides.ctrlKey,
    shiftKey: overrides.shiftKey,
    altKey: overrides.altKey,
    button: overrides.button,
    preventDefault() { state.prevented = true },
  }
  return { event, state }
}

assert.equal(shouldScrollCurrentPage('/bilar', here('/bilar')), true)
assert.equal(shouldScrollCurrentPage('/', here('/')), true)
assert.equal(shouldScrollCurrentPage('/', here('/bilar')), false)
assert.equal(shouldScrollCurrentPage('/bilar', here('/')), false)
assert.equal(shouldScrollCurrentPage('/um-okkur', here('/um-okkur/')), true)
assert.equal(shouldScrollCurrentPage('/bilar/flokkur/jeppar', here('/bilar')), false)

// Active filters stay. The nav href does not name a different query.
assert.equal(shouldScrollCurrentPage('/bilar', here('/bilar', '?make=Volvo&q=xc60')), true)
assert.equal(shouldScrollCurrentPage('/bilar?make=Volvo&q=xc60', here('/bilar', '?q=xc60&make=Volvo')), true)
// A link that names a different query is a real navigation.
assert.equal(shouldScrollCurrentPage('/bilar?make=Audi', here('/bilar', '?make=Volvo')), false)
// In-page anchors keep their own scroll target.
assert.equal(shouldScrollCurrentPage('/#fyrirspurn', here('/')), false)
assert.equal(shouldScrollCurrentPage('https://example.com/bilar', here('/bilar')), false)

const same = click()
assert.equal(samePageNavClick('/bilar', here('/bilar'), same.event, (options) => { same.state.scrolled = options }), true)
assert.equal(same.state.prevented, true)
assert.deepEqual(same.state.scrolled, { top: 0 })

const filtered = click()
assert.equal(samePageNavClick('/bilar', here('/bilar', '?make=Volvo'), filtered.event, (options) => { filtered.state.scrolled = options }), true)
assert.equal(filtered.state.prevented, true)
assert.deepEqual(filtered.state.scrolled, { top: 0 })

const otherPage = click()
assert.equal(samePageNavClick('/um-okkur', here('/bilar'), otherPage.event, () => { otherPage.state.scrolled = { top: -1 } }), false)
assert.equal(otherPage.state.prevented, false)
assert.equal(otherPage.state.scrolled, null)

const differentQuery = click()
assert.equal(samePageNavClick('/bilar?make=Audi', here('/bilar', '?make=Volvo'), differentQuery.event, () => { differentQuery.state.scrolled = { top: -1 } }), false)
assert.equal(differentQuery.state.prevented, false)

for (const key of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const) {
  const modified = click({ [key]: true })
  assert.equal(samePageNavClick('/', here('/'), modified.event, () => { modified.state.scrolled = { top: -1 } }), false)
  assert.equal(modified.state.prevented, false)
}

const middle = click({ button: 1 })
assert.equal(samePageNavClick('/', here('/'), middle.event, () => { middle.state.scrolled = { top: -1 } }), false)

const already = click({ defaultPrevented: true })
assert.equal(samePageNavClick('/', here('/'), already.event, () => { already.state.scrolled = { top: -1 } }), false)

const root = process.cwd()
const header = fs.readFileSync(path.join(root, 'src/components/Header.tsx'), 'utf8')
const footer = fs.readFileSync(path.join(root, 'src/components/Footer.tsx'), 'utf8')
const navLink = fs.readFileSync(path.join(root, 'src/components/NavLink.tsx'), 'utf8')
const layout = fs.readFileSync(path.join(root, 'src/app/layout.tsx'), 'utf8')
const detail = fs.readFileSync(path.join(root, 'src/app/(site)/bilar/[slug]/page.tsx'), 'utf8')

assert.match(header, /<NavLink href="\/"/)
assert.match(header, /href=\{item\.href\}/)
assert.match(header, /setIsOpen\(false\)/)
assert.match(footer, /<NavLink href=\{link\.href\}/)
assert.match(footer, /<NavLink href=\{`\/bilar\/flokkur\/\$\{category\.slug\}`\}/)
assert.match(navLink, /samePageNavClick\(/)
assert.match(navLink, /window\.location/)
assert.match(navLink, /window\.scrollTo\(options\)/)
assert.match(layout, /data-scroll-behavior="smooth"/)
assert.match(detail.slice(detail.lastIndexOf('return (')), /return \(\s*<div>/)

console.log('same-page nav scroll checks passed')
