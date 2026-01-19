import { useState, useRef, useEffect, useCallback } from "react"
import type { Row } from "../../../types/row"
import { useUpdateRow } from "../../../hooks/useUpdateRow"
import { cn } from "../../../lib/utils"

interface SelectCellProps {
  value: string | null
  rowId: number
  field: keyof Row
  options: string[]
}

export function SelectCell({ value, rowId, field, options }: SelectCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const selectRef = useRef<HTMLSelectElement>(null)
  const { mutate, isPending } = useUpdateRow()

  useEffect(() => {
    if (isEditing && selectRef.current) {
      selectRef.current.focus()
    }
  }, [isEditing])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newValue = e.target.value === "" ? null : e.target.value

      // Only save if the value actually changed
      if (newValue !== value) {
        mutate({ id: rowId, data: { [field]: newValue } })
      }
      setIsEditing(false)
    },
    [value, rowId, field, mutate]
  )

  const handleBlur = useCallback(() => {
    setIsEditing(false)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLSelectElement>) => {
      if (e.key === "Escape") {
        e.preventDefault()
        setIsEditing(false)
      }
    },
    []
  )

  const handleClick = useCallback(() => {
    if (!isEditing) {
      setIsEditing(true)
    }
  }, [isEditing])

  const handleSpanKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLSpanElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        if (!isEditing) {
          setIsEditing(true)
        }
      }
    },
    [isEditing]
  )

  if (isEditing) {
    return (
      <select
        ref={selectRef}
        value={value ?? ""}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          "w-[calc(100%+1.5rem)] h-full px-3 -mx-3 bg-background border border-ring rounded text-sm outline-none cursor-pointer",
          isPending && "opacity-50"
        )}
        disabled={isPending}
      >
        <option value="">-</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleSpanKeyDown}
      className={cn(
        "cursor-pointer hover:bg-muted/80 -mx-3 px-3 block truncate h-full flex items-center rounded focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset",
        isPending && "opacity-50 animate-pulse"
      )}
    >
      {value ?? ""}
    </span>
  )
}
