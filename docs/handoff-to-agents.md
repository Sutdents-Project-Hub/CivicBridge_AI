# 給 Codex／Claude Code 的接手指南

> **2026-11-27已實作本機首版。** 先讀根README確認實際版本／指令與waicy-evidence-and-iteration.md。OpenAI管線已存在但尚無真實key驗收，沒有部署。下方初始化指令保留為歷史，不可重建現有框架。

## 讀檔順序（避免自作主張）

1. 根目錄 AGENTS.md（工作規則、Git 邊界、同步文件）
2. README.md（專案當前狀態）
3. docs/requirements.md（產品範圍、P0/P1/P2、驗收）
4. docs/architecture.md + docs/ai-matching-design.md（架構與規則）
5. docs/data-and-api-contracts.md（Schema／接口）
6. docs/research-ethics.md + docs/security-and-privacy.md（未成年與個資）
7. docs/test-cases.md + docs/evaluation-plan.md（案例與指標）
8. docs/implementation-roadmap.md（任務排序）
9. docs/waicy-rubric-and-submission.md + docs/waicy-evidence-and-iteration.md（交件）

## 不可違反的行為

- 勿將 P1/P2 當作 P0；先做能評審操作的真實 LLM 對話與三態媒合。
- 不要默默創建 NestJS、PostgreSQL、CMS、App、Docker／Compose；只有 web/ component 被核准。
- 不准讓 LLM 決定是否通過強制資格，亦不可把 unknown 解釋成通過。
- 不得聲稱使用真實公益資料／30–50 位志工／100 個 pairs／高準確率，除非提供可檢驗的實際證據。
- 真實未成年人的姓名、學校、電話、地址、聯絡資訊、身份文件與金鑰不得進 Git、Demo、Prompt log、公開對話。
- 不做真實報名、錄取、聯繫組織或排班變更；這些需要正式授權與組織人工審核。
- 不在未經授權下建立 GitHub repository、remote、push、部署或付費服務。
- 使用既有學生專案初始化規則：component manifest 直接在 web/，單一 Git 根；依實際安裝後的版本更新 README。

## 一個任務的標準交付

1. 先讀相關文件並分類修改類型（釐清／修錯／已核准範圍調整／擴充）。
2. 檢查 git status --short --branch、git branch --show-current、git remote -v，且不要處理無關使用者變更。
3. 列出本次修改的範圍、檔案與可觀察的驗收。
4. 實作並新增 deterministic tests；若包含 LLM，額外保存模型的真實輸入輸出／設定。
5. 以實際已存在指令執行 lint/typecheck/test/build；沒有實際執行不得說通過。
6. 同任務更新 README、docs/與 web/README.md 中已改變的資訊。
7. 回報已完成、未完成、驗證證據、限制、Git 狀態；不要把「規劃」寫成「已部署」。

## 初始化時的第一個建議指令（歷史，已執行M0，勿重做）

請先閱讀 AGENTS.md、README.md 及 docs/implementation-roadmap.md；本次只實作 M0「建立可執行 Next.js skeleton」，保留已建立的 docs/，以 web/ 為框架根目錄，不產生多一層 web/<project>，使用適用的官方 initializer 與 TypeScript/pnpm；實際測試 lint/typecheck/build，若 test 尚未存在則明說；同步更新相關 README 和執行事實。不進入媒合功能、外部模型、部署或 GitHub push。

目前M0/M1/M2/M3已本機完成；M4已有合成規則、同模型候選比較與最終12輪紀錄，待獨立人工評估；M5待部署與交件授權。下一步請勿以手寫或mock紀錄補充真實對話。

## Git / Commit 指示

- 本機初始化器已建立 main 與初始化 commit，但**這次後補的規格文件可能仍有未提交改動**；先 git status 再決定如何在後續取得授權後提交。
- 若只有本機 repo／沒有 remote，勿宣稱已同步 GitHub；要推送或建立 PR 必須收到明確指令。
- 只有要求「commit」：在目前分支建立合理 checkpoint，不自動 merge／push。
- 只有明確要求「合併 main」才安全合併；確認完全合併才用 git branch -d，不強制刪枝。
- 永遠只 stage 本次明確路徑，不用 git add . 一口氣納入敏感內容。

## 可選技術（尚未驗證）

Node.js 24 LTS／TypeScript／pnpm／Next.js App Router；server-side Route Handlers 呼叫 LLM；Zod 輸出驗證；本機合成 fixture JSON；Vitest 或 Node test runner 擇一，以實測相容性決定。不固定具體 provider 或 SDK 版本，實作前確認現行文件與費用。

## 評審會問什麼

- Why not just use ChatGPT? 用「非猜測硬規則與真實比較」回答，不用空泛宣傳。
- How is matching safe for minors? 說明不可推測資格、組織審核與合成測試。
- What did the students build? 如實區分學生、老師、AI 開發工具的貢獻。
- How did your model improve? 提供可重現的真實同題實驗與失敗案例。
- Are those real nonprofits? 若只是合成資料，明確回答不是。
