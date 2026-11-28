# CivicBridge AI｜系統架構與元件邊界

> Web 為主要產品，Next.js Route Handlers 提供共用 API。Expo App（iOS／Android）透過同一套 API 使用雙語合成資料、OpenAI 顧問與規則媒合。既有 Web 上線證據見 [部署說明](deployment.md)，App 相關 API 與商店版本目前僅在本機開發。

## 設計原則

- 將 LLM 的語言理解與說明能力，與年齡、證照、日期的**決定性資格判定**分離。
- 使用者與活動文字不能覆蓋安全／規則；每一步帶可核對依據。
- Web 與共用 API 由單一 Next.js 服務部署。App 獨立建置，呼叫同一 HTTP API。
- 強制資格永遠受人類組織負責人最終確認；AI 是輔助建議，非報名或錄取系統。
- 待登入、報名、資料庫或 API 獨立維運有具體需求，再評估拆出 `backend/`。

## 系統示意

```mermaid
flowchart LR
 U[志工／評審瀏覽器] --> UI[Next.js Web UI]
 UI --> API[Next.js Route Handlers]
 M[Expo iOS／Android] --> API
 API --> PARSE[OpenAI 擷取／意圖／引用]
 PARSE --> VALIDATE[Schema + 最新原文證據驗證]
 VALIDATE --> RULES[Hard Constraint Engine]
 FIX[合成活動 JSON / fixtureVersion] --> RULES
 RULES --> SCORE[Eligibility + Ranking]
 SCORE --> EXPLAIN[依模型意圖選題，由伺服器按規則呈現]
 EXPLAIN --> API
 API --> UI
 UI -. 人工審核 .-> HUMAN[志工／組織負責人]
```

**信任邊界：** LLM Provider 為外部服務；API 金鑰僅在 Next.js Server；LLM text 是不可信任輸出，必經 schema/rule checks；合成資料不是正式招募資料。真實組織核准不由 Demo 系統代替。

## 實際元件與檔案位置

兩個執行元件皆使用 TypeScript、pnpm 與 Node.js 24 LTS。
- `web/app/`：App Router 頁面、Route Handlers。
- `web/components/`：可存取性的聊天欄、媒合卡、資料確認表。
- `web/lib/domain/`：Volunteer、Opportunity、ConstraintCheck 定義及決定性檢查。
- `web/lib/server/`：OpenAI Responses、Prompt、model/fallback、結構化解析、最新原文 profile evidence 驗證、安全文字呈現、同源與 process-local 限額。
- `web/data/`：合成且版本化的公益活動。
- `web/tests/`：單元、整合與回歸測試。
- `app/`：Expo／React Native 手機介面。只呼叫 HTTP API，建置時只使用 `web/lib/domain/` 的資料型別，無伺服器程式或金鑰進入原生套件。

Manifest 和 lockfile 分別直接位於 `web/`、`app/`。Repository 根目錄保留一個 `.git/`，兩個元件可獨立安裝與建置。

## 逐步決策

1. 使用者輸入語句 → 解析草稿，保留證據來源。
2. 若缺活動必備條件，先提問；不猜測。
3. 已確認欄位 → 比對當前合成活動清單（固定版本）。
4. 每活動分別執行 age、availability、credential 等 rule checks。
5. eligible 才計排序；blocked 顯示失敗理由；needs_info 顯示待補資訊。
6. 模型提供結構化意圖、引用與欄位草稿；伺服器只接受最新使用者訊息中明確原文支持的檔案變更，重算 checks 並依規則產生對話文字。AI-assisted guidance 是模型理解／選題加伺服器呈現，不是整篇自由生成。
7. 志工查看結果；如涉及實際活動由組織核對資格與批准。

## 正確性與故障處理

- 年齡、必備資格、時段衝突採三態（pass/fail/unknown），不能以匹配分數補救 fail。
- LLM 輸出格式錯誤、超時或超出額度：不返回未驗證推薦；提供合理錯誤說明。
- 活動資料取消／過期／來源未核：不能產生正式可報名推薦。
- AI 文字與 engine 結果衝突：保留 engine 事實，記錄模型錯誤供迭代研究。
- 回應 meta 記錄實際 model snapshot、response ID、reasoning effort、usage、prompt hash、attempts/fallback、prompt/schema/profile-evidence/rule/fixture versions。測試與真實呼叫證據各自標記，不以版本欄位推論品質。

## 本機與正式部署邊界

Web 以 `web/` 為 Vercel 專案根目錄。原生發行版使用已部署的 HTTPS API，App 與 API 的版本相容需求見 [部署說明](deployment.md#iosandroid-app)。本機直接執行 Next.js 與 Expo。

更多詳情：ai-matching-design.md、data-and-api-contracts.md、security-and-privacy.md、decisions.md。
