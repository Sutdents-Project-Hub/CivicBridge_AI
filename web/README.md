# CivicBridge AI Web

Next.js App Router + TypeScript，負責主要網站與 Web／原生 App 共用的伺服器 API。Node.js 24 LTS、pnpm 11.16.0。不要再包一層 framework root。

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

本機瀏覽器請使用 `http://localhost:3014`。`pnpm start` 同樣使用 3014，先跑 `pnpm build`。實測 Node24.16.0／Next16.4.6／React19.3.0。

品質指令：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm evaluate`、`pnpm build`。

- `app/`：英文為預設、可切換繁中的單頁顧問／活動目錄／原則畫面與 API。
- `lib/domain/`：Zod `profile-v2` schema、三態規則 `rules-2026-11-27-v3`、可追溯詞彙映射及 40/30/20/10 偏好指數。
- `lib/server/`：OpenAI Responses structured parsing、prompt `advisor-2026-11-27-v5`、最新回合 evidence `evidence-2026-11-28-v4`、意圖／安全呈現、model fallback、同源／process-local 限額。不可匯入 client。
- `data/`：12 筆合成活動、3 persona；活動尚未人工校對。
- `tests/`：96 個 domain／API mock／model 測試已通過；這些不是付費模型品質評估。
- `scripts/evaluate.mts`：20 個合成候選情境的關鍵字／規則對照，屬規則測試，不是模型準確率或志工研究。
- `scripts/model-baseline.mts`：同 20 題改由模型直接判斷（兩種 prompt、各 3 次）的對照；會呼叫 OpenAI API 並產生費用，以 `./node_modules/.bin/tsx --env-file=.env.local scripts/model-baseline.mts` 執行，結果檔已存在時不覆寫。

- `scripts/prompt-comparison.mts`：固定模型、schema 與 20 題，對照 v2–v5。每次完整實驗呼叫模型 80 次，命令及限制見 [比較報告](../docs/evidence/prompt-comparison.en.md)。

API：`GET /api/status`、`GET /api/opportunities`、`POST /api/chat`、`POST /api/matches`。原生 App 另用 `GET /api/mobile/v1/demo` 取得雙語合成資料，並以 `?presentation=mobile-v1` 取得雙語媒合解釋。完整輸入輸出與錯誤見 [契約](../docs/data-and-api-contracts.md)。

本機金鑰設在 `.env.local`，Vercel 金鑰設在 Production 環境變數，欄位皆為 `OPENAI_API_KEY`。預設 `OPENAI_MODEL=gpt-5.4-mini`、`OPENAI_REASONING_EFFORT=low`，可選 `OPENAI_FALLBACK_MODEL=gpt-5.4`。無 key 時回 503，仍可操作規則媒合。Vercel 建置、公開開關與限流見 [部署說明](../docs/deployment.md)。其餘額度參數見 [.env.example](.env.example)。

對話不持久保存，reload 清除。模型輸入會傳至 OpenAI；store:false 不是零保留承諾。匯出需人工脫敏，勿使用真實個資。沒有登入、資料庫、實際報名／錄取／改班。

UI：英文為預設並可切換繁中。AI-assisted guidance 由模型理解／選擇意圖，再由伺服器根據已驗證規則與合成活動組合回答，並非整段自由生成。合成案例已完成多輪真實 API／瀏覽器互動，尚缺真實志工或人工品質評估。Geist 自託管，霧灰、白色、墨黑與向日葵黃；原始簡報 prompt、網站套用方式與設計來源：[設計系統](../docs/design-system.md)。

11/28 修正合併陳述中的技能擷取及明確撤回監護同意的處理。資格說明使用中英文名稱，持證自述仍需向組織核對驗證方式。
