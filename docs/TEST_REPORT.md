# AME PT v0.2.0 — Actual test execution report
Date: 2026-11-27T12:39Z

## 1. Unit tests (Node) — clinical engine, motion-sensor algorithms, pose geometry
```
# tests 40
# pass 40
# fail 0
```
Also executed automatically in GitHub Actions on every build (step "Unit tests").

## 2. End-to-end UI (Chromium, Arabic + English, all pages/tabs): 35 / 35 passed

## 3. Phone-capability UI tests (mocked Android bridge, fake camera, simulated pose landmarks & device-motion events): 26 / 26
PASS Biometric login button shown for enrolled user
PASS Biometric unlock calls native
PASS Native biometric callback logs in
PASS QR card on patient overview
PASS QR scan opens the right patient
PASS Dictation mic buttons added to textareas
PASS PDF share/save buttons on reports
PASS Save PDF passes full Arabic HTML document to native
PASS Share asks confidentiality confirmation
PASS Share PDF called with share=true
PASS Voice test uses native TTS in Arabic
PASS Reminder scheduled natively (08:30 daily)
PASS Biometric enrol refused with wrong PIN
PASS Biometric enrol after PIN verification
PASS Live angle displayed from pose
PASS Over-limit error pauses coaching and requests therapist review
PASS Error cue vibrates + speaks
PASS Repetitions counted from pose (≥1)
PASS Monitoring session saved with peak & errors
PASS Peak saved as ROM assessment (pose-2D)
PASS Keep-screen-on toggled
PASS Motion sensors detected
PASS Inclinometer reads 47° after rotation
PASS Inclinometer ROM saved
PASS IMU gait: cadence ≈100 steps/min reported
PASS No JS errors

## 4. Pose engine integration check
The MediaPipe Pose Landmarker files extracted from the built APK (v0.2.0-build4) were loaded in Chromium: engine status **ready**, GPU delegate, load time ≈0.3 s, detection API executed. Detection on real people was **not** tested here (no human video available in the test environment).

## 5. Android build
GitHub Actions build v0.2.0-build4: success. APK 13.9 MB, contains web app, MediaPipe bundle, WASM and pose model.

## Not tested
- On a physical Android device: camera permission flow, real pose tracking accuracy, TTS Arabic voice, vibration, notifications, biometric prompt, PDF rendering/sharing, QR scanning, dictation, real sensor data.
- Measurement validity (pose angles, inclinometer, sway, gait) against reference instruments.

**Technical tests only — not clinical validation.**
