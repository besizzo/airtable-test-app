import { cn } from "../../lib/utils"

const SKELETON_ROWS = 20
const ROW_HEIGHT = 35

// Match the column widths from columns.tsx
const COLUMN_WIDTHS = [60, 120, 120, 200, 130, 150, 150, 120, 200, 100, 100, 100, 90, 100, 80, 100, 100, 110, 110, 110, 200]
const COLUMN_HEADERS = ["ID", "First Name", "Last Name", "Email", "Phone", "Company", "Job Title", "Department", "Address", "City", "State", "Country", "Postal Code", "Status", "Priority", "Source", "Deal Value", "Last Contact", "Created", "Updated", "Notes"]

function SkeletonCell({ width }: { width: number }) {
  // Vary the skeleton width slightly for visual interest
  const skeletonWidth = Math.max(30, width - 40)

  return (
    <td
      style={{ width, height: ROW_HEIGHT }}
      className="px-3 border-b border-r border-border last:border-r-0"
    >
      <div
        className="h-4 bg-muted rounded animate-pulse"
        style={{ width: `${Math.min(skeletonWidth, 100)}%` }}
      />
    </td>
  )
}

export function TableSkeleton() {
  return (
    <div className="h-full overflow-hidden border border-border rounded-md">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-muted">
          <tr>
            {COLUMN_HEADERS.map((header, index) => (
              <th
                key={header}
                style={{ width: COLUMN_WIDTHS[index] }}
                className={cn(
                  "h-10 px-3 text-left font-medium text-muted-foreground",
                  "border-b border-r border-border last:border-r-0",
                  "whitespace-nowrap"
                )}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: SKELETON_ROWS }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {COLUMN_WIDTHS.map((width, colIndex) => (
                <SkeletonCell key={colIndex} width={width} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
