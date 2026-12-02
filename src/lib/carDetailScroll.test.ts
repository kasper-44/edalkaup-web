import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const page = fs.readFileSync(path.join(root, 'src/app/(site)/bilar/[slug]/page.tsx'), 'utf8')
const layout = fs.readFileSync(path.join(root, 'src/app/layout.tsx'), 'utf8')
const css = fs.readFileSync(path.join(root, 'src/app/globals.css'), 'utf8')

const returned = page.slice(page.lastIndexOf('return ('))

// Next 16.2 scrolls with findDOMNode. A fragment whose first nodes are hoisted
// into <head> makes that walk abort, so a car page keeps the list scroll offset.
assert.match(returned, /return \(\s*<div>/)
assert.doesNotMatch(returned, /return \(\s*<>/)
assert.match(returned, /<meta property="og:type"/)
assert.match(returned, /application\/ld\+json/)

// Smooth scrolling stays for in-page anchors. Next only disables it during
// route transitions when <html> opts in.
assert.match(css, /scroll-behavior:\s*smooth/)
assert.match(layout, /<html[^>]*data-scroll-behavior="smooth"/)

console.log('car detail scroll regression checks passed')
