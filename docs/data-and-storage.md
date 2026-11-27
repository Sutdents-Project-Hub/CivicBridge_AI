# 資料與儲存

## 適用原因

本專案 concerns：ai, external-api, personal-data。

## 必須確認

- Schema、資料來源、擁有元件、測試資料與 production 資料邊界。
- Migration、seed、刪除、修復、備份與還原方式；不得用不可回復操作處理學生成果。
- Upload、媒體或文件的儲存位置、存取權限、容量、保留期與部署持久性。
- README 與元件文件只記錄安全的資料契約，不放真實資料或 credentials。

## CivicBridge 專案具體約定（2026-11-27）

- **現階段沒有資料庫、資料表、seed、migration、持久化帳號與真實志工資料**；已建立 web/data/ 內的12筆合成示範活動與3 persona；均標未人工審核。
- 合成活動必須包含 id、時段與時區、最低年齡、必備證照、技能需求、示範資料來源、fixtureVersion、活動是否 available；資料來源與驗證狀態要能被稽核。
- 志工檔案僅在分頁記憶體保留必要條件，不建立持久session ID；年齡門檻在合成情境中用數字，不蒐集生日、地址、學校與電話。
- 訊息及候選資料在瀏覽器內保留本次會話即可；用戶重新整理可消失，不需要登入。
- 目前留存的 `docs/evidence/live/final-conversation.json` 與 `paired-v3-v4.json` 是合成虛構人物的真實瀏覽器/API 呼叫記錄，不是人工志工研究；分別記錄最終 v5 gpt-5.4-mini low 的 12 輪對話，以及相同 gpt-4.1-mini 的 12 次 v3/v4 成對呼叫（v4 為中途候選）。保留歷史原始結果，不把它們改標成新版本。
- 可選 `CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE=true` 僅在 development 額外將合成 provider request/result 寫至 `docs/evidence/live/provider/`；production 中不啟用此 capture。紀錄不含 HTTP headers 或 API key；仍僅能傳合成資料。
- 原構想的 30–50 名真實志工、10–20 種活動、100 對候選配對**不是已取得或已完成**。
- 未來若有資料庫、帳號、上傳、正式聯繫或回饋長期保存，須先取得使用者明確批准及完成隱私設計，不能因範本自動建立。

資料型別與接口詳見 data-and-api-contracts.md；研究隱私見 research-ethics.md。
