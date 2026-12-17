import type {APIRoute} from 'astro'
import {buildSitemapIndexXml} from '../lib/sitemap'

export const prerender = false

/** Keep legacy robots/Search Console URL working. */
export const GET: APIRoute = async ({site}) => {
  return new Response(buildSitemapIndexXml('/sitemap.xml', site), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
