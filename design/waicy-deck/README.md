# WAICY 2026 LLM & AI Agent 英文簡報（正式 PDF 原始檔）

成品有兩份：[公開版](../../docs/submission/LLM_High_CivicBridgeAI.pdf) 31 頁；`--desktop` 匯出的**送件版** 32 頁（多封面成員與團隊分工頁）。16:9、英文、可點擊連結。版面依 [設計系統](../../docs/design-system.md) 的 Bento 原始 prompt。

## 重新產生

需要先在 `web/` 執行 `pnpm install --frozen-lockfile`（取得 Playwright、tsx 與 Geist），並安裝 Google Chrome。於 repository 根目錄執行：

```sh
node design/waicy-deck/build.mjs              # 更新 docs/submission/ 的公開版 PDF
node design/waicy-deck/build.mjs --desktop    # 另存一份到 ~/Desktop
node design/waicy-deck/build.mjs --shots <目錄>   # 逐頁 PNG 供人工檢視（加 --desktop 時輸出送件版畫面）
```

建置會自動檢查：6×4 網格剛好填滿、每頁只有一塊向日葵黃、最多一塊墨黑、有主磚、文字不小於 14px、內容未超出磚塊、字體與圖片載入。任一項不符會列出頁碼並以失敗碼結束。這些是版面檢查；對齊、留白與內容正確性仍要逐頁看圖並對照來源。

## 版面規則（改內容時照做）

- 內容頁第一排固定：左上 4×1 標題磚（小標籤、單行標題、一句說明），右上 2×1 向日葵黃重點磚（磚標題加最多兩行）。兩者文字起點同高。
- 標題單行約 40 個英文字元以內；超出會被檢查擋下或擠壓。
- 下方三排以 4×3 主磚配 2 欄側磚；並列比較用 `.matrix` 或 `table`，讓各欄逐列對齊。
- 側邊清單用 `rows()` 等高分隔列，不要把幾行字垂直置中漂在磚中間。
- 不使用 1 欄寬的長文字磚。

## 內容用語

依 2026-11-27 使用者指示，PDF 不放 AI 代理操作或 AI 協作說明（由隊伍另寫文件）。2026-11-28 起 PDF 以中性的「Chat history」標示對話連結；沒有參賽者紀錄時連到 [walkthrough](../../docs/evidence/walkthrough/README.md) 的瀏覽器操作逐字稿，逐字稿本身如實寫明由程式操作。不得把該紀錄寫成學生或志工本人所做；Guidebook 要求的是參賽者與最終版助理的對話，送件前應依同一份說明換成參賽者紀錄（頁面與連結自動切換）。資料範圍（示範活動目錄、未經試行）保留在限制與結果頁。

## 學生與團隊資料

- `team.json`：進 Git 的公開版欄位，只放隊名；`members` 保持空陣列，公開版因此沒有團隊頁。
- `team.local.json`：已被 `.gitignore` 忽略，只套用到 `--desktop` 版本。`members` 恰好兩筆時才出現封面成員卡與團隊頁，每筆欄位為 `name`、`grade`、`role`、`photo`（相對本資料夾）。團隊頁的八項專案工作與主責寫在 `slides.mjs`，第一筆成員負責顧問設計、規則、測試與實驗，第二筆負責使用者、Demo、安全與未來發展；對調順序需同步調整。
- 照片原檔與裁切結果放在 `private/`（Git 忽略）。重裁：`swift design/waicy-deck/portraits.swift <原檔> <輸出.jpg> ...`。
- Repository 是公開的。姓名、照片、Email、學校、電話不得進 Git；送件版不放 Email、學校、隊號與電話（使用者指示）。
- 團隊頁寫的是各項工作的**主責分配**（簡報、Demo 與問答由誰帶領），不是「誰寫了哪段程式」；學生須能解說自己的部分。沒有發生過的貢獻不可寫入。
- 第 3 頁的動機譯自隊伍提供的[開發動機原文](../../docs/motivation.zh-TW.md)；改寫以原文為準，不增加原文沒有的個人經歷。

## 檔案

| 檔案 | 內容 |
|---|---|
| `slides.mjs` | 全部頁面文字、數字與連結 |
| `deck.css` | Bento 版面與字級 |
| `build.mjs` | 產生 HTML、版面檢查、輸出 PDF |
| `session.mjs` | 把網站匯出的對話轉成逐字稿與簡報資料 |
| `catalogue.mts` | 建置時讀取 app 的英文活動目錄（第 6 頁） |
| `portraits.swift` | 以臉部定位把成員照片裁成一致版面並移除中繼資料（macOS） |
| `qr.swift`、`qr-site.svg` | 公開網站 QR code 的產生器（含解碼驗證）與成品 |
| `capture.mjs`、`recapture-profile.mjs` | 操作公開站並產生截圖（`capture.mjs` 會呼叫模型；已有紀錄時拒絕覆寫） |
| `output/` | 暫存 HTML（Git 忽略） |

## 頁面與證據對照

送件版第 31 頁為團隊與分工，References 在第 32 頁。公開版沒有團隊頁，References 在第 31 頁。

| 頁 | 段落 | 主要來源 |
|---:|---|---|
| 1 | 封面、組別、成員（送件版）與連結 | README、部署文件、team.local.json |
| 2 | 一頁總覽、QR、跳頁 | 其他頁面摘要；prompt-comparison、rule-evaluation-v3.json |
| 3 | Motivation（隊伍原文英譯） | docs/motivation.zh-TW.md、新北市志願服務整合資訊平臺、NCVO 2023 |
| 4 | Motivation 佐證（例題、障礙研究、台灣規模與服務學習採計） | NCVO 2023、台灣衛福部 2026、臺北市十二年國教資訊網常見問答 |
| 5 | Problem statement | project-overview.md、TravelPlanner 2024、OWASP 2025、UNICEF 2025 |
| 6 | Specific AI service | web/lib、walkthrough 第 1 輪 |
| 7 | 活動目錄與七種硬性檢查 | web/data/opportunities.ts（建置時讀取）、catalogue.en.md、matching.ts |
| 8–9 | Advisor design、系統 prompt 與第 1 輪結果 | web/lib/server/chat.ts、prompt v5（建置時比對引句）、walkthrough/raw.json |
| 10 | Users 與追問原文 | requirements.md、persona-conversations.json、user-testing-final.json |
| 11 | Personalisation | persona-conversations.json；高中生以 rules v3 重算（eligible 2、needs_info 1、blocked 9）；截圖 14 |
| 12–16 | 使用者操作五步 | walkthrough/ 的公開站截圖與紀錄 |
| 17 | Chat history／chatbot | walkthrough/session.json，或送件版已分享的參賽者逐字稿 |
| 18 | 迭代流程與進展 | iteration-summary.en.md、browser-check-v1／v3.json、`pnpm test` |
| 19–20 | 四回合：idea、prompt、result、error analysis | prompt-advisor-v2～v5.txt（建置時比對引句）、prompt-comparison-v2-v5.json（輸出與增減題數於建置時計算） |
| 21 | 四版固定模型 prompt 對照 | prompt-comparison.en.md、live/prompt-comparison-v2-v5.json |
| 22 | v3／v4 原文與六題摘要（程式與 prompt 同時變更） | live/paired-v3-v4.json（建置時讀檔）、paired-comparison.en.md |
| 23 | 錯誤分析 | user-testing-initial／final、inspector-review.md、production-acceptance、api.test.ts |
| 24–25 | 對照實驗 | model-baseline.json、rule-evaluation-v3.json（建置時讀檔） |
| 26–27 | 原創性、既有服務與第三方區分 | web/lib、新北市志願服務整合資訊平臺公開頁面 |
| 28–30 | 限制、未來、結論 | research-ethics／security 文件、web/lib/domain/schema.ts（無姓名與性別欄位）；未來事項皆為規劃 |
| 31 | 團隊與分工（送件版） | team.local.json |
| 32 | References（公開版 31） | sources-and-licenses.md；設計方法 credit 保留在該檔與 design-system.md |

模型只回傳資料（資料草稿、要追問的欄位、意圖、活動與規則 ID）；使用者看到的回覆全部由伺服器以固定文字組成（chat.ts）。改寫頁面時不可寫成模型自行撰寫問題或回覆。

## 引用數字時的限制

- 國外調查描述美國、大不列顛。台灣衛福部是行政參與統計。產品成效需另行驗證。
- 技能缺口 18%→35.4% 的 2019 調查對象不限於 CEO；29%（2003）同樣不是只訪 CEO。
- TravelPlanner 是旅行規劃 benchmark，只用來說明設計動機。
- 6/20 對 20/20 與同模型對照的預期答案皆在開發階段設定，沒有獨立標註或保留集；附規則版 prompt 由規則引擎改寫。
