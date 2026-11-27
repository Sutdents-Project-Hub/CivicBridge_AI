# WAICY 2026 LLM & AI Agent 英文簡報（正式 PDF 原始檔）

成品：[docs/submission/LLM_High_CivicBridgeAI.pdf](../../docs/submission/LLM_High_CivicBridgeAI.pdf)，20 頁、16:9、英文、可點擊連結。版面依 [設計系統](../../docs/design-system.md) 的 Bento 原始 prompt。

## 重新產生

需要先在 `web/` 執行 `pnpm install --frozen-lockfile`（取得 Playwright 與 Geist），並安裝 Google Chrome。於 repository 根目錄執行：

```sh
node design/waicy-deck/build.mjs              # 更新 docs/submission/ 的公開版 PDF
node design/waicy-deck/build.mjs --desktop    # 另存一份到 ~/Desktop
node design/waicy-deck/build.mjs --shots /tmp/slides   # 逐頁 PNG 供人工檢視
```

建置會自動檢查：6×4 網格剛好填滿、每頁只有一塊向日葵黃、最多一塊墨黑、有主磚、文字不小於 12px、內容未超出磚塊、字體與圖片載入。任一項不符會列出頁碼並以失敗碼結束。這些是版面檢查，不是內容正確性檢查。

## 學生與團隊資料

- `team.json`：進 Git 的公開版欄位，預設全空。空白時封面顯示「To be added」標籤。
- `team.local.json`：選填、已被 `.gitignore` 忽略，欄位相同；只套用到 `--desktop` 匯出的版本。
- Repository 是公開的。姓名、學校等資料要放進公開版之前，需先取得本人（未成年者含監護人）同意。
- `inspiration` 會取代第 3 頁的設計動機文字；`contributions` 會出現在第 17 頁。不可代學生編寫。

## 檔案

| 檔案 | 內容 |
|---|---|
| `slides.mjs` | 全部頁面文字、數字與連結 |
| `deck.css` | Bento 版面與字級 |
| `build.mjs` | 產生 HTML、版面檢查、輸出 PDF |
| `output/` | 暫存 HTML（Git 忽略） |

## 頁面與證據對照

| 頁 | 段落 | 主要來源 |
|---:|---|---|
| 1 | 封面與連結 | README、部署文件 |
| 2 | Motivation | Do Good Institute 2023、NCVO 2023、U.S. Census／AmeriCorps 2024、Statistics Canada 2025 |
| 3 | Problem statement | project-overview.md、TravelPlanner 2024、OWASP 2025、UNICEF 2025 |
| 4–5 | Service、Advisor design | web/lib、ai-matching-design.md、final-chat.en.md 第 1 輪 |
| 6 | Users | requirements.md、persona 測試 |
| 7 | Personalisation | persona-conversations.json（上班族、銀髮）；高中生由 final-conversation.json 第 3 輪確認檔案以 rules v3 於 2026-11-27 重算：eligible 2、needs_info 1、blocked 9 |
| 8–9 | 產品畫面 | screenshots/02、05；final-chat.en.md |
| 10 | Chat history／chatbot | final-chat.en.md 第 2、7、9、11 輪 |
| 11 | 迭代流程 | waicy-evidence-and-iteration.md、live/manifest.json（57 次紀錄呼叫） |
| 12 | Prompt | live/prompt-advisor-v2.txt 至 v5.txt |
| 13 | 錯誤分析 | user-testing-initial／final、inspector-review.md |
| 14 | 結果 | rule-evaluation-v3.json、browser-check-v1／v2／v3.json |
| 15 | 同模型比較 | live/paired-v3-v4.json、paired-comparison.en.md |
| 16–19 | 原創性、限制、未來、結論 | decisions／research-ethics／security 文件；未來事項皆為規劃 |
| 20 | References | sources-and-licenses.md |

## 引用數字時的限制

- 國外調查描述美國、英國（大不列顛）與加拿大，不代表台灣需求，也不是本產品成效。
- 美國 2019 年 30.0% 是由 Census 原文「2023 年 28.3% 仍低於疫情前 1.7 個百分點」推算。
- 技能缺口 18%→35.4% 的 2019 調查對象不限於 CEO；29%（2003）同樣不是只訪 CEO。
- TravelPlanner 是旅行規劃 benchmark，只用來說明設計動機。
- 6/20 對 20/20 的預期答案由開發方撰寫，沒有 LLM、獨立標註或保留集。
