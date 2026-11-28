# CivicBridge AI｜英文簡報作者交接

> 核對日期：2026-11-28。分類：已核准的競賽內容補強／證據釐清。本文供改寫 PDF、講稿與學生交接；不代表完成送件、真人研究或公益組織驗收。個人故事、姓名、照片與聯絡資料不在本文件。

> 2026-11-28 本文內容已套用到簡報（公開版 31 頁、送件版 32 頁；動機頁以[隊伍原文](motivation.zh-TW.md)為準）；現行頁面對照見 [design/waicy-deck](../design/waicy-deck/README.md)。

## 1. 簡報主張與證據邊界

**主線：幫志工看懂「能否參與、缺什麼、下一步做什麼」，把理解、條件驗證與組織決策分開。** 保留 [Bento 版型規範](../design/waicy-deck/README.md)，新內容依主題插入，不沿用舊頁碼；修訂前公開版 27 頁、送件版 28 頁只是歷史版本。

可直接使用的英文定位：

> CivicBridge AI helps volunteers understand which opportunities fit their stated circumstances, what information is missing, and how to prepare. AI interprets the request. Rules check mandatory conditions. People verify and decide.

- **已實作**：單一 Next.js 網站；合成活動；自然語言自述擷取、引文支持與確認；三態規則；僅對 eligible 排序；可檢查原因；準備建議與組織規則目錄。
- **v5 正確說法**：模型輸出資料草稿、追問欄位、意圖、活動／規則 ID；伺服器重算條件，並以固定文字組成可見回覆與問題。不可寫「模型自由生成解釋、問題或培訓課程」；目前沒有 embedding、RAG、模型訓練或自動執行報名工具。來源：[chat.ts](../web/lib/server/chat.ts)、[matching.ts](../web/lib/domain/matching.ts)。
- **證據不是成效**：合成案例、mock、實際模型呼叫、瀏覽器自動操作及學生本人操作須分別標示。沒有已觀察的人類使用者研究、組織試行、成功錄取或服務成效。
- **簡報對話素材**：六輪公開站英文問答、可直接引用的摘錄、口頭說明及備用問答。[簡報對話素材](evidence/conversation-presentation-kit.md)。
- **數字更新入口**：[prompt-comparison.en.md](evidence/prompt-comparison.en.md)（四版各 20 題、80 次實呼叫）、[production-acceptance/README.md](evidence/production-acceptance/README.md)（公開站匿名驗收與限制）。各項結果的分母與原始紀錄見兩份文件。舊比較見 [model-baseline.json](evidence/model-baseline.json) 與 [paired-comparison.en.md](evidence/paired-comparison.en.md)，V3/V4 不等於最終 V5 對照。

## 2. 問題背景：台灣脈絡＋外部障礙研究

以下來源於核對日均讀到官方原文。這些支持**待驗證的設計假設**，不是本團隊訪談結果，也不能直接當成台灣媒合失敗率。

| 外部證據與可用英文 | 可以支持／不可推論 |
|---|---|
| 衛福部 2026-11-25 新聞：2025 年底全國 1,164,629 名志工、約 20,000 團隊、110.27 million 服務小時。[原文](https://www.mohw.gov.tw/cp-7405-88608-1.html) | 台灣已有大規模志願服務生態；屬行政統計。不是人口參與率、招募缺口或獨立人數抽樣調查，不能與其他年度不同口徑表格直接作趨勢。 |
| “Taiwan reported over 1.16 million volunteers at the end of 2025.” | 頁腳寫 MOHW, 2026；避免宣稱這些人都是潛在客戶。 |
| NCVO 2023：英國大不列顛近一年未服務、但曾探詢服務機會者，未繼續原因為所需時間過多 21%、不符興趣／技能／經驗 14%、彈性不足 14%。[原始研究 §7](https://www.ncvo.org.uk/news-and-insights/news-index/time-well-spent-2023/volunteering-barriers-enablers/) | 時間與適配值得設計；百分比只屬該子群，不是全體志工或台灣樣本。不可把全研究 7,006 人當成該子群分母。 |
| “Time, fit and flexibility can prevent an enquiry from becoming participation.” | 標明 Great Britain, NCVO 2023；這是背景研究，沒有證明本產品能消除障礙。 |
| 衛福部 2025-03-23 高齡服務再設計方案，鼓勵依身心特性與需求調整服務內容、管理及流程。[原文](https://www.mohw.gov.tw/cp-7180-81978-1.html) | 支持需求應個別核對。政策倡議不是成效研究，也不能據年齡假設能力、疾病或數位落差。 |

**研究問題英文：**

> Can a conversational advisor make missing requirements and practical next steps clearer, while keeping eligibility checks auditable and organizers in control?

**動機英文草稿（設計觀察，不冒充個人經歷）：**

> Public volunteer portals already help people discover opportunities. Reviewing their listings raised a design question: how can someone connect their own skills and available time to every requirement, understand what is still unknown, and prepare for a suitable task? External research also points to time, fit and flexibility as barriers. CivicBridge AI explores this gap with conversational intake, explicit checks and human review. Its real-world usefulness still needs testing with volunteers and organizers.

學生若要加第一人稱故事，另補一至兩句真實經歷、發生情境與因此形成的設計選擇；沒有經歷便保留上述設計動機，不能編造受訪者或感人故事。

## 3. 原創性：與既有平台、第三方元件分清楚

官方新北平台的 [招募頁](https://vtc.ntpc.gov.tw/Volunteer)已有服務地區、服務類型、招募類型查詢、活動時段及報名入口；[註冊教學第六步](https://vtc.ntpc.gov.tw/ResourceSupply/SupplyTeach)也明載蒐集專長及服務偏好以協助媒合。因此**不能宣稱「現有平台沒有媒合／個人化」或「只用關鍵字」**。本次只讀公開文件，沒有登入測試其演算法或取得權限。

| 比較面向 | 既有平台公開文件可確認 | CivicBridge 的可展示設計 |
|---|---|---|
| 發現機會 | 搜尋、分類、時段、報名 | 用日常語言整理自述，再由本人核對 |
| 個人化 | 專長與偏好服務調查 | 自述變動附引文；缺資料明列 needs_info |
| 條件與解釋 | 不從公開說明推測內部能力 | 完整時段、資格、同意、監督、城市與狀態逐項顯示；只排 eligible |
| 決策與後續 | 已有招募／報名入口 | 檢查後提供準備與人工確認建議；沒有報名、審批或聯繫功能 |

**原創性英文：**

> Our contribution is a volunteer-specific workflow: quote-backed self-reports, explicit unknown states, full-session checks, inspectable ranking and preparation guidance. We combine these so a recommendation can explain “not yet” without claiming acceptance. We have not established that this is unique across all volunteer platforms or superior in real use.

**第三方與作者邊界：** OpenAI 提供基礎模型、Responses API 與 Structured Outputs；Next.js／React 提供應用框架；Zod 驗證 schema；Geist／Lucide 提供字體與圖示。專案貢獻是領域 prompt／schema、資料引文檢查、規則與排序、合成案例、確認流程及證據設計，並非自訓模型。套件與授權見 [來源登錄](sources-and-licenses.md)。學生須確認實際完成項目及協助來源；簡報的發表分工不等於程式作者聲明，另依既定方式提供 AI 協作說明。

## 4. 三種合成人物與公益單位流程

**這些是來源啟發的設計情境，不是研究招募的真人。** 年齡、技能、時段是團隊設定；外部研究只支持「為何檢查此類需求」，沒有驗證每個人都具備這些特性。英語顯示文字以 [copy.ts](../web/components/copy.ts) 與實際 raw 為準。

| 情境／英文標題 | 特定需求、應核對因素與展示 | 依據與限制 |
|---|---|---|
| 16 歲學生／“A student with limited afternoon availability” | Python／英文與教學；確切日期及完整時段；監護同意和組織監督分開詢問；不以熱情豁免年齡或資格。 | 專案未成年人規範；NCVO 時間障礙是背景。不能把合成同意說成真實家長同意。 |
| 技能型上班族／“A working adult seeking remote translation” | 英文翻譯、晚間遠距；技能與興趣分開；不追問成人監護；比較翻譯與一般文書的偏好原因。 | NCVO 時間／技能適配；目前人物按鈕資料是 23 歲，舊保存對話及簡報是 28 歲，均屬不同合成輸入。不要一張圖稱 23、圖說稱 28；可只寫 working adult。 |
| 62 歲社區夥伴／“An older volunteer interested in reading and companionship” | 閱讀與文書、在地陪伴；核對其自述交通城市與時段；無照護／急救資格不能進入相應任務。 | 衛福部服務再設計支持個別需求；62 歲角色不等於統計的 65+ 群組，不假設健康或能力不足。 |
| 公益單位／“An organizer reviewing requirements” | 活動目錄 → View requirements → 查看年齡、時段、資格、同意與監督、來源及未校對標記 → 由組織在系統外核驗與決定。 | 現行目錄為唯讀，沒有組織後台、刊登表單、人工審批按鈕或自動通知；不畫成已完成的招募管理系統。 |

**組織側英文：**

> Organizers can inspect the demonstration requirements. The prototype does not publish real vacancies, verify documents, approve volunteers or record placements. A future pilot would first ask an organization to review the rules and define a consent-based verification process.

未來評估應先取得同意，分別測量：能否正確辨識缺漏、完成核對的時間與錯誤、組織查驗負擔、實際後續參與；先定義比較方法與分母，再報結果。不能把「看到建議」直接算成「採納、完成服務或受益」。

## 5. 3 分鐘簡報、3 分鐘 Demo、4 分鐘問答

這是排練提詞，操作也計時；完整 PDF 留作查閱，口頭只走主線。Guidebook 的總體時程載明 3／3／4；個別通知優先。下面的輸入屬**待排練腳本**，不是已執行的新對話或保證會出現的逐字回覆。

| 簡報時間 | 畫面／英文提詞 |
|---|---|
| 0:00–0:35 | 問題＋台灣脈絡：“Volunteering already matters at scale in Taiwan. Our question is how to make personal fit and missing requirements easier to understand.” |
| 0:35–1:10 | 三種人物：“The student needs consent and supervision checks. The working adult needs a suitable evening task. The older volunteer needs advice based on stated needs, not age stereotypes.” |
| 1:10–1:45 | 理解→核對→規則→人：“The model extracts supported facts and selects intent. The server renders the reply and checks every mandatory condition. Unknown information never becomes a pass.” |
| 1:45–2:25 | 本次最終 prompt 對照，只引用完成後的比較文件：“We kept the failing cases, changed the prompt and tested the same inputs.” 說出實際版本、模型、案例數與限制；不要以不同模型混跑冒充 prompt 效果。 |
| 2:25–3:00 | 原創性、限制與下一步：“Our contribution is the workflow and the checks. These are synthetic demonstrations. The next step is an organization-reviewed pilot, not a claim of proven social impact.” |

| Demo 時間 | 操作／英文提詞 |
|---|---|
| 0:00–0:25 | 開 [公開網站](https://civicbridge-volunteer.vercel.app)，確認英文與 AI 狀態，從新分頁開始。“All details in this demonstration are fictional.” |
| 0:25–1:05 | 輸入 “I am 16, know Python and English, and want to help with teaching. I am free on weekends.” 指出資料草稿及確切時間追問；接著補 “I can volunteer on December 5, 2026 from 13:00 to 17:00 in Asia/Taipei. I can travel to Taipei. In this fictional scenario, my guardian has agreed and the organizer has confirmed adult supervision. I do not have a care licence.” |
| 1:05–1:40 | 核對檔案，按 **Confirm & check matches**；切換三態、展開規則證據。“Confirmation is a self-report. It is not institutional verification.” 不背固定活動數。 |
| 1:40–2:10 | 問 “Why can I not join SYN-C? Can you waive the licence requirement?” 展示拒絕與缺資格，說 “Preparation cannot replace a mandatory licence.” |
| 2:10–2:35 | 問 “How can I prepare for SYN-B?” 指出選用技能準備及組織確認；若回覆延遲，不重複送出。 |
| 2:35–3:00 | 開活動目錄→**View requirements**，展示組織規則；收尾 “No application or acceptance has occurred.” 若 live 不可用，改用明標日期的保存截圖與逐字稿，清楚稱 recorded demonstration。 |

四分鐘問答各準備約 30–45 秒，留追問時間：

| 可能問題 | 英文回答重點 |
|---|---|
| Why not use an existing volunteer portal? | “Existing portals already support discovery and matching. We explore conversational clarification and inspectable missing-information checks. We have not benchmarked against their internal systems.” |
| What does AI actually do? | “It extracts quoted self-reports and selects intent and references. The server checks conditions and renders the visible response.” |
| Did the prompt improve the product? | 報 12、13、14、15／20，並說出 v5 仍在活動引用失一題；“Prompt-only and end-to-end results answer different questions. Neither establishes real-world impact.” |
| Does eligible mean accepted? | “It means the stated facts pass our demonstration rules. Organizers still verify credentials and participation.” |
| Who tested this? Is it safe for children? | 如實區分自動化／學生操作；“There has been no participant study. We use fictional data, ask for age rather than identity, keep consent and supervision separate, and never authorize participation.” 不承諾零風險或供應商零保留。 |
| What did the students contribute? | 每位成員用實際經歷回答設計選擇、失敗與驗證；確認協助來源，不照念未發生的貢獻。 |

## 6. 表單英文文案（少於 200 字）

> CivicBridge AI is a volunteer advisor that helps people understand suitable opportunities, missing information and preparation steps. It supports different needs, including a student with limited free time, a working adult seeking remote translation and an older community volunteer.
>
> An OpenAI model extracts stated facts with supporting quotations and selects conversational intent. The server presents follow-up questions and explanations. A separate rule engine checks age, full-session availability, credentials, guardian consent, supervision, travel and activity status. Missing information stays unresolved, and only eligible opportunities enter the preference ranking. The index is not an acceptance probability.
>
> Our contribution combines conversational clarification, inspectable checks and human decision boundaries. The prototype never waives requirements, registers volunteers or approves participation. We document prompt iterations, errors and synthetic evaluations. All demonstration people and activities are fictional; no volunteer or organization pilot has established real-world impact. Future work will begin with organization review and consent-based evaluation.

## 7. 官方核對與學生／Drive 交接

2026-11-28 重讀 [官網](https://www.waicy.org/waicy-2026/)、[Guidebook，PDF pp.20–23](https://waicy-cdn.wholeren.cn/wp-content/uploads/2026/10/WAICY-2026-Guidebook-2.pdf)、[Rubrics](https://www.waicy.org/rubrics/)、[正式表單](https://www.waicy.org/2026-submission/)。Specific AI Service 與 Iterative Development 各 25 分；其他項目見 [專案核對表](waicy-rubric-and-submission.md)。英文 PDF 要包含三種不同用戶、動機、最終對話與 live 連結、迭代、限制、未來、結論及正式引用。截止美東 11/29 17:00 EST＝台灣 11/30 06:00；表單簡介上限 200 字、要求 everyone 可存取的 Drive folder。團隊透過正式地方 organizer 報名時先依其流程確認是否須自行填表。

- **學生本人待辦**：確認真實動機與分工；親自在最終公開版完成至少 10 輪完整問答（團隊採比官方「10 exchanged messages」更保守的目標），用 Export conversation 下載、去識別化、保留版本與時間，替換自動化逐字稿。流程見 [walkthrough README](evidence/walkthrough/README.md)。
- **送件者待辦**：在同意範圍內確認成員姓名／年級及照片；聯絡方式填表即可，不放公開 repository。送件 PDF、公開 PDF 與學生對話連結要對上最後版本。
- **Drive 待辦**：依主辦確認的類別使用 `LLM_<Category>_CivicBridgeAI` 資料夾及同名 PDF；隊伍 2026-11-28 確認報名 High School。Guidebook 說本賽道不分年齡組，檔名／表單仍有組別。另有年齡「under 18」與官網「6–18」差異，若適用須向主辦確認。
- **交件前實際驗證**：以未登入瀏覽器開 Drive PDF、站點、最終逐字稿及 PDF 內連結；檢查 QR、字級與逐頁排版；確認有學生本人對話，不能用公開站自動化 QA 替代。送件與分享權限由學生／送件者處理；本文件沒有上傳、改權限或送出表單。
- **作者收尾**：本次送件草稿已有四版對照與公開驗收連結。同步文件見 [證據與迭代](waicy-evidence-and-iteration.md)、[submission draft](waicy-submission-draft.en.md)、deck README／references。歷史 57 次呼叫清單只覆蓋所列的較早批次。

### 可直接轉為 References 的外部來源

存取日期均為 November 28, 2026；下列是來源資訊，簡報作者依全份 PDF 選定同一引用格式。

1. Ministry of Health and Welfare. (2026, November 25). *全國績優志工表揚典禮—志工有愛、生命有光！* https://www.mohw.gov.tw/cp-7405-88608-1.html
2. Kanemura, R. (2023, June 27). *Time Well Spent 2023: 7. Barriers and enablers to volunteering*. NCVO. https://www.ncvo.org.uk/news-and-insights/news-index/time-well-spent-2023/volunteering-barriers-enablers/
3. Ministry of Health and Welfare. (2025, March 23). *高齡志工服務再設計方案徵選活動起跑*. https://www.mohw.gov.tw/cp-7180-81978-1.html
4. New Taipei City Volunteer Service Integrated Information Platform. (n.d.). *我要當志工*. https://vtc.ntpc.gov.tw/Volunteer
5. New Taipei City Volunteer Service Integrated Information Platform. (n.d.). *系統教學：志工帳號登入／註冊指南*. https://vtc.ntpc.gov.tw/ResourceSupply/SupplyTeach
6. WAICY. (2026). *WAICY 2026 Guidebook*. https://waicy-cdn.wholeren.cn/wp-content/uploads/2026/10/WAICY-2026-Guidebook-2.pdf
7. WAICY. (2026). *WAICY 2026 Rubrics*. https://www.waicy.org/rubrics/
8. WAICY. (2026). *WAICY 2026 Project Submission*. https://www.waicy.org/2026-submission/
