import { FastifyInstance } from 'fastify'
import websocket from '@fastify/websocket'
import pg from 'pg'
import type { WebSocket, RawData } from 'ws'

const { Client } = pg

// Track connected WebSocket clients
const clients = new Set<WebSocket>()

// Dedicated client for LISTEN (separate from pool)
let listenClient: pg.Client | null = null

interface RowChangePayload {
  operation: 'INSERT' | 'UPDATE' | 'DELETE'
  id: number
  data?: Record<string, unknown>
}

function broadcastToClients(message: string) {
  for (const client of clients) {
    if (client.readyState === 1) {
      // WebSocket.OPEN
      client.send(message)
    }
  }
}

async function setupListenClient(fastify: FastifyInstance) {
  listenClient = new Client({
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432', 10),
    database: process.env.PGDATABASE || 'airtable',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
  })

  listenClient.on('error', (err: Error) => {
    fastify.log.error({ err }, 'LISTEN client error')
  })

  await listenClient.connect()
  fastify.log.info('LISTEN client connected to PostgreSQL')

  // Subscribe to the row_changes channel
  await listenClient.query('LISTEN row_changes')
  fastify.log.info('Subscribed to row_changes channel')

  // Handle notifications
  listenClient.on('notification', (msg) => {
    if (msg.channel === 'row_changes' && msg.payload) {
      try {
        const payload: RowChangePayload = JSON.parse(msg.payload)
        fastify.log.info(
          `Row change: ${payload.operation} on row ${payload.id}`
        )

        // Broadcast to all connected WebSocket clients
        broadcastToClients(
          JSON.stringify({
            type: 'row_change',
            ...payload,
          })
        )
      } catch (err: unknown) {
        fastify.log.error({ err }, 'Failed to parse notification payload')
      }
    }
  })
}

export async function websocketPlugin(fastify: FastifyInstance) {
  // Register the WebSocket plugin
  await fastify.register(websocket)

  // Setup the dedicated LISTEN client
  await setupListenClient(fastify)

  // WebSocket route for realtime updates
  fastify.get('/ws', { websocket: true }, (socket, request) => {
    fastify.log.info(`WebSocket client connected from ${request.ip}`)

    // Add client to the set
    clients.add(socket)
    fastify.log.info(`Total connected clients: ${clients.size}`)

    // Send a welcome message
    socket.send(JSON.stringify({ type: 'connected', message: 'Connected to realtime updates' }))

    // Handle incoming messages (for future use, e.g., ping/pong)
    socket.on('message', (message: RawData) => {
      try {
        const data = JSON.parse(message.toString())
        if (data.type === 'ping') {
          socket.send(JSON.stringify({ type: 'pong' }))
        }
      } catch {
        // Ignore malformed messages
      }
    })

    // Handle client disconnect
    socket.on('close', () => {
      clients.delete(socket)
      fastify.log.info(`WebSocket client disconnected. Remaining: ${clients.size}`)
    })

    // Handle errors
    socket.on('error', (err: Error) => {
      fastify.log.error({ err }, 'WebSocket error')
      clients.delete(socket)
    })
  })

  // Cleanup on server close
  fastify.addHook('onClose', async () => {
    if (listenClient) {
      await listenClient.end()
      fastify.log.info('LISTEN client disconnected')
    }
    // Close all WebSocket connections
    for (const client of clients) {
      client.close()
    }
    clients.clear()
  })
}
