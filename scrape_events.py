"""
全能生活展演資訊擷取工具
===========================
從多個台灣展演場館網站擷取展覽/表演資訊，輸出統一格式的 JSON 或 TypeScript。

支援場館:
  - tainex     南港展覽館      https://www.tainex.com.tw/event
  - twtc       台北世貿中心    https://www.twtc.com.tw/exhibition.aspx
  - arena      台北小巨蛋      https://www.arena.taipei/
  - huashan    華山1914        https://www.huashan1914.com/
  - messe      桃園會展中心    https://www.messetaoyuan.com.tw/
  - tmc        台北流行音樂中心 https://www.tmc.taipei/

爬蟲更新頻率（排程建議）:
  - 電影資訊:     每日一次 (cron: 0 6 * * *)
  - 活動/展覽:    每日一次 (cron: 0 7 * * *)
  - 商品節慶:     每日一次 (cron: 0 8 * * *)

  建議使用 crontab (Linux/Mac) 或 Windows Task Scheduler 排程：
    # 每日 07:00 擷取最新活動資料
    0 7 * * * cd /path/to/project && python scrape_events.py --upcoming -o gantt-calendar/src/data/scraped-events.json

用法:
  python scrape_events.py                                # 擷取全部，輸出 JSON
  python scrape_events.py -s tainex huashan              # 只擷取指定場館
  python scrape_events.py --format ts -o out.ts          # 輸出 TypeScript
  python scrape_events.py --format table                 # 終端表格
  python scrape_events.py --upcoming                     # 只顯示未來活動
"""

from __future__ import annotations

import abc
import argparse
import json
import re
import sys
import traceback
from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Optional

import requests
from bs4 import BeautifulSoup

# ── 共用設定 ─────────────────────────────────────────────

TW_TZ = timezone(timedelta(hours=8))

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
}


# ── 統一資料模型 ──────────────────────────────────────────

@dataclass
class Event:
    """統一展演資訊格式。所有爬蟲都輸出此格式。"""
    title: str                          # 展覽/表演名稱
    startDate: Optional[str] = None     # YYYY-MM-DD
    endDate: Optional[str] = None       # YYYY-MM-DD
    dateDisplay: str = ""               # 人類可讀日期 (原始格式)
    venue: str = ""                     # 場館名稱
    location: str = ""                  # 場館內位置（廳/棟）
    price: str = ""                     # 票價資訊
    imageUrl: Optional[str] = None      # 圖片 URL
    sourceUrl: str = ""                 # 原網址連結
    source: str = ""                    # 資料來源 ID (tainex, twtc, ...)
    category: str = ""                  # 類別 (展覽/演唱會/...)
    organizer: str = ""                 # 主辦單位
    description: str = ""               # 簡短描述
    tags: list[str] = field(default_factory=list)


# ── 爬蟲基底類別 ──────────────────────────────────────────

class BaseScraper(abc.ABC):
    """所有場館爬蟲的基底類別。子類別只需實作 scrape() 方法。"""

    source_id: str = ""
    source_name: str = ""
    source_url: str = ""

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update(HEADERS)

    @abc.abstractmethod
    def scrape(self) -> list[Event]:
        """擷取並回傳 Event 列表。"""
        ...

    def _get(self, url: str, **kwargs) -> requests.Response:
        resp = self.session.get(url, timeout=20, **kwargs)
        resp.raise_for_status()
        return resp

    def _post(self, url: str, **kwargs) -> requests.Response:
        resp = self.session.post(url, timeout=20, **kwargs)
        resp.raise_for_status()
        return resp

    def _soup(self, url: str, **kwargs) -> BeautifulSoup:
        resp = self._get(url, **kwargs)
        return BeautifulSoup(resp.content, "lxml")


# ── 1. 南港展覽館 ────────────────────────────────────────

class TainexScraper(BaseScraper):
    source_id = "tainex"
    source_name = "南港展覽館"
    source_url = "https://www.tainex.com.tw/event"

    API_URL = "https://www.tainex.com.tw/2021/api/event"
    PHOTO_URL = "https://www.tainex.com.tw/2021/api/event/{id}/photo"
    HALL_MAP = {0: "", 1: "南港展覽館1館", 2: "南港展覽館2館"}

    def scrape(self) -> list[Event]:
        data = self._get(self.API_URL).json()
        events = []
        for raw in data.get("list", []):
            eid = raw.get("id", "")
            btime = raw.get("btime", 0)
            etime = raw.get("etime", 0)
            photo = raw.get("photo_size", 0)

            start = datetime.fromtimestamp(btime, tz=TW_TZ) if btime else None
            end = datetime.fromtimestamp(etime, tz=TW_TZ) if etime else None
            hall = self.HALL_MAP.get(raw.get("hall", 0), "南港展覽館")

            events.append(Event(
                title=(raw.get("title") or "").strip(),
                startDate=start.strftime("%Y-%m-%d") if start else None,
                endDate=end.strftime("%Y-%m-%d") if end else None,
                dateDisplay=f"{start.strftime('%Y/%m/%d') if start else '?'} ~ {end.strftime('%Y/%m/%d') if end else '?'}",
                venue=hall or "南港展覽館",
                location=(raw.get("location") or "").strip(),
                imageUrl=self.PHOTO_URL.format(id=eid) if photo else None,
                sourceUrl=(raw.get("webpage") or "").strip() or self.source_url,
                source=self.source_id,
                category="展覽",
                organizer=(raw.get("organizer") or "").strip(),
            ))
        return events


# ── 2. 台北世貿中心 ──────────────────────────────────────

class TWTCScraper(BaseScraper):
    source_id = "twtc"
    source_name = "台北世貿中心"
    source_url = "https://www.twtc.com.tw/exhibition.aspx?p=menu1"

    def scrape(self) -> list[Event]:
        soup = self._soup(self.source_url)
        events = []

        # Find the main content table(s)
        tables = soup.select("table.date_table")
        if not tables:
            tables = soup.select("table.table-striped")

        for table in tables[:1]:  # First table = all venues
            rows = table.select("tbody tr")
            if not rows:
                rows = table.select("tr")[1:]  # skip header

            for row in rows:
                cols = row.select("td")
                if len(cols) < 3:
                    continue

                date_text = cols[0].get_text(strip=True)
                title_el = cols[1]
                title = title_el.get_text(strip=True)

                # Clean up "more" suffix
                title = re.sub(r'\s*more\s*$', '', title)

                organizer = cols[2].get_text(strip=True) if len(cols) > 2 else ""
                venue_name = cols[4].get_text(strip=True) if len(cols) > 4 else "台北世貿"

                # Extract link
                link_el = title_el.select_one("a[href*='exhibition_more']")
                detail_url = ""
                if link_el and link_el.get("href"):
                    href = link_el["href"]
                    if not href.startswith("http"):
                        detail_url = f"https://www.twtc.com.tw/{href}"
                    else:
                        detail_url = href

                # External link
                if not detail_url:
                    ext_link = title_el.select_one("a[href^='http']")
                    if ext_link:
                        detail_url = ext_link["href"]

                # Parse dates — format like "01/09 ~ 01/12" or "2026/01/09 ~ 01/12"
                start_date, end_date = self._parse_date_range(date_text)

                events.append(Event(
                    title=title,
                    startDate=start_date,
                    endDate=end_date,
                    dateDisplay=date_text,
                    venue=venue_name or "台北世貿",
                    sourceUrl=detail_url or self.source_url,
                    source=self.source_id,
                    category="展覽",
                    organizer=organizer,
                ))
        return events

    def _parse_date_range(self, text: str) -> tuple[Optional[str], Optional[str]]:
        year = datetime.now().year
        # Try "MM/DD ~ MM/DD" or "YYYY/MM/DD ~ MM/DD"
        m = re.search(r'(\d{2,4})/(\d{1,2})/(\d{1,2})\s*~\s*(\d{1,2})/(\d{1,2})', text)
        if m:
            y = int(m.group(1))
            if y < 100:
                y += 2000
            if y < 2000:
                y = year
            return f"{y}-{int(m.group(2)):02d}-{int(m.group(3)):02d}", \
                   f"{y}-{int(m.group(4)):02d}-{int(m.group(5)):02d}"

        m = re.search(r'(\d{1,2})/(\d{1,2})\s*~\s*(\d{1,2})/(\d{1,2})', text)
        if m:
            return f"{year}-{int(m.group(1)):02d}-{int(m.group(2)):02d}", \
                   f"{year}-{int(m.group(3)):02d}-{int(m.group(4)):02d}"
        return None, None


# ── 3. 台北小巨蛋 ────────────────────────────────────────

class ArenaScraper(BaseScraper):
    source_id = "arena"
    source_name = "台北小巨蛋"
    source_url = "https://www.arena.taipei/News_Photo.aspx?n=2E1489AFE4B1BEA1&sms=F9A95D3F5A5C2C68"

    BASE = "https://www.arena.taipei/"

    def scrape(self) -> list[Event]:
        soup = self._soup(self.source_url)
        events = []

        items = soup.select("div.page-figure")
        if not items:
            items = soup.select("li[data-index] a")

        for item in items:
            link_el = item if item.name == "a" else item.select_one("a")
            if not link_el:
                continue

            href = link_el.get("href", "")
            if href and not href.startswith("http"):
                href = self.BASE + href.lstrip("/")

            # Title & date from figcaption
            caption = link_el.select_one("div.figcaption span") or link_el.select_one("span")
            raw_title = caption.get_text(strip=True) if caption else ""

            # Image
            img_el = link_el.select_one("img")
            img_url = None
            if img_el:
                img_url = img_el.get("src") or img_el.get("data-src")
            if not img_url:
                bg_span = link_el.select_one("span[style*='background-image']")
                if bg_span:
                    m = re.search(r"url\(['\"]?([^'\"]+?)['\"]?\)", bg_span.get("style", ""))
                    if m:
                        img_url = m.group(1)

            # Parse date from title — "2026/04/04、04/05《Title》" or "2026/04/04《Title》"
            title, start_date, end_date, date_display = self._parse_title(raw_title)

            events.append(Event(
                title=title,
                startDate=start_date,
                endDate=end_date,
                dateDisplay=date_display,
                venue="台北小巨蛋",
                imageUrl=img_url,
                sourceUrl=href,
                source=self.source_id,
                category="表演",
            ))
        return events

    def _parse_title(self, text: str):
        date_display = ""
        start_date = None
        end_date = None

        # Pattern: "2026/04/04、04/05《Title》"
        m = re.match(r'(\d{4}/\d{1,2}/\d{1,2})[^《]*《(.+?)》', text)
        if m:
            date_str = m.group(1)
            title = m.group(2).strip()
            dt = self._parse_single_date(date_str)
            start_date = dt
            date_display = text.split("《")[0].strip()
            # Check for end date
            m2 = re.search(r'(\d{1,2}/\d{1,2})\s*《', text)
            if m2 and "、" in text:
                parts = date_display.replace("、", " ").split()
                if len(parts) > 1:
                    end_part = parts[-1]
                    if "/" in end_part and len(end_part) <= 5:
                        y = date_str.split("/")[0]
                        end_date = self._parse_single_date(f"{y}/{end_part}")
            if not end_date:
                end_date = start_date
            return title, start_date, end_date, date_display

        # Fallback: just use the whole text as title
        return text.strip(), None, None, ""

    def _parse_single_date(self, s: str) -> Optional[str]:
        try:
            parts = s.split("/")
            if len(parts) == 3:
                return f"{int(parts[0]):04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"
            elif len(parts) == 2:
                y = datetime.now().year
                return f"{y}-{int(parts[0]):02d}-{int(parts[1]):02d}"
        except ValueError:
            pass
        return None


# ── 4. 華山1914 ──────────────────────────────────────────

class HuashanScraper(BaseScraper):
    source_id = "huashan"
    source_name = "華山1914文創園區"
    source_url = "https://www.huashan1914.com/w/huashan1914/exhibition"

    BASE = "https://www.huashan1914.com"

    def scrape(self) -> list[Event]:
        soup = self._soup(self.source_url)
        events = []

        items = soup.select("ul#event-ul > li.item-static")
        if not items:
            items = soup.select("li.item-static")

        for item in items:
            link_el = item.select_one("a")
            if not link_el:
                continue

            href = link_el.get("href", "")
            if href and not href.startswith("http"):
                href = self.BASE + href

            # Title
            title_el = item.select_one("div.card-text-name")
            title = title_el.get_text(strip=True) if title_el else ""

            # Image from background-image style
            img_div = item.select_one("div.card-img[style]")
            img_url = None
            if img_div:
                m = re.search(r"url\(['\"]?([^'\"]+?)['\"]?\)", img_div.get("style", ""))
                if m:
                    img_url = m.group(1)
                    if img_url.startswith("//"):
                        img_url = "https:" + img_url
                    elif img_url.startswith("/"):
                        img_url = self.BASE + img_url

            # Date
            date_spans = item.select("div.event-date span")
            date_texts = [s.get_text(strip=True) for s in date_spans]
            date_display = " - ".join(date_texts)

            start_date, end_date = self._parse_huashan_dates(date_texts)

            # Category
            cat_el = item.select_one("span[data-type]")
            category = cat_el.get_text(strip=True) if cat_el else ""

            events.append(Event(
                title=title,
                startDate=start_date,
                endDate=end_date,
                dateDisplay=date_display,
                venue="華山1914文創園區",
                imageUrl=img_url,
                sourceUrl=href,
                source=self.source_id,
                category=category or "展覽",
                tags=[category] if category else [],
            ))
        return events

    def _parse_huashan_dates(self, texts: list[str]) -> tuple[Optional[str], Optional[str]]:
        dates = []
        for t in texts:
            m = re.search(r'(\d{4})\.(\d{1,2})\.(\d{1,2})', t)
            if m:
                dates.append(f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}")
            else:
                # Partial date "MM.DD"
                m2 = re.search(r'(\d{1,2})\.(\d{1,2})', t)
                if m2 and dates:
                    year = dates[0][:4]
                    dates.append(f"{year}-{int(m2.group(1)):02d}-{int(m2.group(2)):02d}")

        if len(dates) >= 2:
            return dates[0], dates[1]
        elif len(dates) == 1:
            return dates[0], dates[0]
        return None, None


# ── 5. 桃園會展中心 ──────────────────────────────────────

class MesseScraper(BaseScraper):
    source_id = "messe"
    source_name = "桃園會展中心"
    source_url = "https://www.messetaoyuan.com.tw/zh-tw/what-is-on"

    API_URL = "https://www.messetaoyuan.com.tw/api/activity/event_list"

    def scrape(self) -> list[Event]:
        body = {
            "activity_id": 3,
            "language_id": "zh-TW",
            "filters": {
                "tags": [],
                "time_range": {"start": datetime.now().strftime("%Y-%m-%d")}
            },
            "order_by": [{"field": "start_time", "method": "ASC"}]
        }
        headers = {**HEADERS, "Authorization": "Bearer test123", "Content-Type": "application/json"}
        resp = self._post(self.API_URL, json=body, headers=headers)
        data = resp.json()

        events = []
        rows = data if isinstance(data, list) else data.get("data", data.get("list", []))

        for raw in rows:
            title_obj = raw.get("event_title", {})
            title = title_obj.get("zh-TW", "") if isinstance(title_obj, dict) else str(title_obj)

            loc_obj = raw.get("location", {})
            location = loc_obj.get("zh-TW", "") if isinstance(loc_obj, dict) else str(loc_obj)

            org_obj = raw.get("organizer", {})
            organizer = org_obj.get("zh-TW", "") if isinstance(org_obj, dict) else str(org_obj)

            start_raw = raw.get("start_time", "")
            end_raw = raw.get("end_time", "")
            start_date = start_raw[:10] if start_raw else None
            end_date = end_raw[:10] if end_raw else None

            img = raw.get("path", "")

            # Build detail URL
            eid = raw.get("activity_event_id", "")
            detail_url = f"https://www.messetaoyuan.com.tw/zh-tw/what-is-on/{eid}" if eid else self.source_url

            # Tags
            tags = []
            for t in raw.get("tag", []):
                name = t.get("tag_name", {})
                if isinstance(name, dict):
                    tags.append(name.get("zh-TW", ""))
                elif name:
                    tags.append(str(name))

            events.append(Event(
                title=title.strip(),
                startDate=start_date,
                endDate=end_date,
                dateDisplay=f"{start_date or '?'} ~ {end_date or '?'}",
                venue="桃園會展中心",
                location=location,
                imageUrl=img or None,
                sourceUrl=detail_url,
                source=self.source_id,
                category="展覽",
                organizer=organizer,
                tags=tags,
            ))
        return events


# ── 6. 台北流行音樂中心 ──────────────────────────────────

class TMCScraper(BaseScraper):
    source_id = "tmc"
    source_name = "台北流行音樂中心"
    source_url = "https://www.tmc.taipei/tw/blog/show?filter=eyJkaXJlY3Rpb24iOiJsYXN0ZXN0In0="

    BASE = "https://www.tmc.taipei"

    def scrape(self) -> list[Event]:
        events = []
        # Fetch first 2 pages
        for page in range(1, 3):
            url = self.source_url
            if page > 1:
                url += f"&page={page}"
            try:
                soup = self._soup(url)
                cards = soup.select("a.c-card-clip-wrap")
                if not cards:
                    break
                for card in cards:
                    events.append(self._parse_card(card))
            except Exception:
                break
        return events

    def _parse_card(self, card) -> Event:
        href = card.get("href", "")
        if href and not href.startswith("http"):
            href = self.BASE + href

        # Title
        title_el = card.select_one("h3.c-card-clip__title")
        title = title_el.get_text(strip=True) if title_el else card.get("title", "")

        # Image
        img_el = card.select_one("img")
        img_url = None
        if img_el:
            img_url = img_el.get("src") or img_el.get("data-src")
            if img_url and img_url.startswith("/"):
                img_url = self.BASE + img_url

        # Date
        date_el = card.select_one("span.date")
        date_text = date_el.get_text(strip=True) if date_el else ""
        start_date, end_date = self._parse_tmc_date(date_text)

        # Location
        loc_el = card.select_one("span.location")
        location = loc_el.get_text(strip=True) if loc_el else ""

        # Category
        tag_el = card.select_one("span.c-tag")
        category = tag_el.get_text(strip=True) if tag_el else ""

        return Event(
            title=title,
            startDate=start_date,
            endDate=end_date,
            dateDisplay=date_text,
            venue="台北流行音樂中心",
            location=location,
            imageUrl=img_url,
            sourceUrl=href,
            source=self.source_id,
            category=category or "表演",
            tags=[category] if category else [],
        )

    def _parse_tmc_date(self, text: str) -> tuple[Optional[str], Optional[str]]:
        # "2026.04.04 (六) ~ 2026.04.05 (日)" or "2026.07.25 (六)"
        dates = re.findall(r'(\d{4})\.(\d{1,2})\.(\d{1,2})', text)
        if len(dates) >= 2:
            return (
                f"{dates[0][0]}-{int(dates[0][1]):02d}-{int(dates[0][2]):02d}",
                f"{dates[1][0]}-{int(dates[1][1]):02d}-{int(dates[1][2]):02d}",
            )
        elif len(dates) == 1:
            d = f"{dates[0][0]}-{int(dates[0][1]):02d}-{int(dates[0][2]):02d}"
            return d, d
        return None, None


# ── 爬蟲註冊表 ───────────────────────────────────────────

SCRAPERS: dict[str, type[BaseScraper]] = {
    "tainex": TainexScraper,
    "twtc": TWTCScraper,
    "arena": ArenaScraper,
    "huashan": HuashanScraper,
    "messe": MesseScraper,
    "tmc": TMCScraper,
}


# ── 輸出格式 ────────────────────────────────────────────

def to_json(events: list[Event], pretty: bool = True) -> str:
    output = {
        "fetchedAt": datetime.now(tz=TW_TZ).isoformat(),
        "count": len(events),
        "sources": list({e.source for e in events}),
        "events": [asdict(e) for e in events],
    }
    return json.dumps(output, ensure_ascii=False, indent=2 if pretty else None)


def to_typescript(events: list[Event]) -> str:
    lines = [
        "// Auto-generated by scripts/scrape_events.py",
        f"// Fetched at: {datetime.now(tz=TW_TZ).isoformat()}",
        "",
        "export interface ScrapedEvent {",
        "  title: string;",
        "  startDate: string | null;",
        "  endDate: string | null;",
        "  dateDisplay: string;",
        "  venue: string;",
        "  location: string;",
        "  price: string;",
        "  imageUrl: string | null;",
        "  sourceUrl: string;",
        "  source: string;",
        "  category: string;",
        "  organizer: string;",
        "  description: string;",
        "  tags: string[];",
        "}",
        "",
        "export const scrapedEvents: ScrapedEvent[] = [",
    ]
    for e in events:
        d = asdict(e)
        lines.append("  {")
        for k, v in d.items():
            if isinstance(v, list):
                lines.append(f"    {k}: {json.dumps(v, ensure_ascii=False)},")
            elif v is None:
                lines.append(f"    {k}: null,")
            else:
                lines.append(f'    {k}: {json.dumps(v, ensure_ascii=False)},')
        lines.append("  },")
    lines.append("];")
    return "\n".join(lines) + "\n"


def to_table(events: list[Event]) -> str:
    lines = [
        f"{'#':>3}  {'來源':<8}  {'名稱':<36}  {'日期':<25}  {'場館':<16}  {'圖'}",
        f"{'─'*3}  {'─'*8}  {'─'*36}  {'─'*25}  {'─'*16}  {'─'*2}",
    ]
    for i, e in enumerate(events, 1):
        title = e.title[:34] + ".." if len(e.title) > 36 else e.title
        date = e.dateDisplay[:25] if e.dateDisplay else (f"{e.startDate} ~ {e.endDate}" if e.startDate else "?")
        photo = "O" if e.imageUrl else " "
        lines.append(
            f"{i:>3}  {e.source:<8}  {title:<36}  {date:<25}  {e.venue[:16]:<16}  {photo}"
        )
    return "\n".join(lines)


# ── CLI 主程式 ───────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Multi-venue exhibition/event scraper",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "-s", "--sources", nargs="+",
        choices=list(SCRAPERS.keys()),
        help=f"Only scrape specified sources (default: all). Choices: {', '.join(SCRAPERS.keys())}",
    )
    parser.add_argument("-o", "--output", help="Output file path (default: stdout)")
    parser.add_argument(
        "-f", "--format", choices=["json", "ts", "table"], default="json",
        help="Output format (default: json)",
    )
    parser.add_argument("--upcoming", action="store_true", help="Only future events")
    parser.add_argument("--has-photo", action="store_true", help="Only events with images")
    parser.add_argument("--compact", action="store_true", help="Compact JSON (no indentation)")

    args = parser.parse_args()

    # Fix Windows encoding
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8")

    sources = args.sources or list(SCRAPERS.keys())
    all_events: list[Event] = []

    for sid in sources:
        scraper_cls = SCRAPERS[sid]
        scraper = scraper_cls()
        print(f"[{sid}] Fetching from {scraper.source_name}...", file=sys.stderr)
        try:
            events = scraper.scrape()
            all_events.extend(events)
            print(f"[{sid}] OK: {len(events)} events", file=sys.stderr)
        except Exception as ex:
            print(f"[{sid}] FAILED: {ex}", file=sys.stderr)
            traceback.print_exc(file=sys.stderr)

    # Deduplicate by (title, startDate, source)
    seen = set()
    deduped = []
    for e in all_events:
        key = (e.title.strip(), e.startDate, e.source)
        if key not in seen:
            seen.add(key)
            deduped.append(e)
    all_events = deduped

    # Filter
    now_str = datetime.now(tz=TW_TZ).strftime("%Y-%m-%d")
    if args.upcoming:
        all_events = [e for e in all_events if not e.endDate or e.endDate >= now_str]
    if args.has_photo:
        all_events = [e for e in all_events if e.imageUrl]

    # Sort by start date
    all_events.sort(key=lambda e: e.startDate or "9999")

    print(f"\nTotal: {len(all_events)} events from {len(sources)} sources", file=sys.stderr)

    # Generate output
    if args.format == "json":
        result = to_json(all_events, pretty=not args.compact)
    elif args.format == "ts":
        result = to_typescript(all_events)
    else:
        result = to_table(all_events)

    # Write
    if args.output:
        path = Path(args.output)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(result, encoding="utf-8")
        print(f"Written to: {path}", file=sys.stderr)
    else:
        sys.stdout.buffer.write(result.encode("utf-8"))
        sys.stdout.buffer.write(b"\n")


if __name__ == "__main__":
    main()
