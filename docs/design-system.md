# CivicBridge AI 視覺系統與 WAICY 簡報風格

2026-11-27 使用者指定；網站以英文為預設、保留繁中切換。下方原始 prompt 是簡報的權威風格來源。同日已依此製作 [WAICY 英文簡報](../design/waicy-deck/README.md)。

## 網站採用的方向

- 產品：讓志工以技能、興趣與完整時段，找到可理解、可核對的服務方向。
- 性格：友善、審慎、明確。
- 視覺世界：社區公告與服務卡片；以單一橋拱、橋面與中央橋柱作為產品識別，兩端實心節點代表志工與社區。
- 重點：不等寬的資訊磚、單一向日葵黃重點磚；結果以清楚的規則文字和偏好分項呈現。
- 一致細節：橋拱標誌與「先確認，再出發」的產品流程。

| 用途 | 色碼／規則 |
|---|---|
| 頁面底色 | `#efeff1` |
| 資訊磚 | `#ffffff`，24px 圓角，12px 間距，無外框／陰影 |
| 主要文字 | `#1c1c1e` |
| 本文 | `#3a3a3f` |
| 網站次要文字 | `#68686f`，較原簡報的淺灰加深以維持小字對比 |
| 核心重點 | 向日葵黃 `#ffb800`，搭配墨黑字 |
| 待確認 | 淡黃 `#fff1c7` + 深色文字，亦以狀態文字標示 |
| 不符合／錯誤 | 克制的暗紅 `#a12d24`，配合原因文字 |
| 字體 | 本機自託管 Geist Sans；中文字形使用系統繁中字體 fallback |
| 控制項 | 至少 44px，手機主要欄位 48px，控制項圓角 8–12px |
| 響應式 | 桌面 6 欄視覺節奏；窄版依閱讀順序堆疊，避免縮小文字 |

使用者指定的 Bento 與字體優先於技能的預設建議，不使用綠色主題、漸層、玻璃、模糊、表情符號或裝飾性統計。網站不是投影片，不套固定 4 列而壓縮真實表單。

實作參考：
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)，MIT；執行設計系統搜尋，採用可讀性、鍵盤、觸控與響應式原則，配色與 Geist 依使用者指定。
- [unslop](https://github.com/heydamir/unslop)，Damir Sokolovsky（[@heydamir](https://x.com/heydamir)），CC BY 4.0；依序檢查間距、色彩、圖示、文案、字體、版面與細節。此頁為其設計方向方法的改寫與專案化應用，保留作者 attribution。
- UI Skills 的 fixing-accessibility：標籤、原生 dialog、focus、錯誤提示與 reduced motion。

## 2026-11-27 實測後修訂

- 原創 SVG 橋梁 icon 同步用於導覽、聊天及 favicon；黑色幾何線條在向日葵黃與白底上維持辨識，不以多個裝飾 icon 取代文字。來源為本專案 AI 協助繪製，沒有使用第三方品牌圖。原檔web/app/icon.svg。
- 已確認檔案改為精簡摘要，保留年齡、技能、完整時段、可到城市、監護與逐項資格狀態；Edit profile 回到可編輯表單。
- 追問只在對話顯示一次；AI-assisted guidance 明示模型理解與程式規則呈現的共同作用。
- 手機黃色重點磚改為文字、按鈕上下排列，避免英文被橫排按鈕擠成逐字換行；保持16px內文與可觸控按鈕。
- 真實截圖與圖說見evidence/screenshots/README.md；保留早期畫面供迭代比對。

## 簡報套用方式（2026-11-27）

- 1280×720、6×4 網格、12px 間距、24px 外距；磚 24px 圓角，無外框與陰影。
- Geist 使用套件內靜態字重（400／500／600／700），PDF 內嵌 TrueType。
- 每頁恰好一塊向日葵黃、最多一塊墨黑；`build.mjs` 會檢查網格、色磚數量、主磚、最小 12px 與內容溢出。
- 各頁依官方 LLM & AI Agent 賽道段落加上小標籤，標題磚右上角標頁碼；第 2 頁總覽有頁面跳轉連結。
- 公開網站 QR code 由 `qr.swift` 產生為向量 SVG。成員照片由 `portraits.swift` 裁成相同 4:5 比例、眼睛高度一致，白底染成 `#efeff1`，並移除中繼資料。
- 系統 prompt 頁的結構化結果使用 Geist Mono。
- 產品頁以 CSS 視窗框放真實瀏覽器截圖，註解放在旁邊的磚，不壓箭頭。
- 偏離原 prompt 之處：References 頁以清單為主磚；少數表格使用 1px `#e2e2e6` 分隔線以保持可讀性。

## 2026-11-27 使用者回饋後修訂

使用者看過第一版後要求內文加大，並指出內容不協調、像是沒有對齊。以下優先於原始 prompt 的字級段落：

| 角色 | 字級 |
|---|---|
| 頁面標題 | 34px，單行 |
| 磚標題 | 19px |
| 重點磚敘述 | 22px |
| 內文／表格／清單 | 16–17px |
| 來源與次要文字 | 14px（全頁最小值），顏色加深為 `#6e6e73` |

- 內容頁固定「左上標題磚＋右上黃色重點磚」，文字起點同高。
- 取消把文字上下撐開的排法；磚內一律由上往下，來源固定在底部。
- 三個使用者與三組結果放在同一張 4×3 主磚內逐列對齊，不再用寬窄不一的直欄。
- 側邊清單改為等高分隔列，與旁邊表格呼應。
- 產品截圖裁切到對話重點區域後放大，裁切自同一張真實截圖。

## 使用者原始簡報 Prompt（完整保留）

```text
Create a presentation in the 'Bento' theme, a modular tile grid in the style of product launch pages. Background: light gray #efeff1 on every slide. Typography: 'Geist' (Google Fonts) for everything; hero numbers and titles at 600 to 700 weight with tight letter spacing (-0.03em to -0.05em), tile titles 15 to 24px weight 600 in #1c1c1e, body 13 to 16px in #3a3a3f, secondary lines 12 to 13px in #86868b, nothing below 12px. The signature is the grid itself: every slide is a 6-column by 4-row grid with 12px gutters and a 24px outer margin, and tiles must vary in span. Each slide has at least one hero tile spanning 3x2, 3x3, 4x3 or 4x4, mixed with 1x1, 2x1, 1x2 and 2x2 tiles; never a row of equal cards. Radius hierarchy: tiles 24px, elements inside tiles 12px, pills fully round. Tiles are white #ffffff and separated by the gutter alone: no borders, no shadows. Exactly one tile per slide is sunflower #ffb800 with #1c1c1e text, carrying the single most important fact; at most one tile is inverted ink #1c1c1e with white text and #a1a1a6 secondary text. Each tile holds one content type only: a big stat, a sparkline, a mini bar chart, a quote, a short list, a CSS-drawn product window, or a label. The headline sits inside a tile, never floating above the grid. Title slide: a 4x3 hero tile with a small gray pill and the product name at 80 to 96px, a sunflower tile with the version number, a date tile, a presenter tile and an ink tile with the agenda line. Feature slides: one tile per feature, sized by importance, the lead feature in the hero tile with a small CSS mock of it. Metric slides: a hero stat at 110 to 140px with its unit at a quarter of the size and a #fff1c7 delta pill, a sparkline tile drawn as a 2.5px #1c1c1e line ending in a sunflower dot, a bar tile with bars in #d6d6db and the one that matters in #1c1c1e, a sunflower delta tile, an ink quote tile. Product slides: a CSS app window in a 4x4 tile with #efeff1 chrome and 1px #e2e2e6 dividers, annotations in their own tiles beside it, not arrows over it. Roadmaps: Now, Next and Later tiles that shrink as certainty drops, Now in sunflower. Closing: one 5x4 tile with the call to action at 80px plus a small ink tile with the URL. There is no footer bar or chrome outside the grid. Strictly avoid: identical tile sizes, rows of equal cards, drop shadows, borders around tiles, gradient washes, glassmorphism or blur, more than one sunflower tile per slide, icons in every tile, emoji, monospace fonts, text below 12px, centered text blocks, headlines above the grid on content slides, stock photos, device mockup frames.

Use this theme for my slides. Ask me what the presentation is about first, then apply the theme to every slide.
```

## 原生 App 介面

沿用橋拱圖示、向日葵黃重點與清楚的資格文字。手機使用系統字體、安全區域、四個底部頁籤及原生活動詳情視窗。固定顯示檔案確認按鈕，讓使用者在長表單中也能找到下一步。
