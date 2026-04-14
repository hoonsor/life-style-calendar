import { cn } from "@/lib/utils"
import {
  getDaysInMonth,
  getWeekdayShort,
  isToday,
  isWeekend,
  getMonthName,
} from "@/lib/date-utils"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface TimelineHeaderProps {
  year: number
  month: number
  onMonthChange: (month: number) => void
  onYearChange: (year: number) => void
  dayWidth: number
  headerRef: React.RefObject<HTMLDivElement | null>
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i)

export function TimelineHeader({
  year,
  month,
  onMonthChange,
  onYearChange,
  dayWidth,
  headerRef,
}: TimelineHeaderProps) {
  const daysInMonth = getDaysInMonth(year, month)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  return (
    <div className="timeline-header flex h-[84px] shrink-0 flex-col border-b border-[var(--gantt-border)]">
      {/* Year + Month navigation */}
      <div className="flex h-[40px] items-center border-b border-[var(--gantt-border)] px-2">
        {/* Year selector */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onYearChange(year - 1)}
            className="grid size-6 place-items-center rounded text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <span className="min-w-[48px] text-center text-sm font-bold text-[var(--gantt-text)]">
            {year}
          </span>
          <button
            onClick={() => onYearChange(year + 1)}
            className="grid size-6 place-items-center rounded text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>

        {/* Month tabs */}
        <div className="ml-3 flex items-center gap-0.5 overflow-x-auto">
          {MONTHS.map((m) => (
            <button
              key={m}
              onClick={() => onMonthChange(m)}
              className={cn(
                "month-tab rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200",
                m === month
                  ? "bg-[var(--gantt-accent)] text-[var(--gantt-accent-text)] shadow-sm"
                  : "text-[var(--gantt-muted)] hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
              )}
            >
              {getMonthName(m)}
            </button>
          ))}
        </div>
      </div>

      {/* Day headers */}
      <div
        ref={headerRef}
        className="flex h-[44px] items-stretch overflow-hidden"
      >
        <div className="flex" style={{ minWidth: `${daysInMonth * dayWidth}px` }}>
          {days.map((day) => {
            const today = isToday(year, month, day)
            const weekend = isWeekend(year, month, day)
            const weekday = getWeekdayShort(year, month, day)

            return (
              <div
                key={day}
                className={cn(
                  "day-cell flex flex-col items-center justify-center border-r border-[var(--gantt-border)]",
                  today && "today-highlight",
                  weekend && "weekend-cell"
                )}
                style={{
                  width: `${dayWidth}px`,
                  minWidth: `${dayWidth}px`,
                  ...(weekend ? { backgroundColor: "var(--gantt-weekend-bg)" } : {}),
                }}
              >
                <span
                  className={cn(
                    "uppercase",
                    today
                      ? "text-[10px] font-extrabold text-[var(--gantt-today)]"
                      : weekend
                        ? "text-[10px] font-extrabold text-[var(--gantt-weekend)]"
                        : "text-[10px] font-bold text-[var(--gantt-muted)]"
                  )}
                >
                  {weekday}
                </span>
                <span
                  className={cn(
                    today
                      ? "text-sm font-extrabold text-[var(--gantt-today)]"
                      : weekend
                        ? "text-sm font-extrabold text-[var(--gantt-weekend)]"
                        : "text-sm font-bold text-[var(--gantt-text)]"
                  )}
                >
                  {String(day).padStart(2, "0")}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
