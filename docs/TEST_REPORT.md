# AME PT — Actual test execution report
Date: 2026-11-26T09:33Z · Build: AME PT v0.1.0 (web) · Environment: Linux, Node v22.23.5, Chromium (Playwright)

## 1. Engine unit tests — `node --test tests/engine.test.js`
```
ok 1 - Berg: total, fall-risk cut-off, incomplete rejected
ok 2 - TUG / 5xSTS / FRT thresholds
ok 3 - 10MWT speed and Perry categories
ok 4 - ODI percentage incl. one missing section; NDI; LEFS
ok 5 - MAS, FAC, MMT, ROM, AMP, ISNCSCI validation
ok 6 - Trend detection: improved / deteriorated / plateau / insufficient
ok 7 - Safety: PE is critical and blocks everything
ok 8 - Safety: DVT blocks LE exercise but not breathing
ok 9 - Safety: autonomic dysreflexia only for SCI ≥ T6 with BP rise or symptoms
ok 10 - Safety: cauda equina critical
ok 11 - Safety: vital-sign thresholds (CV and respiratory, SpO2 escalation)
ok 12 - Postoperative restrictions: missing WB blocks loading; NWB blocks gait
ok 13 - Amputation: prosthetic gait blocked without clearance and with skin injury
ok 14 - Modality contraindications
ok 15 - Critical alerts cannot be dismissed; escalation needs documentation
ok 16 - Clinical mode: unapproved (draft) rules are inactive
ok 17 - Reasoning: stroke scenario produces explainable problems with findings and sources
ok 18 - Reasoning: missing data detection (postop ACL without WB)
ok 19 - Reasoning: conflicting findings detected
ok 20 - Reasoning: SCI without baseline BP flagged missing; amputee clearance missing
ok 21 - Treatment plan: blocked interventions & approval rules & versioning
ok 22 - SOAP note never fabricates observations
ok 23 - Angle from points (manual goniometry)
ok 24 - Permissions
ok 25 - Encryption: wrap/unwrap data key with PIN, wrong PIN fails, round-trip JSON
ok 26 - Anonymised export removes identifiers
ok 27 - Content library completeness: 24 named special tests, bilingual fields
ok 28 - Synthetic scenarios: all five patients score without errors
# tests 28
# pass 28
# fail 0
```

## 2. End-to-end UI tests — `python3 tests/ui_test.py`
```
PASS Login screen defaults to Arabic RTL
PASS Wrong PIN rejected
PASS Therapist login → dashboard
PASS Stored data is encrypted (no plaintext MRN/name)
PASS Language toggle → English LTR
PASS No JS errors across all pages/tabs in both languages
PASS No missing translation keys
PASS Berg live preview = 42 with fall-risk interpretation
PASS Berg saved to history
PASS Missing TUG time shows validation error
PASS Reasoning lists problems for stroke patient
PASS Plan draft created
PASS Therapist approves plan
PASS Session starts when no critical alert
PASS Monitoring flag pauses
PASS SOAP built from recorded data, unrecorded fields marked
PASS Session saved
PASS Critical PE alert shown with stop message
PASS Critical alert has no acknowledge button (cannot dismiss)
PASS Session blocked while critical alert open
PASS Escalation without documentation refused
PASS Documented escalation accepted
PASS ACL postop: missing weight-bearing flagged
PASS Outcome charts rendered with trend
PASS English progress report generated inside Arabic UI
PASS Duplicate MRN rejected
PASS Patient registered
PASS Data persists across reload (decrypt OK)
PASS Assistant cannot approve/revise plans
PASS Assistant cannot create patients
PASS Clinical mode: unapproved rules inactive
PASS Approved rule becomes active in clinical mode
PASS Audit log records actions
PASS No horizontal overflow on 390px mobile
PASS No JS errors overall
RESULT 35/35
```

## 3. Not tested / not testable here
- Flutter/Android APK build: not performed (no Flutter or Android SDK in environment, no network).
- Live camera capture: headless browser has no camera; photo-upload goniometry path and angle math unit-tested only.
- Printing to PDF and file downloads: not verified inside the embedded artifact viewer (sandbox blocks them).
- Real-device performance, accessibility audit with screen readers, penetration testing.

**These are technical software tests. They are NOT clinical validation.**
