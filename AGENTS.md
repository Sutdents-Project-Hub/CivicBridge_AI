# AGENTS.md

## 適用範圍與優先順序

- 本檔適用於整個 `CivicBridge AI｜智慧志工媒合與社區服務助手` repository；子目錄若有更具體的 `AGENTS.md`，只在該範圍內補充本檔。
- 依序遵守使用者當次指示、本檔、根目錄 `README.md`、`docs/` 與元件 README；內容衝突時先停止並確認。
- 目前階段：競賽／展示。部署平台：Vercel Hobby，設定與驗收見 `docs/deployment.md`。
- Git repository 名稱：`CivicBridge_AI`。全新專案的初始 branch 為 `main`。

- 產品型態：Web 為主，另有 iOS／Android App
- Bootstrap 模式：`executable`
- 未指定技術時採公司基線：Node.js 24 LTS、TypeScript、pnpm；Web 使用 Next.js、APP 使用 React Native with Expo、CMS 使用 Payload CMS、Backend 使用 NestJS、Database 使用 PostgreSQL。
- 結構例外：無；使用公司固定 component root。

### 已確認功能領域

- 三種以上實質不同的志工使用者輪廓與公益單位視角
- 志工自然語言檔案解析、追問補全與使用者確認
- 活動需求結構化、時段/年齡/資格等硬性條件三態驗證
- 技能與興趣的可解釋語意媒合、排序及拒絕理由
- 缺少可培訓技能時的個人化服務前準備計畫
- 時間衝突、資格不足或資料缺漏時的安全替代方案與人工審批
- 匿名合成資料、人工審查、回饋與評估證據
- 可操作的公開 AI 對話、最終版真實聊天紀錄及 Baseline/V1/V2/V3 迭代比較

### 專案限制

- Web 為主要產品與競賽入口；原生 App 重用同一套 Next.js API、OpenAI 管線與資格規則。
- WAICY 2026 AI Large Language Models/LLM & AI Agent 賽道，核心聚焦可操作 AI 服務與迭代
- 強制資格與年齡/時間限制不得由 LLM 推測或放行；缺資料=待確認，不能視為合格
- 不自動代替公益組織錄取、批准改班或發出承諾，僅提供媒合與人工確認建議
- 使用未成年志工的情境需保留組織監督、同意及安全保護；非公開使用真實未成年人個資
- 正式測試前使用合成活動與虛構資料，蒐集真實資料須授權、同意與最小化
- 不對使用者聲稱媒合分數代表可量化成功機率或資質評等
- 不能編造志工資格、活動條件、研究樣本數、使用者評價或成功率
- LLM key 僅在伺服器環境變數，匿名公開 Demo 要有額度與濫用保護
- 官方提交截止美東 2026-11-29 17:00，正式 PDF 提供可操作 AI 與最終版真實對話紀錄連結


### 命名對照

| 用途 | 名稱 |
|---|---|
| GitHub repository／本機根資料夾 | `CivicBridge_AI` |
| Project slug | `civicbridge-ai` |
| 本機 Docker Compose project | `civicbridge_ai` |


- 本機 Docker Compose project 使用 project slug 將 `-` 轉為 `_` 的小寫 `snake_case`；主要 Compose 檔必須明確設定頂層 `name: civicbridge_ai`。
- Compose service 使用 `web`、`app`、`api`、`cms`、`backend`、`worker`、`postgres` 等責任角色，原則上不設定 `container_name`，讓 Docker 依 Compose project 與 service 產生容器名稱。



## 專案事實與邊界

以自然語言理解、可審核的強制條件驗證及可解釋排序，幫助青年志工與公益組織找到合適服務機會；提供培訓、衝突替代建議及服務後回饋，人工保留最終決策權。

- `web/`：Next.js 網站及 Web／App 共用 API，負責資格判定與伺服器端 OpenAI 整合。
- `app/`：Expo／React Native iOS、Android 介面，透過 HTTP API 連線；可引用共用契約型別，執行時不匯入 `web/` 程式。

- Repository 與新專案根目錄名稱維持 `CivicBridge_AI`；技術資源優先使用 `civicbridge-ai` 或平台既有慣例。
- 新 repository 名稱使用 ASCII 品牌大小寫並以 `_` 分隔多字名稱；不得使用空白、句點或 `-`。Project slug 與一般多字技術名稱使用 lowercase kebab-case。
- 新專案固定 component root 為 `web/`、`app/`、`cms/`、`backend/`、`worker/`、`database/`、`packages/`、`infra/`、`design/`；學生硬體專案可使用 `hardware/`。其他結構必須在 Profile 記錄 `structure_exception`。
- `app/` 本身就是 framework root；同理，Framework manifest 與 lockfile 必須直接位於核准的 component root。禁止 `app/<project-name>/package.json`、`web/<project-name>/package.json` 或 framework-name wrapper。
- `app/app/` 可以是 Expo Router 路由，`web/app/` 可以是 Next.js App Router；只要其中沒有另一份 component manifest，就不是 wrapper。
- Repository 預設只保留根目錄一個 `.git/`；官方 initializer 產生的 component nested .git 必須在確認沒有既有歷史後移除，無法確認時停止。
- 保留現有且可工作的專案結構與框架慣例；新增元件時才選擇清楚、簡短、符合責任的路徑。
- 不因範本而重新命名既有資料夾，不建立未使用的 `app/`、`web/`、`backend/`、`docs/` 或部署資源。
- 不把不同執行環境、依賴或部署生命週期硬塞進同一元件；需要共用程式碼時，先確認至少有兩個真實使用者。
- Scaffold 只代表已核准的結構與技術意圖；只有官方 initializer 產生的實際 manifest、lockfile 與必要品質 script 通過檢查後，才能稱為 executable skeleton。

## 工作方式

- 修改前先讀根 README、相關文件、manifest、設定與實際程式碼；不得只依資料夾名稱猜測。
- 小型文案或單點修正可直接處理；一般功能先說明假設、範圍與驗證；登入、權限、個資、資料庫、刪除、AI 外部服務、部署或跨元件變更先提出計畫與成功標準。
- 只做完成任務所需的最小一致修改；不要混入無關重構、格式化、重新命名、移檔或依賴升級。
- 發現不在範圍內的問題時記錄並回報，不要順手修。
- 以可觀察結果驗證：優先執行現有的 lint、typecheck、test、build 或實際操作；無法執行時明確回報原因與剩餘風險。
- 不得聲稱未實際執行的測試、部署、外部操作或人工驗收已完成。

## 變更分類與文件同步

- 工作中新增或發現功能、需求、流程、既有行為變更、缺陷、測試結果或實作事實時，先分類為釐清、缺陷修正、已核准範圍調整、範圍變更或新能力。
- **使用者當次明確要求**即代表目前敘述方向已獲核准；一般範圍內實作與文件同步**不需額外等待批准**。只有結果會實質改變架構、權限／安全、保存資料、破壞性行為、外部服務／成本／授權、production／部署、競賽驗收或其他明示關卡時才停止確認。
- 實作前辨識受影響的權威文件，完成前在同一任務同步；**文件同步是完成條件**，不是之後再補的工作。
- 專案身份、階段、範圍、狀態與驗收，更新實際存在的 Profile、project overview、產品／需求／驗收文件。
- 元件邊界、架構、API、資料、權限、安全與外部整合，更新架構／專項技術文件及受影響的元件 README。
- 安裝、指令、環境變數、測試、部署、rollback 與交接，更新根／元件 README、`.env.example`、部署與證據文件。
- 競賽主張、Demo 流程、UI 行為與佐證，更新競賽、Demo、測試／證據與設計文件。
- 不為了形式建立所有可能的 Markdown；優先更新既有權威文件，只有持久資訊沒有合適歸屬時才建立聚焦文件。
- 不把規劃、假設或未執行結果寫成**未驗證的事實**；明確區分 planned、implemented、verified、simulated、unavailable 與 unresolved。
- 完成回報列出變更分類與同步文件；若**沒有文件需要變更**，說明文件仍與實作一致的具體理由。

## README 與文件同步

- `README.md` 是專案入口，內容只記錄已確認的目標、功能、結構、技術、啟動、測試、環境變數名稱、部署狀態與文件連結。
- 未驗證的指令、port、URL、帳號、部署值或 healthcheck 必須標示為尚未驗證，不得猜測。
- 功能、架構、依賴、指令、環境變數、資料、部署或限制改變時，同步更新根 README、相關元件 README 與 `docs/`。
- 競賽專案若有 `docs/competition.md`，同步維護問題、對象、展示流程、證據來源、限制與提交清單。

## 資料、秘密與授權

- 真實 API key、token、secret、password、private key、cookie、憑證、Webhook URL、production `.env`、個資與未公開資料不得寫入程式、文件、log、commit 或範例。
- `.env.example` 只保留變數名稱與安全 placeholder；前端或 App 可見的設定不得被當成秘密，敏感操作必須由可信任後端或平台執行。
- 合約、協議、報價、法務／商業文件、客戶或學生個資預設不提交；若專案確實需要公開的競賽文件，先逐檔確認內容與授權。
- 使用資料集、模型、圖片、字型、套件或程式碼前確認來源、授權與競賽規則；README 記錄必要 attribution，不自行選擇 LICENSE。

## Git、Commit 與 Pull Request

- 全新專案初始化的固定例外是：執行 `git init -b main`，安全掃描通過後只 stage 初始化產物，並建立 `chore(init): 初始化學生專案結構`。既有 Git repository 不適用此例外。
- 除上述固定初始 commit 外，只有使用者明確要求時才可 commit、push、建立 PR、merge、release 或部署；各項授權彼此獨立。
- 每次 branch、commit、merge、push 或 PR 前，先執行 `git status --short --branch`、`git branch --show-current` 與 `git remote -v`，確認目前分支、working tree、變更範圍、remote 與本次授權。
- **未設定 remote**：只執行本機 branch、commit 與 merge；不得虛構 push 或 PR，也不得自行建立 remote 或 GitHub repository。
- **已設定 remote**：遵守遠端保護規則；GitHub 團隊專案預設推送任務 branch、建立 Pull Request、完成檢查後 squash merge，再同步本機 `main`，不得直接 push `main`。
- 使用者只要求 `commit` 時，只提交目前任務中可獨立理解的 checkpoint，並**維持在目前分支**；不得 merge、刪除 branch、push、建立 PR、release 或 deployment。
- 使用者要求**合併進 `main`**時，視為目前任務收尾；安全檢查後可提交同一任務必要且範圍清楚的剩餘變更，再安全合併並驗證 `main`。若混有無關或不明變更，停止並詢問。
- 「合併進 `main` 並 push」可授權必要 commit、merge 與遠端同步，但**不代表已授權部署**或 release；仍須依 remote 模式使用既有安全流程。
- 合併成功、`main` 驗證通過，且任務 branch 已完整合併、沒有獨有 commit 或待續工作時，才使用 `git branch -d <branch>`；**不得使用 `git branch -D`**。Conflict、驗證失敗、dirty worktree 或任務未完成時保留 branch。
- 成功關閉後回到 `main`；**下一個獨立任務**從最新 `main` 建立新 branch，不混入已完成任務。
- commit 採 Conventional Commits：`<type>(<scope>): <繁體中文描述>`；`type`／`scope` 維持英文，Commit subject 描述與 Commit body 預設使用繁體中文，一次提交只包含一個可理解、可回滾的目的。
- Pull Request title 使用 `<type>(<scope>): <繁體中文描述>`，Pull Request 內文使用繁體中文並記錄目的、範圍、驗證、文件同步、風險、資料／環境、部署與 rollback 影響。
- 建議類型：`feat`、`fix`、`docs`、`chore`、`refactor`、`test`、`build`、`ci`、`style`、`perf`、`revert`。
- 提交前必須檢查 staged、unstaged、untracked 與 diff，排除秘密、`.env`、憑證、個資、內部文件、合約、報價與其他不應提交內容。
- 發現敏感內容時不得 commit 或 push：先 unstage、更新 `.gitignore`、改用 `.env.example`／placeholder；疑似外洩的憑證需提醒輪替。不確定檔案性質時先詢問。
- 只 stage 明確路徑，不使用 `git add .`；不得直接 push 到 `main`，團隊專案以短期 branch、PR 與通過的檢查交接。

## 部署與交接

- 部署不是初始化的一部分；未經明確要求，不建立 Coolify／雲端資源、資料庫、DNS、bucket、secret、release 或 production 連線。
- 有 `docs/deployment.md` 時以其為部署依據；設定尚未驗證時保持「尚未驗證」，不得複製其他專案的 port、domain、Docker 或 healthcheck。
- 交接給學生前，確認 README 能說明目前能做什麼、如何啟動與驗證、已知限制、環境變數來源、部署狀態及下一步。

## 完成回報

- 回報變更分類、變更檔案、行為差異、實際執行的驗證與結果、同步的 README／docs／元件文件、未驗證事項、剩餘風險及需要人工決定的項目；若沒有文件變更，說明理由。

## CivicBridge AI 特別規範（2026-11-27 初始化後補充）

本段與上方通用 Students Project Init 規則併用；專案功能與優先序依 docs/requirements.md、docs/implementation-roadmap.md。根目錄 Git 已有初始化 commit；2026-11-27 進入產品實作。接手者仍先檢查 worktree，不任意覆蓋使用者改動。

- 介面以英文為預設，供WAICY評審直接操作；保留繁中切換，示範人物與規則說明亦須提供英文。
- 產品的真正定位為智慧志工媒合助手，非 CareKitchen 或其他既有專案；不得沿用他們的測試結果、AI 金鑰、deploy URL 或真實資料。
- WAICY P0 維持 Web 公開展示；已核准 `app/` 作為延伸客戶端，見 ADR-013。API 與規則保留在 `web/`。新增獨立 backend／worker／database／CMS 等執行元件需紀錄 ADR 並取得相應核准。
- LLM 只負責理解、追問與以已驗證資料解釋。年齡、必備資格、完整時段、活動狀態交由 deterministic rule engine；unknown=needs_info，不是 eligible。
- 志工條件與組織規則需要來源證據。示範合成資料不可被稱為真實招募，媒合分數不是錄取率。
- 不能自行核准組織資格、錄取、排班、聯繫或證明；未成年人的行程、真實個資與證照不得公開。
- 優先產生真實可對話的最小產品與可核查 Baseline／迭代證據；不能用假的示意數據湊 WAICY PDF。
- 更新需求、規則、模型、prompt、資料、測試或 UI 後，**同任務更新**相關 docs/ 文件及 README。實測內容放 waicy-evidence-and-iteration.md，附 raw result 位置與版本。
- 首次委派開發時依 docs/handoff-to-agents.md、docs/implementation-roadmap.md 的 M0～M5 排序。外部部署、新費用或真實個資保存仍須明確授權。使用者本次已指定 GitHub remote 並明確允許在 main commit/push，僅適用本次開發交付；一般後續任務仍遵守上方 Git 規則。
