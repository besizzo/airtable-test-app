import { useState, useRef, useEffect, useCallback } from "react"
import type { Row } from "../../../types/row"
import { useUpdateRow } from "../../../hooks/useUpdateRow"
import { cn } from "../../../lib/utils"

interface NumberCellProps {
  value: number | null
  rowId: number
  field: keyof Row
  formatDisplay?: (value: number | null) => string
}

export function NumberCell({ value, rowId, field, formatDisplay }: NumberCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const { mutate, isPending } = useUpdateRow()

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = useCallback(() => {
    const trimmedValue = editValue.trim()
    const newValue = trimmedValue === "" ? null : parseFloat(trimmedValue)

    // Validate it's a valid number
    if (trimmedValue !== "" && (isNaN(newValue as number) || !isFinite(newValue as number))) {
      setIsEditing(false)
      return
    }

    // Only save if the value actually changed
    if (newValue !== value) {
      mutate({ id: rowId, data: { [field]: newValue } })
    }
    setIsEditing(false)
  }, [editValue, value, rowId, field, mutate])

  const handleCancel = useCallback(() => {
    setIsEditing(false)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        handleSave()
      } else if (e.key === "Escape") {
        e.preventDefault()
        handleCancel()
      }
    },
    [handleSave, handleCancel]
  )

  const startEditing = useCallback(() => {
    setEditValue(value?.toString() ?? "")
    setIsEditing(true)
  }, [value])

  const handleSpanKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLSpanElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        startEditing()
      }
    },
    [startEditing]
  )

  const displayValue = formatDisplay ? formatDisplay(value) : (value?.toString() ?? "")

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="number"
        step="any"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn(
          "w-[calc(100%+1.5rem)] h-full px-3 -mx-3 bg-background border border-ring rounded text-sm outline-none",
          isPending && "opacity-50"
        )}
        disabled={isPending}
      />
    )
  }

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={startEditing}
      onKeyDown={handleSpanKeyDown}
      className={cn(
        "cursor-pointer hover:bg-muted/80 -mx-3 px-3 block truncate h-full flex items-center rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset",
        isPending && "opacity-50 animate-pulse"
      )}
    >
      {displayValue}
    </span>
  )
}
