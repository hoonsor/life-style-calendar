import {
  Palette,
  PartyPopper,
  Music,
} from "lucide-react"
import type { Category } from "@/types"
import { loadScrapedEvents } from "./event-adapter"

export const categories: Category[] = [
  {
    id: "exhibitions",
    name: "展覽",
    nameEn: "EXHIBITIONS",
    icon: Palette,
    color: "var(--cat-exhibition)",
    gradientFrom: "var(--cat-exhibition-from)",
    gradientTo: "var(--cat-exhibition-to)",
    subCategories: [
      { id: "nangang-1", name: "南港展覽館1館", parentId: "exhibitions" },
      { id: "nangang-2", name: "南港展覽館2館", parentId: "exhibitions" },
      { id: "world-trade", name: "台北世貿中心", parentId: "exhibitions" },
      { id: "messe", name: "桃園會展中心", parentId: "exhibitions" },
    ],
  },
  {
    id: "events",
    name: "活動",
    nameEn: "EVENTS",
    icon: PartyPopper,
    color: "var(--cat-event)",
    gradientFrom: "var(--cat-event-from)",
    gradientTo: "var(--cat-event-to)",
    subCategories: [
      { id: "huashan", name: "華山1914文創園區", parentId: "events" },
    ],
  },
  {
    id: "music",
    name: "音樂",
    nameEn: "MUSIC",
    icon: Music,
    color: "var(--cat-music)",
    gradientFrom: "var(--cat-music-from)",
    gradientTo: "var(--cat-music-to)",
    subCategories: [
      { id: "taipei-arena", name: "台北小巨蛋", parentId: "music" },
      { id: "tmc", name: "台北流行音樂中心", parentId: "music" },
    ],
  },
]

// 載入爬蟲資料作為實際活動
export const scrapedEvents = loadScrapedEvents()
