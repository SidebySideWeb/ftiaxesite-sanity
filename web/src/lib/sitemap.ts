import {resolveSiteOrigin} from './site-url'

export type SitemapEntry = {
  /** Greek (default) path, e.g. `/blog/foo/` */
  path: string
  /** Real content date only (Sanity `_updatedAt` / `publishedAt`). */
  lastmod?: string
}

/**
 * Always-indexable static routes (el path without locale prefix).
 * Blog index and terms are added conditionally by the sitemap route.
 */
export const STATIC_SITEMAP_PATHS: readonly SitemapEntry[] = [
  {path: '/'},
  {path: '/portfolio/'},
  {path: '/privacy/'},
  {path: '/cookies/'},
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

    const block = (loc: string) => `  <url>
    <loc>${escapeXml(loc)}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ''}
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
