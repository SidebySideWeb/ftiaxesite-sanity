import type {APIRoute} from 'astro'
import {buildSitemapXml, STATIC_SITEMAP_PATHS, type SitemapEntry} from '../lib/sitemap'
import {fetchHomePage, fetchPosts} from '../lib/sanity'

export const prerender = false

export const GET: APIRoute = async ({site}) => {
  const [posts, home] = await Promise.all([
    fetchPosts().catch(() => []),
    fetchHomePage().catch(() => null),
  ])

  const entries: SitemapEntry[] = STATIC_SITEMAP_PATHS.map((entry) => {
    if (entry.path === '/' && home?._updatedAt) {
      return {path: '/', lastmod: home._updatedAt}
    }
    return {...entry}
  })

  // Blog index only when at least one published post exists.
  if (posts.length > 0) {
    const newest = posts.reduce<string | undefined>((acc, post) => {
      const stamp = post._updatedAt || post.publishedAt
      if (!stamp) return acc
      if (!acc) return stamp
      return new Date(stamp) > new Date(acc) ? stamp : acc
    }, undefined)
    entries.push({path: '/blog/', lastmod: newest})
  }

  // TODO(legal): re-add /terms/ to the sitemap once real terms copy replaces the placeholder.

  for (const post of posts) {
    const slug = post.slug?.current?.trim()
    if (!slug) continue
    entries.push({
      path: `/blog/${slug}/`,
      lastmod: post._updatedAt || post.publishedAt,
    })
  }

  const xml = buildSitemapXml(entries, site)

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
