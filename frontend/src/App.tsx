import { DataTable, TableSkeleton } from "./components/DataTable"
import { ConnectionStatusIndicator } from "./components/ConnectionStatus"
import { useTableData } from "./hooks/useTableData"
import { useRealtimeSync } from "./hooks/useRealtimeSync"

export function App() {
  const { data, isLoading, error, refetch, isFetching } = useTableData()

  // Connect to WebSocket for realtime updates
  const { status: wsStatus } = useRealtimeSync()

  return (
    <div className="h-screen flex flex-col p-4">
      <h1 className="text-2xl font-bold mb-4">CRM Data Grid</h1>
      <div className="flex-1 min-h-0">
        {isLoading && <TableSkeleton />}
        {error && !isLoading && (
          <div className="h-full flex items-center justify-center border border-destructive rounded-md bg-destructive/10">
            <div className="flex flex-col items-center gap-3 text-center px-4">
              <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center">
                <span className="text-2xl">!</span>
              </div>
              <p className="text-destructive font-medium">Failed to load data</p>
              <p className="text-sm text-muted-foreground max-w-md">
                {error instanceof Error ? error.message : "An unknown error occurred"}
              </p>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                {isFetching ? "Retrying..." : "Try Again"}
              </button>
            </div>
          </div>
        )}
        {data && <DataTable data={data} />}
      </div>
      <ConnectionStatusIndicator status={wsStatus} />
    </div>
  )
}

export default App
