# 部署說明

## 目前狀態

- 目標平台：已規劃，平台尚未確認
- 初始化階段未建立任何外部資源，以下設定均為尚未驗證。

## 命名契約

| 用途 | 名稱 |
|---|---|
| GitHub repository／本機根資料夾 | `CivicBridge_AI` |
| Project slug | `civicbridge-ai` |
| 本機 Docker Compose project | `civicbridge_ai` |


- 主要 Compose 檔若存在，頂層設定 `name: civicbridge_ai`。
- Compose service 使用 `web`、`app`、`api`、`cms`、`backend`、`worker`、`postgres` 等角色，原則上不設定 `container_name`。

## 部署契約

- 本機 Compose 只供本機整合驗證，不作正式 production entrypoint。平台確認後，每個獨立部署 component 的 Dockerfile、port、healthcheck、環境變數責任、備份與 rollback 必須由部署文件依實際平台記錄。
- 明確記錄每個可部署元件的 base directory、runtime、install、build、start command、port 與 healthcheck。
- 以上內容只能從實際 manifest、Dockerfile、Compose 或平台設定驗證，不得複製其他專案數值。

## 環境變數與資料

- 只記錄變數名稱、用途、必要性與值的管理位置；不寫真實 secret。
- 若有資料庫、上傳或持久化資料，部署前補上備份、還原、遷移與刪除影響。

## 發布與回滾

- 記錄部署前品質檢查、人工驗收、版本識別、發布責任與可執行的回滾方式。
- 未經明確授權，不建立、修改或刪除 production 資源。

## CivicBridge 公開展示的待驗收事項

目前已有可運作的本機Next.js與OpenAI串接程式，已完成合成案例的真實模型驗收，但沒有公開URL或部署平台；本文件**不是已部署證明**。

1. 確認正式 platform、帳戶與預算，實作前依使用者授權決定是否建立遠端資源。
2. 正式 build directory 應對應 web/ component，不建立 web/<repo>/ 子目錄。依實際 platform 驗證 Node 版本、install/build/start script、runtime 與地域。
3. server-side environment key 由平台 Secret 管理；先設匿名流量限制、使用成本預警／上限、請求錯誤與備援。
4. 如果儲存會話（目前不規劃），先完成資料目的、保存期限、刪除與權限，禁止無授權蒐集。
5. 以**無痕視窗／非開發者帳號**驗證實際 AI 可對話、可重複追問、候選三態正確、手機可讀、連結可公開。
6. 保存實際部署版本、模型版本、公開網址、錯誤率、緊急回滾方式與失效時畫面。沒有驗證就標「未驗證」。
7. 公開 Google Drive PDF、聊天紀錄連結另需進行唯讀權限驗收。正式送件後保留成功回條。

本機 Docker Compose 即使將來建立也只供整合；若使用 Coolify 需依實際部署類型採分離 Dockerfile 資源。

## 本機已驗證的執行契約（不是部署值）

- root：web/；Node24.16.0、pnpm11.16.0；install=pnpm install --frozen-lockfile、build=pnpm build、start=pnpm start。
- dev/start預設本機3014。平台若分配PORT須在正式部署時依平台實測調整，不把本機port當正式URL。
- GET /api/status僅回模型設定與版本，不是供應商連線healthcheck。
- production AI預設fail closed，即使有key也需CIVICBRIDGE_PUBLIC_AI_ENABLED=true；公開前仍需跨instance額度保護、費用設定、金鑰、真實對話和無痕驗收。
- 本次僅授權main推送，沒有建立雲端專案、DNS、資料庫、Docker或部署資源。
