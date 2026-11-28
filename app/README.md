# CivicBridge AI App

Expo SDK 58、React Native 0.88.1、React 19.3.0、TypeScript 6.0.3。支援 iOS 與 Android，介面預設英文，可切換繁中。網站仍是主要產品與 WAICY 入口；App 共用同一套 Next.js API。

## 本機開發

在 `web/` 執行 `pnpm dev` 啟動 API，預設 port 3014。合成角色、活動、檔案確認及規則媒合可在未設定 OpenAI 金鑰時操作。

在另一個終端使用 Node.js 24／pnpm 11.16.0，從專案根目錄執行。

```sh
cd app
pnpm install --frozen-lockfile
pnpm ios --localhost
```

- iOS 模擬器使用 `http://127.0.0.1:3014`；Android 模擬器改用 `pnpm android --localhost`，App 使用 `http://10.0.2.2:3014`。
- 實體手機與開發電腦使用同一網路，把 `.env.example` 複製為 `.env.local`，將 `EXPO_PUBLIC_API_URL` 設為開發電腦的 LAN origin（例如 `http://192.168.1.10:3014`），再用 `pnpm start` 與 Expo Go 連線。防火牆須允許開發裝置連入；此為本機示範設定。
- 發行版須配置支援 mobile v1 的 HTTPS API origin。這是公開網址；OpenAI 金鑰由 `web/` 的伺服器環境管理。

## 操作與品質檢查

1. 顧問頁可選虛構志工，或在 AI 可用時同意資料處理並送出訊息。
2. 在檔案頁核對年齡、時段與必要條件，按「確認檔案並開始媒合」。
3. 在媒合頁切換三態分類，查看條件理由；活動頁能瀏覽全部合成活動。編輯檔案後需重新確認。資料保存在工作階段記憶體。

```sh
pnpm typecheck
pnpm test
pnpm exec expo install --check
pnpm build
```

`pnpm build` 匯出 iOS／Android JavaScript 套件。上架需另建簽署的原生版本。測試結果見 [驗證紀錄](../docs/waicy-evidence-and-iteration.md#原生-app-本機驗證)，後續內測及上架見 [部署說明](../docs/deployment.md#iosandroid-app)，API 見 [資料與 API 契約](../docs/data-and-api-contracts.md)。
