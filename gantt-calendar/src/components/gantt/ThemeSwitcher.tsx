import { themes } from "@/data/themes"
import type { ThemeId } from "@/types"
import { Paintbrush } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useRef, useEffect } from "react"

interface ThemeSwitcherProps {
  currentTheme: ThemeId
  onThemeChange: (theme: ThemeId) => void
}

const themePreviewColors: Record<ThemeId, string[]> = {
  "midnight-neon": ["#0a0e1a", "#00f0ff", "#ff00e5"],
  "twilight-amber": ["#1a1209", "#f5a623", "#e8833a"],
  "aurora-glacier": ["#eaf6ff", "#00b4d8", "#7b2ff7"],
  "sakura-garden": ["#fff5f8", "#ff6b9d", "#c084fc"],
  "carbon-industrial": ["#121212", "#ff6d00", "#b87333"],
}

export function ThemeSwitcher({ currentTheme, onThemeChange }: ThemeSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="theme-trigger flex items-center gap-2 rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-surface)] px-3 py-1.5 text-xs font-medium text-[var(--gantt-text)] transition-all hover:bg-[var(--gantt-hover)]"
      >
        <Paintbrush className="size-3.5" />
        <span className="hidden sm:inline">
          {themes.find((t) => t.id === currentTheme)?.emoji}{" "}
          {themes.find((t) => t.id === currentTheme)?.name}
        </span>
      </button>

      {isOpen && (
        <div className="theme-dropdown absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[var(--gantt-border)] bg-[var(--gantt-surface)] p-2 shadow-2xl">
          <div className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--gantt-muted)]">
            佈景主題
          </div>
          {themes.map((theme) => {
            const colors = themePreviewColors[theme.id]
            return (
              <button
                key={theme.id}
                onClick={() => {
                  onThemeChange(theme.id)
                  setIsOpen(false)
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-all",
                  currentTheme === theme.id
                    ? "bg-[var(--gantt-accent)]/20 text-[var(--gantt-accent-text)]"
                    : "text-[var(--gantt-text)] hover:bg-[var(--gantt-hover)]"
                )}
              >
                <span className="text-base">{theme.emoji}</span>
                <div className="flex flex-1 flex-col">
                  <span className="text-xs font-semibold">{theme.name}</span>
                  <span className="text-[10px] text-[var(--gantt-muted)]">
                    {theme.nameEn}
                  </span>
                </div>
                <div className="flex gap-0.5">
                  {colors.map((c, i) => (
                    <div
                      key={i}
                      className="size-3 rounded-full border border-white/20"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
