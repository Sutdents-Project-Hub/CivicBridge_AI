# WAICY 參賽就緒度與內部自評

2026-11-27。依[官方LLM rubric](https://www.waicy.org/rubrics/)與目前可檢查的專案證據評估；這是工程自評，不是官方評分或得名保證。

| 評分項目 | 配分 | 目前自評 | 證據與扣分理由 |
|---|---:|---:|---|
| Specific AI Service | 25 | 22 | 三種角色、真實API、明確LLM／規則分工及12輪紀錄；公開入口未驗收，軟偏好措辭仍有限 |
| Iterative Development | 25 | 22 | 真實失敗、完整prompt/hash、同模型六題配對、版本化raw與修正回歸；不是多次盲測，無獨立gold label |
| Motivation & Problem Statement | 10 | 7 | 問題與流程具體，補NCVO原始背景；尚缺台灣公益單位／使用者同意訪談 |
| Limitations & Considerations | 10 | 9 | 未成年、資格unknown、撤回、隱私、人工決策與濫用限制均有設計及測試；正式跨instance保護待部署 |
| Future Development & Clear Reference | 10 | 8 | 授權活動、人工查驗、語意詞彙改進、研究與公開驗收有順序及來源；尚未與實務組織共同驗證 |
| Presentation and Communication | 10 | 未評 | 已有 20 頁英文簡報 PDF；未觀察學生實際口說與 Q&A，無法評分 |
| Originality & Creativity | 10 | 7 | 把完整時段、城市交通、可稽核硬限制、技能準備串成志工決策流程；規則守門本身不是全新研究方法 |

**可評部分75/90；總分暫不推算。** 最後10分取決於實際展示與答辯。最有價值的收尾工作是公開操作驗收與清楚解釋真實迭代，而不是再堆功能。

## 報名前優先完成

1. 在 Vercel 設定專用 OpenAI 金鑰並重新部署，再以非開發者／無痕視窗測完整AI、額度及手機流程。已有[公開網址](https://civicbridge-volunteer.vercel.app)，但 AI 尚未通過公開驗收。
2. 請老師或公益工作者實際核對合成規則與至少六個固定案例，留下日期、角色、不同意之處與修改；尚未取得就明說，不補造簽名或樣本數。
3. 由學生確認自己的實際貢獻、引用與AI協助範圍，能解釋為何unknown不放行，以及模型理解錯誤和server guard錯誤的差別。
4. [英文簡報 PDF](submission/LLM_High_CivicBridgeAI.pdf) 已產出並連到公開的[對話紀錄](evidence/final-chat.en.md)。仍需：學生通讀並能解釋每一頁、補團隊資料、由學生本人在公開網站重做至少 10 輪對話。使用者負責正式提交；本次未送件。

**2026-11-27 公開站狀態：** `/api/status` 回報 `aiConfigured: false`。評審目前無法與公開網站的 AI 對話，這是送件前第一優先。
5. 依[官方提交頁](https://www.waicy.org/2026-submission/)再核對欄位、截止及共享權限，保留正式成功回條。

## 賽後改善順序

先取得活動與研究同意，與組織共同校對規則；再建立獨立保留集，測試詞彙覆蓋、推薦理由及人工確認成本。確認需求後才擴充組織登入、可信證照查驗與服務後回饋；不在未授權情況接入真實未成年人或自動報名。
