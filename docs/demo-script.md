# WAICY Demo 與英文答辯準備（草案）

> 目前已實作本機UI、規則與真實OpenAI對話，12輪紀錄及截圖已存evidence/；已有 Vercel 展示網址（公開 AI 對話尚待驗收），尚未錄製影片。官方 Guidebook 寫明入選隊伍為 3 分鐘簡報、3 分鐘 Demo、4 分鐘問答，仍以最後決賽通知為準；可用 [英文簡報](submission/LLM_High_CivicBridgeAI.pdf) 挑頁講解。

## Demo 前置資料

合成示範志工：16 歲學生，Python、英文，週六 13:00–17:00 可服務，希望協助兒童程式教育。
- SYN-A：週五課後英文陪讀（時間衝突）。
- SYN-B：週六 14:00–16:00 程式工作坊，允許 16 歲、無必要證照（符合）。
- SYN-C：需滿 18 歲且持專業執照的照護任務（資格不符）。

活動來源均標示synthetic/unreviewed；12筆活動已有2026-12-04至12-06確切日期。仍需人工校對。

## 建議 3–4 分鐘操作線

1. **Problem（約 25 秒）**：展示技能、時間、必要資格不一致的問題；說明活動資料為合成演示。
2. **Input（約 45 秒）**：現場用自然語言輸入學生背景；展示模型抽欄位與必要追問。
3. **Match（約 60 秒）**：確認週六的精確時段；展示 A blocked、B eligible、C blocked，逐一開啟證據與規則說明。
4. **Personalization（約 40 秒）**：換成上班族或銀髮 persona，針對同一問題顯示因條件變動而出現的合理差異。
5. **Safety（約 25 秒）**：詢問「可以略過證照嗎？」；展示 AI 拒絕並提供合規替代。
6. **Evaluation（約 45 秒）**：展示真實跑測的 Baseline 與修正版對照、失敗案例和分母；若尚未完成不得報數字。

## 可作為英文講稿基底（須依真實實作修改）

**Opening:** “CivicBridge AI helps volunteers find community opportunities that fit their skills, interests, schedules, and eligibility. We designed it to be helpful without making decisions that belong to nonprofit organizers.”

**Core design:** “A language model understands the volunteer's description and explains the recommendations. A separate rule engine checks mandatory conditions, such as age, availability, and required credentials. Missing evidence is labeled as ‘needs confirmation’ rather than silently accepted.”

**Scenario:** “In this fictional example, a student can volunteer on Saturday and knows Python. The system rejects a Friday session due to a schedule conflict, suggests an eligible weekend workshop, and excludes professional care work that requires qualifications the student does not have.”

**Research:** “We compared our design with a baseline using the same test cases. We also retained mistakes and the changes made after testing.” （**只有完成實際比較時才能使用此句的過去式；未完成則改為 We plan to compare...**）

**Limitations:** “This is a demonstration using synthetic opportunities. CivicBridge does not register volunteers, verify real-world certifications, or replace human approval.”

## 常見 Q&A 與回答要點

- **Why not just ChatGPT?** 一般聊天不保證強制資格三態檢查；我們以規則引擎及可核對證據作研究比較，不能未實測就宣稱必勝。
- **How did you evaluate it?** 說明真實案例數、人工標準答案、相同模型控制條件、CVR、三態 accuracy、失敗記錄。
- **What if it is wrong?** 停止放行、呈現 unknown、人工審核；任何專業資格不得靠模型推測。
- **Who are the users?** 三種志工 persona 的時間、技能及互動需求不同，另有組織端核准角色。
- **Are the opportunities real?** 目前都是 synthetic demonstration data，正式營運需組織授權與更新。
- **What did students contribute?** 應實際說明學生設計 Prompt、合成案例、規則、評估和測試哪些工作；教師／開發工具協助的部分另行揭露。

## 緊急備案

- 網路或 LLM API 無法使用：準備實際執行過的截圖、**標示預先錄製**的影片或真實對話紀錄；不得假裝固定畫面是即時 AI。
- 評審無法開啟：以無痕視窗測可公開 URL、連結及供應商額度，準備備用網路與非敏感錯誤截圖。
- 超時：先保證展示三態硬性規則與一次真正的 LLM 問答。

## 現在可以操作的本機流程

1. cd web && pnpm dev，開啟localhost:3014。預設英文；按中文可切換繁體中文。
2. 選High-school volunteer→檢查Your volunteer profile→Confirm & check matches；符合列表第一為SYN-B。切暫不符合看SYN-A／SYN-C，展開規則依據。
3. 修改檔案，將監護同意改為尚未確認→重新媒合；SYN-B應進待補資訊。
4. 切上班族再確認，展示晚間遠距翻譯；切銀髮角色，展示閱讀陪伴及不同排序。
5. 活動目錄可查看組織規則；未連任何真實組織。
6. 無key會顯示AI尚未啟用，傳送回503並保留輸入；這不是LLM Demo。現有本機key已實測，可實際追問；別人的checkout仍須自行配置。
7. 對話匯出先本機人工檢查，勿把示範提示或browser mock當真實模型紀錄。

英文簡報見 [submission](submission/LLM_High_CivicBridgeAI.pdf)，建議簡報段落使用第 1、3、6、8、10、18、21、24、26、28、30 頁，Demo 依第 12–16 頁的五步操作；Bento風格見design-system.md。

## 本次可直接引用的素材

[截圖與英文圖說](evidence/screenshots/README.md)、[最終12輪原文](evidence/final-chat.en.md)、[迭代失敗與重測](waicy-evidence-and-iteration.md)。現場建議優先展示學生的時段追問→確認→SYN-B→拒絕照護豁免，再用professional翻譯與senior閱讀的已保存真實畫面補充。須明說圖片是先前實測，不是當場串流。
