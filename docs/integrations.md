# 外部整合與 AI

2026-11-27 已依使用者指示採 OpenAI；串接程式與 mock 已驗證，沒有真實 API key／模型呼叫／部署。

## OpenAI 管線

`web/lib/server/chat.ts` 使用 SDK 7.64.0、Responses API、`zodTextFormat`。預設 `gpt-4.1-mini`，`OPENAI_MODEL` 可替換成帳戶可用且支援Structured Outputs的模型。不能把模型可配置寫成每個模型皆驗證通過。

- 輸入：虛構志工訊息、目前自述檔案、12筆合成活動的即時計算規則context。
- 模型：擷取profile及quote、選最多兩項追問、六種對話意圖、既存活動／規則引用。
- 伺服器：驗證quote存在、保護confirmed資料、重算規則、以可信資料呈現解釋。這是受控志工顧問，不是任意開放聊天或自主外部操作agent。
- 輸出：profile／questions／evidence／assistantMessage／meta；實際契約見data-and-api-contracts.md。
- 25秒timeout、0自動重試、最多2,200 output tokens、`store:false`。未聲稱OpenAI零保留；不得傳入真實未成年人個資。
- 無金鑰503，格式／模型故障502，錯誤不回原始provider訊息／stack。既有UI資料保留，不提供偽造模型回覆。

## 環境變數

| 名稱 | 用途 |
|---|---|
| OPENAI_API_KEY | server-only secret，忽略的.env.local或部署平台secret |
| OPENAI_MODEL | 預設gpt-4.1-mini |
| CIVICBRIDGE_PUBLIC_AI_ENABLED | production預設false，另完成公開部署保護後才可明確開啟 |
| AI_MAX_CONCURRENCY | 每process預設2 |
| AI_REQUESTS_PER_MINUTE | 每process預設10 |
| AI_MAX_REQUESTS_PER_PROCESS | 每process預設100，重啟會重置 |

POST同源檢查、24KB輸入限制、最多16則對話／合計12,000字元。基本limiter不依賴未驗證的XFF，不是假裝分散式成本控制；公開部署仍需供應商／平台側額度與濫用保護，不能只開flag就當驗收完成。

官方來源：[Responses](https://developers.openai.com/api/docs/guides/responses)、[Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)、[模型](https://developers.openai.com/api/docs/models/gpt-4.1-mini)。2026-11-27查核，實際可用性與費用須以自己的帳戶確認。

沒有串接真實公益平台、報名、Email、排班或證書服務。沒有沿用其他學生專案金鑰。
