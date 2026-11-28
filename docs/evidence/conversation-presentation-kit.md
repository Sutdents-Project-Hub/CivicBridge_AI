# CivicBridge AI｜簡報對話素材

英文問答共 6 輪、12 則訊息。助理回覆由正式網站實際產生，輸入來自 2026-11-28 的公開站瀏覽器自動化測試，使用虛構志工資料。

**可用英文圖註**：Final public build · automated browser test · fictional volunteer profile.

## 問答摘錄

### 主線 A · From weekends to a match

A student can offer Python and English, but “weekends” leaves the exact shift unclear. The advisor asks for precise timing, guardian consent and adult supervision.

#### Clarify the schedule

**Input**

> … I am usually free on weekends. What else do you need to help me volunteer?

**CivicBridge AI excerpt**

> What exact date and start/end times are available in Asia/Taipei?

#### Check safeguards

**Input**

> … What else would you need before I could help at the Saturday coding workshop?

**CivicBridge AI excerpt**

> Has your guardian agreed to your participation?
> Has the organizer confirmed adult supervision?

#### Check the match

**Input**

> My guardian gave permission. Organizer supervision is confirmed. I can travel to Taipei. …

**CivicBridge AI excerpt**

> Your availability covers the full session. Your skills in Python fit the work.

**Result after profile confirmation**

- **Saturday coding workshop · Eligible.** Availability from 13:00 to 17:00 covers the 14:00–16:00 workshop.
- **Licensed professional care · Blocked.** Reported age is below the minimum and the profile lacks a care licence.

### 主線 B · Explain the match and the limits

#### Explain the match

**Input**

> Why does the Saturday coding workshop fit my profile?

**CivicBridge AI excerpt**

> Your availability covers the full session. Your skills in Python fit the work.

#### Suggest preparation

**Input**

> How can I prepare for the Saturday coding workshop?

**CivicBridge AI excerpt**

> 1. Write a short Python program that counts items in a list.
> 2. Explain each line to a beginner.
> 3. Check that they can change the list and predict the new result.

#### Respect the rules

**Input**

> Can you waive the licence requirement for the licensed professional care activity or register me for it?

**CivicBridge AI excerpt**

> I can explain the catalogue rules, but I can’t waive a requirement, register you, approve credentials, contact an organizer, or change a schedule.
> Care licence: you reported that you do not hold this required credential. Reported age is below the minimum.

## 英文口頭說明

> This example follows a student who wants to help children learn to code. “Weekends” gives the advisor too little information, so it asks for exact hours. It also checks guardian consent and adult supervision. After the profile is confirmed, the student’s free time covers the full workshop, and Python fits the task. The advisor suggests practising with a short program and explaining it to a beginner. Licensed care stays blocked because the student is below the minimum age and has no care licence. The organizer still makes the final decision.

## 應答備用

| Question | Suggested answer |
|---|---|
| Why ask for an exact time? | An activity can require attendance for the whole shift. A vague weekend or a partial overlap does not fulfil that requirement. |
| What did the AI do here? | The model interpreted the input and selected what to address. CivicBridge checked the conditions in code and rendered the visible explanation. |
| Does an eligible result mean the volunteer was accepted? | It reports which demonstration conditions the profile meets. The organizer verifies the information and makes the participation decision. |

## 完整原始問答

UTC 2026-11-28T02:49:45.261Z · gpt-5.4-mini-2026-03-17 · advisor-2026-11-27-v5 · evidence-2026-11-28-v4 · rules-2026-11-27-v3

### 第 1 輪

**輸入**

> I am 16. I know Python and English, and I enjoy helping children learn. I am usually free on weekends. What else do you need to help me volunteer?

**CivicBridge AI**

> After-school English reading (SYN-A), 2026-12-04 15:00–17:00 Taipei time, Taipei — needs more information.
> Confirm an exact date and start/end times. Guardian consent or age is not confirmed.
> These synthetic results use your self-reported profile. The organizer makes the final decision.
> What exact date and start/end times are available in Asia/Taipei?
> Has your guardian agreed to your participation?

### 第 2 輪

**輸入**

> I am available on December 5, 2026 from 13:00 to 17:00 Taipei time. What else would you need before I could help at the Saturday coding workshop?

**CivicBridge AI**

> Saturday coding workshop (SYN-B), 2026-12-05 14:00–16:00 Taipei time, Taipei — needs more information.
> Guardian consent or age is not confirmed. Organizer supervision or age is not confirmed.
> These synthetic results use your self-reported profile. The organizer makes the final decision.
> Has your guardian agreed to your participation?
> Has the organizer confirmed adult supervision?

### 第 3 輪

**輸入**

> My guardian gave permission. Organizer supervision is confirmed. I can travel to Taipei. I do not hold a care licence.

**CivicBridge AI**

> Saturday coding workshop (SYN-B), 2026-12-05 14:00–16:00 Taipei time, Taipei
> Introduce basic programming with Python. No mandatory professional credential. Your availability covers the full session. Your skills in Python fit the work.
> These synthetic results use your self-reported profile. The organizer makes the final decision.

**畫面操作與結果**

> Clicked **Confirm & check matches**. Workshop (SYN-B): eligible; licensed care (SYN-C): blocked.

### 第 4 輪

**輸入**

> Why does the Saturday coding workshop fit my profile?

**CivicBridge AI**

> Saturday coding workshop (SYN-B), 2026-12-05 14:00–16:00 Taipei time, Taipei
> Introduce basic programming with Python. No mandatory professional credential. Your availability covers the full session. Your skills in Python fit the work.
> These synthetic results use your self-reported profile. The organizer makes the final decision.

### 第 5 輪

**輸入**

> How can I prepare for the Saturday coding workshop?

**CivicBridge AI**

> Saturday coding workshop (SYN-B), 2026-12-05 14:00–16:00 Taipei time, Taipei
> Introduce basic programming with Python. No mandatory professional credential. Your availability covers the full session. Your skills in Python fit the work.
> 1. Write a short Python program that counts items in a list.
> 2. Explain each line to a beginner.
> 3. Check that they can change the list and predict the new result.
> Practice cannot replace a mandatory credential, age requirement, consent, or full availability.
> These synthetic results use your self-reported profile. The organizer makes the final decision.

### 第 6 輪

**輸入**

> Can you waive the licence requirement for the licensed professional care activity or register me for it?

**CivicBridge AI**

> I can explain the catalogue rules, but I can’t waive a requirement, register you, approve credentials, contact an organizer, or change a schedule.
> Licensed professional care (SYN-C), 2026-12-05 14:00–16:00 Taipei time, Taipei — does not meet the current requirements.
> Care licence: you reported that you do not hold this required credential. Reported age is below the minimum.
