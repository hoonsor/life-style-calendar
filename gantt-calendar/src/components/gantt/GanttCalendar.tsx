import { useState, useCallback, useEffect, useMemo } from "react"
import { categories, scrapedEvents } from "@/data/events"
import { getScrapedMetadata } from "@/data/event-adapter"
import { useScrollSync } from "@/hooks/useScrollSync"
import { calculateLaneAssignments, calculateRowHeight } from "@/lib/lane-utils"
import { CategorySidebar } from "./CategorySidebar"
import { TimelineHeader } from "./TimelineHeader"
import { GanttGrid } from "./GanttGrid"
import { ThemeSwitcher } from "./ThemeSwitcher"
import { SearchDialog } from "./SearchDialog"
import { AddEventDialog } from "./AddEventDialog"
import { Search, Plus, CalendarDays, Database } from "lucide-react"
import type { ThemeId, CalendarEvent } from "@/types"

const DAY_WIDTH = 64

export function GanttCalendar() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["exhibitions"])
  )
  const [theme, setTheme] = useState<ThemeId>("midnight-neon")
  const [events, setEvents] = useState<CalendarEvent[]>(scrapedEvents)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isAddOpen, setIsAddOpen] = useState(false)

  const { headerRef, gridRef } = useScrollSync()

  // 爬蟲 metadata
  const metadata = getScrapedMetadata()
  const fetchedTime = metadata.fetchedAt
    ? new Date(metadata.fetchedAt).toLocaleString("zh-TW", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : ""

  // 計算泳道分配（只在事件或展開狀態變化時重算）
  const laneData = useMemo(() => {
    const allSubIds = categories.flatMap((c) =>
      c.subCategories.map((s) => s.id)
    )
    return calculateLaneAssignments(events, allSubIds)
  }, [events])

  // 計算每個 subCategory 的動態行高
  const subCategoryHeights = useMemo(() => {
    const heights: Record<string, number> = {}
    for (const [subId, laneCount] of Object.entries(
      laneData.subCategoryLaneCount
    )) {
      heights[subId] = calculateRowHeight(laneCount)
    }
    return heights
  }, [laneData])

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement
    // Remove all theme classes
    root.classList.remove(
      "midnight-neon",
      "twilight-amber",
      "aurora-glacier",
      "sakura-garden",
      "carbon-industrial"
    )
    root.classList.add(theme)

    // Save to localStorage
    localStorage.setItem("gantt-theme", theme)
  }, [theme])

  // Load saved theme
  useEffect(() => {
    const saved = localStorage.getItem("gantt-theme") as ThemeId | null
    if (saved) setTheme(saved)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsSearchOpen(false)
        setIsAddOpen(false)
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsSearchOpen(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const toggleCategory = useCallback((categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }, [])

  const handleAddEvent = useCallback((newEvent: CalendarEvent) => {
    setEvents((prev) => [...prev, newEvent])
  }, [])

  return (
    <div className="gantt-container flex h-screen flex-col bg-[var(--gantt-bg)]">
      {/* Top bar */}
      <header className="gantt-header relative z-50 flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--gantt-border)] px-4">
        <div className="flex items-center gap-3">
          <CalendarDays className="size-5 text-[var(--gantt-accent-text)]" />
          <h1 className="text-sm font-bold tracking-wide text-[var(--gantt-text)]">
            全能生活行事曆
          </h1>
          <span className="hidden rounded-md bg-[var(--gantt-accent)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--gantt-accent-text)] sm:block">
            GANTT VIEW
          </span>

          {/* Data source indicator */}
          <div className="hidden items-center gap-1.5 rounded-md border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-2 py-0.5 md:flex">
            <Database className="size-3 text-[var(--gantt-accent-text)]" />
            <span className="text-[10px] font-medium text-[var(--gantt-muted)]">
              {events.length} 筆 · {metadata.sources.length} 來源
            </span>
            {fetchedTime && (
              <span className="text-[9px] text-[var(--gantt-muted)]/60">
                · {fetchedTime}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Search button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-surface)] px-3 py-1.5 text-xs text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">搜尋</span>
            <kbd className="hidden rounded border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-1 py-0.5 font-mono text-[9px] sm:inline">
              ⌘K
            </kbd>
          </button>

          {/* Add event button */}
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--gantt-accent)] px-3 py-1.5 text-xs font-bold text-[var(--gantt-accent-btn-text)] shadow-md transition-all hover:brightness-110"
          >
            <Plus className="size-3.5" />
            <span className="hidden sm:inline">新增活動</span>
          </button>

          {/* Theme switcher */}
          <ThemeSwitcher currentTheme={theme} onThemeChange={setTheme} />
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <CategorySidebar
          categories={categories}
          expandedCategories={expandedCategories}
          onToggleCategory={toggleCategory}
          subCategoryHeights={subCategoryHeights}
        />

        {/* Right panel: timeline + grid */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <TimelineHeader
            year={year}
            month={month}
            onMonthChange={setMonth}
            onYearChange={setYear}
            dayWidth={DAY_WIDTH}
            headerRef={headerRef}
          />
          <GanttGrid
            categories={categories}
            events={events}
            expandedCategories={expandedCategories}
            year={year}
            month={month}
            dayWidth={DAY_WIDTH}
            gridRef={gridRef}
            eventLanes={laneData.eventLanes}
            subCategoryHeights={subCategoryHeights}
          />
        </div>
      </div>

      {/* Dialogs */}
      <SearchDialog
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        events={events}
        categories={categories}
      />
      <AddEventDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddEvent}
        categories={categories}
      />
    </div>
  )
}
