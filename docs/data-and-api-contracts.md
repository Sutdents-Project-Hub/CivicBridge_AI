# 資料模型與 API 契約

2026-11-27 已實作；型別權威為 `web/lib/domain/types.ts`，輸入驗證為 `schema.ts`。所有活動是合成示範，沒有資料庫、帳號與實際招募。

## Profile

```ts
{
  age: number | null,
  skills: string[], interests: string[], serviceTypes: string[],
  availability: { date: 'YYYY-MM-DD', startLocal: 'HH:mm', endLocal: 'HH:mm', timezone: 'Asia/Taipei' }[],
  qualifications: { code: string, status: 'verified' | 'self_reported' | 'absent' | 'unknown' }[],
  guardianConsent: 'confirmed' | 'declined' | 'unknown',
  supervision: 'confirmed' | 'unavailable' | 'unknown',
  location: string | null, travelConfirmed: boolean | null, confirmed: boolean
}
```

空值表示未知。真實日曆、時刻、時區及開始早於結束皆驗證；年齡為 1–120 的整數。前端可提交自述，但匿名 API 的 `verified` 一律降級為 `self_reported`；沒有可信任組織查驗來源就不能通過必備證照。`confirmed` 只表示使用者核對自述，不是權限或資格認證。

Opportunity：id、title、description、organizationDisplayName、taskTags、optionalSkills、serviceType、startAt/endAt（+08:00）、minimumAge、requiredCredentials、locationText、venueType、guardianConsentRequired、supervisionRequired、status（open/cancelled/full）、source（synthetic、fixtureVersion、reviewStatus=unreviewed、evidenceRef）。

MatchCandidate：opportunity、opportunityId、eligibility、checks、score?、scoreBreakdown?、missingQuestions、alternatives。checks 包含 ruleId/status(pass/fail/unknown)/reason/evidenceRef。只有 eligible 有分數，缺值不可顯示為0。

## 路由

| 路由 | 輸入 | 輸出 |
|---|---|---|
| GET /api/status | 無 | aiConfigured、model、promptVersion、ruleVersion、fixtureVersion、publicAiEnabled |
| GET /api/opportunities | 無 | opportunities、fixtureVersion |
| POST /api/matches | `{profile}`，confirmed=true | `{matches,fixtureVersion,ruleVersion}` |
| POST /api/chat | `{messages:[{role:'user'\|'assistant',content}],profile,locale?:'zh'\|'en'}` | `{assistantMessage,profile,questions,evidence:[{field,quote}],meta:{model,promptVersion,schemaVersion}}` |

所有 API 回應 no-store。POST 接受 application/json、最多24,000 bytes；chat 最多16則／單則2,500字元／合計12,000字元，最後一則須為user。UI保留完整本機對話，傳送最近16則。LLM須引用真實使用者原文才套用欄位；引用存在不等於語意正確，仍需人確認。confirmed profile在chat中不被覆寫；修正須先在UI解鎖，再重新確認。

OpenAI實際擷取、意圖、活動／規則引用是模型工作；資格敘述以重新計算的規則及既存資料呈現。LLM不能新增活動或改規則。

## 錯誤

統一 `{error:{code,message}}`，不回 stack、secret 或 provider 原始錯誤。

- 400 validation_error：欄位、JSON、日期、時間或messages無效。
- 403 origin_not_allowed：跨來源／cross-site POST。
- 409 needs_confirmation：未確認自述即請求媒合。
- 413 input_too_large；415 unsupported_media_type。
- 429 rate_limited：本 process 的分鐘／總次數／並發上限。
- 503 ai_not_configured / public_ai_disabled。
- 502 model_unavailable / invalid_model_output；500 internal_error。

## 版本與儲存

Fixture `synthetic-2026-11-27-v1`；rule `rules-2026-11-27-v2`；prompt `advisor-2026-11-27-v3`；schema `profile-v1`。12筆活動日期為2026-12-04至12-06，均未人工校對。

對話、檔案與媒合僅在分頁記憶體，reload清除。Export JSON含版本、時間、訊息來源及引用，`publicSharingApproved:false`，只下載不公開。使用者須人工脫敏，沒有自動去識別保證。禁止真實個資／未成年日程／證照影像進公開Git。

語言：POST以Accept-Language判斷錯誤文（預設en，zh開頭為繁中）；有效chat請求的locale可覆蓋。英文畫面與AI說明使用相同活動／規則翻譯，原始使用者引用保留原語言。
