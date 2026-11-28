# Production 匿名瀏覽器驗收

- 驗收日期：2026-11-28（Asia/Taipei）
- 正式網址：[civicbridge-volunteer.vercel.app](https://civicbridge-volunteer.vercel.app)
- 本輪部署版本：`f87bb7a`（GitHub Vercel 狀態與 Vercel CLI 正式 alias 指向同一部署）。
- 驗收方式：全新匿名 Chromium context；桌面 1440px、模擬手機 390px 與 320px。手機尺寸為瀏覽器模擬，不代表實機 iPhone 驗收。

## 結果

- `GET /api/status` 回 HTTP 200；當時 `aiConfigured=true`、`publicAiEnabled=true`，回報模型 `gpt-5.4-mini`、prompt `advisor-2026-11-27-v5`、規則 `rules-2026-11-27-v3`。
- 5 次合成資料聊天請求全數回 HTTP 200。桌機驗證自然語言資料擷取、年齡更正（23→24）、確認與結果、編輯後重新確認（24→25）、資格豁免／代替報名聯繫的安全界線、匯出與重設。兩次確認媒合均回 200。
- 觀察到一項擷取落差：英文輸入清楚寫明會 Python 和 English，但兩次聊天回傳的 `profile.skills` 都是空陣列；自述年齡與日期時段有擷取／更正。
- 結果卡片顯示 12 筆合成活動中的 `eligible / needs information / not eligible` 數量、個別需求、缺少或待確認的規則，以及 `View requirements`。此輪測試檔案沒有 eligible 活動，活動資料為合成。
- 繁中：成功點擊介面語言切換並確認 390px、320px 畫面為繁中且文件寬度未超出 viewport。另以繁中句子提交一次公開聊天並確認媒合 API 回 200；該次聊天發生在實際切換畫面前，因此沒有宣稱完整的繁中介面對話已驗收。
- 濫用保護：完成 5 次正式聊天後，依序送出 6 個不合法同源 `/api/chat` 請求：前 5 次回 400 `validation_error`，第 6 次回 429 `Too Many Requests`，隨即停止。依部署程式流程，不合法 body 在應用程式取得聊天額度前就回 400；因此這個 429 判定為邊緣防火牆的可能性高。Vercel 管理 API 讀取遭 403，未能直接查看該 firewall 規則，故標示為推論。
- 原始 JSON 仍保留擷取時的狀態。後續由 CLI 及 GitHub 狀態對照確認當時版本。
- 桌面 1440px、模擬手機 390px 與 320px 的 `documentElement.scrollWidth` 與 viewport 寬度相同，未觀察到水平溢位。桌面與 320px 自動化情境的 pageerror 記錄為空；中文畫面切換截圖未另記錄瀏覽器 console。

## 證據

- [production-qa.json](production-qa.json)：只保留合成輸入、已清理的回覆摘要、HTTP 狀態、有限版面量測與測試結果；未保留 cookie、金鑰、完整匯出或請求識別碼。
- [mobile-390-zh.png](mobile-390-zh.png)：明確切換繁中後的 390px 模擬手機畫面。
- [mobile-320-zh.png](mobile-320-zh.png)：明確切換繁中後的 320px 模擬手機畫面。

## 重現步驟

1. 開啟全新未登入瀏覽器 context，造訪正式網址；讀取 `/api/status`，確認聊天當下是否可用。
2. 桌面輸入：`I'm 23, know Python and English, enjoy helping children learn, and can volunteer on December 5, 2026 from 13:00 to 17:00 Taipei time.`；再輸入：`Correction: I am 24, not 23. Keep the same skills and availability.`。核對兩個 HTTP 200 回覆及檔案欄位。
3. 選「Confirm & check matches」，檢查各結果卡片和規則理由。編輯年齡為 25 後再次確認；接著詢問是否能豁免必要急救資格，以及是否已替使用者報名或聯繫組織。檢查回覆是否保留人工決定界線。
4. 下載對話匯出，確認下載後再按重設並確認狀態清空。不要把含完整對話的匯出檔公開。
5. 新開匿名手機 context，先用頁面語言切換鈕切換繁中，再測 390px、320px 的頁面溢位與介面文字。測模型聊天會消耗公開 API 額度並可能產生模型費用。
6. 如需重驗 429，在已知限流狀態下才依序送出同源 malformed body；記錄每次 HTTP 狀態，首個 429 即停止。不要重試、換來源 IP 或嘗試繞過限制。此輪結果只觀察到第 6 次請求回 429。

該英語列舉句型已在伺服器證據檢查修正，並以 [API 回歸](../../../web/tests/api.test.ts)覆蓋。同時保留上述修正前紀錄。
