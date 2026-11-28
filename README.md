# CivicBridge AI｜智慧志工媒合與社區服務助手

Connecting the Right Volunteers to the Right Opportunities, with AI.

**Web 是主要產品與 WAICY 展示入口。** 已上線的 Web 提供志工顧問、三態規則媒合與活動目錄；本機開發版新增 Expo／React Native App（iOS／Android），透過同一套 Next.js API 運作。App 及新增的雙語 API 尚待發布。

## 現在能做什麼

- 三種虛構志工：高中生、技能型上班族、銀髮社區夥伴；12 筆合成活動，來源與未人工校對狀態可檢查。
- 自然語言資料擷取、引用來源、跨輪追問、條件解釋與替代／準備建議的 OpenAI 管線；需要自己的 server-side API key 才能實際對話。
- 可編輯並確認自述檔案；模型不能靜默改寫已確認資料。
- 年齡、完整時段、證照、監護同意、監督、指定城市交通及活動狀態的 `eligible / needs_info / blocked` 判斷；未知不放行。
- 只對 eligible 計算偏好指數，顯示分項與原因；不是錄取率或能力評等。
- 英文預設介面（保留繁中切換）、活動目錄與組織規則檢視、本機對話 JSON 匯出。示範提示與實際模型回覆分開標記。

**沒有實際報名、錄取、資格認證、調班、聯繫、登入或資料庫。** 活動與人物均為合成；活動尚待人工校對。使用者確認自述不等於組織查驗。

## 本機執行

實測環境：Node.js **24.16.0**、pnpm **11.16.0**；Next.js **16.4.6**、React **19.3.0**、TypeScript **5.9.3**。Web 的 framework root 為 `web/`。

```sh
cd web
pnpm install --frozen-lockfile
cp .env.example .env.local
# 在 .env.local 設定自己的 OPENAI_API_KEY；不要把 key 貼進前端或 Git。
pnpm dev
```

本機：`http://localhost:3014`。沒有 key 仍可用三個示範角色、手動編輯與規則媒合，AI 明確顯示未啟用，不回傳假模型文字。`.env.local` 不提交。Geist 由套件自託管，不必在 build 時下載 Google Fonts。

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm evaluate
pnpm build
pnpm start
```

`evaluate` 重跑並覆寫版本化的**合成規則對照**結果。`start` 啟動 production build，公開 AI 預設關閉；不代表已部署。

### iOS／Android App

先啟動上述 Web，再於另一個終端從專案根目錄執行。

```sh
cd app
pnpm install --frozen-lockfile
pnpm ios # Android 模擬器使用 pnpm android
```

App 支援英文／繁中、虛構角色、AI 顧問、手動檔案確認、活動目錄及三態媒合。實體手機連線、品質指令與環境設定見 [App README](app/README.md)，發布準備見 [部署說明](docs/deployment.md#iosandroid-app)。

## OpenAI 與資料邊界

- 預設 `gpt-5.4-mini` + `OPENAI_REASONING_EFFORT=low`；SDK 7.64.0、Responses API、Structured Outputs、`store:false`、30 秒 timeout、0 SDK 自動重試；GPT-5/6 最多 4,096 output tokens。可配置 `OPENAI_FALLBACK_MODEL=gpt-5.4`，僅在暫時錯誤或模型輸出失敗時多試一次；認證、配額與無效請求不重送。
- 模型擷取欄位、選擇對話意圖及活動／規則引用；伺服器以即時重算規則呈現資格說明，避免自由生成文字放行。
- `OPENAI_API_KEY` 僅 server；其他額度設定見 [web/.env.example](web/.env.example)。本機基本額度為每分鐘 10 次、同時 2 次、每 process 100 次。
- Production 以 Vercel Firewall 限制公開聊天流量，應用程式保留單一執行程序的額度控制。OpenAI 用量在供應商專案管理。
- Web 與 App 各自在工作階段記憶體保存對話與檔案，重載或重設即清除；AI 聊天內容會交 OpenAI 處理。`store:false` 不表示供應商零保留。不要輸入真實姓名、學校、住址、電話或證照。
- 匯出只下載到本機，需人工審查與去識別化後才可公開。沒有自動發布聊天記錄。

## 驗證與 WAICY 狀態

- 96 項單元／API mock／模型介接測試通過；含年齡、缺資格、時間部分重疊、注入、解析失敗、限額與確認資料保護。
- 最終production build通過35項瀏覽器回歸，涵蓋中英文、320–1440px、確認摘要、全部blocked、錯誤重試、延遲回覆與活動dialog；另驗證匯出、重設與基本可及性。不是實機iPhone／螢幕閱讀器驗收。
- 20 個事先固定的合成候選情境已實跑 B0 關鍵字／V3 規則對照，結果見 [原始 JSON](docs/evidence/rule-evaluation-v3.json)。同 20 題另以 gpt-5.4-mini 不經規則引擎各跑 3 次：只給任務描述 43/60（12/48 次把不符合或缺資料判為 eligible），附上文字版規則 58/60（0/48），見 [model-baseline.json](docs/evidence/model-baseline.json)。標準答案未經獨立人工審核，不能視為真實準確率。
- 四版 prompt 對同一組 20 題完成 80 次真實模型呼叫，完全符合作者預設檢查的題數為 12／13／14／15 題。實驗評估結構化草稿，另有整個 V3/V4 build 的同模型六題比較。[方法與逐案結果](docs/evidence/prompt-comparison.en.md)。
- 完整 Bento prompt 與霧灰／墨黑／向日葵黃配色：[設計系統](docs/design-system.md)。

簡報素材：[英文交接與表單文案](docs/waicy-presentation-handoff.md) · [英文迭代摘要](docs/evidence/iteration-summary.en.md)。截圖與歷史紀錄：[英文截圖索引](docs/evidence/screenshots/README.md) · [12 輪合成角色實測](docs/evidence/final-chat.en.md) · [參賽就緒度自評](docs/waicy-readiness-review.md)。

完整驗證證據與限制：[waicy-evidence-and-iteration.md](docs/waicy-evidence-and-iteration.md)。WAICY 規則與提交要求仍以官方最新文件為準，見 [競賽檢核](docs/waicy-rubric-and-submission.md)。

## Vercel 正式環境

[公開展示網址](https://civicbridge-volunteer.vercel.app) · [建置、環境變數與驗收](docs/deployment.md)

2026-11-28 以全新匿名瀏覽器確認公開 AI、資料確認、匯出與重設；桌面及 320／390px 模擬手機有畫面證據，也觀察到限流 429。參賽者對話、實機手機與真人使用研究仍待完成。[公開站驗收](docs/evidence/production-acceptance/README.md)。

## WAICY 英文簡報 PDF

[docs/submission/LLM_High_CivicBridgeAI.pdf](docs/submission/LLM_High_CivicBridgeAI.pdf)（公開版 31 頁，含隊伍動機與台灣脈絡、活動規則、五步操作、四回合 prompt 迭代與對照及與既有服務的差異）。原始檔、重建指令與來源對照見 [design/waicy-deck](design/waicy-deck/README.md)：

```sh
node design/waicy-deck/build.mjs --desktop
```

本 repository 公開，版本控制內的 PDF 只含隊名 The Bridge Builders。成員姓名、年級與照片放在 Git 忽略的本機檔案，只進入 `--desktop` 匯出的 32 頁送件版（報名組別 High School）。送件前請依[對話交接](docs/evidence/walkthrough/README.md)換成參賽者本人與公開站的對話。

## 專案與文件

```text
web/
  app/             # Web 介面與兩端共用的 server-side API
  components/      # Bento UI、中英文文案
  data/            # 12 筆合成活動、三個虛構角色
  lib/domain/      # Schema、三態規則與排序
  lib/server/      # OpenAI、同源與額度保護
  scripts/         # 可重跑的合成規則對照
  tests/           # Domain／API mock tests
  package.json     # manifest 與 lockfile 直接位於 web/
app/              # Expo／React Native 原生介面、獨立 manifest 與 lockfile
design/waicy-deck/ # WAICY 英文簡報原始檔與建置腳本
docs/              # 需求、架構、資料、設計、實測與參賽文件
  submission/      # 匯出的英文 PDF
```

入口：[文件索引](docs/README.md) · [需求](docs/requirements.md) · [架構](docs/architecture.md) · [API 契約](docs/data-and-api-contracts.md) · [接手說明](docs/handoff-to-agents.md) · [Demo 操作](docs/demo-script.md)。

GitHub：使用者指定 `Sutdents-Project-Hub/CivicBridge_AI`，Vercel 正式分支為 `main`。專案尚未選定開源 LICENSE。第三方設計與套件來源見 [來源與授權](docs/sources-and-licenses.md)，含 unslop by Damir Sokolovsky（@heydamir，CC BY 4.0）。
