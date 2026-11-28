# WAICY 實測、迭代與未完成驗收

最後更新：2026-11-28。本檔為目前證據入口。所有志工與活動都是合成；AI 模擬角色測試與瀏覽器操作不代表人類志工研究。保留失敗紀錄，不把 mock、規則案例、模型對話或參與者人數混為一談。

## 現行版本與模型選擇

- 競賽 Web 實測版本為 Node 24.16.0、pnpm 11.16.0、Next.js 16.4.6、React 19.3.0。原生 App 為延伸開發，實測另列於本文末。
- prompt `advisor-2026-11-27-v5`、schema `profile-v2`、來源驗證 `evidence-2026-11-28-v4`、規則 `rules-2026-11-27-v3`、活動 `synthetic-2026-11-27-v1`。
- 主模型 `gpt-5.4-mini`、low effort；最終實測實際 snapshot 為 `gpt-5.4-mini-2026-03-17`。選用 mini 是依本作品結構化理解與受控說明的工作範圍及實際結果作工程判斷，沒有做跨模型盲測，也不聲稱最強／最便宜。
- 配置 `gpt-5.4` 備援：只在特定錯誤或模型輸出失敗多試一次，不因認證、配額或無效請求重送。本次 live 沒有觸發備援，備援流程僅以 mock 驗證。
- AI 負責欄位理解、意圖與引用；硬資格由程式判定，主要回覆文字由伺服器依模型意圖與檢查結果組合。畫面標示 AI-assisted guidance，不把全部文字說成自由生成。

## 2026-11-28 加入隊伍開發動機（簡報 31／32 頁）

- 隊伍提供[開發動機原文](motivation.zh-TW.md)並確認報名 High School 組別。第 3 頁改為依原文英譯的動機頁，原動機佐證移到第 4 頁；封面加上組別，結論頁呼應隊伍的期望，團隊頁改為八項專案工作分配。
- 版面檢查 0 項問題，逐頁看過送件版，QR code 解碼確認；沒有新增模型呼叫或實驗。

## 2026-11-28 送件版改版（簡報 30／31 頁）

- 同日後續調整：動機頁以[臺北市十二年國教資訊網](https://12basic.tp.edu.tw/category/faq/faq_01/)的服務學習採計上限（115 學年度基北區，12 分）取代美國 35.4% 調查；例題與證據說明改寫用詞。操作紀錄與逐字稿未變更，仍如實標示由程式操作；沒有新增模型呼叫。
- 在最終公開版（prompt v5、evidence v4、rules v3）重跑 [10 輪瀏覽器操作與截圖](evidence/walkthrough/README.md)，10 次 `/api/chat` 全部 HTTP 200，結果分頁為 eligible 2、needs_info 1、not eligible 9。舊紀錄封存於 [walkthrough-2026-11-27](evidence/walkthrough-2026-11-27/README.md)。本次新增 10 次模型呼叫，沒有新增實驗。
- 簡報改版：動機頁改以虛構學生情境開場；新增兩頁「四回合 prompt 迭代」（idea、prompt、result、error analysis，比照官方範例），引句與模型輸出於建置時比對原始檔，增減題數由 80 次對照結果計算（v2→v3 修好 2 壞 1；v3→v4 修好 4 壞 3；v4→v5 修好 2 壞 1）。單次呼叫，題數差異可能包含執行間變異。
- 錯誤分析加入公開站技能漏收與撤回同意兩項伺服器修正；限制頁寫明 v5 仍有 5 題未過；移除「參賽者對話待補」字樣與設計方法 credit（credit 保留於 sources-and-licenses.md）。
- 新增英文[活動目錄](evidence/catalogue.en.md)與[公開站檢查](evidence/production-acceptance/README.en.md)，PDF 改連英文文件。
- 版面檢查 0 項問題；封面、總覽與結論頁 QR code 由輸出頁面解碼確認。`pnpm test` 95/95。

## 2026-11-28 競賽補強與公開測試

- 80 次真實模型呼叫比較 v2 至 v5 在同 20 個英文合成案例的結構化輸出。全項相符依序為 12／13／14／15 題。四版均把尚未確認的監督寫成 unavailable；伺服器對這種說法保留 unknown。v5 在指定活動引用上少通過一題。完整方法、原始 JSON 與失敗見 [固定模型對照](evidence/prompt-comparison.en.md)。
- [匿名公開站驗收](evidence/production-acceptance/README.md)涵蓋桌面、手機模擬、編輯、匯出、重設、限流及安全界線。先前版本確實遺漏年齡後接的英語技能陳述；查到 guard 未接受這種句型。同一輪實驗亦定位「has withdrawn their consent」在舊 guard 未撤回同意。
- 修正兩個 evidence guard 缺陷及英／繁中證照名稱。對自述持證仍待查驗時，回覆附向主辦確認查驗方式的下一步，要求不要在聊天提供證件。維持現有版面與三態政策。95 個 domain／API／model mock 測試通過。
- [英文迭代摘要](evidence/iteration-summary.en.md)、[簡報作者交接](waicy-presentation-handoff.md)及 29／30 頁 PDF 草稿新增台灣背景、既有工具對照、prompt 實驗與待交接的參賽者對話。原有瀏覽器操作保留為工程證據。

## 2026-11-27 英文簡報與送件前檢查

- 產出 [20 頁英文 PDF](submission/LLM_High_CivicBridgeAI.pdf)；原始檔與頁面來源對照見 [design/waicy-deck](../design/waicy-deck/README.md)。版面檢查 0 項問題，另逐頁人工看圖；PDF 內 23 個不重複連結在產出當下回 HTTP 200。
- 補存 [prompt v2](evidence/live/prompt-advisor-v2.txt)（取自 commit 8fbae8d）與 [prompt v4](evidence/live/prompt-advisor-v4.txt)（取自 10 筆 provider capture 的 instructions），與既有 v3、v5 組成完整版本序列。
- `pnpm test` 同日重跑 90/90。高中生確認檔案以 rules v3 重算：eligible 2（SYN-B 40、SYN-F 0）、needs_info 1（SYN-I）、blocked 9；沒有模型呼叫。
- 公開站唯讀檢查：13:00 左右首頁、`/api/status`、`/api/opportunities` 回 200，`aiConfigured:false`、`publicAiEnabled:true`；13:22（commit f51dd79 的 Vercel 部署成功後）`aiConfigured:true`、模型 gpt-5.4-mini、prompt v5、rules v3。沒有對公開站送出聊天請求，公開站 AI 回覆仍未驗收。
- 本次沒有新增 OpenAI 呼叫，上列 57 次紀錄不變。

### 同日版面修訂（使用者回饋後）

- 使用者回饋：內文偏小、內容看起來沒有對齊。改為固定標題列、逐列對齊的比較版面、等高分隔列；最小字級 12px 提高到 14px。
- 新增第 13 頁 v3／v4 同題原文對照（直接讀 paired-v3-v4.json，gpt-4.1-mini），共 21 頁。上一條「20 頁」描述第一版。
- 沒有新增模型呼叫、實驗或數據；版面檢查 0 項問題，並逐頁看過輸出畫面。

### 同日第三版：公開站操作、對照實驗與正式用語

- **同模型對照（新實驗）：** [model-baseline.mts](../web/scripts/model-baseline.mts) 對 rules v3 的 20 題，用 gpt-5.4-mini（snapshot gpt-5.4-mini-2026-03-17、low effort）各跑 3 次，共 120 次呼叫、67,559 tokens，[原始結果](evidence/model-baseline.json)。

| 方法 | 與預期答案相符 | blocked／needs_info 被判 eligible |
|---|---:|---:|
| 關鍵字 | 6/20 | 10/16 |
| 模型，只給任務描述 | 43/60（各輪 14、15、14） | 12/48 |
| 模型＋文字版規則 | 58/60（20、19、19） | 0/48 |
| 規則引擎 | 20/20 | 0/16 |

  只給任務描述時，EV-04（時段不明）、EV-15（無法前往）、EV-17（未查驗證照）3/3 判為 eligible。附規則版只錯 EV-18（缺證照應為待確認，2/3 判 blocked）。限制：預期答案由開發階段設定、未獨立審核；文字版規則由規則引擎改寫；題數小，不能外推。
- **公開站操作紀錄：** 10 輪對話與 18 張高解析截圖，由瀏覽器程式操作，見 [walkthrough](evidence/walkthrough/README.md)。
- **簡報：** 新增五步使用者操作、「為什麼不直接問模型」，原 v3／v4 長度圖併入前後對照頁，共 24 頁；用語改為正式用詞，限制頁保留示範活動目錄、尚未與志工或單位試行等範圍說明。
- **使用者指示：** 提交 PDF 不放 AI 代理操作或 AI 協作的說明，使用者表示會另寫文件說明。本紀錄、操作紀錄與對話原文維持如實描述。AI 工程助理（OpenAI Codex、Anthropic Claude）參與了程式、測試、實驗、截圖、簡報撰寫與排版。
- **尚未取代的缺口：** WAICY 要求參賽者本人與最終版助理的對話；目前簡報連到的是上述自動化紀錄。

### 同日第四版：隊伍資料與全面改版

- 使用者提供隊名、兩位成員的英文姓名、年級與個人照，要求團隊分工依專案妥善分配、照片裁成一致大小，並指示隊號、學校、Email 不放進簡報。個資與照片只放在 Git 忽略的本機檔案與 Desktop 送件版。
- 團隊頁的角色與負責項目由 AI 工程助理依使用者授權分配，內容是簡報、Demo 與問答的分工，不是已完成工作的作者聲明；需學生確認。
- 新增：一頁總覽（QR 與跳頁）、活動目錄與七種硬性檢查、系統 prompt 引句與第 1 輪結構化結果、團隊頁；全部頁面加頁碼。
- 修改：個人化頁改以可參加活動數為主數字；對話頁改列 10 輪摘要；限制頁加上措辭誤讀與偏見；未來頁加上成效衡量方式；描述執行測試的第一人稱標題改為中性寫法。
- 更正：原簡報有兩處寫成模型提出追問。實際上模型只回傳要追問的欄位，回覆與問題由伺服器以固定文字組成。
- 沒有新增模型呼叫或實驗數據。版面檢查 0 項問題，送件版 PDF 逐頁看過，QR code 由輸出頁面解碼確認。

## 可直接用於 PDF 的資料

- [真實操作截圖與英文圖說](evidence/screenshots/README.md)
- [最終 12 輪英文原文](evidence/final-chat.en.md) / [完整 HTTP request、response、metadata](evidence/live/final-conversation.json)
- [三種角色真實操作](evidence/live/persona-conversations.json)
- [相同模型 V3/V4 配對](evidence/live/paired-v3-v4.json) / [比較摘要](evidence/paired-comparison.en.md)
- [完整來源清單與呼叫計數](evidence/live/manifest.json)
- [目前就緒度及 rubric 自評](waicy-readiness-review.md)

## 開發與實驗時間線

| 階段 | 實際做了什麼／問題 | 修正與重測證據 |
|---|---|---|
| 初始化 d455879 | 文件、需求、限制與研究計畫 | Git 歷史；研究目標沒有改寫成成果 |
| 首版 8fbae8d／c6382ba | 建立產品、規則、Bento、英文預設；66項mock/unit；20個合成規則案例與30項瀏覽器檢查 | [無key時的完整工程紀錄](evidence/implementation-checkpoint-before-live.md)、rule-evaluation-v1/v2、browser-check-v1/v2 |
| 首次連線 | gpt-4.1-mini HTTP200；回覆過長、重複列缺漏資訊 | [原始連線](evidence/live/connectivity-initial.json)、[當時完整prompt](evidence/live/prompt-advisor-v3.txt) |
| 初次模擬角色測試 | 六個真實chat呼叫：成人仍被問監護、資料已齊卻重問時段、複合翻譯技能與興趣／能力混淆；個別care absence漏判 | [初測raw](evidence/user-testing-initial.json)、[逐案預期與觀察](evidence/user-testing-review.md) |
| 獨立程式檢查 | 六個受控provider stub重現：任意引用可更動硬條件、交通確認套用所有城市、無關追問與替代條件篩選 | [檢查者報告](evidence/inspector-review.md)；這些是mock，不計live呼叫 |
| V4候選 | 最新原文硬條件門檻、城市交通、短回覆與相關追問；成人不問監護 | 同gpt-4.1-mini、相同六個輸入，凍結c6382ba vs V4，12次實呼叫：[配對raw](evidence/live/paired-v3-v4.json)。不是最終V5對照 |
| V5安全補強 | 不確定／撤回／假設不當成硬事實；撤回交通或監護、remote/Sunday篩選；個人化練習與資格界線 | [複測raw](evidence/user-testing-final.json)及[報告](evidence/user-testing-final-review.md)。該六次複測前四次V4、後兩次V5，保留實際版本，沒有包裝成固定實驗 |
| 第一次12輪畫面實測 | 真正操作檔案、解釋、拒絕豁免、準備、改時段；發現全部blocked仍停空的needs_info分頁 | [舊12輪raw](evidence/live/conversation-before-final-skill-guard.json)；自動選有結果分頁，再於最終12輪實測全部12項blocked會直接顯示 |
| 三角色畫面補測 | 模型已正確抽取My skills are，但server能力句門檻漏掉skills are，skills變空，翻譯分數變0 | [失敗raw](evidence/live/persona-before-final-skill-guard.json)，provider原始output保留在live/provider/；屬server guard缺陷，不是模型抽取失敗 |
| evidence-v3最終修正 | 接受明確skills are，拒絕否定能力句；顯示逐項缺資格／監護拒絕；失敗重試不重複加入user訊息；新橋梁icon與確認後摘要；手機重點磚改上下排列，避免過窄文字欄 | 加入正向／否定回歸，90/90通過。相同professional輸入實呼叫後保留English/Translation/Project planning，SYN-D排SYN-G之前；最終12輪整段重跑且全部HTTP200 |

日期都為2026-11-27；逐輪UTC時間、原文、模型metadata與token用量在raw。Codex子代理是工程協作者，不是人類參與者或獨立領域專家。初測／配對的某些錯誤未在每次重跑都出現，不能宣稱確定性模型缺陷。

另有[獨立模型相容性probe](evidence/live/model-probe.json)：確認gpt-5.4-mini low可用及結構化輸出。其簡略needsExactDate欄位與模糊週末情境不符，沒有使用本產品domain policy，不能作為正確性結果；保留原始輸出。這也說明只測連線不等於服務語意驗收。

## 同模型比較能支持什麼

V3與V4使用相同gpt-4.1-mini、同六個保存的輸入、固定合成資料；V3原始碼與依賴來自c6382ba。V4是中途候選，當時未另建完整commit；prompt與實際raw保留，但不能只靠runner精確重建當時全部程式。每個版本每題只跑一次，無統計顯著性或獨立人工gold label。

可觀察到的改進：成人兩題不再出現監護問題；翻譯複合技能更可用；已確認檔案仍鎖定，操作提示更接近實際按鈕；六題文字均縮短。這不證明比通用ChatGPT更好，也不證明更快。初測中care absence和reading skill問題，在這次V3配對未重現，仍保留原始失敗。

## 規則與品質驗證

- `pnpm test`：90/90，3個檔案；包含domain、API與model mock。不是模型準確率。
- `pnpm lint`、`pnpm typecheck`、`pnpm build`：通過；詳見[工程驗證記錄](evidence/final-verification.json)。
- [B0/V3規則raw](evidence/rule-evaluation-v3.json)：20個固定合成候選對，B0與作者預設答案相符6/20，規則20/20；blocked錯放5/8→0/8、needs_info錯放5/8→0/8。沒有LLM、獨立標註或代表性保留集，不能稱為真人準確率或零風險。
- [production瀏覽器回歸](evidence/browser-check-v3.json)與[可重跑source](evidence/browser-check-source-v3.js)：真實UI操作；錯誤／延遲回覆兩次明確mock，沒有拿來作模型截圖。320/375/768/1440px是桌面Chromium視窗模擬，非實機iPhone或螢幕閱讀器驗收。
- axe自動掃描只涵蓋所列狀態，零違規不表示完整WCAG認證。

## 誠實保留的限制

- 自由措辭的軟偏好仍可能無法對上有限詞彙別名，低偏好指數不代表不適任。沒有embedding、經校準成功率或推薦品質盲測；可在確認前手動更正。
- 最新原文的硬條件解析保守，未支援句型應保留unknown並讓本人核對；只支援Asia/Taipei，沒有推算模糊週末日期或通勤路線。
- 活動均synthetic/unreviewed；沒有真實訪談、組織資格查驗、報名、錄取、聯繫或服務成效。
- provider capture僅本機明確開啟，用於合成資料；正式環境停用。store:false不承諾零供應商保留，沒有查核實際帳單。
- 公開網站 AI 對話驗收、活動人工校對、獨立使用者驗證、學生實際分工、學生本人執行的對話紀錄與送件仍未完成。GitHub push不等於部署驗收或競賽接受。

## 原生 App 本機驗證

2026-11-28 在 `feat/native-app` 以合成資料驗證，供本機 App 開發交接。

- Web 的 `pnpm lint`、`pnpm typecheck`、`pnpm test`（96 項）與 `pnpm build` 通過。Playwright 從 `http://localhost:3014` 載入高中生並確認檔案，顯示 2 筆符合、1 筆待補資料、9 筆不符合。
- App 的 frozen install、`pnpm typecheck`、`pnpm test`（2 項，涵蓋繁中 UTF-8 請求上限）、Expo 相容檢查及 Expo Doctor（20 項）通過；`pnpm build` 成功匯出 iOS 與 Android JavaScript 套件。
- iPhone 17／iOS 26.4 在 Expo Go 跑通同一高中生案例、條件理由、繁中切換、監護欄位修改後清除舊結果。AI 無金鑰時仍能媒合。另用本機 OpenAI 協定替身確認傳送前同意、回覆及原文引用，無使用付費模型。
- Android API 36 在 Expo Go 啟動並顯示原生顧問與從同一 API 取得的虛構角色，完成啟動冒煙檢查。Android 全流程、兩端實體手機、正式 AI 連線、簽署建置與商店審查待驗證。
