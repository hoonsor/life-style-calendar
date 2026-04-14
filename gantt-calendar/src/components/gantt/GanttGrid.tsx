import { cn } from "@/lib/utils"
import { getDaysInMonth, isToday, isWeekend } from "@/lib/date-utils"
import { EventBar } from "./EventBar"
import type { CalendarEvent, Category } from "@/types"

interface GanttGridProps {
  categories: Category[]
  events: CalendarEvent[]
  expandedCategories: Set<string>
  year: number
  month: number
  dayWidth: number
  gridRef: React.RefObject<HTMLDivElement | null>
  /** 每個活動的泳道索引 */
  eventLanes: Record<string, number>
  /** 每個 subCategory 的動態行高 */
  subCategoryHeights: Record<string, number>
}

export function GanttGrid({
  categories,
  events,
  expandedCategories,
  year,
  month,
  dayWidth,
  gridRef,
  eventLanes,
  subCategoryHeights,
}: GanttGridProps) {
  const daysInMonth = getDaysInMonth(year, month)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const totalWidth = daysInMonth * dayWidth

  // Build rows
  const rows: Array<{
    type: "category" | "subcategory"
    id: string
    categoryId: string
    height: number
  }> = []

  categories.forEach((cat) => {
    rows.push({
      type: "category",
      id: cat.id,
      categoryId: cat.id,
      height: 42, // category header row height
    })

    if (expandedCategories.has(cat.id)) {
      cat.subCategories.forEach((sub) => {
        rows.push({
          type: "subcategory",
          id: sub.id,
          categoryId: cat.id,
          height: subCategoryHeights[sub.id] || 40,
        })
      })
    }
  })

  return (
    <div
      ref={gridRef}
      className="gantt-grid flex-1 overflow-x-auto overflow-y-auto"
    >
      <div style={{ minWidth: `${totalWidth}px` }}>
        {rows.map((row) => {
          const category = categories.find((c) => c.id === row.categoryId)!

          if (row.type === "category") {
            return (
              <div
                key={`row-${row.id}`}
                className="gantt-row category-row relative flex border-b border-[var(--gantt-border)]"
                style={{ height: `${row.height}px` }}
              >
                {/* Grid lines */}
                {days.map((day) => (
                  <div
                    key={day}
                    className={cn(
                      "border-r border-[var(--gantt-border)]",
                      isToday(year, month, day) && "today-column",
                      isWeekend(year, month, day) && "weekend-column"
                    )}
                    style={{ width: `${dayWidth}px`, minWidth: `${dayWidth}px` }}
                  />
                ))}
              </div>
            )
          }

          // Sub-category row with events
          const rowEvents = events.filter(
            (e) => e.subCategoryId === row.id
          )

          return (
            <div
              key={`row-${row.id}`}
              className="gantt-row sub-row relative flex border-b border-[var(--gantt-border)]"
              style={{ height: `${row.height}px` }}
            >
              {/* Grid lines */}
              {days.map((day) => (
                <div
                  key={day}
                  className={cn(
                    "border-r border-[var(--gantt-border)]",
                    isToday(year, month, day) && "today-column",
                    isWeekend(year, month, day) && "weekend-column"
                  )}
                  style={{ width: `${dayWidth}px`, minWidth: `${dayWidth}px` }}
                />
              ))}

              {/* Event bars */}
              {rowEvents.map((event) => (
                <EventBar
                  key={event.id}
                  event={event}
                  category={category}
                  viewYear={year}
                  viewMonth={month}
                  dayWidth={dayWidth}
                  lane={eventLanes[event.id] ?? 0}
                />
              ))}
            </div>
          )
        })}
      </div>

      {/* Today indicator line */}
      {(() => {
        const now = new Date()
        if (
          now.getFullYear() === year &&
          now.getMonth() === month
        ) {
          const todayOffset = (now.getDate() - 1) * dayWidth + dayWidth / 2
          return (
            <div
              className="today-line pointer-events-none absolute top-0 bottom-0 z-10 w-[2px]"
              style={{
                left: `${todayOffset}px`,
                background: "var(--gantt-today)",
              }}
            />
          )
        }
        return null
      })()}
    </div>
  )
}
