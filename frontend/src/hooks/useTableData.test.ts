import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { useTableData } from "./useTableData"
import { createWrapper } from "../test/test-utils"
import type { Row } from "../types/row"

const mockRows: Row[] = [
  {
    id: 1,
    first_name: "John",
    last_name: "Doe",
    email: "john@example.com",
    phone: "555-1234",
    company: "Acme Inc",
    job_title: "Engineer",
    department: "Engineering",
    address: "123 Main St",
    city: "New York",
    state: "NY",
    country: "USA",
    postal_code: "10001",
    status: "Active",
    priority: "High",
    source: "Web",
    deal_value: 10000,
    last_contact_date: "2024-01-01",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    notes: "Test note",
  },
]

describe("useTableData", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("fetches rows successfully", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockRows),
    } as Response)

    const { result } = renderHook(() => useTableData(), {
      wrapper: createWrapper(),
    })

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockRows)
    expect(fetch).toHaveBeenCalledWith("/api/rows")
  })

  it("handles fetch error", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    } as Response)

    const { result } = renderHook(() => useTableData(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.error?.message).toContain("Failed to fetch rows")
  })

  it("handles network error", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Network error"))

    const { result } = renderHook(() => useTableData(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe("Network error")
  })
})
