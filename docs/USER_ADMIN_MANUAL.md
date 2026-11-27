# AME PT — Adult Physiotherapy Intelligence System (v0.1.0)
**نظام ذكاء العلاج الطبيعي للبالغين** — Bilingual العربية (RTL) / English (LTR) · offline-first · decision support under clinical control.

> ⚠ Not clinically validated. Synthetic data only. Intended for possible use at Hamad Rehabilitation Hospital, Gaza **subject to institutional approval, security review and clinical validation**.
> ⚠ غير مُتحقق منه سريرياً. بيانات افتراضية فقط. الاستخدام في مستشفى حمد للتأهيل مشروط بالموافقة المؤسسية والمراجعة الأمنية والتحقق السريري.

---
## 1. Installation / التثبيت
**Option A — single file (recommended, fully offline):** copy `AME_PT.html` to the tablet/phone/PC and open it in Chrome or Edge. Everything (code, libraries, content) is inside the file; no internet needed. Camera, printing to PDF and downloads work in this mode.
On Android Chrome: open the file → ⋮ menu → *Add to Home screen* to get an app icon.

**الخيار أ — ملف واحد (موصى به):** انسخ ملف `AME_PT.html` إلى الجهاز وافتحه في Chrome أو Edge. يعمل دون إنترنت بالكامل. على أندرويد: القائمة ⋮ ← «إضافة إلى الشاشة الرئيسية».

**Option B — hosted artifact link:** works for demonstration, but the embedded viewer blocks camera, print and downloads.

Data are stored only in that browser on that device (encrypted). Different browsers/devices do not share data — use encrypted backup/restore to move data.

**Build from source:** `python3 build.py` → `dist/index.html`. Tests: `node --test tests/engine.test.js` and `python3 tests/ui_test.py` (needs Playwright + Chromium).

## 2. Demo accounts / حسابات تجريبية
| Role / الدور | Username | PIN |
|---|---|---|
| Administrator / مسؤول | admin | 111111 |
| Physiotherapist / أخصائي | therapist | 222222 |
| PT assistant / مساعد | assistant | 333333 |
| Department manager / مدير قسم | manager | 444444 |

Change all PINs (Administration → Change my PIN) and create real users before any non-demo use. Auto-lock after 5 minutes of inactivity.

## 3. User manual (physiotherapist) / دليل المستخدم
1. **Language**: button «English / العربية» in the top bar switches the whole interface and direction. Reports can be generated in either language independently.
2. **Patients → New patient**: MRN and name required; record diagnoses from the physician, surgical details (date, weight-bearing, ROM limits), amputation/clearance, SCI level + baseline BP, contraindications, goals and consent.
3. **Assessment tab**: Berg, TUG, 10MWT, 6MWT, 5xSTS, FRT, FAC, NPRS, MAS, MMT, goniometric ROM, ODI, NDI, LEFS, AMP total, ISNCSCI level/AIS, Borg, special tests. Built-in stopwatch for timed tests. Live scoring with the cited interpretation; incomplete forms are refused.
4. **Safety tab**: enter manually measured vitals, red-flag symptoms, planned activities and modalities → *Run safety screening*. Alerts show severity, findings, action, source, and which activities are blocked. **Critical alerts cannot be dismissed**; they require documented escalation (recipient + note) and block session start.
5. **Clinical reasoning tab**: diagnosis/findings → impairment → activity → participation → draft SMART goal → intervention option, each with the recorded findings and source. Lists missing information, conflicting findings and referrals. No confidence percentages. Approve / reject / explain each item.
6. **Treatment plan tab**: drafts are created only from approved problems; every intervention must link to a goal; safety-blocked interventions prevent approval; goals need measurable numbers. Only a physiotherapist approves. Revisions create a new version; history is kept.
7. **Sessions tab**: pre-session check → session timer, repetition counter, exercise log, therapist monitoring log (flag error = pause; therapist approves continuation), pain before/after, response, adverse events → SOAP note generated only from what was recorded (unrecorded = "not recorded").
8. **Outcomes tab**: charts per measure with transparent trend rule (change vs. configurable threshold → possible improvement / deterioration / plateau). Plans are never changed automatically.
9. **Team & referrals**, **Reports** (initial assessment, plan, progress, SOAP, HEP, referral, discharge; Arabic or English; print to PDF).
10. **Camera goniometry**: capture or upload a photo, tap proximal–vertex–distal points, choose angle→ROM conversion, record uncertainty, save as ROM. Requires photo consent. Lighting check included.

## 4. Administrator manual / دليل المسؤول
- **Operating mode**: *Demo* runs draft rules (labelled "draft"); *Clinical* runs **only approved rules** — all shipped rules are drafts until reviewed.
- **Clinical knowledge rules**: each rule shows ID, kind, version, source, status; approve ✓ / reject ✕ / back to draft ↺ (reviewer recorded).
- **Users**: add user (username, name, role, 6-digit PIN), deactivate. Roles: admin, therapist, assistant, manager.
- **Encrypted backup / restore**, **reset demo database** (type RESET).
- **Audit log**: logins, views, creations, approvals, escalations, exports.
- **Department reports**: monthly stats, sessions per therapist (workload only — not a performance ranking), anonymised CSV export.

## 5. Security documentation / الأمان
- Data encrypted at rest with AES-GCM-256 (WebCrypto). A random data key is wrapped separately for each user with a key derived from the PIN (PBKDF2-SHA256, 150 000 iterations, per-user salt). Wrong PIN cannot decrypt.
- No API keys, no network calls, no external AI processing; no data leave the device except via user-initiated backup/anonymised export.
- Role-based permissions; automatic lock; consent-gated photography; audit log; clinical vs. academy data separated.
- Limitations: a 6-digit PIN is brute-forceable offline if the device is stolen — use device encryption + screen lock; browser storage can be cleared by the user/OS; no server-side audit; no MDM. **Institutional security approval required before real deployment.**

## 6. Clinical validation protocol (proposed) / بروتوكول التحقق السريري المقترح
1. Content review: two senior physiotherapists + rehabilitation physician review every rule, threshold and library entry; approve/reject in-app; record reviewer.
2. Scoring verification: 30 paper-scored assessments per instrument re-entered; require 100 % agreement.
3. Safety engine: 50+ vignette cases (incl. DVT, PE, AD, CES, postoperative restrictions) scored independently by clinicians vs. engine; report sensitivity for critical alerts and false-alarm rate; no missed critical case accepted.
4. Reasoning: clinicians rate relevance/appropriateness of suggested problems/goals on synthetic then de-identified real cases.
5. Usability pilot with Arabic- and English-speaking staff (SUS), supervised, shadow mode (no influence on care) for 4 weeks.
6. Camera goniometry: agreement vs. universal goniometer (Bland–Altman) per joint before use.
7. Ethics/IRB approval, data-protection review, incident reporting pathway.

## 7. Known limitations / القيود المعروفة
See the in-app page *Limitations & about*. Key items: no APK (web app instead); no automatic pose estimation / rep counting / video gait parameters; no LLM assistant; questionnaire wording not reproduced (licensing); AMP K-level and full ISNCSCI not computed; no DOCX/XLSX export; no FHIR/AME OT link; no backend/multi-device sync; diagnostic accuracy values deliberately left empty.

## 8. Release notes
**v0.1.0 (2026-11-26)** — first working build: bilingual RTL/LTR UI, encrypted offline storage, RBAC, patients, 17 standardised measures, 24 special tests, 16 exercises, manual-therapy evidence table, 18 safety rules, 10 reasoning rules, plan approval + versioning, sessions + SOAP, outcomes trends, inventory with shortages/alternatives (NIS), referrals, 7 report types, department stats, anonymised export, admin rule governance, audit, backup/restore, academy (3 cases, 6 MCQs), 5 synthetic patients. Tests: 28 engine + 35 UI, all passing (see TEST_REPORT.md).

---
## v0.2.0 — Phone capabilities / قدرات الهاتف
| Feature | Where | Notes |
|---|---|---|
| AI pose camera (MediaPipe, on-device, offline) | Smart camera | Live joint angle, exercise monitoring with rep counting, error detection (permitted-angle limit, trunk lean, knee valgus) → coaching pauses, vibration + voice cue, therapist approves continuation; gait video (cadence, step-time symmetry/CV, knee peaks, trunk lean); posture snapshot. Requires photo consent; blocked when a critical alert is open. 2-D estimates. |
| Motion sensors | Motion sensors lab | Phone inclinometer ROM; balance sway (RMS, path, 95% ellipse) at L5; gait with phone at waist (steps, cadence, CV, symmetry, speed/step length if distance given); instrumented TUG with automatic turn detection and auto-stop. |
| Voice & vibration | Phone tools | Arabic/English text-to-speech coaching, rep counting aloud, countdowns; vibration on errors. Install the Arabic voice in Android TTS settings if missing. |
| Reminders | Phone tools | Local notifications (daily or once), survive reboot. Do not write patient names (lock screen). |
| Fingerprint / face unlock | Phone tools → enable; login screen | PIN sealed in Android Keystore, released only after strong biometric. Re-enrol after fingerprint changes. |
| PDF share / save | Patient → Reports | Arabic-correct PDF rendered by Android; share via WhatsApp/email after confidentiality confirmation; audited. |
| QR patient cards | Patient overview; Phone tools → scan | QR holds only the MRN. |
| Voice dictation 🎤 | All note fields | Android speech recognition; offline only with offline speech packs. |
| Keep screen on | During recordings | — |

**Signing:** builds are signed with a committed *pilot* key so updates install over previous versions (v0.1.0 must be uninstalled once). For real deployment add a private keystore as GitHub secrets (`AMEPT_KEYSTORE_B64`, `AMEPT_KEYSTORE_PASS`, `AMEPT_KEY_ALIAS`, `AMEPT_KEY_PASS`).
**Third-party:** MediaPipe Tasks Vision 0.10.14 and Pose Landmarker Lite model (Apache-2.0, Google); ZXing / zxing-android-embedded (Apache-2.0).
