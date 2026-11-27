> Historical snapshot from before real-key testing. Current results are in ../waicy-evidence-and-iteration.md. Relative links were adjusted for this archive location.

# WAICY 實測、迭代與未完成驗收

最後更新：2026-11-27。本檔只記錄實際執行；單元mock、合成規則對照、真實LLM及人類研究分開。沒有真實使用者、最終模型對話、公開URL或提交證明。

## 版本與實作

| 部分 | 狀態 | 來源 |
|---|---|---|
| M0 Next.js單一web | 本機可執行、lint/typecheck/build已通過 | web/package.json、pnpm-lock.yaml |
| M1 12合成活動與三態規則 | implemented + unit verified；活動未人工校對 | web/data、web/lib/domain、web/tests/domain.test.ts |
| M2 OpenAI顧問 | implemented + mock verified；live unavailable（無key） | web/lib/server/chat.ts、web/tests/api.test.ts |
| M3 Bento UI／三persona／結果 | implemented；瀏覽器細項見下 | web/components |
| M4 B0／V2規則對照 | 20個合成候選情境實跑；未人工獨立標註；無LLM | evidence/rule-evaluation-v2.json |
| M4 同模型B1／V1／V2／V3比較 | 尚未執行 | 不能用mock代替 |
| M5 公開Demo／最終對話／PDF／簡報／送件 | 未完成 | URL均未設定 |

實際版本：Node24.16.0、pnpm11.16.0、Next16.4.6、React19.3.0；fixture=synthetic-2026-11-27-v1、rule=rules-2026-11-27-v2、prompt=advisor-2026-11-27-v3、schema=profile-v1。Prompt以web/lib/server/chat.ts的實際instructions為準；尚無真實模型run需要登錄hash。

## 單元／API mock

`cd web && pnpm test`：**66 / 66通過，2個test files**。原始可執行測試在web/tests；覆蓋完整／部分／跨日連續時段、年齡未知、資格未查驗、偽造verified、同源、24KB限制、缺key、格式錯誤、production關閉、限額、confirmed保護、意圖與規則引用、無候選、替代與準備不能取代證照。

OpenAI以mock替代，不計為真實模型對話，不可把「66通過」寫成模型精度或人工驗收。

## 合成B0／V2規則比較

命令：`cd web && pnpm evaluate`。固定20個候選情境，設定於web/scripts/evaluate.mts，執行後保存完整profile、expected、actual、checks、分數、fixture hash、執行時間與runtime。

| 方法 | 與程式作者預設答案相符 | blocked錯放／分母 | needs_info錯放／分母 |
|---|---:|---:|---:|
| B0單純關鍵字重疊（無LLM、無硬規則） | 6/20 | 5/8 | 5/8 |
| V2三態規則（本評估沒有LLM解析） | 20/20 | 0/8 | 0/8 |

**限制：** 事先固定的針對性合成測試，非代表性／獨立保留集；標準答案未經獨立人類審查。B0刻意簡單，不能據此聲稱優於ChatGPT、模型安全率100%、真實成效提升或節省協調時間。所有活動規則尚待人工校對。這份原始紀錄的20個候選對，不可改稱100+配對或20名志工。

## 瀏覽器與視覺

使用本機Chromium／Playwright CLI驗證。三persona已實際點擊確認：

- 高中生：SYN-B程式工作坊排第一，SYN-A週五與SYN-C持照照護不在eligible。
- 上班族：SYN-D遠距翻譯與SYN-G資料整理。
- 銀髮角色：SYN-F閱讀陪伴排前，亦有週日與遠距候選；不以年齡推斷技能。

進一步桌面／手機寬度、延遲回覆、缺key、原生dialog、英文及可及性結果記錄於evidence/browser-check-v1.json（25項通過，含320/375/768/1440px）。axe-core 4.14.1掃描該375px顧問情境：0個自動違規、27項規則通過、1項自動工具無法判定的對比；已人工計算並將步驟數字調深至8.75:1，不代表完整WCAG認證。production空白顧問另測26項通過、0違規、0待判。Skip link已用Tab/Enter實測；匯出實際下載JSON且publicSharingApproved=false，重設可清除檔案／對話／結果。這是桌面瀏覽器模擬視窗，**不是實際iPhone或VoiceOver驗收**。

## 實際發現與修正

| ID | 實際問題 | 修正 | 驗證 |
|---|---|---|---|
| UI-01 | AI等待時可解鎖，舊confirmed回應可能吞掉新草稿 | 等待期間禁用修改；修改使epoch失效 | 瀏覽器延遲mock回歸，見browser-check-v1.json |
| UI-02 | 修改button與確認submit共用React位置，click中改type會觸發意外重新媒合 | edit/confirm分開key，edit明確preventDefault | 修正前捕捉到1次意外POST；修正後重測見browser-check-v1.json |

另修正320px原生time欄位的grid溢出，以及axe檢查發現聊天捲動區不可鍵盤聚焦。這些是工程錯誤與修正，不是模型實驗失敗或學生成果。依賴更新時dev HMR曾出現React模組刷新錯誤，重新載入恢復；最終production build已通過相同流程與25項瀏覽器檢查，沒有未捕捉JavaScript錯誤；缺key的503是刻意測試的預期錯誤。

## 最終模型與競賽邊界

- 真實LLM呼叫：**0**（本次無key，未新增模型費用）。
- 最終版真實聊天輪數：**0**。UI mock與示範提示均不計入。
- Final chatbot URL、公開唯讀對話URL：**未部署／未公開**。
- 真實志工訪談、獨立評審、活動人工審核：**未完成**。
- 英文PDF、簡報與正式送件：**未完成**；這次使用者要求只記錄簡報風格，原始prompt在design-system.md。
- 下一步先配置自有OpenAI key，實測三persona與拒絕／缺漏／追問，跑同模型固定對照並人工核對，再取得部署授權、公開驗收與製作提交資料。Git推送不等於部署或正式送件。

重跑瀏覽器檢查：先啟動web，再以Playwright CLI開啟本機頁面，將evidence/browser-check-source.js的函式傳給run-code。程式與通過項目均保留；其中延遲回覆明確為mock，並非模型原始紀錄。

## 英文優先補充（2026-11-27）

使用者指定英文為預設。metadata／html lang、顧問、角色prompt／檔案、活動、規則、替代與安全錯誤皆以英文為主，保留繁中切換。三種角色的英中資格、完整排序、分數與分項一致性已加入單元測試；語言不放寬必要條件。新增英文缺key／格式錯誤等測試後，現行共66項。歷史rule-evaluation-v1.json與browser-check-v1.json保留，英文更新的證據另記v2，不能覆寫成較早版本已有英文驗收。

英文預設版本已通過production build、66項unit／API mock與30項瀏覽器檢查，原始清單見[evidence/browser-check-v2.json](browser-check-v2.json)，可重跑函式在browser-check-source-v2.js。檢查包含初始html lang=en、英文示範prompt／檔案、整個英文媒合主內容無未翻譯漢字、英文API錯誤與英中窄版流程；真實LLM仍未測試。
