import { useState } from "react"
import { X, Plus, Calendar, MapPin, Link, FileText } from "lucide-react"
import type { CalendarEvent, Category } from "@/types"

interface AddEventDialogProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (event: CalendarEvent) => void
  categories: Category[]
}

export function AddEventDialog({
  isOpen,
  onClose,
  onAdd,
  categories,
}: AddEventDialogProps) {
  const [title, setTitle] = useState("")
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "")
  const [subCategoryId, setSubCategoryId] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [url, setUrl] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")

  const selectedCategory = categories.find((c) => c.id === categoryId)
  const subCategories = selectedCategory?.subCategories || []

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !startDate || !endDate || !subCategoryId) return

    const newEvent: CalendarEvent = {
      id: `evt-custom-${Date.now()}`,
      title,
      categoryId,
      subCategoryId,
      startDate,
      endDate,
      url: url || "#",
      description: description || undefined,
      location: location || undefined,
    }

    onAdd(newEvent)
    // Reset form
    setTitle("")
    setStartDate("")
    setEndDate("")
    setUrl("")
    setDescription("")
    setLocation("")
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="add-event-dialog relative z-10 w-full max-w-lg rounded-2xl border border-[var(--gantt-border)] bg-[var(--gantt-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--gantt-border)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Plus className="size-4 text-[var(--gantt-accent-text)]" />
            <h2 className="text-sm font-bold text-[var(--gantt-text)]">
              新增活動
            </h2>
          </div>
          <button
            onClick={onClose}
            className="grid size-7 place-items-center rounded-md text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
              活動名稱 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="輸入活動名稱"
              className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none transition-colors placeholder:text-[var(--gantt-muted)] focus:border-[var(--gantt-accent)]"
            />
          </div>

          {/* Category + Sub-category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                分類 *
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value)
                  setSubCategoryId("")
                }}
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                場地 *
              </label>
              <select
                value={subCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                required
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none"
              >
                <option value="">選擇場地</option>
                {subCategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                <Calendar className="size-3" />
                開始日期 *
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                <Calendar className="size-3" />
                結束日期 *
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none"
              />
            </div>
          </div>

          {/* URL */}
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
              <Link className="size-3" />
              活動連結
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none placeholder:text-[var(--gantt-muted)]"
            />
          </div>

          {/* Location + Description */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                <MapPin className="size-3" />
                地點
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="活動地點"
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none placeholder:text-[var(--gantt-muted)]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--gantt-muted)]">
                <FileText className="size-3" />
                描述
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="簡短描述"
                className="rounded-lg border border-[var(--gantt-border)] bg-[var(--gantt-bg)] px-3 py-2 text-sm text-[var(--gantt-text)] outline-none placeholder:text-[var(--gantt-muted)]"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--gantt-border)] px-4 py-2 text-xs font-medium text-[var(--gantt-muted)] transition-colors hover:bg-[var(--gantt-hover)] hover:text-[var(--gantt-text)]"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--gantt-accent)] px-4 py-2 text-xs font-bold text-[var(--gantt-accent-btn-text)] shadow-md transition-all hover:brightness-110"
            >
              新增活動
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
