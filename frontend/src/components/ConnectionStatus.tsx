import type { ConnectionStatus } from "../hooks/useRealtimeSync"
import { cn } from "../lib/utils"

interface ConnectionStatusProps {
  status: ConnectionStatus
}

export function ConnectionStatusIndicator({ status }: ConnectionStatusProps) {
  if (status === "connected") {
    return null
  }

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 px-3 py-2 rounded-md text-sm font-medium shadow-lg",
        "flex items-center gap-2 z-50",
        status === "connecting" && "bg-yellow-100 text-yellow-800",
        status === "reconnecting" && "bg-yellow-100 text-yellow-800",
        status === "disconnected" && "bg-red-100 text-red-800"
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "connecting" && "bg-yellow-500 animate-pulse",
          status === "reconnecting" && "bg-yellow-500 animate-pulse",
          status === "disconnected" && "bg-red-500"
        )}
      />
      <span>
        {status === "connecting" && "Connecting..."}
        {status === "reconnecting" && "Reconnecting..."}
        {status === "disconnected" && "Disconnected"}
      </span>
    </div>
  )
}
