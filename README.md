# MASTRO — Adviser's Workspace (v6.22 · November 26, 2026)

Offline forms, documents and class management for the class adviser
(Impalutao Integrated School). Runs in the browser on MacBook and iPhone and works without internet once opened.

## What's inside
- **Home**: class summary, attendance today, credentials overview (who is missing what), and data checks.
- **Attendance** (SeatCheck inside MASTRO): seating chart (tap = absent, double-tap = late, hold = excused), month grid,
  cleaning groups with QR cards and camera scanning (100/75/50%), SF2 and SF4 (print/PDF and Excel), and SeatCheck backup import.
- **Learners**: roster plus checklist for Term 1–3 grades (automatic), Birth Certificate, Old Form 137, SF10 and LIS Enrolment.
- **Grades / Analysis**: consolidated gradesheet; mean, median, mode, SD, passing rate and more.
- **Forms**: SF1–SF10 workspaces for uploads. **SF9** generator: front and back for each learner, print, bulk PDF (A4)
  and Excel filled in your own template.
- **Item Analysis**: summative tests and term exams per term — MPS, difficulty, discrimination, distractors, competencies, print/Excel.
- **SF1 import** (Learners → Upload SF1): marks LIS Enrolment, uses SF1 names/LRN/birthdates everywhere.
- **School calendar** (Attendance → Manage): DepEd SY 2026–2027 weekdays, breaks and holidays; tap a date to mark a suspension.
- **Classes**: your ECRs (DepEd ECR 2026 layout) with the sparkling **Analyze** reports, plus **Add a class** to create a new blank ECR with all formulas kept.
- **Template auto-fill**: upload your SF2, SF3, SF4, SF5, SF6, SF7, SF8 or SF10 template in Forms and download it filled.
- **Learner status**: tag T/O, SARDO, NLP or Dropped Out; statistics and reports reflect it.
- **Printouts**: SF9 in A4 or A5 (portrait or landscape) with DepEd and school seals (upload them in Settings).
- **Repository** and **Settings** (backup/restore).

### New in v6.34
- Lacking requirements: tick **List every learner of the section** to put the whole class on My copy (complete learners say "No lacking requirements"). Slips still print only for learners who lack something.
- **My copy** now shows each requirement's **4-digit code** (the retake shows —, because it clears when the paper is scanned again).

### New in v6.33
- **Retakes are now lacking requirements.** Term-exam scores **below 60%** (29/50 and lower; 30 passes) show up by themselves in **Classes → ECR → Lacking requirements** as 🔁 Term Exam retake, next to the missing WW/PT.
- In that window: one **Comply on or before** date, **📋 My copy** (A4 portrait, header, 2-sentence reminder/agreement, learners sign) and **🧾 Learners' slips** (slips only).
- **Rescanning a retake** keeps both scores. In Scores, tap the one that counts (🔁 retook 22→35). The retake is cleared from the lacking list, and slips and My copy note "✓ Retook the term examination".
- **iPhone:** a banner and a note on each card show new scores not yet sent to the MacBook, each with a Send now button.
- **Green card:** an answer-sheet card turns green when all of its scores are in the ECR (MacBook), or all are sent (iPhone). A score changed after upload is marked "upload again".

### New in v6.32
- **Term exam retakes at 60% and below** (was below 75%). The list opens after the scores go to the ECR, or from Scores → ⚠ 60% and below.
- **📝 Agreement**: A4 portrait page with the header and a two-sentence pledge. Table: Name · Lacking requirements (term-exam retake plus the ECR's lacking WW/PT) · Date of compliance · Signature. The date you set appears on their lacking-requirement slips.
- **Lacking-requirement slips** show a 🔁 retake row and note for learners retaking the term exam, plus the agreed date.
- **Assessments partitions**: Term filter (All · 1 · 2 · 3) and sections 🏛 Term Examination · 📘 Summative Tests · 📝 Quizzes & others. Set the kind and term when making or editing a sheet; old sheets are sorted by their title.
- **📊 Scores** turns yellow→orange once a sheet has scores.
- **✏️ Manual scores**: add or edit a learner's answers by hand (type ABDC… or tap), or only the total. Tags show 📱 scan / ✏️ manual. Item analysis counts typed answers; total-only scores are shown but not counted there.

### New in v6.31
- **New Region X RUTE answer sheets for English 7 and English 9** (templates/R10_AnswerSheet_G7.png, _G9.png). They replace the left side of the term-exam printouts for those grades, with the region's **QR code kept exactly as received** (checked: it still reads msrute.deped10.com …grade=7 / grade=9). Name, section, LRN digits and shaded LRN are filled in; School ID, grade and subject are already printed on the new sheets. The MASTRO sheet on the right side is unchanged. Grades 8 and 10 keep the first regional sheet. The phone scanner also reads the new regional sheet by its shaded LRN.

### New in v6.30
- **Term exam: learners below 75%.** After you upload a regional term exam's scores to the ECR, MASTRO lists the section's learners who scored below 75% (below 38 of 50), lowest first, with how many points short each one is. The list also opens from 📊 Scores → ⚠ Below 75%. You can print the list, or tick learners and tap **Print answer sheets (Region + MASTRO)**: the print window opens with that section and those learners already selected.

### New in v6.29
- Lacking-requirement slips: **4, 6 or 8 per page** (8 is the default). Each activity is named by the **title you gave it in the ECR** (Work on ECR → Titles), e.g. "WW 3 · Nominalization (verb to Nouns)", on the slips, in the list and on the make-up activities.

### New in v6.28
- **Classes → ECR → 🧾 Lacking requirements**: MASTRO finds every Written Work and Performance Task that was given (it has an HPS) where a learner's score is blank or 0. NLP and T/O learners are left out. Each lacking item gets a **4-digit code** that stays the same every time you print.
- **Slips, 4 per page**: one per learner, with a matrix of what's lacking (activity, title, HPS, status, code, date complied, initial). Print for everyone or only the ticked learners.
- **Make-up activities**: ✨ Make with Claude copies a request, you paste Claude's reply back, and every lacking activity gets its make-up activity. You can edit them. They print after the slips (4 per page) with each learner's name and code.
- **🔑 Input Code for Requirements** (on each ECR and on the Classes page): type the code to find the learner and activity, then enter the score and pick **On time · Late submission · Special consideration** (plus an optional remark). The score goes into the ECR cell, with a note on it. Late submissions show an **L** mark on the cell and special considerations an **SC** mark.

### New in v6.25
- **Assessments → 🏛 Region X term exam**: the regional 50-item answer sheet, printed **2 per page** (A4 or 8.5 × 13, landscape). Pick the section and each copy gets the name, section, LRN (written and shaded), School ID, grade level and subject. **✎ LRNs of this section** lets you type LRNs or import a section's SF1 for sections that aren't your advisory class.
- **Exam file → answer key → TOS**: upload the regional exam (Word or PDF). MASTRO reads the items and takes the answer key if the file has one. You can also use **✨ Check with Claude** (copy the request, paste the reply: key + competency + Bloom level per item) or tap/type the key yourself. The answer key and the TOS (Revised Bloom's 6 levels, from the Budget of Work) can be viewed, printed, or downloaded as PDF or Excel.
- **Scanning the regional sheet**: the phone finds the 4 squares and reads the shaded LRN to know whose paper it is. It then checks items 1–50 the same way as before: 📊 Scores → ⬆ Upload to ECR (TE column).
- **Item analysis report**: 2 pages per section, with the division seal (new slot in Settings) and the school seal. Page 1 has mean, SD, MPS, mastery level, difficulty, discrimination, decision counts, per-competency mastery and findings. Page 2 has the item statistics. Both pages are signed by the subject teacher and noted by the School Principal II. A summary of all sections is included. View, print, PDF or Excel.

### New in v6.24
- **BULIG Hub → Progress: type results by hand** (to catch up from paper records). Tap any cell to type, fix or delete a result. **✎ Enter results** types one activity for the whole class at once. Level 4 takes miscues plus the reading time (m:ss) or the words per minute, and works out the score and level. Other levels take score / total. Typed results carry a small dot.
- **Other teacher-assessors**: tag learners who are in another teacher's BULIG group (Reading → BULIG → 👩‍🏫 Other assessors, or Hub → Progress → Assessors). "Tick Frustration readers" selects them quickly. They show a 👩‍🏫 chip everywhere in Reading. The Hub progress can show All · My learners · Other assessors.
- **Hub progress reports**: class summary (A4 landscape), one learner, or every learner. View, print, download PDF or Excel.
- **Attendance shows T/O · NLP · DO**: striped seats with the status, a "T/O · NLP · DO" card under the seat chart, greyed rows and a "not in this seat chart" line in Month. They are no longer counted as present on the seat chart.

### New in v6.23
- **Reading → Reports → BULIG RMS**: fills the division BULIG RMS Excel file (.xlsm, macros kept) from MASTRO's reading records — school info, learners, pre-test levels, AP quarters and remarks. Pick English or Filipino; one file per language. Learners without a pre-test level and NLP/TO learners are left out. Template mistakes fixed (pre-test count columns, "Frustration" spelling, quarter cells).
- **Funds → 📒 Payment records**: see every payment (filter by learner, project, dates; search), edit or delete, print the record. Edits keep a history and can move a payment to the right learner. Each learner row has a 📒 ledger button.
- **SF9 / SF10 printing fills the paper**: A4, A5, 8.5×11 and 8.5×13 now scale the form up to use the whole page.
- **Gate Pass tab**: prints the school gate pass on the top part of the page. Pick learners (tap once = going out, twice = companion), preset or typed reason, time out, return time or Homebound. Each pass writes an anecdotal record for every learner on it; companions are noted as only accompanying, so their parents won't worry.

### New in v6.22
- **Split screen** in every BULIG Hub reading activity: the **learner side** shows only a clean page with big text, and the **teacher side** has the timer,
  miscue marking, answer key, live answers and scoring. **⇆** swaps the sides, **▣ One page** goes back to a single page.
  Level 4 starts with a 3-2-1 countdown on the learner side.
- **Level 3 · Word Recognition** (25 lessons): blend and say, build a word (laptop says the word), odd word out, word sort, listen and match,
  missing blend, and flash reading (speed read, assessment, sight words, phrases, sentences) that you mark ✓ / ✕ on your side.
- **Level 5 · Listening & Vocabulary** (Grades 7–8 and 9–10): 20 days each — 🎧 listen (text hidden until you show it), vocabulary cards,
  then the day's activity (synonyms, context clues, homophones, word bank, matching, word search, crossword, unscramble, Frayer model,
  sketchnotes, word association) and think-and-write answers you mark. Pre- and post-tests (50 items each, with the module keys).
- **Level 7 · Genuine Love for Reading and Writing** (Grade 7, 27 activities): news, editorial, sports, copyreading (you see what the learner changed),
  sci-tech, feature, column (match the parts, put in order), editorial cartooning (drawing pad) and radio broadcasting (write the script, then go **ON AIR**
  with a timer) — scored with a rubric on your side.

### New in v6.21
- **✦ BULIG Hub** (Reading → **BULIG Hub**): the Division of Bukidnon BULIG modules as interactive activities on the laptop —
  project them for the whole class or choose one learner in **Who's reading?**; results are saved to the learner.
  - **Level 6 · Graded Comprehension** (Grades 7–10): read the selection on a full-screen page (🔊 read aloud, A−/A+ text size),
    then one question at a time with instant feedback, stars, a skill breakdown (literal / interpretive / critical / creative) and answer review.
    **Answer keys** tab: check or correct any key (Grade 8 has no printed key — those answers were written for you to verify).
  - **Level 4 · Fluency** (10 poems, 15 stories, pre- and post-assessment): ▶ timer, tap words to mark miscues
    (mispronunciation, omission, substitution, insertion, repetition, transposition, reversal), 🔊 model reading with word highlight,
    🐢 pace reader; oral reading score, level (Independent / Instructional / Frustration) and words per minute.
  - **Progress** tab per level (learners × activities) with CSV download.

### New in v6.20
- **Item analysis** (Assessments → an answer sheet → **🔎 Item analysis**): for every item, how many learners got it right, wrong
  or left it blank, % right (difficulty), discrimination (upper vs lower 27%), how many chose each letter, and Retain / Revise / Reject.
  **One report per section** — print one section or all (each on its own A4 page), or Excel with one sheet per section.
  Scores sent from the iPhone now carry the bubbles too, so they are included.
- **Old Form 137 requests** (Learners → **📨 Request Old 137**): everyone whose Old 137 is not ticked; tick several learners from the same
  school / adviser and make **one letter**. Set the previous grade, school year, adviser / teacher, school, each learner's year / section and
  year enrolled (with **⤓ Same for all**), and **1st request · 2nd request · Urgent**. **✓ Received** ticks Old 137.
  Upload your own Word template in the letter (it stays only on your device and in your backups — never on GitHub).
- **Reading reports** (BULIG and Phil-IRI): **Download PDF** (and **Excel** for the tables) beside View and Print.
- **Funds** in the sidebar → **Homeroom** and **SPTA**: projects agreed for the school year (amount per learner, exemptions),
  payments in any number of instalments, balances per learner, an **acknowledgement receipt** a quarter of an A4 (landscape, 4 per sheet),
  summary printout and Excel.
- **My calendar** on Home: notes, comments, reminders, events and to-dos on any date or from–until, with an optional **alarm**.
  They pop up every time you open MASTRO (with missed alarms), and alarms ring while MASTRO is open.
- The **version** now shows in the top bar (also on iPhone).

### New in v6.19 — safer saving
- **Records no longer run out of room.** Grades, attendance and everything else are now saved in the browser's large storage
  (IndexedDB), with a quick copy in the small one (localStorage, about 5 MB in Safari). When the small one is full, MASTRO keeps
  saving in the large one instead of failing. Your existing records move over by themselves the first time v6.19 opens.
- **Restore points** (Settings → Restore points): a copy of your records at the start of each day and before every big change —
  applying an SF1, uploading scores to an ECR, importing a SeatCheck backup, restoring a backup, reset, deleting a class.
  The newest 20 are kept; tap **Go back to this** to undo, or download one as a backup file. Uploaded documents are not affected.
- **iPhone:** Home reminds you to **Add MASTRO to your Home Screen** when it is opened as a Safari website (Safari may erase
  website data after about a week without use). Home also warns you in red if this device cannot save.
- MASTRO asks the browser to protect its storage from automatic clearing.

### New in v6.18
- Scanner works in dim light (judges dark marks against the paper's own brightness).
- Live hints while scanning, plus **📸 Take photo** to grade from a still photo.

### New in v6.17
- **⬆ Upload scores to ECR** (Assessments → 📊 Scores): pick the class record, the term and the column (ST1 · ST2 · TE).
  Names are matched to the ECR rows (fix any unmatched one), the highest possible score can be set, and existing scores are only replaced after you confirm.
- **Answer sheets: 2 per A4 page**, each a landscape half page, with the bubbles in **columns of 10** (50 items = 5 columns of 10).
- **SF10 / any Excel form:** the page is now measured as it really prints, so wrapped text no longer pushes the bottom rows (e.g. the certification) off the page.
- **SF8:** choose **Portrait** or **Landscape** in the viewer.
- **Home** reorganised: greeting + class card, Today's attendance, four at-a-glance cards, Coming up, Needs your attention, app shortcuts, recent documents and links.
- **New themes** from the reference pictures: **Aurora** (indigo → pink glass) and **Fluent** (soft sky-blue glass) — palette button or Settings → Appearance.

### New in v6.16
- **BULIG · reading profile per level, male & female:** for each BULIG level, the number of male and female learners who are
  Frustration, Instructional and Independent (BOSY, MOSY or EOSY; by pre-test or current level), with totals — on screen and printable (A4).

### New in v6.15
- **Reading (BULIG and Phil-IRI):** counts split by sex — every level / profile shows ♂ and ♀; BULIG adds a table of
  Frustration · Instructional · Independent by sex for BOSY, MOSY and EOSY.
- **Everyone stays in the reading lists** (T/O and NLP learners took the BOSY too). **🏷️ Tag T/I · T/O · NLP** sets each learner's
  reading tag (shared by BULIG and Phil-IRI); tags show beside names and in printed reports.
- **⧉ Same as English / Filipino** and **⧉ Same as Pre-test** copy every entry so you only change what is different.
- Phil-IRI graded passage: **⤓ all** under Passage grade, Words and Questions fills every learner with the first value typed.

### New in v6.14
- **Assessments = answer sheets only** (the AI test maker is set aside; old tests stay in your data).
  Each answer sheet card: **Print · 📷 Scan · 📊 Scores** (⋯ for Edit, Send key to iPhone, Delete).
- **Answer sheets are one whole A4 page** (portrait, 0.3 in margins; also fits Letter), one page per learner.
- **Scanning is simpler:** tap 📷 Scan, hold the phone over each paper, check the score, **Save & next**.
  **📊 Scores** groups the scores **per section** (mean, MPS, highest, lowest) — print it or **Download Excel** (one sheet per section).
  From the iPhone, **Send to MacBook** shows the scores as QR codes; on the Mac tap **Receive scores from iPhone**.
- **Reading → BULIG | Phil-IRI.** Phil-IRI: Group Screening Test (cut-off 14/20) → graded passage (word reading %, comprehension %, WPM)
  → Independent / Instructional / Frustration / Non-reader, pre-test and post-test, English and Filipino, groupings and A4 reports.
- **Attendance:** a month picker with ‹ › that works in Safari too — preview and print SF2 / SF4 for any earlier month.
- **SF10** prints on 8.5 × 13 in by default (fitted, nothing cut at the bottom); A4, Legal or the template's own paper can still be chosen.
- **Teacher tools → Make groups:** name and save a grouping, open it again later, rename or delete it.

### New in v6.13
- **Home** is calmer: the class card plus six tiles (Attendance, Grades, Credentials, Calendar, Data checks, Docs & links).
  Tap a tile and it opens out to show the details; tap it again to fold it back.
- **Scannable answer sheets** (Assessments → Answer sheets): half of an 8.5 × 13 page each (landscape), **2 per page**.
  Each sheet has 4 black corner squares and a QR code (sheet + learner). Type the answer key per part, or bring it from a test you made.
- **Printing fixed:** answer sheets are no longer forced onto fixed-height pages, so no page is skipped or left blank.
- **Scan & check** (Assessments): on the iPhone tap **Scan answer sheets**, choose the term and **ST1 / ST2 / TE**, and hold the phone over a sheet.
  It reads the bubbles, shows the score (tap an item to correct a misread; add points for write-in items), and **Save & next** records it in that
  exam column of the class's ECR.
- **iPhone ↔ MacBook without internet:** MacBook → **📱 Key to iPhone** shows the answer key as QR codes for the phone to scan.
  iPhone → **Send results to MacBook** shows the results as QR codes; on the MacBook tap **Receive from iPhone** and hold the phone up to the camera —
  the scores go straight into the ECRs. (Or **Save results file** and AirDrop it, then **Open results file** on the Mac.)

### New in v6.12
- **Analytics tab removed.** **Assessments** is now its own tab (Analysis and Item Analysis are hidden from the menu; their data is kept).
- **Answer sheets** (Assessments): set the number of items per part (A–D, A–E, A–C, True/False or write-in line), or start from a test you made.
  Print on **8.5 × 13 in, 0.3 in margins**, 1, 2 or 4 per page — one per learner of a class from Classes (names printed; NLP / T/O skipped),
  only the learners you tick (lost papers), or blank copies. Header: school name and assessment name only.
- **Cleaning points** (Attendance → Cleaning): tap a name or a leaderboard row to add or deduct points manually (any date, with a reason),
  and edit or delete any past entry.
- **Learners**: the progress meters at the top are removed.
- **ECR tags**: NLP (No longer participating), T/O (Transferred out) and **T/I (Transferred in)**. NLP and T/O are left out of grades and statistics;
  T/I learners stay in and are marked. Old "NLS" tags read as NLP.

### New in v6.11
- **Glass theme** (sunset gradient glassmorphism) — switch themes any time with the palette button in the top bar or Settings → Appearance.
- Buttons morph softly on hover. Home: **Search for a Student** stays a button until you tap it, and folds back when closed or left empty.
- Forms → SF1: every learner can be ticked for an SF10 request letter; T/I learners are marked **T/I** and listed first (priority).
- ECR: **Tag learners** button opens a list of all learners with NLS / TO choices (no more hover button beside long names).
- Anecdotal Records: 30 **pre-built comments** — 10 positive, 10 neutral, 10 needs improvement (tardiness, absenteeism, behavior, hygiene…); tap one, then edit.
- Printouts are shown and printed at ~94% so nothing reaches the paper's edge; SF10 hides the empty rows after Physical Education & Health.
- Printouts: learner names in **bold**, LRNs in red.

### New in v6.10
- Reading Progress Card: one A4 sheet per learner — English copy (left) and Filipino copy (right); Remarks and Assessor's signature are left blank for handwriting.
- All printouts now use 0.3 in margins.
- ECR: tag a learner **No longer in school** or **Transferred out** per term (row greyed out, left out of the term's statistics); **Term summary** and **Final grades (Terms 1–3)** sheets, A4 or 8.5 × 13.
- Forms → SF1: view the uploaded SF1 in the app; T/I learners (from the SF1 remarks) get **SF10 request letters** — editable in the app, several learners per letter, print or Word; tracker for 1st request · 2nd request · Urgent · Received (Received ticks Old Form 137 in Learners).
- Learners: SF10 is ticked automatically once Term 1–3 grades are complete.

### New in v6.9
- Every grade is a whole number (MAPEH, final grades, general averages, class means and medians, printouts and exports).
- Anecdotal Records: **By learner · per term** view and consolidated printouts / Word files (Term 1 · 2 · 3); each record can be set to a term (auto from the SY calendar).
- Editing a learner's name or sex now updates attendance and the ECR rosters too.
- Home: **DepEd School Calendar SY 2026–2027** (DO 009, s. 2026) — current term, what's happening now and what's coming up.
- **Welcome back** pop-up with what you did the last time you used MASTRO (also on Home → "What I did last time").
- Reading: **Reading Progress Card** — 2 per A4 landscape, one or many learners, print or download PDF (English and Filipino).
- ECR: scores at or below 75% of the highest possible score show in red.
- SF8: BMI is always computed from weight and height.

### New in v6.8.1
- Printing fix: every A4 printout (grade slips, anecdotal records, reports, SF9, ECR, SF4/SF5) now also fits US Letter and Safari's print margins — no clipped bottoms and no blank pages in between.

### New in v6.8
- **Anecdotal Records** (Forms → AR): dated observations per learner; half an A4 per record (2 per sheet, one record prints at the same half size); download as Word (.docx) to view or edit.
- Grade slips: 4 per A4 with nothing cut off; one learner's slip prints at the same quarter size.
- **Print ECR** (Classes → a class): class record with raw scores (A4 landscape) or summary of term grades.
- SF10: no more spill at the bottom; choose the paper you print on (8.5 × 13 in or A4).
- Live day, date and time at the top right; Analytics now sits after Forms.

### New in v6.7
- Sidebar: **Reading** label is back; **Analytics** opens Analysis, Assessments and Item Analysis.
- New MASTRO Drive folder; **Classes → Pack ECRs for Drive** puts every ECR in its own class folder (keep the Drive folder Restricted).
- **SF4 and SF5** built-in templates (the ones you sent), filled from MASTRO, printed on A4 with 0.3 in margins.
- **Progress slips** (Classes → a class): raw scores for Written Works, Performance Tasks and Examinations, 2 per A4, pick any learners.
- **Teacher tools** (Classes → a class): make groups, spin wheel, duck race, random pick.
- Christmas look on the active tab, and a **Friday 3:00 PM backup reminder** (both can be turned off in Settings).

### New in v6.6
- Sidebar header: centered MASTRO logo with "Developed and owned by: Jhon Joemar La Victoria"; the Reading menu shows only the BULIG logo.
- Home: the learner search now sits below the class overview.
- Learners: delete a learner from the roster (trash button on each row, or Remove learner in the profile) and a **Duplicates** finder for same-name / same-LRN copies after an SF1 upload.

### New in v6.5
- Reading (BULIG): English and Filipino reading kept separately; terms (1st–3rd) instead of quarters; date and assessor for the pre-test and every AP (plus an assessor per level group); learners marked T/O, NLP or DO are left out; BULIG logo in the sidebar and on reports; cleaner PASSED / NOT READY tagging.

### New in v6.4
- **Reading (BULIG)** — reading monitoring for your advisory class (Key Stage 3 · Phil-IRI by default):
  - **Profiling:** pre-assessment level (Level 1 → 2A → 2B → 3A → 3B → 4 → 5 → 6 → 7) and BOSY / MOSY / EOSY profile (Frustration / Instructional / Independent).
  - **Assessment periods (AP1–AP15):** tag PASSED / NOT READY per learner, grouped by level; PASSED moves the learner one level up.
  - **Groupings:** intervention groups per level after any AP, with the BULIG classification.
  - **Reports (view, then print on A4, 0.3 in margins, no overflow):** CRM Report (pre-test and per AP), List of Pupils (pre-test and per AP), Classroom Monitoring Tool (A4 landscape), Intervention groupings.
  - Home search shows each learner's current reading level.

### New in v6.3
- **Home search** — type a learner's name or LRN to see everything: grades and GA, attendance (absences, lates, seat), cleaning task and points, credentials, SF8 weight/height/BMI, report-card comments, and their grades in every ECR.
- **General Average in whole numbers** everywhere (grades table, slips, profile, analysis ranking, exports).
- **School Principal II** is now the default signatory title (old "School Head" titles are switched automatically; you can still edit it in Settings).
- **20 Cebuano pre-built comments** in SF9 → Comments.
- **Classes**: your ECRs are listed first (most recently edited first) with a "Last edited" date and time; Add a class and the drop zone are below.
- **QR task cards** fit A4 with 0.3 in margins (12 per page). Print one learner's card from the "Print one QR card" list or from the learner's pop-up — same size as the full set.
- **Cleaning groups**: save a grouping, reuse it in another week, and print the current groups.

### New in v6.2
- **Assessments** is now an AI test maker: grade + term → competencies, topics and subtopics from the built-in Grade 7 / Grade 9 English Budget of Work → number of items and test types → copy the request to Claude, paste Claude's reply → test + answer key. Edit on screen, print on A4 or 8.5 × 13 (1, 2 or 4 copies per sheet, never overflowing) or download an editable Word file (.docx, no tables).
- Every printout uses 0.3 in margins on all sides; grade slips fit 4 per A4 inside the margins.
- Learner status **Transferred In** (counted; shown in SF2/SF4).
- ECR: **titles** for each output and **notes** on any score box (never change grades).
- SF7 and SF8 built in: type the inputs, MASTRO fills the templates (SF8 computes BMI and height-for-age with the WHO tables in the template).
- SF9 logo size slider; **Name parts** check so SF10 never mixes up second first names and middle names.
- **NEW** badges on new functions until you open them.

### New in v6.1
- **Assessments** (sidebar, and on the phone's bottom bar): Create Assessment → pick the ECR section, term and column (WW 1–5, ST 1, ST 2, TE). Print answer sheets with each learner's name and a QR code (4 per A4, or 2 for long tests; or one learner's sheet). Scan with the phone camera or upload photos; scores go into that ECR column. Results and item analysis are kept per section.
- **Grades → Grade slips**: 4 per A4 (all learners or one learner), temporary copy for parents.
- SF4 prints in landscape, fitted to one page. Learners page: smaller summary, bigger checklist.

### New in v6
- **Forms → templates**: every uploaded template is kept; the one marked **Currently used** is filled (tap *Use this* to switch). SF9 shows its template in use too.
- **View filled forms** on screen (per learner for SF10, whole form for SF2–SF8) on the template's own paper size — SF10 on **8.5 × 13 in** — with **Print, PDF, Print all, Bulk PDF** and Excel.
- **Classes → Work on ECR**: Input data, Term 1–3 and Final grades as editable grids. Totals, PS, WS, Initial and Term Grade use the ECR's own formulas and transmutation table. **Download updated ECR** writes your entries back into the original file (formulas kept).
- **Item Analysis → ECR scores**: Summative Test 1, Summative Test 2 and Term Examination per section — MPS, mastery level, distribution, learners below 50%, comparison across sections.
- **Item Analysis → Budget of Work** (Word, Excel, PDF or pasted) and, in each test, **TOS & BOW check**: upload the test paper, MASTRO matches items to competencies, flags items from other terms and builds the Table of Specifications (print / Excel).
- **Back up everything**: one file with grades, attendance, seat plans, cleaning points, ECRs (including scores typed in MASTRO), tests, BOW, templates and documents. Home reminds you after 7 days.
- Sidebar: developer, version and date.

## Update your GitHub copy (you already have v1 online)
1. Unzip `MASTRO.zip`. Open the `mastro` folder.
2. In your `mastro` repository on GitHub, click **Add file → Upload files**.
3. Drag **everything inside the folder** (files and the folders `css`, `js`, `icons`, `vendor`, `templates`) into the page — v6.20 adds `js/itemsheet.js`, `js/funds.js` and `js/planner.js`; v6.12–v6.19 changed files and added `js/omr.js`, `js/asheet.js`, `js/scan.js` and `js/philiri.js` (v6.19 adds no new files); v6.11 changes files only (no new files); v6.10 added `js/sf10req.js` and `templates/SF10_Request_Template.docx`; v6.9 added `js/calendar.js`, `templates/RPC_English.jpg` and `templates/RPC_Filipino.jpg`; v6.8 added `js/anecdotal.js`; v6.7 added `js/classtools.js`, `templates/SF4_Template.xlsx` and `templates/SF5_Template.xlsx`; v6.5 added `icons/bulig.png` and `icons/bulig-mark.png`; v6.4 added `js/reading.js`; v6.2 added `js/bowdata.js`, `js/sf78.js`, `templates/SF7_Template.xlsx` and `templates/SF8_Template.xlsx`; v6.1 added `js/assess.js`; v6 added `js/xlsxview.js`, `js/ecredit.js`, `js/tests.js`, `vendor/pdf.min.js` and `vendor/pdf.worker.min.js`;
   then **Commit changes**. Files with the same name are replaced.
4. Optional clean-up: `js/app.js` and `vendor/exceljs.min.js` are no longer used — you can delete them on GitHub.
5. Wait 1–2 minutes, then open your app link. On iPhone, open MASTRO once while online so it saves the new version.
   (If you still see the old version, close the app fully and open it again.)

Your grades and settings stay on each device and carry over to v2. Your SeatCheck data (as of the backup you sent)
is already loaded; to bring in newer SeatCheck records, go to **Attendance → Manage → Import SeatCheck backup**.

## First-time setup (new device)
1. GitHub → **Settings → Pages** → Branch `main`, folder `/ (root)` → Save.
2. App link: `https://YOUR-USERNAME.github.io/mastro/`
3. iPhone: open in Safari → Share → **Add to Home Screen**.

## Your data (important — privacy)
- **No learner data is inside the app files.** GitHub Pages repositories are public, so names, LRNs and grades are never uploaded there.
- Your class data is in `MASTRO-my-data.json` (sent separately). Keep it in your **private** Google Drive — **do not upload it to GitHub**.
- New device: open MASTRO → Home → **Restore my data file** → choose `MASTRO-my-data.json`.
- A device that already has your data: don't restore (it would replace newer attendance). Just upload the ECRs in **Classes**.

- Saved only on the device (browser storage). Use **Settings → Back up everything** often and keep the file in your Google Drive folder.
- To move data to another device: **Settings → Restore backup** there.
- Clearing Safari website data deletes MASTRO data — keep backups.
- When you change files later, also edit `sw.js` and raise `mastro-v6.20.0` (e.g. to `mastro-v6.20.1`) so devices download the update.
- Restore points stay on the device they were made on. They help you undo a mistake; they do not replace **Back up everything**.
