# 公開站操作紀錄與截圖（2026-11-28，現行版）

由 [capture.mjs](../../../design/waicy-deck/capture.mjs) 以瀏覽器程式操作 `https://civicbridge-volunteer.vercel.app` 取得，網站版本為 prompt v5、profile evidence `evidence-2026-11-28-v4`、rules v3。操作者是自動化程式，角色為建構的測試檔案，沒有志工參與，也沒有任何報名或聯繫。

| 檔案 | 內容 |
|---|---|
| `transcript.en.md`、`session.json` | 10 輪對話原文（gpt-5.4-mini-2026-03-17） |
| `raw.json` | `/api/status`、10 次 `/api/chat` 的請求、回覆、耗時，與截圖尺寸 |
| `export.json` | 網站「Export conversation」下載的原始 JSON |
| `01`–`17` PNG | 桌面 1440×1000、2 倍解析度；對話截圖於擷取時展開捲動區，文字內容未改 |
| `18-mobile-matches.png` | 390×844 手機視窗、3 倍解析度；示範角色的規則結果 |

- 10 輪全部 HTTP 200，擷取腳本沒有記錄到頁面錯誤。第 1 輪保留 Python 與 English 兩項技能。
- 本輪沒有重拍 `04-review-profile.png` 的英文日期格式版本，簡報未使用該圖。
- 2026-11-27 的舊版紀錄（evidence v3）封存在 [walkthrough-2026-11-27](../walkthrough-2026-11-27/README.md)。
- 公開 repository 內只含測試資料，沒有個人資料。

## 換成參賽者自己的對話

Guidebook 要求參賽者本人與最終版助理至少 10 則交換訊息。建議親自在公開站完成 10 輪，便於展示追問、確認資料、結果解釋與不符條件時的下一步。從全新分頁用虛構角色操作，避開姓名、校名、住址、證號、照片和聯絡方式。繳交的對話應保留實際輸入與回覆。

1. 在 [公開站](https://civicbridge-volunteer.vercel.app) 完成對話並按「Export conversation」，執行下方第一行。
2. 開啟 `docs/evidence/team-session/transcript.en.md`，檢查去識別化，再把逐字稿分享給評審。可將內容貼入 Google Doc 以「知道連結的任何人可查看」分享，用未登入視窗驗證。不分享原始 JSON。
3. 將實際讀取網址填入第二行，再執行第三行。桌面版會用參賽者逐字稿的連結。公開版維持引用本資料夾的瀏覽器操作紀錄。

```sh
node design/waicy-deck/session.mjs <下載的.json> --participant
node design/waicy-deck/session.mjs <下載的.json> --participant --link '<可公開讀取的 HTTPS 網址>'
node design/waicy-deck/build.mjs --desktop
```

`--participant` 僅用於參賽者本人操作的紀錄。版本與訊息數量由轉換工具檢查，參賽者身分及分享權限須由隊伍確認。重新輸出後檢查封面、第 16 頁與結論頁的連結，以及第 16 頁的摘錄內容。
