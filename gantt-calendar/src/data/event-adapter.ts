/**
 * 爬蟲資料橋接層
 * ================
 * 將 ScrapedEvent[] 轉換為 CalendarEvent[]，
 * 處理 source → categoryId 和 venue → subCategoryId 的映射。
 *
 * 新增：興趣關鍵字語意篩選
 * 僅保留符合使用者興趣類別的活動：
 * 動漫、美食、旅遊、伴手禮、設計、食品、寵物、3C、遊戲、電器家具
 */

import type { ScrapedEvent, ScrapedData, CalendarEvent } from "@/types"
import scrapedJson from "./scraped-events.json"

// ── 興趣篩選 ─────────────────────────────────────────────

/**
 * 興趣類別關鍵字映射（語意判斷後轉為文字比對規則）
 * 每個類別包含能捕捉該領域活動的關鍵字
 */
const INTEREST_KEYWORDS: Record<string, string[]> = {
  動漫: [
    "動漫", "漫畫", "動畫", "卡漫", "cosplay", "模型",
    "漫威", "marvel", "七龍珠", "蠟筆小新", "庫洛魔法",
    "史努比", "snoopy", "chiikawa", "sanrio", "rilakkuma",
    "藥師少女", "鬼滅", "海賊王", "航海王", "火影忍者",
    "吉卜力", "寶可夢", "pokemon", "玩具", "授權展",
    "潮流玩具", "公仔", "扭蛋", "轉蛋", "手辦",
    "pop up shop", "快閃店", "lil ala mode",
    "neon carnival", "neon rush",
    "方舟玩具", "版畫雕塑",
  ],
  美食: [
    "美食", "餐飲", "飲食", "烹飪", "野餐", "咖啡",
    "茶業", "茶展", "酒展", "烈酒", "純酒", "品酒",
    "小吃", "甜點", "烘焙", "料理", "米食",
    "飯店暨餐飲", "國際酒展",
  ],
  旅遊: [
    "旅遊", "觀光", "旅展", "露營", "戶外用品",
    "登山", "健行", "自由行", "背包客",
  ],
  伴手禮: [
    "伴手禮", "禮品", "特產", "名產", "文具",
    "創意禮品",
  ],
  設計: [
    "設計", "文創", "藝創", "工藝", "創意",
    "室內設計", "家設計", "新一代設計",
    "攝影器材", "影音創作", "手紙社",
  ],
  食品: [
    "食品", "食物", "飲料", "農情", "農產",
    "食品加工", "食品展", "生鮮",
  ],
  寵物: [
    "寵物", "貓", "犬", "狗", "爬蟲", "昆蟲",
    "水族", "動物", "貓節", "寵物用品", "特寵",
  ],
  "3C": [
    "3c", "３ｃ", "電腦", "computex", "電子產業",
    "人工智慧", "ai設計", "ai應用", "數位",
    "攝影器材", "影音",
  ],
  遊戲: [
    "遊戲", "電玩", "電競", "game", "gaming",
    "電子遊戲機",
  ],
  電器家具: [
    "電器", "家具", "家電", "廚具", "空調",
    "名床", "木材加工暨家具", "家設計用品",
    "家具暨家", "優良家具",
  ],
}

/**
 * 判斷活動是否符合使用者興趣
 * 對 title / category / tags / description 進行語意關鍵字比對
 */
function matchesInterest(event: ScrapedEvent): boolean {
  // 組合所有可搜尋的文字（全部轉小寫）
  const searchText = [
    event.title,
    event.category,
    event.description,
    ...(event.tags || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  // 檢查是否符合任一興趣類別
  for (const keywords of Object.values(INTEREST_KEYWORDS)) {
    for (const kw of keywords) {
      if (searchText.includes(kw.toLowerCase())) {
        return true
      }
    }
  }

  return false
}

// ── 映射表 ──────────────────────────────────────────────

/** source + category → categoryId 映射 */
const SOURCE_CATEGORY_MAP: Record<string, string> = {
  // 南港展覽館 → 展覽
  tainex: "exhibitions",
  // 台北世貿 → 展覽
  twtc: "exhibitions",
  // 桃園會展中心 → 展覽
  messe: "exhibitions",
  // 台北小巨蛋 → 音樂/表演
  arena: "music",
  // 台北流行音樂中心 → 音樂
  tmc: "music",
  // 華山1914 → 活動
  huashan: "events",
}

/**
 * 根據爬蟲的 category 文字做二次判斷
 * 例如：tmc 的「展覽」應歸入 exhibitions 而非 music
 */
function resolveCategoryId(source: string, category: string): string {
  const cat = category.toLowerCase()

  // TMC 的展覽歸入展覽類
  if (source === "tmc" && (cat.includes("展覽"))) {
    return "exhibitions"
  }
  // 華山的音樂類活動歸入音樂
  if (source === "huashan" && (cat.includes("演唱") || cat.includes("演奏") || cat.includes("音樂"))) {
    return "music"
  }

  return SOURCE_CATEGORY_MAP[source] || "events"
}

/** venue 名稱 → subCategoryId 映射 */
const VENUE_SUBCATEGORY_MAP: Record<string, string> = {
  // 南港展覽館
  "南港展覽館1館": "nangang-1",
  "南港展覽館2館": "nangang-2",
  "南港展覽館": "nangang-1", // fallback
  // 台北世貿
  "台北世貿": "world-trade",
  "台北世貿中心": "world-trade",
  "世貿中心": "world-trade",
  // 小巨蛋
  "台北小巨蛋": "taipei-arena",
  // 華山
  "華山1914文創園區": "huashan",
  "華山1914": "huashan",
  "華山文創園區": "huashan",
  // 桃園會展
  "桃園會展中心": "messe",
  // 北流
  "台北流行音樂中心": "tmc",
}

function resolveSubCategoryId(venue: string, source: string): string {
  // 精確匹配
  if (VENUE_SUBCATEGORY_MAP[venue]) {
    return VENUE_SUBCATEGORY_MAP[venue]
  }

  // 模糊匹配
  for (const [key, value] of Object.entries(VENUE_SUBCATEGORY_MAP)) {
    if (venue.includes(key) || key.includes(venue)) {
      return value
    }
  }

  // 依來源 fallback
  const SOURCE_FALLBACK: Record<string, string> = {
    tainex: "nangang-1",
    twtc: "world-trade",
    arena: "taipei-arena",
    huashan: "huashan",
    messe: "messe",
    tmc: "tmc",
  }
  return SOURCE_FALLBACK[source] || "huashan"
}

// ── 轉換函式 ────────────────────────────────────────────

/**
 * 將單筆 ScrapedEvent 轉換為 CalendarEvent
 */
function convertScrapedEvent(raw: ScrapedEvent, index: number): CalendarEvent | null {
  // 過濾掉沒有日期的活動（無法在甘特圖上顯示）
  if (!raw.startDate) return null

  const categoryId = resolveCategoryId(raw.source, raw.category)
  const subCategoryId = resolveSubCategoryId(raw.venue, raw.source)

  return {
    id: `scraped-${raw.source}-${index}`,
    title: raw.title.trim(),
    categoryId,
    subCategoryId,
    startDate: raw.startDate,
    endDate: raw.endDate || raw.startDate, // 若無結束日期，使用開始日期
    url: raw.sourceUrl || "#",
    description: raw.description || undefined,
    location: raw.location || raw.venue || undefined,
    imageUrl: raw.imageUrl,
    organizer: raw.organizer || undefined,
    source: raw.source,
    dateDisplay: raw.dateDisplay || undefined,
    tags: raw.tags?.length ? raw.tags : undefined,
  }
}

/**
 * 從 JSON 資料把所有爬蟲活動轉換為 CalendarEvent[]
 * 套用興趣關鍵字篩選，僅保留符合使用者興趣的活動
 */
export function loadScrapedEvents(): CalendarEvent[] {
  const data = scrapedJson as ScrapedData
  const events: CalendarEvent[] = []

  for (let i = 0; i < data.events.length; i++) {
    const raw = data.events[i]

    // 興趣篩選：只保留符合關鍵字的活動
    if (!matchesInterest(raw)) continue

    const converted = convertScrapedEvent(raw, i)
    if (converted) {
      events.push(converted)
    }
  }

  return events
}

/**
 * 取得爬蟲資料的 metadata
 */
export function getScrapedMetadata(): { fetchedAt: string; count: number; sources: string[] } {
  const data = scrapedJson as ScrapedData
  return {
    fetchedAt: data.fetchedAt,
    count: data.count,
    sources: data.sources,
  }
}
