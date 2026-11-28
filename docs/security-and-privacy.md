# 安全、身份與隱私

## 適用原因

本專案 concerns：ai, external-api, personal-data。

## 必須確認

- 身份、角色、允許與拒絕邊界，以及敏感操作的可信任執行端。
- 個資或學生資料的來源、最小蒐集、用途、保存、刪除、去識別與公開展示限制。
- Secrets 只存在本機忽略檔或部署平台，不進入前端、文件、log 或 Git。
- 驗收需涵蓋未登入、越權、錯誤輸入與資料外洩情境。

## CivicBridge 專用安全政策

- **未成年人**：示範時只用合成角色，不在 Git 或公開展示中存放真實學生姓名、學校、電話、生日、地址、證照或日程。實際研究先取得合適告知同意並確認適用的監護／審查程序。
- **秘密**：LLM key 只能在可信 server 環境；沒有 CLIENT／NEXT_PUBLIC 類型的金鑰。web/.env.example 僅能留空值或安全 placeholder；正式 .env 不 commit。
- **資格**：age、availability、requiredCredentials 等強制欄位都需資料來源，遇到 unknown 一律 needs_info；不得跳過或自動授權。
- **權限**：目前沒有使用者登入、NPO 審批帳號、正式招募或實際排班。產品必須標示「AI 建議／人工審核」，不能顯示錄取成功。
- **濫用**：公開匿名 Demo 必須先實作速率、token、費用與 prompt injection 保護；錯誤不能外露秘密、stack traces 或內部 Prompt。
- **內容**：活動描述和使用者文字視作 untrusted data，輸出需 schema 與文字安全處理；所有公開對話需人工脫敏。
- **持續檢查**：針對未成年、缺證照、部分時段重疊、Prompt injection、模型 API 失敗做回歸測試。

完整威脅與研究倫理：research-ethics.md、test-cases.md。

## 2026-11-27 已實作與限制

- server-only OpenAI、store:false、30秒 timeout、SDK retry 0；GPT-5/6 最多 4,096 輸出 tokens、其他模型 2,200；24KB 串流輸入限制、16 則／12,000 字元、同源檢查。
- production預設AI關閉；每process每分鐘／總數／並發保護，無跨instance持久費用上限。
- 匿名verified證照一律降級，自述確認不提升權限；confirmed profile不被模型改寫。
- 訊息與檔案只存在分頁記憶體，UI沒有持久化或自動公開。匯出不是自動去識別，先提醒人工檢查；公開Demo仍只使用虛構案例。
- 未提供真實姓名／電話的自動偵測、全面內容過濾或零供應商保留保證。不得把這些當已完成安全能力。
- AI回應等待中不能解鎖檔案，資料修改亦使舊回應失效，避免舊confirmed回覆蓋過新草稿。
- profile evidence 僅採最新使用者回合明確、非疑問／假設／不確定／撤回的原文；任意歷史引用不更新硬條件。旅行確認需明確城市與可前往陳述，居住或偏好地點不等於交通承諾。
- provider evidence capture 預設關閉；僅 development 且明確設定 `CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE=true` 時保存合成 request/result，不含 headers/key；production 不執行該保存路徑。不可因此改用真實個資測試。

## 原生 App

- `EXPO_PUBLIC_API_URL` 是公開 API 網址，會編入 App。發行版只接受 HTTPS；開發環境可使用本機或區域網路 HTTP。
- App 使用同一組 Web API 限流、資格降級與輸入驗證。原生 HTTP 客戶端依既有契約可省略瀏覽器 Origin 標頭；既有跨站瀏覽器 POST 檢查仍適用。
- 第一次傳送訊息前先取得單次工作階段的明確同意，提示訊息與檔案會由 OpenAI 處理。拒絕時仍可使用示範資料與規則媒合，重設工作階段會清除同意與草稿。
- 正式上架使用的隱私政策網址、商店資料揭露及實機驗收見 [部署說明](deployment.md#iosandroid-app)。
