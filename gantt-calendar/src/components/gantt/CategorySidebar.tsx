import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"
import type { Category } from "@/types"

interface CategorySidebarProps {
  categories: Category[]
  expandedCategories: Set<string>
  onToggleCategory: (categoryId: string) => void
  /** 每個 subCategory 的動態行高（與 GanttGrid 同步） */
  subCategoryHeights: Record<string, number>
}

export function CategorySidebar({
  categories,
  expandedCategories,
  onToggleCategory,
  subCategoryHeights,
}: CategorySidebarProps) {
  return (
    <div className="category-sidebar flex w-[220px] shrink-0 flex-col border-r border-[var(--gantt-border)] md:w-[260px]">
      {/* Header spacer — aligns with month + date headers */}
      <div className="flex h-[84px] shrink-0 items-end border-b border-[var(--gantt-border)] px-3 pb-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gantt-muted)]">
          類別 / CATEGORIES
        </span>
      </div>

      {/* Category list */}
      <div className="flex-1 overflow-y-auto">
        {categories.map((cat) => {
          const Icon = cat.icon
          const isExpanded = expandedCategories.has(cat.id)

          return (
            <div key={cat.id} className="category-group">
              {/* Category header */}
              <button
                onClick={() => onToggleCategory(cat.id)}
                className={cn(
                  "category-header flex w-full items-center gap-2 px-3 text-left transition-all duration-200 h-[42px]",
                  "hover:brightness-110"
                )}
                style={{
                  background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})`,
                }}
              >
                <Icon className="size-4 text-white" />
                <span className="flex-1 text-xs font-bold uppercase tracking-wider text-white">
                  {cat.nameEn}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-white/80 transition-transform duration-300",
                    isExpanded && "rotate-180"
                  )}
                />
              </button>

              {/* Sub-categories */}
              <div
                className={cn(
                  "sub-category-list overflow-hidden transition-all duration-300 ease-in-out",
                  isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                )}
              >
                {cat.subCategories.map((sub) => {
                  const rowHeight = subCategoryHeights[sub.id] || 40

                  return (
                    <div
                      key={sub.id}
                      className="sub-category-row flex items-center border-b border-[var(--gantt-border)] px-3 pl-5"
                      style={{ height: `${rowHeight}px`, minHeight: `${rowHeight}px` }}
                    >
                      <div
                        className="mr-2 w-1 rounded-full"
                        style={{
                          height: `${Math.min(rowHeight - 12, 24)}px`,
                          background: `linear-gradient(180deg, ${cat.gradientFrom}, ${cat.gradientTo})`,
                        }}
                      />
                      <span className="text-xs font-medium text-[var(--gantt-text)]">
                        {sub.name}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
