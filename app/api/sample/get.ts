import { createRoute, type RouteHandler, z } from '@hono/zod-openapi'

const route = createRoute({
  path: '/sample',
  method: 'get',
  description: '単品商品のメニューの一覧を取得します',
  responses: {
    200: {
      description: '成功時',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
          }),
        },
      },
    },
    400: {
      description: 'リクエストエラー',
      content: {
        'application/json': {
          schema: z.unknown(),
        },
      },
    },
    500: {
      description: 'サーバーエラー',
      content: {
        'application/json': {
          schema: z.unknown(),
        },
      },
    },
  },
})

const handler: RouteHandler<typeof route, AppEnv> = async (c) => {
  return c.json({ message: 'Hello World' }, 200)
}

export { route, handler }
