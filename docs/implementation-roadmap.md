# 實作路線圖｜Codex／Claude Code 任務分解

> 2026-11-27 首版實作：M0/M1/M3已本機驗證；M2真實OpenAI與三角色操作已驗證；M4完成20個B0/V3合成規則對照、六題同模型V3/V4配對及最終12輪對話，獨立人工評估未完成；M5未部署／提交。下方保留各里程碑的完整驗收條件，不能把局部完成當競賽完成。WAICY 交件截止台灣 11/30 06:00，應在 11/29 晚上先送件。

## 整體規則

- 先完成真實 LLM 可對話服務、硬規則可靠性、三種使用者、實驗記錄，再做進階視覺與次要功能。
- 每個 Sprint 都須有可重現的驗收，版本如未跑測就不要更新為 verified。
- 一次只實作一個可審核任務，完成時同步受影響的 docs，遵循 AGENTS.md Git 安全規範。
- 每次開發要檢查 AI 服務是否真的在用 LLM；不可以固定模板代替正式 Demo。

## M0｜建立可運行框架骨架（第一個開發任務）

- 在現有 web/ 本層使用 Next.js 官方 initializer 建立 package.json、lockfile、TypeScript 設定，不產生 web/xxx 包裝層。
- 使用 Node.js 24 LTS、pnpm（預定，實際版本需驗證）；建立真實 lint/typecheck/test/build scripts。
- 建立可啟動首頁與基本輸入框（這是**下一階段**要實作，不是本次已完成）。
- DoD：安裝、啟動、lint、typecheck、build（以及真的存在的 test）通過；README 寫出實測指令、版本、port。

## M1｜活動資料與硬性規則（P0）

- 建立 10–20 筆合成活動（先 3 筆覆蓋核心示例），經人工校對時段、年齡、必要證照、來源與 fixtureVersion。
- 建立 VolunteerProfile／Opportunity／ConstraintCheck Zod schema；使用明確時區。
- 實作三態 eligibility：任何 fail -> blocked、未知 -> needs_info、全 pass -> eligible。
- 建立 unit tests：TC-01..TC-14（先保證時間、年齡、證照與未知）；輸出必須決定性。
- DoD：測試用例可以指出每個判斷的 ruleId 和 evidenceRef，模型不能覆寫 blocked。

## M2｜真實 LLM 顧問（P0）

- server-side Route Handler 呼叫模型（provider/config 可替換），API key 不出瀏覽器；Zod 驗證輸出。
- 用 LLM 擷取自述、主動追問、確認資料，並依規則已驗證的結果生成理由。
- 多輪對話及基本錯誤處理；3 種 persona 模擬可以跑。
- DoD：實際連續問答不是固定回覆；錯誤、超時、限額不洩漏機密；原始回應可安全保存供研究。

## M3｜排序與推薦 UI（P0）

- 對 eligible 計可解釋分數；blocked／needs_info 清楚分組。
- 清楚標示合成資料、規則依據、需要人工最終批准；手機與鍵盤操作驗收。
- DoD：示範 A 週五 blocked、B 週末 eligible、C 專業照護 blocked；沒有資格猜測與虛構活動。

## M4｜研究比較與安全測試（P0）

- 固定人工審核案例與同模型設定；實跑 B0/B1/V1/V2（實作得及才跑 V3）。
- 保存實際輸入、輸出、版本／hash、錯誤與修正；計算明確分母的指標。
- 針對缺證照、未成年、部份時間重疊與 Prompt injection 做回歸測試。
- DoD：至少一組相同案例的前後對照，有可檢查失敗案例；只宣稱實際完成結果。

## M5｜公開 Demo 與提交（P0）

- 選擇平台，配置 server-side key 和成本限制、限頻；匿名評審可以進入。
- 用最終版實際對話，保留至少 10 輪完整問答；人工脫敏後放到評審可開的唯讀位置。
- 產出英文 PDF（見 waicy-rubric-and-submission.md），填上作品 URL／真實迭代／來源與限制；公開 Google Drive 資料夾。
- DoD：以第二裝置無痕視窗測試所有連結與對話，保存提交完成證據。

## P1｜可延後

- 非強制技能培訓、衝突解法、多角色管理者檢視、回饋、較豐富的報表。
- 若 P0 未完成，不應在最後期限前轉去做 P1。

## 建議日程（不是完成紀錄）

| 日期（台灣） | 主要目標 | Gate |
|---|---|---|
| 11/27 | M0+M1、可用資料與測試 | 硬規則通過 |
| 11/28 | M2+M3、真實 AI Demo | 三 persona 可互動 |
| 11/29 上午 | M4、修正與證據 | 有同題可核查比較 |
| 11/29 下午／晚上 | M5、連結、PDF、無痕驗收並提交 | 早於官方截止 |
| 11/30 06:00 | 官方截止（台灣） | 不要等到此時才上傳 |

若時間不足，應縮小活動數與視覺功能，而非偽造研究、縮短安全檢查或略過聊天紀錄。

## 開發授權界線

使用者於2026-11-27明確要求直接開發，以OpenAI為主、依Bento設計，並允許指定repository的main commit/push。未授權部署或新增費用；目前沒有可用key，因此不進行真實模型呼叫。
