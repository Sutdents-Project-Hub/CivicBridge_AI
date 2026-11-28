# Architecture Decision Records（ADR）

> 歷史決策依時間保留，原生 App 與共用 API 的現行元件邊界見 ADR-013。

## ADR-001｜專案名稱

- 決定：本機資料夾／GitHub repository 使用 CivicBridge_AI；project slug = civicbridge-ai；local Compose name = civicbridge_ai。
- 理由：使用者明確更正專案名稱，避免誤用其他學生作品 CareKitchen。
- 影響：全部文件與未來 GitHub Repo 不得使用原先誤寫名稱。

## ADR-002｜初始以單一 Web 元件開發（元件範圍更新見 ADR-013）

- 決定：以 web/（Next.js、TypeScript、pnpm）為唯一預計可執行 component；LLM 與規則檢查由 server-side Route Handlers 負責。
- 理由：WAICY 優先驗收可互動 AI，額外 NestJS、PostgreSQL、worker 增加維護與交付風險。
- 替代：獨立 FastAPI backend、NestJS 微服務；暫緩至模型管線或團隊需求證明必要時。
- 限制：框架未安裝；實作前驗證 Node/Next.js 官方支援版本。

## ADR-003｜強制資格由規則引擎決定

- 決定：硬性條件必須三態驗證（eligible／blocked／needs_info）；LLM 不能更改引擎決策。
- 理由：降低模型憑空發放資格、混淆未知與符合、誤導未成年人的風險。
- 代價：活動資料與證據來源需經人工整理，仍可能有資料錯誤。

## ADR-004｜先用合成資料，不做真實媒合

- 決定：MVP 只用合成／人工校對活動，無需真實志工帳號、姓名或電話；不進行實際報名。
- 理由：隱私、未成年保護、第三方資料授權與截止時間。
- 替代：開放資料 API／與公益單位合作；需要資料授權與更新維運，屬賽後階段。

## ADR-005｜可解釋的固定權重，而非不透明黑箱

- 決定：僅 eligible 使用候選排序，分項技能 40%、興趣 30%、任務類型 20%、軟性交通偏好 10% 作為待檢驗設計初值。
- 理由：評審可核對、學生可解釋、可做權重敏感度研究。
- 限制：尚無研究證據證明這些權重最佳；不得稱為機率或能力評價。

## ADR-006｜使用者及組織人工最終核准

- 決定：不自動批准錄取、修改班表、對外傳送敏感資訊或頒發證書。
- 理由：產品的目標是**輔助判斷而非取代人類責任**。
- 延伸：如需實際錄取系統，先做身分驗證、權限、審計與資料安全設計。

## ADR-007｜競賽第一，研究不造假

- 決定：優先做可操作 LLM、三種不同使用者、真實對話、同題迭代比較和英文 PDF；30–50 名真實志工與長期滿意度為未來研究目標。
- 理由：目前已接近 2026/11/29 美東截止。真實使用者研究需審查與時間，不可冒充完成。

## ADR-008｜OpenAI為主要模型，部署平台未決

- 決定：2026-11-27依使用者指示採OpenAI Responses，預設`gpt-5.4-mini`、effort `low`，可由`OPENAI_MODEL`配置並選擇性設定 fallback；不預設production URL、成本或部署平台。已有server-only secret／基本process限額／production fail-closed。
- 後續：確認 provider/hosting 後再更新 README、docs/deployment.md 與 integration 文檔；本次不建立任何帳號或付費服務。

## ADR-009｜Bento視覺與本次Git交付

- 使用者指定霧灰、白、墨黑與向日葵黃、Geist，不使用綠色；網站保留真實表單空間，不壓成固定投影片。原始prompt在design-system.md，簡報未製作。
- 使用者明確允許本次開發在main commit／push到Sutdents-Project-Hub/CivicBridge_AI，覆蓋預設branch/PR流程，沒有部署授權。

## ADR-010｜模型受控語言呈現

- 模型處理自然語言擷取、跨輪意圖、活動和規則引用；profile 變更需最新使用者回合的明確原文支持，並由伺服器 evidence 層檢查。
- 資格說明、替代與準備由重新計算的 rules 和既存活動安全呈現；assistantMessage 主要由伺服器組合，不是整篇自由生成。模型不能敘述錄取或自行新增機會。
- 不宣稱這是通用開放聊天；目前支援六種志工領域對話意圖。合成案例功能對話已有真實 API 記錄，人工模型品質評估仍未完成。

## ADR-011｜英文作為WAICY預設介面

- 使用者於2026-11-27補充要求英文優先；html語言、metadata、介面、示範prompt／檔案、活動與AI規則解釋預設英文，繁中仍可切換。
- 英中相同的技能／興趣／服務類型／城市透過明確詞彙表正規化，避免僅切換語言就改變偏好分數。
- 語言影響呈現，不可改變年齡、時間、證照、同意等必要條件。

## ADR-012｜最新原文證據門檻與交通城市確認

- 決定：profile evidence 只接受最新 user turn 中明確、非假設／疑問／不確定／撤回的事實；引用舊對話不能自行改寫現況。偏好或居住地點不代表能前往，travel pass 必須有明確可前往城市且與活動城市相符。
- 理由：避免多輪對話中的過期、模糊或試探文字變成資格判斷依據。
- 實作版本：`evidence-2026-11-27-v3`、`profile-v2`、`rules-2026-11-27-v3`。正向技能句 `My skills are ...` 曾被 server-side evidence guard 漏判；模型擷取正確，修正 guard 並加入正向／否定句回歸覆蓋。具體契約見 API 與媒合設計文件。

## ADR-013｜Web 優先，原生 App 共用 Next.js API

- 決定：新增 `app/`（Expo／React Native）承載 iOS、Android 操作。主要網站與競賽入口留在 `web/`，API、資格規則、活動資料與 OpenAI 整合由 Next.js 統一執行。
- 理由：現有 Route Handlers 已具備兩端需要的伺服器能力。以版本化雙語合成資料與媒合呈現擴充契約，保持網站原有 API 呼叫方式。
- 發行：Vercel 繼續從 `web/` 建置。App 可獨立建置，發行版連至支援 mobile v1 的同一 HTTPS API。App 的本機開發與商店發行分開驗收。
- 未來拆分時機：登入、真實活動或報名資料、背景處理或 API 需要獨立部署時，再以明確責任與遷移計畫建立 `backend/`。
