import type {APIRoute} from 'astro'
import {buildSitemapXml, STATIC_SITEMAP_PATHS, type SitemapEntry} from '../lib/sitemap'
import {fetchPosts} from '../lib/sanity'

export const prerender = false

export const GET: APIRoute = async ({site}) => {
  const posts = await fetchPosts().catch(() => [])
  const postEntries: SitemapEntry[] = posts
    .map((post) => {
      const slug = post.slug?.current?.trim()
      if (!slug) return null
      return {
        path: `/blog/${slug}/`,
        lastmod: post.publishedAt,
        changefreq: 'monthly' as const,
        priority: 0.6,
      }
    })
    .filter((entry): entry is SitemapEntry => entry != null)

  const xml = buildSitemapXml([...STATIC_SITEMAP_PATHS, ...postEntries], site)

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
