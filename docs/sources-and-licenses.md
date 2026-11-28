# 資料、研究引用與授權來源登錄

> 每一個對外主張、外部資料集、模型及套件都應有出處。此表不表示曾取得公益單位授權、已讀完所有官方文件或已驗證第三方技術版本。

## 已使用的競賽官方與提供資料

| ID | 來源 | 用途 | 查核狀態 |
|---|---|---|---|
| S01 | https://www.waicy.org/waicy-2026/ | 2026 全球賽類別、日期、年齡概述 | 2026-11-27 公開頁面核對 |
| S02 | https://www.waicy.org/rubrics/ | LLM Track 各項分數及評分層級 | 2026-11-27 公開頁面核對 |
| S03 | https://www.waicy.org/2026-submission/ | 正式表單、200 英文字簡介、公開雲端資料夾 | 2026-11-27 公開頁面核對 |
| S04 | https://waicy-cdn.wholeren.cn/wp-content/uploads/2026/09/WAICY-2026-Guidebook.pdf | Guidebook／正式 PDF 與對話資料規則 | 依使用者提供之 11/20 研究指南整理；交件前再核對官方 PDF |
| S05 | 使用者提供的 WAICY_2026_第4賽道_LLM_AI_Agent_完整參賽研究指南.md | 核對 LLM Service、3 使用者、對話及迭代研究規則 | 2026-11-20 整理版；不是官方原始文件 |
| S06 | 使用者在本次對話提出的 CivicBridge AI 專案發想 | 產品需求、研究目標與功能 A–E | 原始構想，非外部驗證之成果 |

## 暫無外部資料集

- 活動目錄預設用合成資料；尚未取得公益機構真實招募資料。
- 測試志工均為合成角色；尚未蒐集 30–50 名青年志工。
- 若使用政府開放資料或志願服務平台資料，應另登記正式 URL、授權條款、可重用範圍、下載日期、資料更新頻率、限制與審查者。不得只因網站公開便假設允許大量抓取或再發布。

## 已採用套件與模型（2026-11-27）

| 項目 | 預定用途 | 授權／版本 | 狀態 |
|---|---|---|---|
| Next.js 16.4.6 | Web與Route Handlers | MIT；官方initializer建立 | 已build |
| React / React DOM 19.3.0 | 介面 | MIT | 已採用 |
| TypeScript 5.9.3 | 型別 | Apache-2.0 | 已typecheck |
| Zod 4.6.7 | API與模型schema | MIT | 已採用 |
| OpenAI SDK 7.64.0 | Responses API | Apache-2.0；模型服務依OpenAI條款 | 管線、mock與真實合成呼叫已驗證 |
| gpt-5.4-mini / gpt-5.4 | 自述擷取／意圖／追問，low effort；後者為配置備援 | OpenAI服務條款，非本專案授權 | mini已實際呼叫；備援僅mock測試，沒有live啟動 |
| gpt-4.1-mini | 早期版本與同模型V3/V4固定對照 | OpenAI服務條款 | 有實際呼叫，非現行預設 |
| Geist 1.9.2 | 自託管字體 | SIL OFL-1.1 | 已採用 |
| lucide-react 1.80.0 | 介面線條圖示 | ISC | 已採用 |
| UI UX Pro Max | 設計方法參考 | MIT，Next Level Builder | 使用者指定，執行design-system搜尋 |
| unslop | 設計方向與視覺檢核方法 | CC BY 4.0，Damir Sokolovsky（@heydamir） | 使用者指定，專案化改寫保留credit |

- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)；[unslop](https://github.com/heydamir/unslop)，by [Damir Sokolovsky](https://x.com/heydamir)，CC BY 4.0。未把第三方skill原始碼複製到產品；網站設計依使用者Bento指定調整。
- [Geist](https://github.com/vercel/geist-font)、[Lucide](https://lucide.dev/license)、[OpenAI SDK](https://github.com/openai/openai-node)、[Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)。
- 套件版本以web/pnpm-lock.yaml為準；開發工具Vitest、Playwright、axe-core只用本機測試。不使用stock照片、外部真實公益資料或embedding。
- 原始簡報prompt由使用者提供，完整保留於design-system.md；本次未製作簡報。

## 研究與數據的引用準則

1. 問題嚴重度（例如媒合不佳比例、行政協調時數）尚無來源時，不寫自創百分比。
2. 實測成果必須有實際完成日期、樣本數、對照設計、原始紀錄與限制。
3. 僅引用可信來源；正式英文 PDF 的 References 提供作者／單位、題名、年份、URL、存取日期。
4. 社群觀點只能作背景，不應拿來當正式實驗效果的證據。
5. LICENSE 由作品作者與學校／比賽／素材條款共同核對後再選；**目前未選定開源授權**。

## 2026-11-27 英文簡報引用的國外研究與指引

皆於 2026-11-27 讀取原始頁面或原始 PDF 後引用。

| ID | 來源 | 簡報用到的內容 | 限制 |
|---|---|---|---|
| R01 | Dietz & Grimm (2023), [The State of Volunteer Engagement](https://dgi.umd.edu/sites/default/files/2026-08/The%20State%20of%20Volunteer%20Engagement%20ADA.docx.pdf), Do Good Institute | 46.8% CEO 認為招募志工是大問題（2003 年 29%）；技能 35.4%（2019 年 18%）；1,210 位領導者 | 美國；2003／2019 調查對象不限 CEO |
| R02 | Kanemura (2023), [NCVO Time Well Spent 2023 §7](https://www.ncvo.org.uk/news-and-insights/news-index/time-well-spent-2023/volunteering-barriers-enablers/) | 看過但未參與者：時間 21%、無相符機會 14%、彈性不足 14%；樣本 7,006 | 大不列顛 |
| R03 | Schlachter & Marshall (2024), [U.S. Census／AmeriCorps](https://www.census.gov/library/stories/2024/11/civic-engagement-and-volunteerism.html) | 正式志願服務率 23.2%（2021）、28.3%（2023）；2019 推算 30.0% | 美國 16 歲以上 |
| R04 | [Statistics Canada, 2025-06-23](https://www150.statcan.gc.ca/n1/daily-quotidien/250623/dq250623b-eng.htm) | 正式志願服務率 41%（2018）→32%（2023） | 加拿大 15 歲以上、10 省 |
| R05 | Xie et al. (2024), [TravelPlanner, PMLR 235](https://proceedings.mlr.press/v235/xie24j.html) | GPT-4 成功率 0.6% | 旅行規劃 benchmark |
| R06 | [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/) | LLM01、LLM06、LLM09 名稱 | 設計回應不是安全認證 |
| R07 | [UNICEF Guidance on AI and children v3.0](https://www.unicef.org/innocenti/reports/policy-guidance-ai-children) (2025) | 兒童安全、資料與隱私要求 | 僅讀網頁摘要，未讀完整 PDF |

AmeriCorps 與 UNV／ILO 原站拒絕自動讀取，因此簡報不引用其頁面獨有的數字（含全球志願服務估計）。

## 來源待補工作

- [ ] 調查志工參與障礙的同行評審或政府／學術實證文獻。
- [ ] 與實際志工／非營利組織核對產品需求（須有同意與紀錄）。
- [ ] 補上所有照片、icon、模型、字體、測試資料與第三方程式碼授權。
- [ ] 於截止前再次核對 WAICY Guidebook 最新版及實際上傳表單欄位。

## 本次新增的原始參考與識別

- NCVO / Rei Kanemura, *Time Well Spent 2023*, 7. Barriers and enablers to volunteering (2023-06-27). [原始調查](https://www.ncvo.org.uk/news-and-insights/news-index/time-well-spent-2023/volunteering-barriers-enablers/)，2026-11-27查閱。用於時間、彈性與技能／興趣障礙的背景；英國樣本不是台灣需求驗證，沒有主張產品已改善這些障礙。
- OpenAI, [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini)，2026-11-27查閱。核對Responses、Structured Outputs及low effort支援；帳戶實測metadata記錄實際snapshot，沒有把文件價格當成已查帳單。
- 原創橋梁 SVG：本專案AI協助設計（web/app/icon.svg與BridgeMark），沒有第三方圖片素材。PNG畫面全部取自合成情境的本機瀏覽器；詳見截圖索引。

## 2026-11-28 台灣背景與既有服務

- 衛生福利部 2026-11-25 公告，2025 年底 1,164,629 名志工、約 2 萬團隊與 1 億 1,027 萬小時。屬行政參與統計。[官方原文](https://www.mohw.gov.tw/cp-7405-88608-1.html)。
- 新北市志願服務整合資訊平臺提供服務／地區／招募類型查詢、服務時段、報名入口；教學亦說明依專長與服務偏好媒合。比較僅涵蓋公開功能，活動目錄仍用合成資料。[招募頁](https://vtc.ntpc.gov.tw/Volunteer) · [官方教學](https://vtc.ntpc.gov.tw/ResourceSupply/SupplyTeach)。
- [臺北市十二年國民基本教育資訊網常見問答](https://12basic.tp.edu.tw/category/faq/faq_01/)（2026-11-28 讀取）：115 學年度基北區免試入學，111 學年度起入學者每學期服務滿 6 小時得 4 分、採計三學期、上限 12 分。只用來說明學生尋找服務機會的背景；本產品的示範活動不採計任何時數，也沒有宣稱參賽者適用該規定。
- 簡報自 2026-11-28 起不再引用 Do Good Institute（R01）。
- 官方交件規則採 [2026 年 10 月版 Guidebook](https://waicy-cdn.wholeren.cn/wp-content/uploads/2026/10/WAICY-2026-Guidebook-2.pdf)。

## 原生 App 來源

- Expo 官方 TypeScript 範本提供啟動入口與基礎設定，MIT 聲明見 [EXPO-TEMPLATE-LICENSE](../app/EXPO-TEMPLATE-LICENSE)。[Expo 範本工具](https://docs.expo.dev/more/create-expo/)。
- 導覽列圖示使用 Expo 的 Ionicons，依其套件 MIT 授權。App 圖示由既有橋梁 SVG 轉為 PNG。[Ionicons 授權](https://github.com/ionic-team/ionicons/blob/main/LICENSE)。
