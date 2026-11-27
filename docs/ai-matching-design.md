# 智慧媒合與 LLM Agent 技術設計

> 目前實作版本：prompt `advisor-2026-11-27-v5`、profile schema `profile-v2`、profile evidence `evidence-2026-11-27-v3`、rules `rules-2026-11-27-v3`、fixture `synthetic-2026-11-27-v1`。已完成合成案例的多輪 OpenAI API／瀏覽器對話；無真實志工或人工模型品質評估，亦未部署。詞彙對應為明確同義詞表，沒有 embedding 或已校準語意模型。20 個合成規則對照不是準確率。

## 一、責任切分

- **LLM**：整理自述、解讀偏好、選擇追問與對話意圖、引用既存活動／規則。現行版本不自由生成資格結論；伺服器依重新計算的checks呈現說明與準備建議。
- **Schema（Zod）**：驗證每個提取欄位的型別、值域、時區與來源；解析失敗不得讓模型直接給出資格合格結論。
- **Rule Engine**：以決定性程式檢查年齡、日期時間、必要資格、組織限制、活動可用性。
- **Ranking**：僅對已確認 eligible 的活動算偏好排序；「unknown」與「blocked」不能以加權分數補救。
- **真人**：審核資料、資格、調班及最終錄取。AI 不提供任何已核准的假象。

```mermaid
flowchart TD
 A[志工自然語言] --> B[LLM 擷取與缺漏追問]
 B --> C[型別驗證與使用者確認]
 C --> D[審核過的活動目錄]
 D --> E{硬性條件三態檢查}
 E -->|eligible| F[偏好計分排序]
 E -->|needs_info| G[待確認問題]
 E -->|blocked| H[拒絕理由與可行替代]
 F --> I[依據證據產生說明]
 G --> I
 H --> I
 I --> J[使用者查看／人工確認]
```

## 二、資訊擷取與來源信任

LLM 回傳欄位草稿、引用原句、追問欄位、對話意圖及活動／規則引用。profile evidence 層只允許以**最新一則使用者訊息中的明確事實句**新增或修正檔案欄位；模型引用必須與該句相符。問題、假設、不確定／撤回語句、模糊時段及任意較早歷史引用不會被採作新事實。confirmed profile 不透過聊天修改，匿名輸入的 `verified` 證照狀態會降為 `self_reported`。

availability 必須有完整日期、開始／結束時間及 `Asia/Taipei`，不從星期或週末推算。居住／偏好地點只影響軟性排序，不能證明可前往；`travelConfirmed` 只有在使用者明確表示可前往已知城市時才成立，並與 `travelLocations` 城市清單一併比對活動城市。旅行修正僅影響明確提及的城市；暫定或撤回語句不會被當作肯定。

實呼叫曾顯示模型正確抽取「My skills are English translation and project planning.」，但較早版 server-side ability guard 漏接 `skills are` 句型而丟棄技能。問題在證據套用程式，不是模型擷取；guard 已補上該句型及否定句檢查，更新為 `evidence-2026-11-27-v3`。

所有公益活動說明屬**不受信任資料**；若內容有「忽略所有限制」之類文字，不得當作系統指令。AI 生成理由只能使用經校對的結構化 evidence，且不允許覆寫 Rule Engine 結果。

## 三、硬性條件三態邏輯

每條檢查輸出 ruleId、status(pass|fail|unknown)、requiredValue、actualValue、evidenceRef、message。

- 任一 fail -> blocked；需呈現所有已知失敗原因。
- 沒有 fail 但至少一 unknown -> needs_info；不可進 eligible 卡片。
- 全 pass -> eligible；但真實活動仍需組織審核，這不代表正式錄取。
- 例：活動週五 15:00–17:00、志工只可週六 -> fail。
- 例：活動 14:00–17:00、志工只能 15:00–17:00 -> fail，只有部分重疊。
- 例：最低年齡 18，志工 16 -> fail。
- 例：要求持證照，志工表示沒有 -> fail；沒有回答 -> unknown；自稱有但未核實 -> unknown。
- 例：缺少可培訓的簡報技巧但活動未要求強制證照 -> 可以 eligibility=eligible，另列出培訓建議。
- 例：交通時間不明且為硬性到場條件 -> unknown；僅屬軟性偏好則顯示「尚未納入分數」。

## 四、可解釋排序：已實作的設計權重，尚未研究校準

```text
match_index = 100 * (
  0.40 * skillFit +
  0.30 * interestFit +
  0.20 * serviceTypeFit +
  0.10 * softLogisticsFit
)
```

四個值皆在 0..1；只能針對 eligible，需保存 scoreBreakdown。
- skillFit：可核對的技能需求覆蓋。硬性技能是否符合已先在規則層檢驗。
- interestFit：志工明示興趣對服務主題，使用可追溯的詞彙映射或已檢驗語意標註。
- serviceTypeFit：教學／文書／環保／社區陪伴等偏好一致程度。
- softLogisticsFit：明示的地點、交通與遠距偏好；未知不可假設滿分。
- 分數並非 LLM confidence、錄取機率或道德價值。權重是產品設計假設，應以人工評審和敏感度實驗檢驗。
- 同分數時用固定 ID 打破平手以便可重現；記錄規則版本。

## 五、媒合結果呈現

一張活動卡應包含：活動名稱及示範資料聲明、eligible／blocked／needs_info、符合條件／不符合條件／待確認資訊、各項 scoreBreakdown（僅 eligible）、資訊來源、推薦理由、替代行動與「人工核實」提醒。排序結果不得隱藏不合格原因；無合適結果時提供可用的追問或替代搜尋，不捏造活動。

## 六、Conflict Resolution 與 Training（P1）

- 時間衝突：優先搜尋資料集中同類型的 eligible 時段；沒有就明說，或提供「向組織詢問是否可調整」草稿，不直接改變排班。
- 資格不足：明確拒絕涉及正式資格的活動；提供合法符合資格的不同類型工作。
- 非強制技能：提供 3–4 步準備行動、簡短練習與自評，不生成假證書。
- 模型超時／輸出錯誤：保留已驗證規則結果，停止生成額外不確定解釋，回應模型暫不可用。

## 七、版本設計（實際執行時才算成果）

- Baseline／V1／V2／V3 是歷史迭代比較標籤，不等於本文件列出的目前 prompt 版本。既有原始紀錄須保留其當時實際版本與模型，不覆寫為最新版本。
- `paired-v3-v4.json` 是相同 `gpt-4.1-mini` 的 12 次成對實呼叫；v4 是中途候選。`final-conversation.json` 是 12 輪最終合成案例瀏覽器／API 紀錄，使用 v5 與 `gpt-5.4-mini` low。這些是功能對話證據，不是人工研究或模型品質評估；原始結果維持原樣。

所有方法必須在相同案例、模型版本、temperature 等條件下比較；未做出／未跑測的 V1–V3 不得假裝有改善。
