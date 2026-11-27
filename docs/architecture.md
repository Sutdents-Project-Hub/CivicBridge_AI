# CivicBridge AI｜系統架構與元件邊界

> 已實作2026-11-27：Next.js 16.4.6 單一 `web/`，含四個 Route Handlers；OpenAI Responses structured extraction／intent→Zod 與最新原文證據檢查→使用者確認→三態規則→排序。合成資料上的多輪真實 API 對話已完成並留存；沒有真實志工／人工品質研究，也未部署。

## 設計原則

- 將 LLM 的語言理解與說明能力，與年齡、證照、日期的**決定性資格判定**分離。
- 使用者與活動文字不能覆蓋安全／規則；每一步帶可核對依據。
- 本屆先做單一 Next.js Web，減少跨服務部署風險；不建立額外 backend、worker、PostgreSQL、CMS。
- 強制資格永遠受人類組織負責人最終確認；AI 是輔助建議，非報名或錄取系統。
- 若未來確定要開發 App／Python backend，先改 Profile／docs、確認責任與需求後擴充，不能單靠範本建立多餘 root。

## 系統示意

```mermaid
flowchart LR
 U[志工／評審瀏覽器] --> UI[Next.js Web UI]
 UI --> API[Server-side Route Handlers]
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

唯一執行 component：`web/`，使用 Next.js / TypeScript / pnpm / Node.js 24 LTS。已建立：
- `web/app/`：App Router 頁面、Route Handlers。
- `web/components/`：可存取性的聊天欄、媒合卡、資料確認表。
- `web/lib/domain/`：Volunteer、Opportunity、ConstraintCheck 定義及決定性檢查。
- `web/lib/server/`：OpenAI Responses、Prompt、model/fallback、結構化解析、最新原文 profile evidence 驗證、安全文字呈現、同源與 process-local 限額。
- `web/data/`：合成且版本化的公益活動。
- `web/tests/`：單元、整合與回歸測試。

以上路徑已有實際程式與測試；未額外建立獨立後端或資料庫。所有實際 component manifest（如 package.json）必須在 web/ 直接存在，不能 web/<project>/package.json。根目錄只保留一個 .git。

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

目前**沒有** compose.yaml，也**沒有**部署；若將來新增本機 Compose，project 名固定為 `civicbridge_ai`，服務名稱用角色名。Compose 僅作本機整合；若未來選 Coolify，獨立 web 用其 Dockerfile Resource，資料庫若出現則另設管理資源。若用 Vercel 等平台，依實際平台文件更新部署契約，不能假定本地 Compose 直接等於正式部署。

更多詳情：ai-matching-design.md、data-and-api-contracts.md、security-and-privacy.md、decisions.md。
