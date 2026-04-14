import { useState } from "react"
import { cn } from "@/lib/utils"
import { calculateBarPosition, formatDateRange } from "@/lib/date-utils"
import { LANE_HEIGHT } from "@/lib/lane-utils"
import type { CalendarEvent, Category } from "@/types"
import { ExternalLink } from "lucide-react"

interface EventBarProps {
  event: CalendarEvent
  category: Category
  viewYear: number
  viewMonth: number
  dayWidth: number
  /** 泳道索引 (0-based)，用於計算垂直偏移 */
  lane: number
}

export function EventBar({
  event,
  category,
  viewYear,
  viewMonth,
  dayWidth,
  lane,
}: EventBarProps) {
  const [showPreview, setShowPreview] = useState(false)

  const { left, width, visible } = calculateBarPosition(
    event.startDate,
    event.endDate,
    viewYear,
    viewMonth,
    dayWidth
  )

  if (!visible || width <= 0) return null

  // 來源標籤映射
  const sourceLabels: Record<string, string> = {
    tainex: "南港",
    twtc: "世貿",
    arena: "小巨蛋",
    huashan: "華山",
    messe: "桃園",
    tmc: "北流",
  }

  const sourceLabel = event.source ? sourceLabels[event.source] || event.source : ""

  // 根據 lane 計算垂直偏移
  const topOffset = lane * LANE_HEIGHT + 4

  return (
    <div
      className="absolute"
      style={{ left: `${left}px`, top: `${topOffset}px` }}
      onMouseEnter={() => setShowPreview(true)}
      onMouseLeave={() => setShowPreview(false)}
    >
      <a
        href={event.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "event-bar group flex h-[30px] cursor-pointer items-center gap-1.5 overflow-hidden rounded-md px-2.5 text-xs font-medium text-white shadow-md transition-all duration-200",
          "hover:brightness-110 hover:shadow-lg hover:scale-[1.02] hover:-translate-y-[1px]",
          "active:scale-[0.99]"
        )}
        style={{
          width: `${Math.max(width, 24)}px`,
          background: `linear-gradient(135deg, ${category.gradientFrom}, ${category.gradientTo})`,
        }}
        title={`${event.title}\n${formatDateRange(event.startDate, event.endDate)}${event.location ? `\n📍 ${event.location}` : ""}${event.organizer ? `\n🏢 ${event.organizer}` : ""}`}
      >
        <span className="truncate text-[11px] font-semibold leading-tight">
          {event.title}
        </span>
        <ExternalLink className="ml-auto size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
      </a>

      {/* Hover 預覽卡片 */}
      {showPreview && (event.imageUrl || event.organizer || event.tags?.length) && (
        <div
          className="event-preview pointer-events-none absolute z-50 mt-1 w-[280px] overflow-hidden rounded-xl border border-[var(--gantt-border)] bg-[var(--gantt-surface)] shadow-2xl"
          style={{ left: 0 }}
        >
          {/* 圖片預覽 */}
          {event.imageUrl && (
            <div className="relative h-[120px] w-full overflow-hidden bg-[var(--gantt-bg)]">
              <img
                src={event.imageUrl}
                alt={event.title}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none"
                }}
              />
              {sourceLabel && (
                <span className="absolute right-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm">
                  {sourceLabel}
                </span>
              )}
            </div>
          )}

          {/* 資訊 */}
          <div className="flex flex-col gap-1.5 p-3">
            <h4 className="line-clamp-2 text-xs font-bold leading-tight text-[var(--gantt-text)]">
              {event.title}
            </h4>

            <div className="flex flex-wrap items-center gap-2 text-[10px] text-[var(--gantt-muted)]">
              <span>📅 {event.dateDisplay || formatDateRange(event.startDate, event.endDate)}</span>
              {event.location && <span>📍 {event.location}</span>}
            </div>

            {event.organizer && (
              <p className="truncate text-[10px] text-[var(--gantt-muted)]">
                🏢 {event.organizer}
              </p>
            )}

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {event.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[var(--gantt-accent)]/10 px-1.5 py-0.5 text-[9px] font-medium text-[var(--gantt-accent-text)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
