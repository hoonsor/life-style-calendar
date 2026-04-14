import type { LucideIcon } from "lucide-react"

export interface Category {
  id: string
  name: string
  nameEn: string
  icon: LucideIcon
  color: string
  gradientFrom: string
  gradientTo: string
  subCategories: SubCategory[]
}

export interface SubCategory {
  id: string
  name: string
  parentId: string
}

export interface CalendarEvent {
  id: string
  title: string
  subCategoryId: string
  categoryId: string
  startDate: string // ISO date string YYYY-MM-DD
  endDate: string
  url: string
  description?: string
  location?: string
  imageUrl?: string | null
  organizer?: string
  source?: string // 資料來源 ID (tainex, twtc, arena, huashan, messe, tmc)
  dateDisplay?: string // 人類可讀日期
  tags?: string[]
}

/** 爬蟲輸出的原始格式 (JSON 結構) */
export interface ScrapedEvent {
  title: string
  startDate: string | null
  endDate: string | null
  dateDisplay: string
  venue: string
  location: string
  price: string
  imageUrl: string | null
  sourceUrl: string
  source: string
  category: string
  organizer: string
  description: string
  tags: string[]
}

export interface ScrapedData {
  fetchedAt: string
  count: number
  sources: string[]
  events: ScrapedEvent[]
}

export type ThemeId =
  | "midnight-neon"
  | "twilight-amber"
  | "aurora-glacier"
  | "sakura-garden"
  | "carbon-industrial"

export interface ThemeConfig {
  id: ThemeId
  name: string
  nameEn: string
  emoji: string
  isDark: boolean
}
