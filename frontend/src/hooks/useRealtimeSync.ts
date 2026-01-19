import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import type { Row } from "../types/row"

function getDefaultWsUrl() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
  return `${protocol}//${window.location.host}/ws`
}

const WS_URL = import.meta.env.VITE_WS_URL || getDefaultWsUrl()

// Reconnection config
const INITIAL_RECONNECT_DELAY = 1000
const MAX_RECONNECT_DELAY = 30000
const RECONNECT_MULTIPLIER = 1.5

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "reconnecting"

interface RowChangeMessage {
  type: "row_change"
  operation: "INSERT" | "UPDATE" | "DELETE"
  id: number
  data?: Partial<Row>
}

interface ConnectedMessage {
  type: "connected"
  message: string
}

type WSMessage = RowChangeMessage | ConnectedMessage

function isRowChangeMessage(msg: WSMessage): msg is RowChangeMessage {
  return msg.type === "row_change"
}

export function useRealtimeSync() {
  const queryClient = useQueryClient()
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_DELAY)
  const isCleanedUpRef = useRef(false)
  const [status, setStatus] = useState<ConnectionStatus>("connecting")

  useEffect(() => {
    isCleanedUpRef.current = false

    function connect() {
      if (isCleanedUpRef.current) return
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        return
      }

      const ws = new WebSocket(WS_URL)
      setStatus("connecting")

      ws.onopen = () => {
        console.log("[Realtime] Connected to WebSocket server")
        setStatus("connected")
        // Reset reconnect delay on successful connection
        reconnectDelayRef.current = INITIAL_RECONNECT_DELAY
      }

      ws.onmessage = (event: MessageEvent) => {
        try {
          const message: WSMessage = JSON.parse(event.data)

          if (!isRowChangeMessage(message)) {
            return
          }

          const { operation, id, data } = message

          queryClient.setQueryData<Row[]>(["rows"], (oldData) => {
            if (!oldData) return oldData

            switch (operation) {
              case "INSERT":
                if (data) {
                  // Add new row to the beginning of the array
                  return [data as Row, ...oldData]
                }
                return oldData

              case "UPDATE":
                return oldData.map((row) =>
                  row.id === id ? { ...row, ...data } : row
                )

              case "DELETE":
                return oldData.filter((row) => row.id !== id)

              default:
                return oldData
            }
          })
        } catch {
          // Ignore malformed messages
        }
      }

      ws.onclose = () => {
        console.log("[Realtime] Disconnected from WebSocket server")
        wsRef.current = null
        setStatus("disconnected")

        if (!isCleanedUpRef.current) {
          const delay = reconnectDelayRef.current
          console.log(`[Realtime] Reconnecting in ${delay}ms...`)
          setStatus("reconnecting")

          // Exponential backoff with cap
          reconnectDelayRef.current = Math.min(
            delay * RECONNECT_MULTIPLIER,
            MAX_RECONNECT_DELAY
          )

          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, delay)
        }
      }

      ws.onerror = (error) => {
        console.error("[Realtime] WebSocket error:", error)
      }

      wsRef.current = ws
    }

    connect()

    return () => {
      isCleanedUpRef.current = true

      // Clear any pending reconnect timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }

      // Close the WebSocket connection
      if (wsRef.current) {
        wsRef.current.close()
        wsRef.current = null
      }
    }
  }, [queryClient])

  return { status }
}
