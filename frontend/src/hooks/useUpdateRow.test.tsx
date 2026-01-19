import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, waitFor, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { useUpdateRow } from "./useUpdateRow"
import type { Row } from "../types/row"

const mockRows: Row[] = [
  {
    id: 1,
    first_name: "John",
    last_name: "Doe",
    email: "john@example.com",
    phone: null,
    company: null,
    job_title: null,
    department: null,
    address: null,
    city: null,
    state: null,
    country: null,
    postal_code: null,
    status: "Active",
    priority: "High",
    source: null,
    deal_value: null,
    last_contact_date: null,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    notes: null,
  },
  {
    id: 2,
    first_name: "Jane",
    last_name: "Smith",
    email: "jane@example.com",
    phone: null,
    company: null,
    job_title: null,
    department: null,
    address: null,
    city: null,
    state: null,
    country: null,
    postal_code: null,
    status: "Inactive",
    priority: "Low",
    source: null,
    deal_value: null,
    last_contact_date: null,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    notes: null,
  },
]

describe("useUpdateRow", () => {
  let queryClient: QueryClient

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, gcTime: 0, staleTime: 0 },
        mutations: { retry: false },
      },
    })
    queryClient.setQueryData(["rows"], [...mockRows])
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    queryClient.clear()
  })

  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  it("makes correct API call", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          ...mockRows[0],
          first_name: "Johnny",
        }),
    } as Response)

    const { result } = renderHook(() => useUpdateRow(), { wrapper })

    await act(async () => {
      result.current.mutate({ id: 1, data: { first_name: "Johnny" } })
    })

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/api/rows/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first_name: "Johnny" }),
      })
    })
  })

  it("returns isPending during mutation", async () => {
    let resolvePromise: (value: Response) => void
    vi.mocked(fetch).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePromise = resolve
        })
    )

    const { result } = renderHook(() => useUpdateRow(), { wrapper })

    act(() => {
      result.current.mutate({ id: 1, data: { first_name: "Johnny" } })
    })

    // Should be pending while waiting for response
    await waitFor(() => {
      expect(result.current.isPending).toBe(true)
    })

    // Resolve the API call
    await act(async () => {
      resolvePromise!({
        ok: true,
        json: () =>
          Promise.resolve({
            ...mockRows[0],
            first_name: "Johnny",
          }),
      } as Response)
    })

    await waitFor(() => {
      expect(result.current.isPending).toBe(false)
    })
  })

  it("sets isError on failed request", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: "Server error" }),
    } as Response)

    const { result } = renderHook(() => useUpdateRow(), { wrapper })

    await act(async () => {
      result.current.mutate({ id: 1, data: { first_name: "Johnny" } })
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toContain("Server error")
  })

  it("returns updated row data on success", async () => {
    const updatedRow = {
      ...mockRows[0],
      first_name: "Johnny",
      updated_at: "2024-01-02T00:00:00Z",
    }

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(updatedRow),
    } as Response)

    const { result } = renderHook(() => useUpdateRow(), { wrapper })

    await act(async () => {
      result.current.mutate({ id: 1, data: { first_name: "Johnny" } })
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data?.first_name).toBe("Johnny")
  })

  it("can update multiple fields at once", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          ...mockRows[0],
          first_name: "Johnny",
          email: "johnny@example.com",
        }),
    } as Response)

    const { result } = renderHook(() => useUpdateRow(), { wrapper })

    await act(async () => {
      result.current.mutate({
        id: 1,
        data: { first_name: "Johnny", email: "johnny@example.com" },
      })
    })

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith("/api/rows/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first_name: "Johnny", email: "johnny@example.com" }),
      })
    })
  })
})
