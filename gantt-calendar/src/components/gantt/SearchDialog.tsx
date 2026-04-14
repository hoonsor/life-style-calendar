import { useState, useMemo } from "react"
import { Search, X, ExternalLink, MapPin, Calendar, Tag } from "lucide-react"
import { formatDateRange } from "@/lib/date-utils"
import type { CalendarEvent, Category } from "@/types"

interface SearchDialogProps {
  isOpen: boolean
  onClose: () => void
  events: CalendarEvent[]
  categories: Category[]
}

const SOURCE_LABELS: Record<string, string> = {
  tainex: "南港展覽館",
  twtc: "台北世貿",
  arena: "台北小巨蛋",
  huashan: "華山1914",
  messe: "桃園會展",
  tmc: "台北北流",
}

export function SearchDialog({
  isOpen,
  onClose,
  events,
  categories,
}: SearchDialogProps) {
  const [query, setQuery] = useState("")

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description?.toLowerCase().includes(q) ?? false) ||
        (e.location?.toLowerCase().includes(q) ?? false) ||
        (e.organizer?.toLowerCase().includes(q) ?? false) ||
        (e.source && SOURCE_LABELS[e.source]?.toLowerCase().includes(q)) ||
        (e.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)
    )
  }, [query, events])

  const getCategoryForEvent = (event: CalendarEvent) =>
    categories.find((c) => c.id === event.categoryId)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="search-dialog relative z-10 w-full max-w-xl rounded-2xl border border-[var(--gantt-border)] bg-[var(--gantt-surface)] shadow-2xl">
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-[var(--gantt-border)] px-4 py-3">
          <Search className="size-5 text-[var(--gantt-muted)]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋活動名稱、地點、場館、主辦單位…"
            className="flex-1 bg-transparent text-sm text-[var(--gantt-text)] outline-none placeholder:text-[var(--gantt-muted)]"
          />
          <button
            onClick={onClose}
            className="grid size-7 place-items-center rounded-md text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto p-2">
          {query.trim() && results.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Search className="size-8 text-[var(--gantt-muted)]" />
              <p className="text-sm text-[var(--gantt-muted)]">
                找不到符合「{query}」的活動
              </p>
            </div>
          )}

          {results.map((event) => {
            const cat = getCategoryForEvent(event)
            return (
              <a
                key={event.id}
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[var(--gantt-hover)]"
              >
                {/* Thumbnail */}
                {event.imageUrl ? (
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[var(--gantt-bg)]">
                    <img
                      src={event.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none"
                      }}
                    />
                  </div>
                ) : (
                  <div
                    className="mt-1 h-8 w-1.5 shrink-0 rounded-full"
                    style={{
                      background: cat
                        ? `linear-gradient(180deg, ${cat.gradientFrom}, ${cat.gradientTo})`
                        : "var(--gantt-muted)",
                    }}
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--gantt-text)]">
                      {event.title}
                    </span>
                    <ExternalLink className="size-3 shrink-0 text-[var(--gantt-muted)]" />
                  </div>

                  {/* Source label */}
                  {event.source && (
                    <span className="mt-0.5 inline-block rounded bg-[var(--gantt-accent)]/10 px-1.5 py-0.5 text-[9px] font-bold text-[var(--gantt-accent-text)]">
                      {SOURCE_LABELS[event.source] || event.source}
                    </span>
                  )}

                  {event.description && (
                    <p className="mt-0.5 truncate text-xs text-[var(--gantt-muted)]">
                      {event.description}
                    </p>
                  )}

                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px] text-[var(--gantt-muted)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" />
                      {event.dateDisplay || formatDateRange(event.startDate, event.endDate)}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3" />
                        {event.location}
                      </span>
                    )}
                    {event.tags && event.tags.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Tag className="size-3" />
                        {event.tags.slice(0, 2).join(", ")}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            )
          })}

          {!query.trim() && (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Search className="size-8 text-[var(--gantt-muted)]" />
              <p className="text-sm text-[var(--gantt-muted)]">
                輸入關鍵字搜尋活動
              </p>
              <p className="text-[10px] text-[var(--gantt-muted)]">
                支援活動名稱、地點、場館、主辦單位、標籤搜尋
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--gantt-border)] px-4 py-2 text-[10px] text-[var(--gantt-muted)]">
          <span>
            {query.trim()
              ? `找到 ${results.length} / ${events.length} 筆活動`
              : `共 ${events.length} 筆活動`}
          </span>
          <div className="flex items-center gap-2">
            <kbd className="rounded border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-1.5 py-0.5 font-mono text-[10px]">
              ESC
            </kbd>
            <span>關閉</span>
          </div>
        </div>
      </div>
    </div>
  )
}
