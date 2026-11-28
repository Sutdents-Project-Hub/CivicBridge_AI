# CivicBridge AI

智慧志工媒合助手，協助志工找到社區服務機會，並在聯繫組織前弄清楚活動資格與限制。

[English](README.md) · [公開展示](https://civicbridge-volunteer.vercel.app/) · [WAICY 簡報（PDF）](docs/submission/LLM_High_CivicBridgeAI.pdf)

## 專案概覽

找到有興趣的活動之後，志工還需要確認時段、資格和其他條件是否符合。CivicBridge AI 先把對話整理成可核對的志工檔案，再說明哪些活動符合、為什麼符合。公開 Web 是 WAICY 2026 的展示入口，提供三種虛構角色及十二筆合成活動。

## 試用展示

1. 開啟[志工顧問](https://civicbridge-volunteer.vercel.app/)，選擇虛構的高中生、技能型上班族或銀髮社區夥伴。
2. 向顧問提問或手動編輯檔案，再核對並確認資料。
3. 查看三種媒合結果及判定理由。可修改時段或資格，重新確認後比較結果如何變化。

網站預設英文，可切換繁體中文。活動目錄與規則可獨立瀏覽。 [展示操作指南](docs/demo-script.md)

![CivicBridge 英文首頁與志工媒合入口](docs/evidence/screenshots/01-home-new-bridge.png)

## 核心功能

| 能力 | 內容 |
| --- | --- |
| **志工顧問** | 擷取對話中的檔案資訊、顯示依據、追問缺漏，並說明備選或準備方式。 |
| **檔案確認** | 由使用者核對與修正個人資料，已確認內容仍由使用者掌控。 |
| **資格檢查** | 檢查年齡、完整時段、證照、監護同意、監督、可到城市與活動狀態，分為符合（`eligible`）、待確認（`needs_info`）和不符合（`blocked`）。 |
| **偏好排序** | 只針對符合資格的活動排序，並顯示偏好指數的分項。組織仍保有資格查驗與參與決定權。 |
| **目錄與匯出** | 檢視合成活動及規則，並將網站對話下載為 JSON。 |

## 運作方式

OpenAI 管線擷取志工檔案的資料，判斷使用者需要哪種說明。使用者確認資料後，由確定性規則引擎判定資格。缺資料的項目列為待確認，只有符合資格的結果才依偏好排序。Next.js 網站與 Expo App 共用 API，iOS 和 Android App 可在本機開發，商店發布仍待完成。 [系統架構](docs/architecture.md) · [資料與 API 契約](docs/data-and-api-contracts.md)

對話與檔案保存在工作階段記憶體。傳送的聊天文字會由 OpenAI 處理，請使用虛構資訊，分享匯出檔前先檢查個資。展示環境沒有帳號、資料庫或真實招募。

## 快速開始

使用 Node.js 24 LTS 與 pnpm 11.16.0，從 repository 根目錄執行以下指令啟動 Web。

```sh
cd web
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

開啟 [http://localhost:3014](http://localhost:3014/)。操作合成角色、手動編輯與規則媒合不需要金鑰。要啟用 AI 聊天，在伺服器端的 `web/.env.local` 設定 `OPENAI_API_KEY` 後重啟。預設為 `gpt-5.4-mini`，推理強度為 low。 [Web 設定與檢查](web/README.md) · [正式環境設定](docs/deployment.md)

開發 App 時，保持 Web 伺服器啟動，另開終端機並從 repository 根目錄執行以下指令。

```sh
cd app
pnpm install --frozen-lockfile
pnpm ios --localhost
```

Android 模擬器使用 `pnpm android --localhost`。實機連線、公開 API 網址與平台建置需求見 App 文件。 [App 設定](app/README.md)

## 驗證與限制

- [公開站驗收](docs/evidence/production-acceptance/README.md) 記錄未登入瀏覽器的 AI 回覆、檔案確認、匯出、重設、手機寬度及限流檢查。[範例對話](docs/evidence/final-chat.en.md) 使用虛構角色。
- [驗證與迭代紀錄](docs/waicy-evidence-and-iteration.md) 整理自動測試與真實模型呼叫。[提示詞比較](docs/evidence/prompt-comparison.en.md) 記錄四版提示詞在二十題合成案例上的八十次呼叫。[規則對照](docs/evidence/rule-evaluation-v3.json) 與[模型基線](docs/evidence/model-baseline.json) 採用作者標註的案例。
- 偏好指數用於說明活動與自述檔案的符合程度。活動仍待人工校對，獨立評分與真實志工研究尚待完成。原型不會代為報名、核准資格、聯繫組織或調班。

## 文件索引

| 資源 | 內容 |
| --- | --- |
| [文件入口](docs/README.md) · [需求](docs/requirements.md) · [接手說明](docs/handoff-to-agents.md) | 產品範圍、實作和維護 |
| [簡報交接](docs/waicy-presentation-handoff.md) · [簡報原始檔](design/waicy-deck/README.md) | 公開簡報、重建指令和送件資源 |
| [就緒度自評](docs/waicy-readiness-review.md) · [WAICY 檢核](docs/waicy-rubric-and-submission.md) | 驗證、限制和競賽要求 |
| [設計系統](docs/design-system.md) · [來源與授權](docs/sources-and-licenses.md) | 設計理由與第三方標註，含 Damir Sokolovsky 的 unslop（CC BY 4.0） |
