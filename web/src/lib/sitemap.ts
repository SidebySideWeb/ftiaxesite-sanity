import {resolveSiteOrigin} from './site-url'

export type SitemapEntry = {
  path: string
  lastmod?: string
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority?: number
}

/** Static indexable routes (el path without locale prefix). */
export const STATIC_SITEMAP_PATHS: readonly SitemapEntry[] = [
  {path: '/', changefreq: 'weekly', priority: 1},
  {path: '/portfolio/', changefreq: 'monthly', priority: 0.8},
  {path: '/blog/', changefreq: 'weekly', priority: 0.7},
  {path: '/privacy/', changefreq: 'yearly', priority: 0.3},
  {path: '/cookies/', changefreq: 'yearly', priority: 0.3},
  {path: '/terms/', changefreq: 'yearly', priority: 0.3},
]

function abs(origin: string, path: string): string {
  return new URL(path.startsWith('/') ? path : `/${path}`, `${origin}/`).href
}

function enPath(path: string): string {
  if (path === '/') return '/en/'
  return `/en${path.startsWith('/') ? path : `/${path}`}`
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function formatLastmod(value?: string): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString().slice(0, 10)
}

/** Build a bilingual sitemap with xhtml hreflang alternates. */
export function buildSitemapXml(
  entries: readonly SitemapEntry[],
  site: string | URL | undefined | null = undefined,
): string {
  const origin = resolveSiteOrigin(site)
  const urls = entries.flatMap((entry) => {
    const elLoc = abs(origin, entry.path)
    const enLoc = abs(origin, enPath(entry.path))
    const lastmod = formatLastmod(entry.lastmod)
    const changefreq = entry.changefreq
    const priority = entry.priority

    const block = (loc: string) => `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `
    <changefreq>${changefreq}</changefreq>` : ''}${priority != null ? `
    <priority>${priority.toFixed(1)}</priority>` : ''}
    <xhtml:link rel="alternate" hreflang="el" href="${escapeXml(elLoc)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enLoc)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(elLoc)}" />
  </url>`

    return [block(elLoc), block(enLoc)]
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
}

export function buildSitemapIndexXml(
  sitemapPath = '/sitemap.xml',
  site: string | URL | undefined | null = undefined,
): string {
  const origin = resolveSiteOrigin(site)
  const loc = abs(origin, sitemapPath)
  const lastmod = new Date().toISOString().slice(0, 10)
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
</sitemapindex>
`
}
