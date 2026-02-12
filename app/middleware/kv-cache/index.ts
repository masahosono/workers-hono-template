import { createMiddleware } from 'hono/factory'

type KVCacheOptions = {
  ttl?: number
  prefix?: string
}

type CachedResponse = {
  body: string
  contentType: string
  status: number
}

export const CACHE_REFRESH_HEADER = 'X-Cache-Refresh'

export const kvCache = (options: KVCacheOptions = {}) => {
  const { ttl = 3600, prefix = 'cache' } = options

  return createMiddleware<{ Bindings: CloudflareBindings }>(async (c, next) => {
    if (c.req.method !== 'GET') {
      return next()
    }

    const cacheKey = `${prefix}:${c.req.url}`
    const kv = c.env.CACHE

    const shouldRefresh = c.req.header(CACHE_REFRESH_HEADER) === 'true'

    if (!shouldRefresh) {
      const cached = await kv.get<CachedResponse>(cacheKey, 'json')
      if (cached) {
        return new Response(cached.body, {
          status: cached.status,
          headers: {
            'Content-Type': cached.contentType,
          },
        })
      }
    }

    await next()

    if (c.res.ok) {
      const clonedRes = c.res.clone()
      const body = await clonedRes.text()
      const contentType = clonedRes.headers.get('Content-Type') || 'text/plain'

      const cacheData: CachedResponse = {
        body,
        contentType,
        status: clonedRes.status,
      }
      c.executionCtx.waitUntil(kv.put(cacheKey, JSON.stringify(cacheData), { expirationTtl: ttl }))
    }

    return c.res
  })
}
