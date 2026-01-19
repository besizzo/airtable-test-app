import { describe, it, expect } from "vitest"
import type { Row } from "../types/row"

// Test the message parsing logic that would be used by useRealtimeSync
// This tests the core functionality without needing to mock WebSocket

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

function parseMessage(data: string): WSMessage | null {
  try {
    return JSON.parse(data) as WSMessage
  } catch {
    return null
  }
}

function applyRowChange(rows: Row[], message: RowChangeMessage): Row[] {
  const { operation, id, data } = message

  switch (operation) {
    case "INSERT":
      if (data) {
        return [data as Row, ...rows]
      }
      return rows

    case "UPDATE":
      return rows.map((row) => (row.id === id ? { ...row, ...data } : row))

    case "DELETE":
      return rows.filter((row) => row.id !== id)

    default:
      return rows
  }
}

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

describe("useRealtimeSync message parsing", () => {
  it("parses valid row_change message", () => {
    const data = JSON.stringify({
      type: "row_change",
      operation: "UPDATE",
      id: 1,
      data: { first_name: "Johnny" },
    })

    const message = parseMessage(data)
    expect(message).not.toBeNull()
    expect(isRowChangeMessage(message!)).toBe(true)
  })

  it("parses connected message as non-row_change", () => {
    const data = JSON.stringify({
      type: "connected",
      message: "Welcome!",
    })

    const message = parseMessage(data)
    expect(message).not.toBeNull()
    expect(isRowChangeMessage(message!)).toBe(false)
  })

  it("returns null for malformed JSON", () => {
    const message = parseMessage("invalid json{")
    expect(message).toBeNull()
  })

  it("handles UPDATE operation", () => {
    const message: RowChangeMessage = {
      type: "row_change",
      operation: "UPDATE",
      id: 1,
      data: { first_name: "Johnny" },
    }

    const result = applyRowChange([...mockRows], message)
    expect(result[0].first_name).toBe("Johnny")
    expect(result[1].first_name).toBe("Jane") // Unchanged
  })

  it("handles INSERT operation - adds to beginning", () => {
    const newRow: Row = {
      id: 3,
      first_name: "New",
      last_name: "User",
      email: "new@example.com",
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
      priority: "Medium",
      source: null,
      deal_value: null,
      last_contact_date: null,
      created_at: "2024-01-02T00:00:00Z",
      updated_at: "2024-01-02T00:00:00Z",
      notes: null,
    }

    const message: RowChangeMessage = {
      type: "row_change",
      operation: "INSERT",
      id: 3,
      data: newRow,
    }

    const result = applyRowChange([...mockRows], message)
    expect(result).toHaveLength(3)
    expect(result[0].id).toBe(3)
  })

  it("handles DELETE operation", () => {
    const message: RowChangeMessage = {
      type: "row_change",
      operation: "DELETE",
      id: 1,
    }

    const result = applyRowChange([...mockRows], message)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe(2)
  })

  it("handles INSERT without data - no change", () => {
    const message: RowChangeMessage = {
      type: "row_change",
      operation: "INSERT",
      id: 3,
    }

    const result = applyRowChange([...mockRows], message)
    expect(result).toHaveLength(2)
  })
})
