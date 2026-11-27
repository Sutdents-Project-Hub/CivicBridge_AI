# WAICY 2026 LLM & AI Agent 英文簡報（正式 PDF 原始檔）

成品：[docs/submission/LLM_High_CivicBridgeAI.pdf](../../docs/submission/LLM_High_CivicBridgeAI.pdf)，24 頁、16:9、英文、可點擊連結。版面依 [設計系統](../../docs/design-system.md) 的 Bento 原始 prompt。

## 重新產生

需要先在 `web/` 執行 `pnpm install --frozen-lockfile`（取得 Playwright 與 Geist），並安裝 Google Chrome。於 repository 根目錄執行：

```sh
node design/waicy-deck/build.mjs              # 更新 docs/submission/ 的公開版 PDF
node design/waicy-deck/build.mjs --desktop    # 另存一份到 ~/Desktop
node design/waicy-deck/build.mjs --shots /tmp/slides   # 逐頁 PNG 供人工檢視
```

建置會自動檢查：6×4 網格剛好填滿、每頁只有一塊向日葵黃、最多一塊墨黑、有主磚、文字不小於 14px、內容未超出磚塊、字體與圖片載入。任一項不符會列出頁碼並以失敗碼結束。這些是版面檢查；對齊、留白與內容正確性仍要逐頁看圖並對照來源。

## 版面規則（改內容時照做）

- 內容頁第一排固定：左上 4×1 標題磚（小標籤、單行標題、一句說明），右上 2×1 向日葵黃重點磚（磚標題加最多兩行）。兩者文字起點同高。
- 標題單行約 40 個英文字元以內；超出會被檢查擋下或擠壓。
- 下方三排以 4×3 主磚配 2 欄側磚；並列比較用 `.matrix` 或 `table`，讓各欄逐列對齊。
- 側邊清單用 `rows()` 等高分隔列，不要把幾行字垂直置中漂在磚中間。
- 不使用 1 欄寬的長文字磚。

## 內容用語

依 2026-11-27 使用者指示，PDF 不放 AI 代理操作或 AI 協作說明（由使用者另寫文件）。不得把自動化紀錄寫成學生或志工本人所做；資料範圍（示範活動目錄、未經試行）保留在限制與結果頁。

## 學生與團隊資料

- `team.json`：進 Git 的公開版欄位，預設全空。空白時封面顯示「To be added」標籤。
- `team.local.json`：選填、已被 `.gitignore` 忽略，欄位相同；只套用到 `--desktop` 匯出的版本。
- Repository 是公開的。姓名、學校等資料要放進公開版之前，需先取得本人（未成年者含監護人）同意。
- `inspiration` 會取代第 3 頁的設計動機文字；`contributions` 會出現在第 21 頁（請控制在兩行內）。不可代學生編寫。

## 檔案

| 檔案 | 內容 |
|---|---|
| `slides.mjs` | 全部頁面文字、數字與連結 |
| `deck.css` | Bento 版面與字級 |
| `build.mjs` | 產生 HTML、版面檢查、輸出 PDF |
| `session.mjs` | 把網站匯出的對話轉成逐字稿與簡報資料 |
| `capture.mjs`、`recapture-profile.mjs` | 操作公開站並產生截圖（`capture.mjs` 會呼叫模型；已有紀錄時拒絕覆寫） |
| `output/` | 暫存 HTML（Git 忽略） |

## 頁面與證據對照

| 頁 | 段落 | 主要來源 |
|---:|---|---|
| 1 | 封面與連結 | README、部署文件 |
| 2 | Motivation | Do Good Institute 2023、NCVO 2023、U.S. Census／AmeriCorps 2024、Statistics Canada 2025 |
| 3 | Problem statement | project-overview.md、TravelPlanner 2024、OWASP 2025、UNICEF 2025 |
| 4–5 | Service、Advisor design | web/lib、walkthrough 第 1 輪、prompt v5 |
| 6 | Users 與追問原文 | requirements.md、persona-conversations.json、user-testing-final.json |
| 7 | Personalisation | persona-conversations.json；高中生以 rules v3 重算（eligible 2、needs_info 1、blocked 9）；截圖 14 |
| 8–12 | 使用者操作五步 | walkthrough/ 的公開站截圖與紀錄 |
| 13 | Chat history／chatbot | walkthrough/session.json，或隊伍匯出的 team-session/ |
| 14 | 迭代流程與數量 | waicy-evidence-and-iteration.md、browser-check-v1／v3.json、model-baseline.json |
| 15 | Prompt | live/prompt-advisor-v2.txt 至 v5.txt（字數以空白分詞） |
| 16 | v3／v4 原文與六題摘要 | live/paired-v3-v4.json（建置時讀檔）、paired-comparison.en.md |
| 17 | 錯誤分析 | user-testing-initial／final、inspector-review.md |
| 18–19 | 對照實驗 | model-baseline.json、rule-evaluation-v3.json（建置時讀檔） |
| 20–23 | 原創性、限制、未來、結論 | decisions／research-ethics／security 文件；未來事項皆為規劃 |
| 24 | References | sources-and-licenses.md |

## 引用數字時的限制

- 國外調查描述美國、英國（大不列顛）與加拿大，不代表台灣需求，也不是本產品成效。
- 美國 2019 年 30.0% 是由 Census 原文「2023 年 28.3% 仍低於疫情前 1.7 個百分點」推算。
- 技能缺口 18%→35.4% 的 2019 調查對象不限於 CEO；29%（2003）同樣不是只訪 CEO。
- TravelPlanner 是旅行規劃 benchmark，只用來說明設計動機。
- 6/20 對 20/20 與同模型對照的預期答案皆在開發階段設定，沒有獨立標註或保留集；附規則版 prompt 由規則引擎改寫。
