import Fastify from 'fastify'
import cors from '@fastify/cors'
import { rowsRoutes } from './routes/rows.js'
import { websocketPlugin } from './websocket.js'

const fastify = Fastify({ logger: true })

await fastify.register(cors, {
  origin: true,
})

// Register routes
await fastify.register(rowsRoutes)

// Register WebSocket plugin for realtime updates
await fastify.register(websocketPlugin)

fastify.get('/health', async () => {
  return { status: 'ok' }
})

const start = async () => {
  try {
    await fastify.listen({ port: 3001, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
