# CivicBridge AI 部署說明

CivicBridge AI 使用 Vercel Hobby。正式網址為 [civicbridge-volunteer.vercel.app](https://civicbridge-volunteer.vercel.app)，Vercel 專案 `civicbridge-ai` 連接 GitHub 的 `Sutdents-Project-Hub/CivicBridge_AI`，正式分支為 `main`。

## 建置設定

| 項目 | 設定 |
|---|---|
| Framework Preset | Next.js |
| Root Directory | `web` |
| Node.js | `24.x` |
| Install Command | `npx --yes pnpm@11.16.0 install --frozen-lockfile` |
| Build Command | `npm run build` |
| Output Directory | Next.js 預設值 |
| Functions | Fluid Compute，`POST /api/chat` 最長 75 秒，讓兩次最多 30 秒的模型請求可在同一回合完成 |

安裝與建置指令由 [web/vercel.json](../web/vercel.json) 維護。Vercel 管理 Next.js 的執行入口，本機測試用 `pnpm start` 於 3014 啟動。網站使用合成資料，無資料庫、上傳或對話持久化。

## Production 環境變數

| 變數 | 內容 |
|---|---|
| `OPENAI_API_KEY` | 由專案維護者在 Vercel 設定 CivicBridge 專用金鑰 |
| `CIVICBRIDGE_PUBLIC_AI_ENABLED` | `true` 開啟公開聊天，`false` 暫停 |
| `OPENAI_MODEL` | 選填，預設 `gpt-5.4-mini` |
| `OPENAI_REASONING_EFFORT` | 選填，預設 `low` |
| `OPENAI_FALLBACK_MODEL` | 選填，設定後才會在符合條件的模型錯誤時備援 |

從 [Vercel 環境變數設定](https://vercel.com/felix-eeed/civicbridge-ai/settings/environment-variables) 儲存至 Production，接著在 **Deployments** 對正式版本執行 **Redeploy**。金鑰只存在平台伺服器環境變數或本機忽略的 `.env.local`。

## 匿名流量保護

- Vercel Firewall 的 `Rate limit CivicBridge chat` 對 `POST /api/chat` 以來源 IP 每 60 秒允許 10 次，超過回 `429`。計數以區域為單位。
- 應用程式另有每個執行程序同時 2 次、每分鐘 10 次及總計 100 次的預設上限，參數見 [web/.env.example](../web/.env.example)。
- OpenAI 用量與費用須在專用 OpenAI 專案監控。Vercel 限流限制請求頻率，OpenAI 費用仍依模型用量計收。

## 發布、驗收與回滾

1. 發布前在 `web/` 使用 Node.js 24、pnpm 11.16.0 執行 frozen install、lint、test、build 與 typecheck。
2. 在 [Vercel Deployments](https://vercel.com/felix-eeed/civicbridge-ai/deployments) 確認 Production 為 `Ready` 且 Git commit 對應 `main`。用未登入視窗確認首頁及合成角色規則媒合可用。
3. `GET /api/status` 提供模型與規則版本。設定 Production 金鑰並重新部署後，確認 `aiConfigured` 與 `publicAiEnabled` 為 `true`，再以合成角色送出問題及追問，以畫面出現模型回覆為驗收。
4. 版本發生問題時，在 Vercel 將上一個已驗證版本切回 Production。需要暫停模型請求時，把 `CIVICBRIDGE_PUBLIC_AI_ENABLED` 改為 `false` 並重新部署。

11/28 匿名桌面、手機模擬、公開模型及 429 的驗收證據見 [公開站驗收](evidence/production-acceptance/README.md)。測試用合成資料，無須本機 Docker。

## iOS／Android App

1. 先讓預定的 HTTPS API 環境支援 `GET /api/mobile/v1/demo` 與 `POST /api/matches?presentation=mobile-v1`，並用相同合成檔案對照 Web 與 App 的資格判斷。發行後需保留舊版 App 所用契約；回滾 Web 前先確認目標版本相容。
2. App 根目錄為 `app/`。在 EAS 的 `preview`、`production` 環境分別設定公開 HTTPS origin `EXPO_PUBLIC_API_URL`。確認 Expo project、Apple／Google 帳號與簽章歸屬，以及暫用識別名稱 `org.thebridgebuilders.civicbridge` 是否採用。 [Expo EAS 設定](https://docs.expo.dev/eas/json/)。
3. 從 `app/` 使用 [eas.json](../app/eas.json) 的 `preview` 產生內測建置。以 iPhone 與 Android 實機確認鍵盤、多語、同意提示、AI 對話、三態結果、離線錯誤與重試。通過後以 `production` 建置簽署版本，經 TestFlight／Google Play 內部測試後安排送審。 [Expo 商店發行流程](https://docs.expo.dev/deploy/submit-to-app-stores/)。
4. 送審前確認資料處理與保留政策，提供 App 內和商店可開啟的公開隱私政策，完成 App Privacy／Data safety、評審說明、截圖與測試。 [Apple 審查規範](https://developer.apple.com/app-store/review/guidelines/) · [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)。

目前已有本機 App 與 EAS 設定。新版 API 發布、EAS 專案連結、簽章與商店提交仍待執行。
