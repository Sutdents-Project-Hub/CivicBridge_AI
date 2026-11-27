# 系統架構與元件邊界

## 架構原則

- Repository 預設為單一 Git repository，只有根目錄可擁有 `.git/`。
- `web/`、`app/`、`cms/`、`backend/`、`worker/` 等 component 本身就是 framework root；manifest 與 lockfile 直接位於該目錄。
- 不建立 project-name 或 framework-name wrapper。跨 component 共用程式碼只有在至少兩個真實使用者存在時才放入 `packages/`。
- 未指定技術時採公司基線：Node.js 24 LTS、TypeScript、pnpm、Next.js、React Native with Expo、Payload CMS、NestJS 與 PostgreSQL。
- 學生因競賽、既有 starter、硬體、授權或團隊能力採不同技術時，以核准 Profile 記錄的選型為準。
- 本機 Docker Compose project 固定為 `civicbridge_ai`。
- 主要 Compose 檔明確設定頂層 `name: civicbridge_ai`，service 使用責任角色且原則上不設定 `container_name`。



## 已核准元件

- `web/`：Web 前端；framework=`Next.js`；package_manager=`pnpm`；technology_source=`specified`。

## 結構例外

無；使用公司固定 component root。

## 跨元件與信任邊界

- UI 可見性不是授權；秘密、資料庫、重要外部 API 與高風險操作由可信任的 backend／platform 邊界持有。
- 新增 component、改變 framework／runtime／package manager、移動責任或建立新的外部服務前，先更新本文件與 Profile 並取得批准。

## 專案限制

- 目前只做文件與 scaffold，不安裝框架、套件或實作產品功能
- WAICY 2026 AI Large Language Models/LLM & AI Agent 賽道，核心聚焦可操作 AI 服務與迭代
- 強制資格與年齡/時間限制不得由 LLM 推測或放行；缺資料=待確認，不能視為合格
- 不自動代替公益組織錄取、批准改班或發出承諾，僅提供媒合與人工確認建議
- 使用未成年志工的情境需保留組織監督、同意及安全保護；非公開使用真實未成年人個資
- 正式測試前使用合成活動與虛構資料，蒐集真實資料須授權、同意與最小化
- 不對使用者聲稱媒合分數代表可量化成功機率或資質評等
- 不能編造志工資格、活動條件、研究樣本數、使用者評價或成功率
- LLM key 僅在伺服器環境變數，匿名公開 Demo 要有額度與濫用保護
- 官方提交截止美東 2026-11-29 17:00，正式 PDF 提供可操作 AI 與最終版真實對話紀錄連結
