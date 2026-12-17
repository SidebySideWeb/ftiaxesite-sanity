/**
 * ponytail: smallest check that fails if sitemap bilingual XML shape breaks.
 * Run: node scripts/check-sitemap.mjs
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(root, 'src/lib/sitemap.ts'), 'utf8')

assert.match(source, /STATIC_SITEMAP_PATHS/)
assert.match(source, /xmlns:xhtml/)
assert.match(source, /hreflang="x-default"/)
assert.match(source, /buildSitemapIndexXml/)

const robots = readFileSync(join(root, 'public/robots.txt'), 'utf8')
assert.match(robots, /Sitemap: https:\/\/ftiaxesite\.gr\/sitemap\.xml/)
assert.match(robots, /Sitemap: https:\/\/ftiaxesite\.gr\/sitemap-index\.xml/)
assert.match(robots, /GPTBot/)
assert.match(robots, /Disallow: \/api\//)

const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8')
assert.match(llms, /ftiaxesite\.gr/)
assert.match(llms, /https:\/\/ftiaxesite\.gr\/en\//)

const layout = readFileSync(join(root, 'src/layouts/BaseLayout.astro'), 'utf8')
assert.match(layout, /og:image/)
assert.match(layout, /twitter:card/)
assert.match(layout, /summary_large_image/)

const routes = [
  'src/pages/sitemap.xml.ts',
  'src/pages/sitemap-index.xml.ts',
]
for (const file of routes) {
  assert.ok(readFileSync(join(root, file), 'utf8').includes('application/xml'))
}

console.log('[ftiaxesite] Sitemap/SEO check passed.')
