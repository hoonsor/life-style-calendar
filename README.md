# 全能生活網頁 - 活動行事曆

> 這是一個結合 Python 爬蟲與 React 網頁技術的整合型活動與展演行事曆專案，提供美觀且直覺的甘特圖式時間軸，幫助使用者輕鬆掌握各類活動的檔期與檔期重疊狀態。

## 📖 專案簡介 (Overview)

「全能生活網頁 - 活動行事曆」致力於解決使用者在多個活動場館、展覽與電影檔期間難以統一管理與查看時間衝突的痛點。透過自動化的 Python 網路爬蟲，系統能每日定時從各大場館與票務網站獲取最新的活動資訊。

在前端介面，專案採用了先進的 React 19 與 Tailwind CSS 架構，並設計了防止重疊的甘特圖 (Gantt Chart) 演算法。這讓繁雜的活動時間表能以極致直觀、響應式的時間軸呈現。無論是動漫展、美食節、還是電影時刻，都可以一目了然地確認活動的開始與結束時間，為使用者的生活排程提供強大的決策輔助。

## ✨ 核心功能 (Key Features)
- **自動化資料收集**：使用 Python 爬蟲抓取電影、展覽、購物節等各大生活活動資料。
- **無縫資料轉換**：內建 TypeScript Adapter 同步將第三方資料格式轉換為甘特圖所需的時間軸結構。
- **智慧防重疊甘特圖UI**：自訂演算法動態計算列高，使同類別多個活動不會在視覺上產生重疊，確保時間軸精確對齊。
- **互動式分類與搜尋**：提供滑鼠拖拉操作、分類篩選、以及詳細活動資訊的 Hover 預覽與主題支援。

## 🛠 技術棧 (Tech Stack)
- **前端 / UI**：React 19, TypeScript, Tailwind CSS, shadcn/ui
- **後端 / 爬蟲**：Python, requests, BeautifulSoup
- **資料庫**：JSON Static Data Storage
- **建置工具**：Vite

## 🚀 快速開始 (Quick Start)

### 環境要求
- Node.js >= 18
- Python >= 3.10

### 安裝與運行
```bash
# 1. 複製專案
git clone https://github.com/hoonsor/life-style-calendar.git

# 2. 啟動前端開發伺服器
cd gantt-calendar
npm install
npm run dev

# 3. 運行 Python 爬蟲更新資料
cd ..
python scrape_events.py
```

## 📁 專案結構 (Project Structure)
```text
.
 ├── gantt-calendar/          # React 前端應用程式
 │    ├── src/components/     # UI 元件與甘特圖圖表元件
 │    ├── src/data/           # Adapter 與靜態資料存放區
 │    └── src/lib/            # 共用函式 (如：lane-utils 演算法)
 ├── scrape_events.py         # Python 活動爬蟲主程式
 └── PROJECT_STATUS.md        # 專案進度與版本管控檔
```

## 🔄 最新更新 (Recent Updates)
- 更新版本號：v0.1.0 
- 建立初始的 React Gantt Calendar 結合 Python Crawler 的雙層架構。
- 新增防重疊的 Gantt Grid 演算法與 Lane Utils 輔助程式。

---
*Generated and maintained by Google Antigravity Architect*
