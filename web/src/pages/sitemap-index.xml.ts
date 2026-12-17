import type {APIRoute} from 'astro'

export const prerender = false

/** Legacy Search Console / robots URL → single sitemap. */
export const GET: APIRoute = async () => {
  return new Response(null, {
    status: 301,
    headers: {
      Location: '/sitemap.xml',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
