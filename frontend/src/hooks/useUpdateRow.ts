import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Row } from "../types/row"

const API_BASE_URL = import.meta.env.VITE_API_URL || ""

type UpdateRowInput = Partial<Omit<Row, "id" | "created_at" | "updated_at">>

interface UpdateRowVariables {
  id: number
  data: UpdateRowInput
}

interface MutationContext {
  previousRows: Row[] | undefined
}

async function updateRow({ id, data }: UpdateRowVariables): Promise<Row> {
  const response = await fetch(`${API_BASE_URL}/api/rows/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.error || `Failed to update row: ${response.status}`)
  }

  return response.json()
}

export function useUpdateRow() {
  const queryClient = useQueryClient()

  return useMutation<Row, Error, UpdateRowVariables, MutationContext>({
    mutationFn: updateRow,
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["rows"] })

      // Snapshot the previous value
      const previousRows = queryClient.getQueryData<Row[]>(["rows"])

      // Optimistically update to the new value
      queryClient.setQueryData<Row[]>(["rows"], (old) => {
        if (!old) return old
        return old.map((row) =>
          row.id === id ? { ...row, ...data, updated_at: new Date().toISOString() } : row
        )
      })

      // Return context with the snapshotted value
      return { previousRows }
    },
    onError: (_error, _variables, context) => {
      // Rollback to the previous value on error
      if (context?.previousRows) {
        queryClient.setQueryData(["rows"], context.previousRows)
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we're in sync
      queryClient.invalidateQueries({ queryKey: ["rows"] })
    },
  })
}
