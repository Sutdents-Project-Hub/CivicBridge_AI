# CivicBridge AI Web

唯一執行元件，Next.js App Router + TypeScript。Node.js 24 LTS、pnpm 11.16.0。不要再包一層 framework root。

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

`http://localhost:3014`。`pnpm start` 同樣使用 3014，先跑 `pnpm build`。實測 Node24.16.0／Next16.4.6／React19.3.0。

品質指令：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm evaluate`、`pnpm build`。

- `app/`：英文為預設、可切換繁中的單頁顧問／活動目錄／原則畫面與 API。
- `lib/domain/`：Zod schema、三態規則、可追溯詞彙映射及 40/30/20/10 偏好指數。
- `lib/server/`：OpenAI Responses structured parsing、意圖／證據引用、安全 render、同源／限額。不可匯入 client。
- `data/`：12 筆合成活動、3 persona；活動尚未人工校對。
- `tests/`：66 個 domain／API mock tests，沒有付費模型測試。
- `scripts/evaluate.mts`：20 個合成候選情境的關鍵字／規則對照，寫入 docs/evidence/rule-evaluation-v2.json。

API：`GET /api/status`、`GET /api/opportunities`、`POST /api/chat`、`POST /api/matches`。完整輸入輸出與錯誤見 [契約](../docs/data-and-api-contracts.md)。

金鑰只設定 `.env.local` 的 `OPENAI_API_KEY`；預設 `OPENAI_MODEL=gpt-4.1-mini`。無 key 時回 503，仍可操作規則媒合。production 預設禁止 AI，需另行完成公開部署保護後才設 `CIVICBRIDGE_PUBLIC_AI_ENABLED=true`。其餘額度參數見 [.env.example](.env.example)。

對話不持久保存，reload 清除。模型輸入會傳至 OpenAI；store:false 不是零保留承諾。匯出需人工脫敏，勿使用真實個資。沒有登入、資料庫、實際報名／錄取／改班。

UI：Geist 自託管，霧灰、白色、墨黑與向日葵黃；沒有綠色主題。原始簡報 prompt、網站套用方式與設計來源：[設計系統](../docs/design-system.md)。未部署、未驗證真實模型或公開可操作性；詳見根 [README](../README.md)。
