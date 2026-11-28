# 學生專案 Profile

## 基本資訊

- Project name：CivicBridge AI｜智慧志工媒合與社區服務助手
- Repository name：`CivicBridge_AI`
- Project slug：`civicbridge-ai`
- Local Docker Compose project：`civicbridge_ai`
- Stage：`competition`
- Product type：Web 為主，另有 iOS／Android App
- UI language：英文為預設（WAICY評審操作），繁體中文為可選語言
- Bootstrap mode：`executable`（Next.js、Expo）
- Deployment：Web 使用 Vercel；App 目前為本機開發版
- Team collaboration：`true`
- Technology policy：未指定時採公司技術基線
- Structure exception：無；使用固定 component root

## 摘要

以自然語言理解、可審核的強制條件驗證及可解釋排序，幫助青年志工與公益組織找到合適服務機會；提供培訓、衝突替代建議及服務後回饋，人工保留最終決策權。

## 元件

- `web`：path=`web`，kind=`web`，framework=`Next.js`，package_manager=`pnpm`，quality=lint, typecheck, test, build，technology_source=`specified`
- `app`：path=`app`，kind=`app`，framework=`Expo / React Native`，package_manager=`pnpm`，quality=typecheck, test, build。

## 功能領域

- 三種以上實質不同的志工使用者輪廓與公益單位視角
- 志工自然語言檔案解析、追問補全與使用者確認
- 活動需求結構化、時段/年齡/資格等硬性條件三態驗證
- 技能與興趣的可解釋語意媒合、排序及拒絕理由
- 缺少可培訓技能時的個人化服務前準備計畫
- 時間衝突、資格不足或資料缺漏時的安全替代方案與人工審批
- 匿名合成資料、人工審查、回饋與評估證據
- 可操作的公開 AI 對話、最終版真實聊天紀錄及 Baseline/V1/V2/V3 迭代比較

## 專案限制

- Web 為主要產品與競賽入口，App 是原生延伸，使用 Web 的共用 API。
- WAICY 2026 AI Large Language Models/LLM & AI Agent 賽道，核心聚焦可操作 AI 服務與迭代
- 強制資格與年齡/時間限制不得由 LLM 推測或放行；缺資料=待確認，不能視為合格
- 不自動代替公益組織錄取、批准改班或發出承諾，僅提供媒合與人工確認建議
- 使用未成年志工的情境需保留組織監督、同意及安全保護；非公開使用真實未成年人個資
- 正式測試前使用合成活動與虛構資料，蒐集真實資料須授權、同意與最小化
- 不對使用者聲稱媒合分數代表可量化成功機率或資質評等
- 不能編造志工資格、活動條件、研究樣本數、使用者評價或成功率
- LLM key 僅在伺服器環境變數，匿名公開 Demo 要有額度與濫用保護
- 官方提交截止美東 2026-11-29 17:00，正式 PDF 提供可操作 AI 與最終版真實對話紀錄連結

## 關注事項

- ai
- external-api
- personal-data

## 假設

- Next.js Route Handlers 負責 OpenAI proxy 與規則媒合；Expo App 經 HTTP 存取。
- 已驗證 Node.js 24.16.0、pnpm 11.16.0、Next.js16.4.6、React19.3.0、TypeScript5.9.3
- 已建立12筆匿名合成fixture，標示unreviewed，尚待人工校對；不對接即時志工平台或真正報名
- 三種主要志工角色：未成年學生、上班族技能志工、銀髮志工；公益組織管理員另為審核者
- 匿名 demo 不要求登入；互動資料以本機 session 為主，紀錄匯出須人工檢查與去識別化
- 初期採規則+結構化結果+語意訊號的可解釋排序；未驗證前不宣稱公平、客觀或已校準
- LLM主供應商已定OpenAI，預設gpt-5.4-mini、low effort，可配置gpt-5.4備援；已用自有金鑰完成 Web 的實際測試，部署資訊見 deployment.md
- 真實青年志工 30–50 位、活動 10–20 種及 >=100 對候選比對為原企劃研究目標，並非已完成資料

## 未決定事項

- 學生姓名、年齡、指導者與分工、實際受訪志工/公益組織同意與研究審查流程
- 公開部署的持久／分散式額度保護、實際帳單費用（目前只留token用量，未查帳單）
- App 商店帳號與簽章歸屬、公開隱私政策、實機與發行版本驗收
- 是否可取得公益單位書面授權之真實活動內容、年齡規範、資格與排班資料
- 評分權重及人工標準答案的共同制定與偏誤檢查
- 是否有未成年人資料使用所需家長/監護人同意及適用隱私要求
- 遠期正式媒合、報名/簽到與第三方活動平台 API 的範圍及合法性
