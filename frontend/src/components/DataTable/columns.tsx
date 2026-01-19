import { createColumnHelper } from "@tanstack/react-table"
import type { Row } from "../../types/row"
import { TextCell, NumberCell, SelectCell } from "./cells"

const columnHelper = createColumnHelper<Row>()

// Options for select fields (based on seed data)
const statusOptions = ["new", "contacted", "qualified", "proposal", "negotiation", "closed_won", "closed_lost"]
const priorityOptions = ["low", "medium", "high", "urgent"]
const sourceOptions = ["website", "referral", "cold_call", "linkedin", "trade_show", "email_campaign", "partner"]

export const columns = [
  columnHelper.accessor("id", {
    header: "ID",
    size: 60,
  }),
  columnHelper.accessor("first_name", {
    header: "First Name",
    size: 120,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="first_name"
      />
    ),
  }),
  columnHelper.accessor("last_name", {
    header: "Last Name",
    size: 120,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="last_name"
      />
    ),
  }),
  columnHelper.accessor("email", {
    header: "Email",
    size: 200,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="email"
      />
    ),
  }),
  columnHelper.accessor("phone", {
    header: "Phone",
    size: 130,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="phone"
      />
    ),
  }),
  columnHelper.accessor("company", {
    header: "Company",
    size: 150,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="company"
      />
    ),
  }),
  columnHelper.accessor("job_title", {
    header: "Job Title",
    size: 150,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="job_title"
      />
    ),
  }),
  columnHelper.accessor("department", {
    header: "Department",
    size: 120,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="department"
      />
    ),
  }),
  columnHelper.accessor("address", {
    header: "Address",
    size: 200,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="address"
      />
    ),
  }),
  columnHelper.accessor("city", {
    header: "City",
    size: 100,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="city"
      />
    ),
  }),
  columnHelper.accessor("state", {
    header: "State",
    size: 100,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="state"
      />
    ),
  }),
  columnHelper.accessor("country", {
    header: "Country",
    size: 100,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="country"
      />
    ),
  }),
  columnHelper.accessor("postal_code", {
    header: "Postal Code",
    size: 90,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="postal_code"
      />
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    size: 100,
    cell: (info) => (
      <SelectCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="status"
        options={statusOptions}
      />
    ),
  }),
  columnHelper.accessor("priority", {
    header: "Priority",
    size: 80,
    cell: (info) => (
      <SelectCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="priority"
        options={priorityOptions}
      />
    ),
  }),
  columnHelper.accessor("source", {
    header: "Source",
    size: 100,
    cell: (info) => (
      <SelectCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="source"
        options={sourceOptions}
      />
    ),
  }),
  columnHelper.accessor("deal_value", {
    header: "Deal Value",
    size: 100,
    cell: (info) => (
      <NumberCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="deal_value"
        formatDisplay={(v) => (v != null ? `$${v.toLocaleString()}` : "")}
      />
    ),
  }),
  columnHelper.accessor("last_contact_date", {
    header: "Last Contact",
    size: 110,
    cell: (info) => {
      const value = info.getValue()
      return value ? new Date(value).toLocaleDateString() : ""
    },
  }),
  columnHelper.accessor("created_at", {
    header: "Created",
    size: 110,
    cell: (info) => new Date(info.getValue()).toLocaleDateString(),
  }),
  columnHelper.accessor("updated_at", {
    header: "Updated",
    size: 110,
    cell: (info) => new Date(info.getValue()).toLocaleDateString(),
  }),
  columnHelper.accessor("notes", {
    header: "Notes",
    size: 200,
    cell: (info) => (
      <TextCell
        value={info.getValue()}
        rowId={info.row.original.id}
        field="notes"
      />
    ),
  }),
]
