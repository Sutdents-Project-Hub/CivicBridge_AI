# 外部整合與 AI

2026-11-27 已依使用者指示採 OpenAI。已用合成案例完成多輪實際 API／瀏覽器對話；無真實志工或人工品質評估，未部署。domain／API／mock／model 共 90 項測試已通過。

## OpenAI 管線

`web/lib/server/model.ts` 使用 SDK 7.64.0、Responses API、`zodTextFormat`。預設 `gpt-5.4-mini`、reasoning effort `low`；`OPENAI_MODEL` 可指定主要模型，`OPENAI_FALLBACK_MODEL` 可設定 fallback（範例為 `gpt-5.4`）。模型是否可用仍取決於帳戶與 Structured Outputs 支援，不能把可配置解讀為全部已驗證。

- 輸入：虛構志工訊息、目前自述檔案、12筆合成活動的即時計算規則context。
- 模型：擷取profile及quote、選最多兩項追問、六種對話意圖、既存活動／規則引用。
- 伺服器：驗證quote存在、保護confirmed資料、重算規則、以可信資料呈現解釋。這是受控志工顧問，不是任意開放聊天或自主外部操作agent。
- 輸出：profile／questions／evidence／assistantMessage／meta；實際契約見data-and-api-contracts.md。
- 30秒 timeout、SDK retry 0、`store:false`；GPT-5/6 輸出上限 4,096 tokens，其他模型 2,200。fallback 僅在暫時錯誤或模型輸出失敗時嘗試；HTTP 400/401/403/429 不重送。未聲稱 OpenAI 零保留；不得傳入真實未成年人個資。
- meta 記錄 provider 回傳的實際 model snapshot、response ID、reasoning effort、usage、prompt hash、latency、attempts 與 fallback 狀態，以及 prompt/schema/evidence/rule/fixture 版本。
- `CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE=true` 僅在 development 保存合成 request/result 至 `docs/evidence/live/provider/`，不記錄 headers 或 key；production 明確停用。
- 無金鑰503，格式／模型故障502，錯誤不回原始provider訊息／stack。既有UI資料保留，不提供偽造模型回覆。

## 環境變數

| 名稱 | 用途 |
|---|---|
| OPENAI_API_KEY | server-only secret，忽略的.env.local或部署平台secret |
| OPENAI_MODEL | 預設gpt-5.4-mini |
| OPENAI_REASONING_EFFORT | 預設low；GPT-5/6 使用 |
| OPENAI_FALLBACK_MODEL | 可選 fallback，例如 gpt-5.4；僅特定暫時錯誤／輸出失敗使用 |
| CIVICBRIDGE_PUBLIC_AI_ENABLED | production預設false，另完成公開部署保護後才可明確開啟 |
| AI_MAX_CONCURRENCY | 每process預設2 |
| AI_REQUESTS_PER_MINUTE | 每process預設10 |
| AI_MAX_REQUESTS_PER_PROCESS | 每process預設100，重啟會重置 |

POST同源檢查、24KB輸入限制、最多16則對話／合計12,000字元。基本limiter不依賴未驗證的XFF，不是假裝分散式成本控制；公開部署仍需供應商／平台側額度與濫用保護，不能只開flag就當驗收完成。

官方來源：[Responses](https://developers.openai.com/api/docs/guides/responses)、[Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)、[GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini)。實際可用性與費用須以帳戶確認。

沒有串接真實公益平台、報名、Email、排班或證書服務。沒有沿用其他學生專案金鑰。
