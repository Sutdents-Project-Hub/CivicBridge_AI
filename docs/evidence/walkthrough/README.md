# 公開站操作紀錄與截圖（2026-11-27）

由 [capture.mjs](../../../design/waicy-deck/capture.mjs) 以瀏覽器程式操作 `https://civicbridge-volunteer.vercel.app` 取得。操作者是自動化程式，角色為建構的測試檔案，沒有志工參與，也沒有任何報名或聯繫。

| 檔案 | 內容 |
|---|---|
| `transcript.en.md`、`session.json` | 10 輪對話原文（gpt-5.4-mini-2026-03-17、prompt v5、rules v3） |
| `raw.json` | `/api/status`、10 次 `/api/chat` 的請求、回覆、耗時，與截圖尺寸 |
| `export.json` | 網站「Export conversation」下載的原始 JSON |
| `01`–`17` PNG | 桌面 1440×1000、2 倍解析度；對話截圖於擷取時展開捲動區，文字內容未改 |
| `18-mobile-matches.png` | 390×844 手機視窗、3 倍解析度；示範角色的規則結果 |

- `04-review-profile.png` 另由 [recapture-profile.mjs](../../../design/waicy-deck/recapture-profile.mjs) 重拍：重播 `raw.json` 前三輪回覆（沒有呼叫模型），讓日期與時間欄位以英文格式顯示。
- 第一次擷取因擷取腳本的分頁選取器比對到兩個按鈕，在第 3 輪後中止；修正腳本與瀏覽器語系後整段重跑，保留的是完整的第二次。中止原因是腳本缺陷，不是產品或模型錯誤。
- 公開 repository 內只含測試資料，沒有個人資料。

## 換成隊伍自己的對話

隊伍在公開站完成至少 10 輪後按「Export conversation」，確認沒有個人資料，再執行：

```sh
node design/waicy-deck/session.mjs <下載的.json>
node design/waicy-deck/build.mjs --desktop
```

簡報會改用 `docs/evidence/team-session/` 的紀錄與連結。
