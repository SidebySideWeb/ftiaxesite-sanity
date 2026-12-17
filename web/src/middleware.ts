import {defineMiddleware} from 'astro:middleware'
import {loadHomeForRequest, runWithHomeContent} from './data/content'
import {getLocaleFromPath, stripLocalePrefix, type Locale} from './lib/locale'
import {buildSecurityHeaders} from './lib/security-headers'

const securityHeaders = buildSecurityHeaders()
const LOCALE_HEADER = 'x-ftiaxesite-locale'
const PATH_HEADER = 'x-ftiaxesite-public-path'

function withSecurityHeaders(response: Response): Response {
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value)
  }
  return response
}

export const onRequest = defineMiddleware(async (context, next) => {
  const {pathname} = context.url

  if (pathname === '/en') {
    return withSecurityHeaders(context.redirect('/en/', 301))
  }

  const headerLocale = context.request.headers.get(LOCALE_HEADER)
  const locale: Locale =
    headerLocale === 'en' || headerLocale === 'el' ? headerLocale : getLocaleFromPath(pathname)

  context.locals.locale = locale
  context.locals.publicPath = context.request.headers.get(PATH_HEADER) || pathname

  const home = await loadHomeForRequest(locale)
  context.locals.homeContent = home

  const respond = async () => {
    // English URLs share the unprefixed pages via rewrite.
    if (locale === 'en' && !headerLocale) {
      const target = stripLocalePrefix(pathname)
      const rewriteUrl = new URL(target + context.url.search, context.url)
      const headers = new Headers(context.request.headers)
      headers.set(LOCALE_HEADER, 'en')
      headers.set(PATH_HEADER, pathname)
      const rewritten = await context.rewrite(
        new Request(rewriteUrl, {method: context.request.method, headers}),
      )
      // Keep real 404s for unknown /en/... paths; force 200 when the target exists.
      if (rewritten.status === 404) {
        return withSecurityHeaders(rewritten)
      }
      if (rewritten.status !== 200) {
        return withSecurityHeaders(
          new Response(rewritten.body, {
            status: 200,
            statusText: 'OK',
            headers: rewritten.headers,
          }),
        )
      }
      return withSecurityHeaders(rewritten)
    }

    return withSecurityHeaders(await next())
  }

  return runWithHomeContent(home, respond)
})
