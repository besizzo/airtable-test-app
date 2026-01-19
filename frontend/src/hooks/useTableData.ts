import { useQuery } from "@tanstack/react-query"
import type { Row } from "../types/row"

const API_BASE_URL = import.meta.env.VITE_API_URL || ""

async function fetchRows(): Promise<Row[]> {
  const response = await fetch(`${API_BASE_URL}/api/rows`)

  if (!response.ok) {
    throw new Error(`Failed to fetch rows: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

export function useTableData() {
  return useQuery({
    queryKey: ["rows"],
    queryFn: fetchRows,
  })
}
