/**
 * ponytail: smallest check that fails if sitemap/SEO crawl contracts break.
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
assert.doesNotMatch(source, /changefreq/)
assert.doesNotMatch(source, /priority/)
assert.doesNotMatch(source, /\/terms\//)

const robots = readFileSync(join(root, 'public/robots.txt'), 'utf8')
assert.match(robots, /Sitemap: https:\/\/ftiaxesite\.gr\/sitemap\.xml/)
assert.doesNotMatch(robots, /sitemap-index/)
assert.match(robots, /GPTBot/)
assert.match(robots, /AdsBot-Google[\s\S]*Disallow: \/api\//)
assert.match(robots, /AdsBot-Google-Mobile[\s\S]*Disallow: \/quote\//)
assert.match(robots, /User-agent: Bytespider\r?\nDisallow: \//)
assert.match(robots, /User-agent: CCBot\r?\nDisallow: \//)

const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8')
assert.match(llms, /https:\/\/ftiaxesite\.gr\/en\//)

const layout = readFileSync(join(root, 'src/layouts/BaseLayout.astro'), 'utf8')
assert.match(layout, /og:image/)
assert.match(layout, /og:image:width/)
assert.match(layout, /og:image:height/)
assert.match(layout, /og-default\.jpg/)
assert.match(layout, /twitter:card/)

const config = readFileSync(join(root, 'astro.config.mjs'), 'utf8')
assert.match(config, /routing:\s*['"]manual['"]/)

const middleware = readFileSync(join(root, 'src/middleware.ts'), 'utf8')
assert.match(middleware, /context\.rewrite/)
assert.match(middleware, /status === 404/)

assert.ok(readFileSync(join(root, 'src/pages/sitemap.xml.ts'), 'utf8').includes('application/xml'))
assert.match(readFileSync(join(root, 'src/pages/sitemap-index.xml.ts'), 'utf8'), /status:\s*301/)

console.log('[ftiaxesite] Sitemap/SEO check passed.')
