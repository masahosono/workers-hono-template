import * as sample from '@api/sample'
import { OpenAPIHono } from '@hono/zod-openapi'
import { kvCache } from '@middleware/kv-cache'
import { cors } from 'hono/cors'

const app = new OpenAPIHono<AppEnv>().basePath('/api')

app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }),
)
app.use(sample.get.route.getRoutingPath(), kvCache({ ttl: 60, prefix: 'api-cache' }))

const routes = app.openapi(sample.get.route, sample.get.handler)

export type AppType = typeof routes

export default { fetch: app.fetch }
