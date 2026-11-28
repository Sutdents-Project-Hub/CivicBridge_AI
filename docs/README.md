# CivicBridge AI｜docs 文件導覽

> 此目錄為規劃與驗收入口。2026-11-28 已完成公開站匿名瀏覽器測試、四版 prompt 對照及英文簡報更新。正式參賽者對話、Drive 分享與送件待完成。

## 專案與工程

| 文件 | 內容 |
|---|---|
| [project-overview.md](project-overview.md) | 核心目標、使用者與功能分期 |
| [project-profile.md](project-profile.md) | 初始化 Profile、命名、技術狀態 |
| [requirements.md](requirements.md) | 使用者故事、P0/P1/P2、Acceptance Criteria |
| [architecture.md](architecture.md) | 元件邊界、架構圖、LLM／規則協作 |
| [ai-matching-design.md](ai-matching-design.md) | 硬性條件三態、排序權重、Agent |
| [data-and-api-contracts.md](data-and-api-contracts.md) | Schema、Route Handlers 契約、錯誤 |
| [data-and-storage.md](data-and-storage.md) | 資料來源、保存策略、研究資料界線 |
| [ux-and-user-flows.md](ux-and-user-flows.md) | 三類志工操作、介面與無障礙 |
| [prompts-and-policy.md](prompts-and-policy.md) | Prompt 版本、輸出政策、注入防護 |
| [integrations.md](integrations.md) | LLM Provider、API、第三方整合 |
| [security-and-privacy.md](security-and-privacy.md) | 安全、秘密與權限 |
| [research-ethics.md](research-ethics.md) | 未成年、匿名化、偏誤與人工確認 |
| [decisions.md](decisions.md) | 技術決策與替代方案 |
| [deployment.md](deployment.md) | Web 部署與回滾、App 發行準備 |
| [App README](../app/README.md) | 手機流程、本機執行、品質檢查 |

## 研究、競賽與交接

| 文件 | 內容 |
|---|---|
| [evaluation-plan.md](evaluation-plan.md) | RQ、Baseline、指標與公平比較 |
| [test-cases.md](test-cases.md) | 需求案例、單元與實測證據對照 |
| [waicy-evidence-and-iteration.md](waicy-evidence-and-iteration.md) | Prompt 版本、實驗、錯誤、真實對話記錄模板 |
| [waicy-presentation-handoff.md](waicy-presentation-handoff.md) | 英文簡報作者交接、研究、Demo、問答與表單稿 |
| [waicy-rubric-and-submission.md](waicy-rubric-and-submission.md) | 官方分數、資料與交件檢查 |
| [competition.md](competition.md) | 競賽展示摘要 |
| [motivation.zh-TW.md](motivation.zh-TW.md) | 隊伍提供的開發動機原文（簡報第 3 頁來源） |
| [demo-script.md](demo-script.md) | 演示故事與英文問答 |
| [waicy-submission-draft.en.md](waicy-submission-draft.en.md) | 表單用英文摘要（200 字內）、送件欄位與 PDF 對照 |
| [submission/LLM_High_CivicBridgeAI.pdf](submission/LLM_High_CivicBridgeAI.pdf) | 英文簡報 PDF（原始檔見 [design/waicy-deck](../design/waicy-deck/README.md)） |
| [sources-and-licenses.md](sources-and-licenses.md) | WAICY 來源、資料／模型／授權登錄 |
| [implementation-roadmap.md](implementation-roadmap.md) | M0～M5 開發順序與 DoD |
| [handoff-to-agents.md](handoff-to-agents.md) | Codex／Claude Code 起手規範 |

## WAICY 簡報備份與還原

GitHub `main` 保存 31 頁公開版、簡報原始檔與 `docs/evidence/` 的公開佐證。與桌面送件版比對後，摘要與參考資料頁的文字只有總頁數或頁碼不同，第 3–30 頁文字及兩份 PDF 的連結目標一致。[公開版 PDF](submission/LLM_High_CivicBridgeAI.pdf) · [簡報原始檔與重建說明](../design/waicy-deck/README.md)

清理本機前，請私下另存桌面的 32 頁送件版。若日後需要重建含成員資料的版本，一併私下保留 `design/waicy-deck/team.local.json` 與 `design/waicy-deck/private/`。`web/.env.local` 由環境設定來源另行復原，變數名稱見 [Web 環境範例](../web/.env.example)。

## 真實性與責任

- planned = 尚未實作；implemented = 有程式或功能；verified = 已實測且有證據。
- 原企劃的志工／配對樣本目標都不是已完成研究數據。
- 對未成年人真實資料、必要證照、報名／錄取與第三方組織採人工核准。
- 文件之間有衝突時：以最新經核准的 requirements、architecture、decisions 與實測證據釐清；不要默默自行選一個。

## 現行入口（2026-11-28）

- [網站與簡報視覺規範](design-system.md)：使用者原始Bento prompt與簡報套用方式。
- [實測與未完成驗收](waicy-evidence-and-iteration.md)：單元、API mock、規則對照、瀏覽器與真實模型邊界。
- [合成規則原始結果](evidence/rule-evaluation-v3.json)：20組事先固定案例，未獨立人工標註，無LLM呼叫。

- [PDF 截圖素材](evidence/screenshots/README.md)：真實操作畫面、模型／輪次與使用限制。
- [最終英文對話](evidence/final-chat.en.md)：12 輪原文與 raw JSON。
- [就緒度與評分](waicy-readiness-review.md)：依七項 rubric 自評及尚待人工完成事項。
