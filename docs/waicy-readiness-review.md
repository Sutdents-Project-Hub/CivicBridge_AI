# WAICY 參賽就緒度與內部自評

2026-11-27。依[官方LLM rubric](https://www.waicy.org/rubrics/)與目前可檢查的專案證據評估；這是工程自評，不是官方評分或得名保證。

| 評分項目 | 配分 | 目前自評 | 證據與扣分理由 |
|---|---:|---:|---|
| Specific AI Service | 25 | 22 | 三種角色、真實API、明確LLM／規則分工及12輪紀錄；公開入口未驗收，軟偏好措辭仍有限 |
| Iterative Development | 25 | 22 | 真實失敗、完整prompt/hash、同模型六題配對、版本化raw與修正回歸；不是多次盲測，無獨立gold label |
| Motivation & Problem Statement | 10 | 7 | 問題與流程具體，補NCVO原始背景；尚缺台灣公益單位／使用者同意訪談 |
| Limitations & Considerations | 10 | 9 | 未成年、資格unknown、撤回、隱私、人工決策與濫用限制均有設計及測試；正式跨instance保護待部署 |
| Future Development & Clear Reference | 10 | 8 | 授權活動、人工查驗、語意詞彙改進、研究與公開驗收有順序及來源；尚未與實務組織共同驗證 |
| Presentation and Communication | 10 | 未評 | 已有英文簡報 PDF（送件版 28 頁）；未觀察學生實際口說與 Q&A，無法評分 |
| Originality & Creativity | 10 | 7 | 把完整時段、城市交通、可稽核硬限制、技能準備串成志工決策流程；規則守門本身不是全新研究方法 |

**可評部分75/90；總分暫不推算。** 最後10分取決於實際展示與答辯。最有價值的收尾工作是公開操作驗收與清楚解釋真實迭代，而不是再堆功能。

### 2026-11-28 補強前的送件版重評

重新讀取官方 rubric 頁與 2026-10-07 版 Guidebook，並逐頁檢查 28 頁送件版。以下是撰寫方的估計，不是官方評分或得名預測。

| 評分項目 | 配分 | 估計 | 主要缺口 |
|---|---:|---:|---|
| Specific AI Service | 25 | 21–23 | 回覆為伺服器固定句型，評審自由提問時可能覺得制式 |
| Iterative Development | 25 | 17–20 | 沒有同一測試集跨 prompt 版本的成績；v3／v4 對照同時含程式變更；完整紀錄為中文；迭代集中在同一天 |
| Motivation & Problem Statement | 10 | 6–7 | 只有國外調查，缺參賽者自己的動機 |
| Limitations & Considerations | 10 | 8–9 | 尚未與志工或單位試行 |
| Future Development & Clear Reference | 10 | 8 | 規劃具體，新意有限 |
| Originality & Creativity | 10 | 6–7 | 沒有清楚區分本專案內容與第三方元件、現有做法 |
| Presentation and Communication | 10 | 未評 | 未觀察口說與問答 |

送件前必要條件仍缺：參賽者本人與最終版助理至少 10 則訊息的對話紀錄。本次同時更正第 19 頁標題（v3 到 v4 是 prompt 與伺服器程式一起改變，回覆文字由伺服器組成）及第 10 頁一處措辭。

## 2026-11-28 補強後的證據

| 項目 | 現在可查核 | 仍待完成 |
|---|---|---|
| 服務明確性 | 公開桌面及手機模擬操作，能確認、編輯、匯出，並查看資格與下一步 | 參賽者本人對話與實機試用 |
| 迭代 | 同題四版各 20 次，整題相符 12／13／14／15；英文整理保留錯誤，修正伺服器漏收技能與未處理明確撤回同意 | 獨立標註、保留集與多次重複 |
| 動機 | 台灣衛福部行政統計與英、美一手背景 | 參賽者的真實動機 |
| 限制與未來 | 公開限流、瀏覽器結果、未成年保護及組織試行的評量方式 | 真實資料與組織試行需先取得同意 |
| 原創性 | 與新北平台公開功能逐項對照，分清 OpenAI／框架與專案貢獻 | 沒有和其他平台的實際成效比較 |
| 簡報與問答 | 29／30 頁 PDF、英文 3／3／4 提詞與問題 | 學生自己排練與確認分工 |

證據見 [簡報作者交接](waicy-presentation-handoff.md)、[英文迭代](evidence/iteration-summary.en.md)、[公開站驗收](evidence/production-acceptance/README.md)。最終分數與名次由評審決定。

### 2026-11-28 送件版改版後估計

撰寫方估計，不是官方評分或得名預測。

| 評分項目 | 配分 | 估計 | 主要缺口 |
|---|---:|---:|---|
| Specific AI Service | 25 | 21–23 | 回覆為固定句型 |
| Iterative Development | 25 | 20–22 | 單次呼叫、開發者自訂預期答案、迭代集中兩天 |
| Motivation & Problem Statement | 10 | 7–8 | 缺參賽者本人的動機 |
| Limitations & Considerations | 10 | 8–9 | 尚未試行 |
| Future Development & Clear Reference | 10 | 8–9 | 規劃尚未驗證 |
| Originality & Creativity | 10 | 7–8 | 沒有與其他平台的成效比較 |
| Presentation and Communication | 10 | 未評 | 未觀察口說與問答 |

送件必要條件仍缺參賽者本人的對話紀錄。

2026-11-28 稍後加入隊伍提供的開發動機（第 3 頁），Motivation 估計調整為 8–9 分；其餘估計不變。

## 報名前優先完成

1. 參賽者本人在最終公開版完成對話，去識別化後分享給評審，更新桌面 PDF 的 Chat history 連結。[交接步驟](evidence/walkthrough/README.md)。
2. 確認參賽者實際的動機、分工與 AI 協助範圍，並核對組別、聯絡資料及組織者。志工或公益單位的試行結果如實保留。
3. 依 [正式表單](https://www.waicy.org/2026-submission/)檢查 Drive 檔名與分享權限。以未登入視窗打開 PDF、公開站及參賽者逐字稿後，由隊伍正式送件。

## 賽後改善順序

先取得活動與研究同意，與組織共同校對規則；再建立獨立保留集，測試詞彙覆蓋、推薦理由及人工確認成本。確認需求後才擴充組織登入、可信證照查驗與服務後回饋；不在未授權情況接入真實未成年人或自動報名。
