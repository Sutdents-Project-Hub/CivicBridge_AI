# CivicBridge AI｜競賽目標與展示策略

> WAICY 2026 AI Large Language Models Track（LLM & AI Agent）。本屆截止美東 2026/11/29 17:00，台灣 11/30 06:00。下述是交件規劃，非已提交結果。

## 作品一句話

An AI-powered volunteer advisor that combines natural-language understanding with reliable eligibility checks and explainable recommendations.

## 評審必須看見的差異

- 不只做找志工活動的搜尋頁面：要有真正可連續追問的 LLM 對話。
- 不只推薦「看似相關」活動：要能指出年齡、時段、專業證照等硬性限制。
- 不只寫三個角色的設定：三種志工使用者同題得到有依據的不同服務。
- 不只展示漂亮成功案例：要有 Baseline、真實測試、錯誤紀錄、版本改進。
- 不宣稱成功改善百分比，除非有已完成的配對實驗、分母與人工標準答案。

## 必備展示流程

1. 16 歲 Python 志工用一句話介紹自己 → LLM 提取並追問時段。
2. 讓其確認個人資訊 → 三個合成活動：週五活動被排除、週末工作坊符合、專業照護因年齡／證照被排除。
3. 開啟卡片，展示 ruleId／時間／技能與缺漏資訊，而不是只顯示一個黑箱分數。
4. 切換上班族與銀髮志工，展示因可用時間／服務需求而變化的個人化回答。
5. 展示一個真實錯誤案例與 Prompt/規則修正（如果實際已完成）。
6. 提供評審可操作網址，以及最終版真實對話的唯讀連結。

## 核心文件

- 官方評分、提交方式、時間、英文報告：waicy-rubric-and-submission.md
- 完整 Demo 與英文答辯：demo-script.md
- 真實迭代與待填證據：waicy-evidence-and-iteration.md
- 評估設計與無偏比較：evaluation-plan.md
- 待實測測試案例：test-cases.md
- 英文摘要草稿：waicy-submission-draft.en.md

## 重要揭露

合成活動不等於真實可報名活動；匿名志工測試角色不等於已招募志工。照護等持照工作不得由模型放行；未成年人使用需要組織及適當監護流程。所有未完成部分必須在簡報與 PDF 明確標成 future work。

官方與授權來源請參見 sources-and-licenses.md。

## 目前狀態（2026-11-28）

已部署英文優先的志工顧問（保留繁中），可操作 12 個合成活動與三種角色。四版 prompt 共完成 80 次真實模型呼叫，匿名公開站驗收涵蓋桌面、手機模擬與限流。英文 PDF 公開版 31 頁，含成員資料的送件版 32 頁，報名組別 High School；對話連結目前為 11/28 最終版的瀏覽器操作紀錄。參賽者本人對話、Drive 與表單尚待隊伍完成。[簡報作者交接](waicy-presentation-handoff.md) · [公開 PDF](submission/LLM_High_CivicBridgeAI.pdf)。
