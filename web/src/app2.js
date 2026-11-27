/* AME PT — phone-capability modules: smart camera (pose), motion lab (IMU), voice & alerts, reminders,
 * biometric unlock, PDF sharing, QR patient cards, dictation. Native features use window.AndroidBridge (Android app);
 * every feature degrades gracefully in a plain browser. */
(function () {
  'use strict';
  const A = window.AME, U = window.__AME_UI; if (!U) return;
  const { t, tx, esc, $, $$, today, nowISO, uid, shell, toast, opt, field, inp, chk, val, getP, pick, JOINTS, can, commit, persist, audit } = U;
  const DB = () => U.getDB(); const lang = () => U.prefs().lang;
  const AB = window.AndroidBridge;
  const has = f => !!(AB && typeof AB[f] === 'function');

  Object.assign(U.D, {
    nav_smart: ['Smart camera (AI pose)', 'الكاميرا الذكية (تتبع الوضعية)'], nav_motion: ['Motion sensors lab', 'مختبر حساسات الحركة'], nav_tools: ['Phone tools & alerts', 'أدوات الهاتف والتنبيهات'],
    eng_loading: ['Loading on-device pose model…', 'جارٍ تحميل نموذج تتبع الوضعية على الجهاز…'], eng_ready: ['Pose engine ready (on-device, offline)', 'محرك تتبع الوضعية جاهز (على الجهاز، دون إنترنت)'], eng_unavail: ['Pose engine not available here. It is bundled in the Android app (AME PT APK).', 'محرك تتبع الوضعية غير متاح هنا. إنه مضمّن في تطبيق أندرويد (AME PT APK).'],
    mode: ['Mode', 'الوضع'], m_angle: ['Live joint angle', 'زاوية المفصل المباشرة'], m_monitor: ['Exercise monitoring + reps', 'مراقبة التمرين + عدّ التكرارات'], m_gait: ['Gait video (side view)', 'فيديو المشي (من الجانب)'], m_posture: ['Posture snapshot (front view)', 'لقطة القوام (من الأمام)'],
    camFront: ['Front camera', 'الكاميرا الأمامية'], camBack: ['Back camera', 'الكاميرا الخلفية'], startCam: ['Start', 'ابدأ'], stopSave: ['Stop & save', 'إيقاف وحفظ'], stopOnly: ['Stop', 'إيقاف'],
    rest: ['Rest angle (°)', 'زاوية الراحة (°)'], target: ['Target angle (°)', 'الزاوية المستهدفة (°)'], maxPerm: ['Max permitted angle (°) — surgical limit', 'أقصى زاوية مسموحة (°) — قيد جراحي'], maxLean: ['Max trunk lean (°)', 'أقصى ميل للجذع (°)'], maxValgus: ['Max knee valgus (ratio, front view)', 'أقصى انحراف للركبة للداخل (نسبة، من الأمام)'],
    quality: ['Tracking quality', 'جودة التتبع'], reps: ['Reps', 'التكرارات'], partials: ['Incomplete', 'غير مكتملة'], peak: ['Peak', 'الذروة'], minv: ['Min', 'الأدنى'],
    reviewReq: ['Coaching paused — therapist review required', 'تم إيقاف التوجيه — مطلوب مراجعة المعالج'], errLog: ['Error log', 'سجل الأخطاء'],
    savePeakRom: ['Save peak as ROM assessment', 'حفظ الذروة كتقييم مدى حركي'], approvedEx: ['Approved exercise (from plan)', 'التمرين المعتمد (من الخطة)'], freeEx: ['— free measurement —', '— قياس حر —'],
    critBlock: ['Monitoring blocked: patient has an open critical safety alert.', 'المراقبة محظورة: لدى المريض تنبيه سلامة حرج مفتوح.'],
    recGait: ['Record walk', 'تسجيل المشي'], gaitRes: ['Gait estimates', 'تقديرات المشي'], cadence: ['Cadence (steps/min)', 'الإيقاع (خطوة/دقيقة)'], steps: ['Steps', 'الخطوات'], stepCV: ['Step-time variability (CV %)', 'تفاوت زمن الخطوة (%)'], symmetry: ['Step-time symmetry ratio', 'نسبة تماثل زمن الخطوة'], speed: ['Speed (m/s)', 'السرعة (م/ث)'], stepLen: ['Mean step length (m)', 'متوسط طول الخطوة (م)'], kneePeak: ['Peak knee flexion L / R (°)', 'أقصى ثني للركبة يسار / يمين (°)'], leanMean: ['Mean trunk lean (°)', 'متوسط ميل الجذع (°)'],
    capture: ['Capture', 'التقاط'], shoulderTilt: ['Shoulder tilt (°)', 'ميل الكتفين (°)'], pelvisTilt: ['Pelvic tilt (°)', 'ميل الحوض (°)'], trunkLean: ['Trunk lean (°)', 'ميل الجذع (°)'],
    records: ['Instrumented records', 'السجلات المقيسة بالأجهزة'], viewSetup: ['Setup: phone on tripod/stable surface ~2–3 m away, perpendicular to the movement, whole body in frame, good light, tight clothing.', 'الإعداد: الهاتف على حامل ثابت على بعد 2–3 م، عمودي على مستوى الحركة، الجسم كاملاً في الصورة، إضاءة جيدة، ملابس غير فضفاضة.'],
    twoD: ['2-D estimate (±5–10° typical). Not a substitute for goniometry when precision matters.', 'تقدير ثنائي الأبعاد (±5–10° عادة). لا يغني عن المنقلة عند الحاجة للدقة.'],
    t_incl: ['Inclinometer ROM', 'قياس المدى بمقياس الميل'], t_sway: ['Balance sway', 'تمايل التوازن'], t_gaitimu: ['Gait (phone at waist)', 'المشي (الهاتف على الخصر)'], t_itug: ['Instrumented TUG', 'اختبار TUG المقيس'],
    sensNA: ['Motion sensors not reporting. Use the Android app on a phone with accelerometer and gyroscope.', 'حساسات الحركة لا ترسل بيانات. استخدم تطبيق أندرويد على هاتف فيه مقياس تسارع وجيروسكوب.'],
    zero: ['Set zero (start position)', 'تصفير (وضع البداية)'], holdStill: ['Hold the phone still…', 'ثبّت الهاتف…'], current: ['Current', 'الحالي'], inclHelp: ['Strap the phone flat on the moving segment (e.g., shin for knee, forearm for elbow). Set zero at the start position, then move through range.', 'ثبّت الهاتف على الجزء المتحرك (مثل الساق للركبة، الساعد للمرفق). صفّر في وضع البداية ثم حرّك عبر المدى.'],
    swayHelp: ['Fix the phone upright at the lower back (belt, L5). Patient stands still for 30 s. Supervise — guard against falls.', 'ثبّت الهاتف عمودياً أسفل الظهر (حزام، L5). يقف المريض ثابتاً 30 ثانية. بإشراف — احمِ المريض من السقوط.'], cond: ['Condition', 'الحالة'],
    c_eo: ['Eyes open, firm surface', 'عينان مفتوحتان، سطح صلب'], c_ec: ['Eyes closed, firm surface', 'عينان مغمضتان، سطح صلب'], c_foam: ['Eyes open, foam', 'عينان مفتوحتان، إسفنج'], c_tandem: ['Tandem stance', 'وقوف ترادفي'],
    durationS: ['Duration (s)', 'المدة (ث)'], rmsTotal: ['RMS sway acceleration (m/s²)', 'جذر متوسط مربع تسارع التمايل (م/ث²)'], jerk: ['Sway path rate (m/s²/s)', 'معدل مسار التمايل'], area: ['95% ellipse area', 'مساحة القطع الناقص 95%'],
    gaitHelp: ['Phone fixed at the waist (belt, centre of back). Walk at comfortable speed. Enter distance for speed and step length.', 'الهاتف مثبت على الخصر (حزام، منتصف الظهر). امشِ بسرعة مريحة. أدخل المسافة لحساب السرعة وطول الخطوة.'],
    itugHelp: ['Phone on chest or belt. Seated in chair; on "start" stand, walk 3 m, turn, return, sit. Stops automatically after sitting (or press Stop).', 'الهاتف على الصدر أو الحزام. جالساً على الكرسي؛ عند «ابدأ» قف، امشِ 3 م، استدر، ارجع واجلس. يتوقف تلقائياً بعد الجلوس (أو اضغط إيقاف).'],
    midTurn: ['Mid-walk turn duration (s)', 'مدة الاستدارة أثناء المشي (ث)'], sitTurn: ['Turn-to-sit duration (s)', 'مدة الاستدارة للجلوس (ث)'], totalS: ['Total time (s)', 'الزمن الكلي (ث)'], saveAs: ['Save as', 'حفظ كـ'], firstVsLast: ['First vs latest', 'الأول مقابل الأحدث'],
    voice: ['Voice coaching', 'الإرشاد الصوتي'], voiceOn: ['Enable voice coaching & counting', 'تفعيل الإرشاد الصوتي والعدّ'], voiceLang: ['Voice language (patient)', 'لغة الصوت (للمريض)'], rate: ['Speech rate', 'سرعة الكلام'], test: ['Test', 'تجربة'], vibrateOn: ['Vibrate on errors/alerts', 'اهتزاز عند الأخطاء والتنبيهات'],
    reminders: ['Reminders (device notifications)', 'التذكيرات (إشعارات الجهاز)'], remText: ['Reminder text (avoid patient names — visible on lock screen)', 'نص التذكير (تجنب أسماء المرضى — يظهر على شاشة القفل)'], time: ['Time', 'الوقت'], repeat: ['Repeat', 'التكرار'], daily: ['Daily', 'يومياً'], once: ['Once (date)', 'مرة واحدة (تاريخ)'], addRem: ['Add reminder', 'إضافة تذكير'], remNA: ['Device notifications need the Android app.', 'إشعارات الجهاز تحتاج تطبيق أندرويد.'],
    bio: ['Fingerprint / face unlock', 'الدخول بالبصمة / الوجه'], bioEnable: ['Enable for my account on this device', 'تفعيل لحسابي على هذا الجهاز'], bioDisable: ['Disable', 'إيقاف'], bioLogin: ['Sign in with fingerprint', 'الدخول بالبصمة'], bioNA: ['Biometric unlock needs the Android app and an enrolled fingerprint/face.', 'الدخول بالبصمة يحتاج تطبيق أندرويد وبصمة/وجه مسجلين في الجهاز.'], confirmPin: ['Confirm your PIN', 'أكّد رمزك السري'],
    qr: ['Patient QR card', 'بطاقة QR للمريض'], scanQr: ['Scan patient QR', 'مسح QR المريض'], qrNote: ['QR contains only the MRN — no name or clinical data.', 'رمز QR يحتوي رقم الملف فقط — بلا اسم أو بيانات سريرية.'], notFound: ['Patient not found', 'المريض غير موجود'], printCard: ['Print card', 'طباعة البطاقة'],
    sharePdf: ['Share PDF (WhatsApp, email…)', 'مشاركة PDF (واتساب، بريد…)'], savePdf: ['Save PDF to Downloads', 'حفظ PDF في التنزيلات'], shareWarn: ['This report contains identifiable patient data. Share only through channels authorised by the hospital. Continue?', 'هذا التقرير يحتوي بيانات معرّفة للمريض. شاركه فقط عبر القنوات المعتمدة من المستشفى. هل تتابع؟'], yes: ['Yes', 'نعم'], no: ['No', 'لا'],
    caps: ['Phone capabilities on this device', 'قدرات الهاتف على هذا الجهاز'], available: ['available', 'متاح'], notAvail: ['not available', 'غير متاح'], dictation: ['Voice dictation in notes (🎤)', 'إملاء صوتي في الملاحظات (🎤)'], dictNote: ['Uses Android speech recognition; offline only if the Arabic/English offline speech pack is installed.', 'يستخدم التعرف على الكلام في أندرويد؛ يعمل دون إنترنت فقط إذا كانت حزمة الكلام دون اتصال مثبتة.'],
    keepAwake: ['Screen kept on during recording', 'الشاشة تبقى مضاءة أثناء التسجيل'], cam_c: ['Camera', 'الكاميرا'], motion_c: ['Motion sensors', 'حساسات الحركة'], tts_c: ['Text-to-speech', 'تحويل النص إلى كلام'], vib_c: ['Vibration', 'الاهتزاز'], notif_c: ['Notifications', 'الإشعارات'], pdf_c: ['PDF share', 'مشاركة PDF'], qr_c: ['QR scan / generate', 'مسح / إنشاء QR'], pose_c: ['On-device pose AI', 'ذكاء تتبع الوضعية على الجهاز']
  });

  /* ---------------- Native wrappers ---------------- */
  const voiceCfg = () => Object.assign({ on: true, lang: 'ar', rate: 1, vibrate: true }, (DB() && DB().settings.voice) || {});
  const N = {
    speak(text, l) { const v = voiceCfg(); if (!v.on || !text) return; l = l || v.lang;
      if (has('speak')) return AB.speak(String(text), l, v.rate);
      try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(String(text)); u.lang = l === 'ar' ? 'ar-SA' : 'en-GB'; u.rate = v.rate; speechSynthesis.cancel(); speechSynthesis.speak(u); } } catch (e) { } },
    vibrate(ms) { if (!voiceCfg().vibrate) return; if (has('vibrate')) return AB.vibrate(ms || 300); try { navigator.vibrate && navigator.vibrate(ms || 300); } catch (e) { } },
    keepOn(b) { if (has('keepScreenOn')) AB.keepScreenOn(!!b); },
    cueText(o) { return o ? o[voiceCfg().lang] || o.en : ''; }
  };
  window.__AME_N = N;
  window.__ameNative = window.__ameNative || {};

  const ensureArr = k => { const d = DB(); d[k] = d[k] || []; return d[k]; };
  const ptSelect = (id, sel) => `<select id="${id}">${DB().patients.filter(p => p.status !== 'discharged').map(p => opt(p.id, p.name + ' — ' + p.mrn, sel)).join('')}</select>`;
  const openCrit = pid => DB().alerts.some(a => a.patientId === pid && a.state === 'open' && a.severity === 'critical');
  const POSE_JOINTS = Object.keys(A.pose.JOINTS);
  const numWord = n => String(Math.round(n));

  /* ======================= SMART CAMERA ======================= */
  let camStream = null, camLoop = null;
  function stopCam() { if (camLoop) cancelAnimationFrame(camLoop); camLoop = null; if (camStream) camStream.getTracks().forEach(x => x.stop()); camStream = null; N.keepOn(false); }
  window.addEventListener('hashchange', stopCam);

  function pgSmart() {
    const d = DB(); const pid = sessionStorageGet('ame_pid') || (d.patients[0] && d.patients[0].id);
    shell('smartcam', `<h1>${t('nav_smart')}</h1><div id="engst" class="banner">${t('eng_loading')}</div><div class="muted" style="margin-bottom:8px">${t('viewSetup')}</div>
      <div class="card"><div class="grid">${field(t('patient'), ptSelect('sp', pid))}${field(t('mode'), `<select id="smode">${['angle', 'monitor', 'gait', 'posture'].map(m => opt(m, t('m_' + m))).join('')}</select>`)}
        ${field(t('joint'), `<select id="sj">${POSE_JOINTS.map(k => opt(k, pick(JOINTS[k] || [k, k]))).join('')}</select>`)}${field(t('side'), `<select id="ss">${opt('L', t('left'))}${opt('R', t('right'))}</select>`)}
        ${field(t('cam_c'), `<select id="sface">${opt('environment', t('camBack'))}${opt('user', t('camFront'))}</select>`)}</div>
        <div id="moncfg" class="grid" style="margin-top:8px"></div>
        <div class="row" style="margin-top:10px"><button class="btn pri" id="sstart">${t('startCam')}</button><button class="btn" id="sstop" disabled>${t('stopSave')}</button></div><div class="muted">${t('twoD')}</div></div>
      <div id="critb"></div>
      <div style="position:relative"><canvas id="scv" class="cam" width="640" height="480" style="width:100%"></canvas><video id="svid" playsinline muted style="display:none"></video>
        <div id="sbanner" class="banner crit" style="display:none;position:absolute;top:8px;inset-inline:8px"></div></div>
      <div class="grid g3" id="slive"></div><div class="row"><button class="btn danger" id="sapprove" style="display:none">${t('approveCont')}</button><button class="btn" id="scap" style="display:none">${t('capture')}</button></div>
      <div id="sres"></div><div class="card"><h3>${t('errLog')}</h3><div id="slog" class="muted">—</div></div><div id="srec"></div>`);
    const eng = A.pose.Engine;
    const setEng = () => { const el = $('#engst'); if (!el) return; el.className = 'banner' + (eng.status === 'unavailable' ? ' crit' : ''); el.textContent = eng.status === 'ready' ? t('eng_ready') + ' · ' + eng.delegate : eng.status === 'unavailable' ? t('eng_unavail') : t('eng_loading'); };
    eng.load().then(setEng); setEng();
    const cfg = () => {
      const m = val('smode'); const plan = d.plans[val('sp')];
      $('#sj').parentElement.style.display = (m === 'angle' || m === 'monitor') ? '' : 'none'; $('#ss').parentElement.style.display = $('#sj').parentElement.style.display;
      $('#moncfg').innerHTML = m === 'monitor' ? `${field(t('approvedEx'), `<select id="sex">${opt('', t('freeEx'))}${plan && plan.status === 'approved' ? plan.interventions.filter(i => !i.blocked).map(i => opt(i.id, i.text)).join('') : ''}</select>`)}${field(t('rest'), inp('slow', '15', 'number'))}${field(t('target'), inp('shigh', '90', 'number'))}${field(t('maxPerm'), inp('smax', '', 'number'))}${field(t('maxLean'), inp('slean', '', 'number'))}${field(t('maxValgus'), inp('svalg', '', 'number', 'step="0.05"'))}` : m === 'gait' ? `${field(t('distance'), inp('sdist', '', 'number'))}` : '';
      const ps = getP(val('sp')); $('#critb').innerHTML = ps && openCrit(ps.id) ? `<div class="banner crit">${t('critBlock')}</div>` : ''; renderRecords();
    };
    $('#smode').onchange = cfg; $('#sp').onchange = () => { sessionStorageSet('ame_pid', val('sp')); cfg(); }; cfg();

    let run = null;
    $('#sstart').onclick = async () => {
      const p = getP(val('sp')); if (!p) return;
      if (openCrit(p.id)) return toast(t('critBlock'));
      if (!p.consentPhoto) return toast(t('noConsent'));
      if (eng.status !== 'ready' && !(await eng.load())) { setEng(); return toast(t('eng_unavail')); }
      try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: val('sface'), width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); }
      catch (e) { return toast(t('camFail')); }
      const v = $('#svid'); v.srcObject = camStream; await v.play(); N.keepOn(true);
      const cv = $('#scv'); cv.width = v.videoWidth || 640; cv.height = v.videoHeight || 480; const ctx = cv.getContext('2d'); const aspect = cv.width / cv.height;
      const mode = val('smode'), joint = val('sj'), side = val('ss');
      run = { p, mode, joint, side, aspect, t0: performance.now(), sm: new A.pose.Smoother(5), peak: null, min: null, frames: [], errors: [], approvals: [], paused: false, last: null, lastSpeak: 0,
        rc: mode === 'monitor' ? new A.pose.RepCounter(Number(val('slow')) || 15, Number(val('shigh')) || 90) : null,
        fc: mode === 'monitor' ? new A.pose.FormChecker({ maxAngle: A.num(val('smax')), maxTrunkLean: A.num(val('slean')), maxValgus: A.num(val('svalg')) }) : null,
        cfg: mode === 'monitor' ? { exercise: val('sex'), rest: A.num(val('slow')), target: A.num(val('shigh')), maxAngle: A.num(val('smax')), maxTrunkLean: A.num(val('slean')), maxValgus: A.num(val('svalg')) } : {} };
      $('#sstart').disabled = true; $('#sstop').disabled = false; $('#scap').style.display = mode === 'posture' ? '' : 'none';
      if (mode === 'monitor') N.speak(lang() === 'ar' || voiceCfg().lang === 'ar' ? 'ابدأ التمرين' : 'Start the exercise');
      let lastT = -1, lostSince = null;
      const loop = () => {
        camLoop = requestAnimationFrame(loop);
        if (v.readyState < 2 || v.currentTime === lastT) return; lastT = v.currentTime;
        const now = performance.now(); let lms = null; try { lms = eng.detect(v, now); } catch (e) { }
        ctx.drawImage(v, 0, 0, cv.width, cv.height);
        if (lms) drawSkeleton(ctx, lms, cv.width, cv.height, mode === 'angle' || mode === 'monitor' ? A.pose.JOINTS[joint].pts.map(n => A.pose.IDX[(side === 'R' ? 'r_' : 'l_') + n]) : null);
        run.last = lms; const ts = (now - run.t0) / 1000;
        if (mode === 'gait') { if (lms) run.frames.push({ t: ts, lms }); live([[t('durationS'), ts.toFixed(1)], [t('steps') + ' (frames)', run.frames.length]]); return; }
        if (mode === 'posture') { if (lms) { const ps = A.pose.posture(lms, aspect); live([[t('shoulderTilt'), ps.shoulderTilt], [t('pelvisTilt'), ps.pelvisTilt], [t('trunkLean'), ps.trunkLean]]); } return; }
        const ja = lms ? A.pose.jointAngle(lms, joint, side, { aspect }) : { ok: false, reason: 'none' };
        if (!ja.ok) { if (lostSince === null) lostSince = now; if (now - lostSince > 1500 && mode === 'monitor' && !run.paused && run.errors.length < 200 && (!run.errors.length || run.errors[run.errors.length - 1].type !== 'tracking')) logErr('tracking', ts, null); live([[t('angle'), '—'], [t('quality'), ja.quality !== undefined ? ja.quality : '—']]); return; }
        lostSince = null; const rom = run.sm.push(ja.rom); run.peak = run.peak === null ? rom : Math.max(run.peak, rom); run.min = run.min === null ? rom : Math.min(run.min, rom);
        const cells = [[t('angle'), rom + '°'], [t('quality'), ja.quality], [t('peak'), run.peak + '°'], [t('minv'), run.min + '°']];
        if (mode === 'monitor') {
          const f = { rom, trunkLean: A.pose.trunkLean(lms, aspect), valgus: A.pose.kneeValgus(lms, side, aspect) };
          if (!run.paused) {
            const errs = run.fc.check(f, now); errs.forEach(k => logErr(k, ts, rom));
            const ev = run.rc.push(rom, ts);
            if (ev && ev.type === 'rep') { N.speak(numWord(ev.n), voiceCfg().lang); }
            if (ev && ev.type === 'partial') { run.errors.push({ type: 'partial', t: Math.round(ts * 10) / 10, angle: ev.peak }); drawLog(); if (now - run.lastSpeak > 3000) { N.speak(N.cueText(A.pose.ERRORS.partial.cue)); run.lastSpeak = now; } }
          }
          cells.push([t('reps'), run.rc.reps], [t('partials'), run.rc.partials]);
        }
        live(cells);
      };
      loop();
    };
    function logErr(type, ts, angle) {
      const E = A.pose.ERRORS[type]; run.errors.push({ type, t: Math.round(ts * 10) / 10, angle }); drawLog();
      if (type === 'tracking') return;
      run.paused = true; N.vibrate(500); N.speak(N.cueText(E.cue));
      $('#sbanner').style.display = ''; $('#sbanner').textContent = '⚠ ' + tx(E.text) + ' — ' + t('reviewReq'); $('#sapprove').style.display = '';
    }
    function drawLog() { $('#slog').innerHTML = run.errors.map(e => `<div>${e.t}s · ${esc(tx(A.pose.ERRORS[e.type].text))}${e.angle !== null && e.angle !== undefined ? ' · ' + e.angle + '°' : ''}</div>`).join('') + run.approvals.map(a => `<div style="color:var(--ok)">${a.t}s · ✓ ${esc(a.by)}</div>`).join(''); }
    $('#sapprove').onclick = () => { if (!run) return; run.paused = false; run.approvals.push({ t: Math.round((performance.now() - run.t0) / 100) / 10, by: U.getSession().user.username }); $('#sbanner').style.display = 'none'; $('#sapprove').style.display = 'none'; drawLog(); };
    $('#scap').onclick = async () => { if (!run || !run.last) return toast(t('noData')); const ps = A.pose.posture(run.last, run.aspect); ensureArr('instrumented').push({ id: uid('ir'), patientId: run.p.id, type: 'posture', at: nowISO(), by: U.getSession().user.username, metrics: ps, method: 'pose-2D' }); await commit('cv.posture', run.p.mrn); toast(t('saved')); renderRecords(); };
    $('#sstop').onclick = async () => {
      if (!run) return; const r = run; run = null; stopCam(); $('#sstart').disabled = false; $('#sstop').disabled = true; $('#sapprove').style.display = 'none'; $('#sbanner').style.display = 'none';
      const dur = Math.round((performance.now() - r.t0) / 100) / 10; const by = U.getSession().user.username;
      if (r.mode === 'gait') {
        const g = A.pose.gaitFromFrames(r.frames, { aspect: r.aspect, duration: dur, distance: A.num(val('sdist')) });
        $('#sres').innerHTML = gaitCard(g);
        if (g.ok) { ensureArr('instrumented').push({ id: uid('ir'), patientId: r.p.id, type: 'gait_video', at: nowISO(), by, metrics: stripL(g), method: 'pose-2D' }); await commit('cv.gait', r.p.mrn); }
      } else if (r.mode === 'angle' || r.mode === 'monitor') {
        const rec = { id: uid('cv'), patientId: r.p.id, at: nowISO(), by, mode: r.mode, joint: r.joint, side: r.side, durationSec: dur, peak: r.peak, min: r.min, reps: r.rc ? r.rc.reps : null, partials: r.rc ? r.rc.partials : null, errors: r.errors, approvals: r.approvals, cfg: r.cfg, delegate: A.pose.Engine.delegate };
        ensureArr('cvSessions').push(rec); await commit('cv.session', r.p.mrn + ' ' + r.joint);
        $('#sres').innerHTML = `<div class="card"><h3>${t('saved')}</h3><div>${t('peak')}: <b>${r.peak ?? '—'}°</b> · ${t('minv')}: ${r.min ?? '—'}° ${r.rc ? ' · ' + t('reps') + ': <b>' + r.rc.reps + '</b> · ' + t('partials') + ': ' + r.rc.partials : ''} · ${t('errLog')}: ${r.errors.length}</div>
          ${r.peak !== null && can('assess.write') && A.scoring.ROM_REF[r.joint] !== undefined ? `<button class="btn pri" id="speakrom" style="margin-top:8px">${t('savePeakRom')}</button>` : ''}</div>`;
        if ($('#speakrom')) $('#speakrom').onclick = async () => { r.p.assessments.push({ id: uid('a'), type: 'rom', joint: r.joint, side: r.side, raw: Math.round(r.peak), at: today(), by, method: 'pose-2D ±5–10°', note: 'AI pose, ' + r.durationSec + 's' }); await commit('cv.rom', r.p.mrn); toast(t('saved')); };
        if (r.mode === 'monitor') N.speak(voiceCfg().lang === 'ar' ? 'أحسنت. انتهى التمرين' : 'Well done. Exercise finished');
      }
      renderRecords();
    };
    function live(cells) { const el = $('#slive'); if (el) el.innerHTML = cells.map(([k, v]) => `<div class="card" style="margin:6px 0"><div class="muted">${esc(k)}</div><div class="watch ltr">${esc(v)}</div></div>`).join(''); }
    function renderRecords() { const el = $('#srec'); if (el) el.innerHTML = recordsCard(val('sp')); }
  }
  function stripL(o) { const c = Object.assign({}, o); delete c.note; delete c.error; return c; }
  function gaitCard(g) {
    if (!g.ok) return `<div class="banner crit">${esc(tx(g.error))}</div>`;
    const rows = [[t('steps'), g.steps], [t('cadence'), g.cadence], [t('stepCV'), g.stepTimeCV], [t('symmetry'), g.symmetryRatio], [t('speed'), g.speed], [t('stepLen'), g.stepLength], [t('kneePeak'), g.kneeFlexPeakL !== undefined ? (g.kneeFlexPeakL ?? '—') + ' / ' + (g.kneeFlexPeakR ?? '—') : undefined], [t('leanMean'), g.trunkLeanMean]].filter(r => r[1] !== undefined && r[1] !== null);
    return `<div class="card"><h3>${t('gaitRes')}</h3><table>${rows.map(r => `<tr><th>${esc(r[0])}</th><td class="ltr">${esc(r[1])}</td></tr>`).join('')}</table>${g.note ? `<div class="muted">${esc(tx(g.note))}</div>` : ''}</div>`;
  }
  function drawSkeleton(ctx, lms, w, h, hi) {
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(56,189,248,.9)';
    A.pose.EDGES.forEach(([a, b]) => { const p = lms[a], q = lms[b]; if (!p || !q || (p.visibility || 1) < 0.4 || (q.visibility || 1) < 0.4) return; ctx.beginPath(); ctx.moveTo(p.x * w, p.y * h); ctx.lineTo(q.x * w, q.y * h); ctx.stroke(); });
    lms.forEach((p, i) => { if (i < 11 && i !== 0) return; ctx.fillStyle = hi && hi.includes(i) ? '#facc15' : '#fff'; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, hi && hi.includes(i) ? 7 : 4, 0, 7); ctx.fill(); });
    if (hi) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5; ctx.beginPath(); hi.forEach((i, k) => { const p = lms[i]; k ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h); }); ctx.stroke(); }
  }
  function recordsCard(pid) {
    const d = DB(); const cvs = (d.cvSessions || []).filter(x => x.patientId === pid).slice().reverse(); const ins = (d.instrumented || []).filter(x => x.patientId === pid).slice().reverse();
    if (!cvs.length && !ins.length) return '';
    const fmt = m => Object.entries(m || {}).filter(([k, v]) => v !== null && v !== undefined && typeof v !== 'object' && k !== 'ok').map(([k, v]) => `${esc(k)}: <b class="ltr">${esc(v)}</b>`).join(' · ');
    const byType = {}; ins.slice().reverse().forEach(r => { const k = r.type + (r.condition ? '|' + r.condition : ''); (byType[k] = byType[k] || []).push(r); });
    const cmp = Object.entries(byType).filter(([, a]) => a.length >= 2).map(([k, a]) => { const f = a[0].metrics, l = a[a.length - 1].metrics; const key = f.rmsTotal !== undefined ? 'rmsTotal' : f.cadence !== undefined ? 'cadence' : f.total !== undefined ? 'total' : null; if (!key) return ''; const pc = f[key] ? Math.round((l[key] - f[key]) / f[key] * 100) : null; return `<div>${esc(k)} · ${key}: ${f[key]} → ${l[key]} (${pc > 0 ? '+' : ''}${pc}%)</div>`; }).join('');
    return `<div class="card"><h3>${t('records')}</h3>${cmp ? `<div class="banner"><b>${t('firstVsLast')}</b>${cmp}<div class="muted">${t('trendNote')}</div></div>` : ''}
      ${cvs.slice(0, 15).map(c => `<div style="margin:6px 0"><span class="chip">${esc(t('m_' + c.mode))}</span> <span class="ltr">${esc(c.at.slice(0, 16).replace('T', ' '))}</span> · ${esc(pick(JOINTS[c.joint] || [c.joint, c.joint]))} (${c.side}) · ${t('peak')} <b>${c.peak ?? '—'}°</b>${c.reps !== null ? ' · ' + t('reps') + ' ' + c.reps + ' · ' + t('partials') + ' ' + c.partials : ''}${c.errors.length ? ' · ⚠ ' + c.errors.length : ''}</div>`).join('')}
      ${ins.slice(0, 15).map(r => `<div style="margin:6px 0"><span class="chip">${esc(r.type)}${r.condition ? ' · ' + esc(t('c_' + r.condition)) : ''}</span> <span class="ltr">${esc(r.at.slice(0, 16).replace('T', ' '))}</span> · ${fmt(r.metrics)}</div>`).join('')}</div>`;
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }

  /* ======================= MOTION LAB ======================= */
  const IMU = { on: false, buf: [], last: null, handler: null, count: 0,
    start() { if (this.on) return; this.on = true; this.handler = e => { const g = e.accelerationIncludingGravity || {}; const a = e.acceleration || {}; const r = e.rotationRate || {};
        const s = { t: performance.now() / 1000, gx: g.x || 0, gy: g.y || 0, gz: g.z || 0, ax: a.x, ay: a.y, az: a.z, ra: r.alpha || 0, rb: r.beta || 0, rg: r.gamma || 0 }; this.last = s; this.count++; if (this.rec) this.buf.push(s); };
      window.addEventListener('devicemotion', this.handler); },
    stop() { if (this.handler) window.removeEventListener('devicemotion', this.handler); this.on = false; this.rec = false; },
    record() { this.buf = []; this.rec = true; }, end() { this.rec = false; return this.buf; }
  };
  window.addEventListener('hashchange', () => { if (location.hash.indexOf('motion') < 0) { IMU.stop(); N.keepOn(false); } });
  let motionTab = 'incl';
  function pgMotion() {
    const d = DB(); const pid = sessionStorageGet('ame_pid') || (d.patients[0] && d.patients[0].id);
    shell('motion', `<h1>${t('nav_motion')}</h1><div id="imust" class="muted"></div><div class="card"><div class="grid">${field(t('patient'), ptSelect('mp', pid))}</div></div>
      <div class="tabs">${['incl', 'sway', 'gaitimu', 'itug'].map(k => `<a href="javascript:void 0" data-mt="${k}" class="${motionTab === k ? 'on' : ''}">${t('t_' + k)}</a>`).join('')}</div><div id="mbody"></div><div id="mrec"></div>`);
    IMU.start(); const c0 = IMU.count; setTimeout(() => { const el = $('#imust'); if (el) el.innerHTML = IMU.count > c0 ? `<span class="chip ok">${t('motion_c')}: ${t('available')}</span>` : `<div class="banner crit">${t('sensNA')}</div>`; }, 1200);
    $$('[data-mt]').forEach(a => a.onclick = () => { motionTab = a.dataset.mt; pgMotion(); });
    $('#mp').onchange = () => { sessionStorageSet('ame_pid', val('mp')); recs(); };
    const recs = () => { $('#mrec').innerHTML = recordsCard(val('mp')); };
    ({ incl: mIncl, sway: mSway, gaitimu: mGait, itug: mItug })[motionTab]($('#mbody'), recs); recs();
  }
  const by = () => U.getSession().user.username;
  const gravOf = s => ({ x: s.gx, y: s.gy, z: s.gz });
  function mIncl(el, recs) {
    el.innerHTML = `<div class="card"><div class="muted">${t('inclHelp')}</div><div class="grid" style="margin-top:8px">${field(t('joint'), `<select id="ij">${Object.keys(JOINTS).map(k => opt(k, pick(JOINTS[k]))).join('')}</select>`)}${field(t('side'), `<select id="is">${opt('L', t('left'))}${opt('R', t('right'))}</select>`)}</div>
      <div class="row" style="margin-top:8px"><button class="btn pri" id="izero">${t('zero')}</button>${chk('ispeak', t('voiceOn'), false)}</div>
      <div class="grid g3"><div class="card"><div class="muted">${t('current')}</div><div class="watch ltr" id="icur">—</div></div><div class="card"><div class="muted">${t('peak')}</div><div class="watch ltr" id="ipeak">—</div></div></div>
      <div class="row"><button class="btn" id="ireset">${t('reset')}</button><button class="btn pri" id="isave" disabled>${t('saveAsRom')}</button></div></div>`;
    let base = null, peak = null, timer = null, lastSpk = 0;
    $('#izero').onclick = () => { $('#icur').textContent = t('holdStill'); const win = []; const t0 = Date.now(); const iv = setInterval(() => { if (IMU.last) win.push(IMU.last); if (Date.now() - t0 > 700) { clearInterval(iv);
      const mags = win.map(s => Math.hypot(s.gx, s.gy, s.gz)); if (!A.sensors.isStill(mags)) { $('#icur').textContent = t('holdStill'); return toast(t('holdStill')); }
      base = A.sensors.avgVec(win.map(gravOf)); peak = 0; N.vibrate(80); N.speak(voiceCfg().lang === 'ar' ? 'صفر' : 'zero'); } }, 30); };
    timer = setInterval(() => { if (!document.getElementById('icur')) return clearInterval(timer); if (!base || !IMU.last) return; const a = A.sensors.inclination(base, gravOf(IMU.last)); if (a === null) return; peak = Math.max(peak, a);
      $('#icur').textContent = a.toFixed(0) + '°'; $('#ipeak').textContent = peak.toFixed(0) + '°'; $('#isave').disabled = !can('assess.write'); if (val('ispeak') && Date.now() - lastSpk > 2500) { N.speak(Math.round(a)); lastSpk = Date.now(); } }, 100);
    $('#ireset').onclick = () => { peak = 0; };
    $('#isave').onclick = async () => { const p = getP(val('mp')); const j = val('ij'); const raw = j === 'knee_extension' ? -Math.round(peak) : Math.round(peak);
      p.assessments.push({ id: uid('a'), type: 'rom', joint: j, side: val('is'), raw, at: today(), by: by(), method: 'inclinometer (phone)', note: 'IMU' }); await commit('imu.rom', p.mrn + ' ' + j); toast(t('saved') + ': ' + raw + '°'); };
  }
  function countdownThen(sec, fn) { let n = sec; const tick = () => { if (n === 0) { N.vibrate(200); fn(); return; } N.speak(String(n)); n--; setTimeout(tick, 1000); }; tick(); }
  function mSway(el, recs) {
    el.innerHTML = `<div class="card"><div class="muted">${t('swayHelp')}</div><div class="grid" style="margin-top:8px">${field(t('cond'), `<select id="wc">${['eo', 'ec', 'foam', 'tandem'].map(c => opt(c, t('c_' + c))).join('')}</select>`)}${field(t('durationS'), inp('wd', '30', 'number'))}</div>
      <div class="row" style="margin-top:8px"><button class="btn pri" id="wgo">${t('startCam')}</button><button class="btn" id="wstop" disabled>${t('stopOnly')}</button></div><div class="watch ltr" id="wt"></div><div id="wres"></div></div>`;
    let tm = null;
    const finish = async () => { clearInterval(tm); const buf = IMU.end(); N.keepOn(false); N.vibrate(400); N.speak(voiceCfg().lang === 'ar' ? 'انتهى' : 'Finished'); $('#wgo').disabled = false; $('#wstop').disabled = true;
      if (buf.length < 30) return ($('#wres').innerHTML = `<div class="banner crit">${t('sensNA')}</div>`);
      const g0 = A.sensors.avgVec(buf.map(gravOf)); const gn = Math.hypot(g0.x, g0.y, g0.z) || 1; const up = { x: g0.x / gn, y: g0.y / gn, z: g0.z / gn };
      // horizontal plane basis: e1 = device z projected (AP), e2 = up × e1 (ML)
      const zx = 0 - up.x * up.z, zy = 0 - up.y * up.z, zz = 1 - up.z * up.z; const zn = Math.hypot(zx, zy, zz) || 1; const e1 = { x: zx / zn, y: zy / zn, z: zz / zn };
      const e2 = { x: up.y * e1.z - up.z * e1.y, y: up.z * e1.x - up.x * e1.z, z: up.x * e1.y - up.y * e1.x };
      const lin = buf.map(s => s.ax !== null && s.ax !== undefined ? { x: s.ax, y: s.ay, z: s.az } : { x: s.gx - g0.x, y: s.gy - g0.y, z: s.gz - g0.z });
      const ap = lin.map(v => v.x * e1.x + v.y * e1.y + v.z * e1.z), ml = lin.map(v => v.x * e2.x + v.y * e2.y + v.z * e2.z);
      const m = A.sensors.swayMetrics(buf.map(s => s.t), ml, ap);
      if (!m.ok) return ($('#wres').innerHTML = `<div class="banner crit">${esc(tx(m.error))}</div>`);
      $('#wres').innerHTML = `<table>${[[t('durationS'), m.duration], [t('rmsTotal'), m.rmsTotal], ['RMS ML / AP', m.rmsML + ' / ' + m.rmsAP], [t('jerk'), m.jerkPath], [t('area'), m.ellipseArea95]].map(r => `<tr><th>${esc(r[0])}</th><td class="ltr">${esc(r[1])}</td></tr>`).join('')}</table><div class="muted">${t('trendNote')}</div>`;
      const p = getP(val('mp')); ensureArr('instrumented').push({ id: uid('ir'), patientId: p.id, type: 'sway', condition: val('wc'), at: nowISO(), by: by(), metrics: m, method: 'imu-L5' }); await commit('imu.sway', p.mrn); recs(); };
    $('#wgo').onclick = () => { $('#wgo').disabled = true; N.keepOn(true); countdownThen(3, () => { IMU.record(); const t0 = Date.now(), D = (A.num(val('wd')) || 30) * 1000; N.speak(voiceCfg().lang === 'ar' ? 'ابدأ، اثبت' : 'Go, stand still'); $('#wstop').disabled = false;
      tm = setInterval(() => { const left = Math.max(0, (D - (Date.now() - t0)) / 1000); const w = $('#wt'); if (!w) return clearInterval(tm); w.textContent = left.toFixed(1) + ' s'; if (left <= 0) finish(); }, 100); }); };
    $('#wstop').onclick = finish;
  }
  function mGait(el, recs) {
    el.innerHTML = `<div class="card"><div class="muted">${t('gaitHelp')}</div><div class="grid" style="margin-top:8px">${field(t('distance'), inp('gd', '10', 'number'))}</div>
      <div class="row" style="margin-top:8px"><button class="btn pri" id="ggo">${t('startCam')}</button><button class="btn" id="gstop" disabled>${t('stopOnly')}</button></div><div class="watch ltr" id="gt"></div><div id="gres"></div></div>`;
    let t0 = 0, tm = null;
    $('#ggo').onclick = () => { $('#ggo').disabled = true; N.keepOn(true); countdownThen(3, () => { IMU.record(); t0 = Date.now(); N.speak(voiceCfg().lang === 'ar' ? 'ابدأ المشي' : 'Start walking'); $('#gstop').disabled = false; tm = setInterval(() => { const w = $('#gt'); if (!w) return clearInterval(tm); w.textContent = ((Date.now() - t0) / 1000).toFixed(1) + ' s'; }, 100); }); };
    $('#gstop').onclick = async () => { clearInterval(tm); const buf = IMU.end(); N.keepOn(false); N.speak(voiceCfg().lang === 'ar' ? 'توقف' : 'Stop'); $('#ggo').disabled = false; $('#gstop').disabled = true;
      const T = (Date.now() - t0) / 1000; const dist = A.num(val('gd'));
      const g = A.sensors.gaitMetrics(A.sensors.detectSteps(buf.map(s => s.t), buf.map(s => Math.hypot(s.gx, s.gy, s.gz))), T, dist);
      $('#gres').innerHTML = gaitCard(g); if (!g.ok) return;
      const p = getP(val('mp')); ensureArr('instrumented').push({ id: uid('ir'), patientId: p.id, type: 'gait_imu', at: nowISO(), by: by(), metrics: stripL(g), method: 'imu-waist', distance: dist, duration: Math.round(T * 10) / 10 }); await commit('imu.gait', p.mrn); recs();
      if (dist && can('assess.write')) { $('#gres').innerHTML += `<button class="btn pri" id="gsave10">${t('saveAs')} ${tx(A.MEASURES.tenMWT.name)}</button>`; $('#gsave10').onclick = async () => { p.assessments.push({ id: uid('a'), type: 'tenMWT', raw: [Math.round(T * 10) / 10, dist], at: today(), by: by(), method: 'imu (whole walk incl. acceleration)' }); await commit('imu.10mwt', p.mrn); toast(t('saved')); }; }
    };
  }
  function mItug(el, recs) {
    el.innerHTML = `<div class="card"><div class="muted">${t('itugHelp')}</div><div class="row" style="margin-top:8px"><button class="btn pri" id="tgo">${t('startCam')}</button><button class="btn" id="tstop" disabled>${t('stopOnly')}</button></div><div class="watch ltr" id="tt"></div><div id="tres"></div></div>`;
    let t0 = 0, tm = null, done = false;
    const yaw = s => { const n = Math.hypot(s.gx, s.gy, s.gz) || 1; return (s.rb * s.gx + s.rg * s.gy + s.ra * s.gz) / n; };
    const finish = async () => { if (done) return; done = true; clearInterval(tm); const buf = IMU.end(); N.keepOn(false); N.vibrate(300); $('#tgo').disabled = false; $('#tstop').disabled = true;
      const T = (Date.now() - t0) / 1000; const r = A.sensors.itug(buf.map(s => s.t), buf.map(yaw), T);
      $('#tres').innerHTML = `<table>${[[t('totalS'), r.total], [t('midTurn'), r.midTurn ?? '—'], [t('sitTurn'), r.turnToSit ?? '—']].map(x => `<tr><th>${esc(x[0])}</th><td class="ltr">${esc(x[1])}</td></tr>`).join('')}</table>`;
      const p = getP(val('mp')); ensureArr('instrumented').push({ id: uid('ir'), patientId: p.id, type: 'itug', at: nowISO(), by: by(), metrics: { total: r.total, midTurn: r.midTurn, turnToSit: r.turnToSit, turns: r.turns.length }, method: 'imu-trunk' }); await commit('imu.itug', p.mrn); recs();
      if (can('assess.write')) { $('#tres').innerHTML += `<button class="btn pri" id="tsave">${t('saveAs')} TUG</button>`; $('#tsave').onclick = async () => { p.assessments.push({ id: uid('a'), type: 'tug', raw: r.total, at: today(), by: by(), method: 'imu' }); await commit('imu.tug', p.mrn); toast(t('saved')); }; }
    };
    $('#tgo').onclick = () => { done = false; $('#tgo').disabled = true; N.keepOn(true); countdownThen(3, () => { IMU.record(); t0 = Date.now(); N.speak(voiceCfg().lang === 'ar' ? 'انهض، امشِ، استدر، ارجع واجلس' : 'Stand up, walk, turn, come back and sit'); $('#tstop').disabled = false;
      tm = setInterval(() => { const w = $('#tt'); if (!w) return clearInterval(tm); const T = (Date.now() - t0) / 1000; w.textContent = T.toFixed(1) + ' s';
        if (T > 4) { const b = IMU.buf; const ts = b.map(s => s.t); const turns = A.sensors.detectTurns(ts, b.map(yaw), { minAngle: 120 }); const tail = b.slice(-Math.max(10, Math.round(b.length / T)));
          if (turns.length >= 2 && turns[turns.length - 1].end < ts[ts.length - 1] - 0.8 && A.sensors.std(tail.map(s => Math.hypot(s.gx, s.gy, s.gz))) < 0.3) finish(); } }, 200); }); };
    $('#tstop').onclick = finish;
  }

  /* ======================= TOOLS: voice, reminders, biometric, QR, capabilities ======================= */
  function pgTools() {
    const d = DB(); const v = voiceCfg(); d.reminders = d.reminders || [];
    const capRow = (k, ok) => `<tr><td>${t(k)}</td><td>${ok ? `<span class="chip ok">${t('available')}</span>` : `<span class="chip">${t('notAvail')}</span>`}</td></tr>`;
    const bioUsers = has('bioUsers') ? JSON.parse(AB.bioUsers() || '[]') : [];
    const me = U.getSession().user.username;
    shell('tools', `<h1>${t('nav_tools')}</h1>
      <div class="card"><h3>${t('voice')}</h3>${chk('von', t('voiceOn'), v.on)}${chk('vvib', t('vibrateOn'), v.vibrate)}<div class="grid">${field(t('voiceLang'), `<select id="vlang">${opt('ar', 'العربية', v.lang)}${opt('en', 'English', v.lang)}</select>`)}${field(t('rate'), `<select id="vrate">${[0.8, 1, 1.2].map(r => opt(r, r + '×', v.rate)).join('')}</select>`)}</div>
        <div class="row" style="margin-top:8px"><button class="btn" id="vtest">${t('test')}</button><button class="btn pri" id="vsave">${t('save')}</button></div></div>
      <div class="card"><h3>${t('reminders')}</h3>${has('scheduleReminder') ? '' : `<div class="banner">${t('remNA')}</div>`}
        ${field(t('remText'), inp('rtx', ''))}<div class="grid">${field(t('time'), inp('rtm', '09:00', 'time'))}${field(t('repeat'), `<select id="rrp">${opt('daily', t('daily'))}${opt('once', t('once'))}</select>`)}${field(t('date'), inp('rdt', today(), 'date'))}</div>
        <button class="btn sm" id="radd" style="margin-top:6px" ${has('scheduleReminder') ? '' : 'disabled'}>+ ${t('addRem')}</button>
        <div style="margin-top:8px">${d.reminders.map((r, i) => `<div class="row" style="justify-content:space-between;margin:4px 0"><span>⏰ <span class="ltr">${esc(r.time)}</span> · ${esc(r.repeat === 'daily' ? t('daily') : r.date)} · ${esc(r.text)}</span><button class="btn sm" data-rdel="${i}">✕</button></div>`).join('')}</div></div>
      <div class="card"><h3>${t('bio')}</h3>${has('bioEnroll') ? `<div class="row">${inp('bpin', '', 'password', 'inputmode="numeric" maxlength="6" placeholder="' + t('confirmPin') + '" style="max-width:200px"')}<button class="btn pri" id="benable">${t('bioEnable')}</button>${bioUsers.includes(me) ? `<button class="btn" id="bdis">${t('bioDisable')}</button> <span class="chip ok">✓</span>` : ''}</div>` : `<div class="muted">${t('bioNA')}</div>`}</div>
      <div class="card"><h3>QR</h3><div class="muted">${t('qrNote')}</div><button class="btn" id="qscan" style="margin-top:6px" ${has('scanQr') ? '' : 'disabled'}>📷 ${t('scanQr')}</button></div>
      <div class="card"><h3>${t('caps')}</h3><table>${capRow('pose_c', A.pose.Engine.status === 'ready' || !!AB)}${capRow('cam_c', !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia))}${capRow('motion_c', 'DeviceMotionEvent' in window)}${capRow('tts_c', has('speak') || 'speechSynthesis' in window)}${capRow('vib_c', has('vibrate') || 'vibrate' in navigator)}${capRow('notif_c', has('scheduleReminder'))}${capRow('bio', has('bioEnroll'))}${capRow('pdf_c', has('sharePdf'))}${capRow('qr_c', has('scanQr'))}${capRow('dictation', has('startDictation'))}</table><div class="muted">${t('dictNote')}</div></div>`);
    $('#vtest').onclick = () => { const vv = readV(); d.settings.voice = vv; N.speak(vv.lang === 'ar' ? 'مرحباً، هذا اختبار الصوت. واحد، اثنان، ثلاثة' : 'Hello, this is a voice test. One, two, three'); N.vibrate(200); };
    const readV = () => ({ on: val('von'), vibrate: val('vvib'), lang: val('vlang'), rate: Number(val('vrate')) });
    $('#vsave').onclick = async () => { d.settings.voice = readV(); await commit('settings.voice'); toast(t('saved')); };
    $('#radd').onclick = async () => { const text = val('rtx').trim(); if (!text) return toast(t('req')); const [hh, mm] = val('rtm').split(':').map(Number); const r = { id: Math.floor(Math.random() * 1e9), text, time: val('rtm'), repeat: val('rrp'), date: val('rdt') };
      const whenMs = r.repeat === 'once' ? new Date(r.date + 'T' + r.time + ':00').getTime() : 0;
      const ok = AB.scheduleReminder(r.id, hh, mm, r.repeat === 'daily', whenMs, 'AME PT', text); if (!ok) return toast(t('remNA')); d.reminders.push(r); await commit('reminder.add'); pgTools(); };
    $$('[data-rdel]').forEach(b => b.onclick = async () => { const r = d.reminders[Number(b.dataset.rdel)]; if (has('cancelReminder')) AB.cancelReminder(r.id); d.reminders.splice(Number(b.dataset.rdel), 1); await commit('reminder.delete'); pgTools(); });
    if ($('#benable')) $('#benable').onclick = async () => { const pin = val('bpin'); const ok = await verifyPin(me, pin); if (!ok) return toast(t('badLogin')); window.__ameNative.bio = (res) => { if (res === 'enrolled') { audit('bio.enable', me); persist(); toast('✓'); pgTools(); } else toast(String(res)); }; AB.bioEnroll(me, pin); };
    if ($('#bdis')) $('#bdis').onclick = () => { AB.bioRemove(me); audit('bio.disable', me); persist(); pgTools(); };
    $('#qscan').onclick = () => { if (has('scanQr')) AB.scanQr(); };
  }
  async function verifyPin(username, pin) { const u = U.getMeta().users.find(x => x.username === username); if (!u || !/^\d{6}$/.test(pin)) return false; try { await A.crypto.unwrap(u.wrapped, await A.crypto.kekFromPin(pin, u.salt)); return true; } catch (e) { return false; } }

  /* QR scan callback → open patient by MRN */
  window.__ameNative.scan = text => { if (!U.getSession()) return; const m = String(text || '').replace(/^AMEPT:/, '').trim(); const p = DB().patients.find(x => x.mrn === m); if (!p) return toast(t('notFound') + ': ' + m); audit('qr.open', p.mrn); location.hash = '#patient-' + p.id + '-over'; };
  /* Biometric login callback (PIN released by Android Keystore after successful biometric auth) */
  window.__ameNative.bioLogin = async (username, pin) => { if (!pin) return toast(t('badLogin')); const ok = await U.doLogin(username, pin); if (!ok) toast(t('badLogin')); };
  /* Dictation callback */
  window.__ameNative.dictation = (id, text) => { const el = document.getElementById(id); if (!el || !text) return; el.value = (el.value ? el.value.trimEnd() + ' ' : '') + text; el.dispatchEvent(new Event('input')); };

  /* ---------------- Hooks ---------------- */
  U.EXT.hooks.login.push(() => {
    if (!has('bioUsers')) return; const users = JSON.parse(AB.bioUsers() || '[]'); if (!users.length) return;
    const box = document.createElement('div'); box.className = 'card'; box.innerHTML = users.map(u => `<button class="btn pri" style="width:100%;margin:4px 0" data-bio="${esc(u)}">👆 ${t('bioLogin')}: ${esc(u)}</button>`).join('');
    const login = document.querySelector('.login .card:nth-of-type(2)'); (login || document.body).after(box);
    box.querySelectorAll('[data-bio]').forEach(b => b.onclick = () => AB.bioUnlock(b.dataset.bio));
  });
  U.EXT.hooks.patientOverview.push((p, el) => {
    const card = document.createElement('div'); card.innerHTML = recordsCard(p.id);
    if (has('qrPng')) { const png = AB.qrPng('AMEPT:' + p.mrn, 320); card.innerHTML += `<div class="card" id="qrcard"><h3>${t('qr')}</h3><div class="row"><img src="${esc(png)}" alt="QR" style="width:150px;height:150px;background:#fff;padding:6px;border-radius:8px"><div><b>${esc(p.name)}</b><div class="ltr">${esc(p.mrn)}</div><div class="muted">${t('qrNote')}</div></div></div><button class="btn sm noprint" id="qrprint" style="margin-top:6px">${t('printCard')}</button></div>`; }
    el.appendChild(card);
    const b = document.getElementById('qrprint'); if (b) b.onclick = () => { const html = `<div class="report" style="max-width:340px;text-align:center"><b>AME PT</b><br><img src="${esc(AB.qrPng('AMEPT:' + p.mrn, 480))}" style="width:220px"><div style="font-size:20px">${esc(p.mrn)}</div></div>`; sharePdf(html, 'AME_PT_card_' + p.mrn, false, p); };
  });
  U.EXT.hooks.report.push((p, kind, rl) => {
    const out = $('#rout'); if (!out || !has('sharePdf') || $('#pdfbar')) return;
    const bar = document.createElement('div'); bar.id = 'pdfbar'; bar.className = 'row noprint'; bar.style.margin = '8px 0';
    bar.innerHTML = `<button class="btn pri" id="pshare">📤 ${t('sharePdf')}</button><button class="btn" id="psave">💾 ${t('savePdf')}</button>`; out.before(bar);
    const name = () => 'AME_PT_' + val('rk') + '_' + p.mrn + '_' + today();
    $('#pshare').onclick = () => confirmBox(t('shareWarn'), () => sharePdf($('#rout').innerHTML, name(), true, p));
    $('#psave').onclick = () => sharePdf($('#rout').innerHTML, name(), false, p);
  });
  function confirmBox(msg, yes) { const d = document.createElement('div'); d.className = 'toast'; d.style.cssText += 'bottom:40%;max-width:92vw;padding:16px'; d.innerHTML = `<div style="margin-bottom:10px">${esc(msg)}</div><div class="row end"><button class="btn sm" id="cbn">${t('no')}</button><button class="btn sm danger" id="cby">${t('yes')}</button></div>`; document.body.appendChild(d); d.querySelector('#cbn').onclick = () => d.remove(); d.querySelector('#cby').onclick = () => { d.remove(); yes(); }; }
  function sharePdf(innerHtml, name, share, p) {
    const css = (document.querySelector('style') || {}).textContent || ''; const dir = (innerHtml.match(/dir="(rtl|ltr)"/) || [])[1] || (lang() === 'ar' ? 'rtl' : 'ltr');
    const html = `<!DOCTYPE html><html dir="${dir}" lang="${dir === 'rtl' ? 'ar' : 'en'}"><head><meta charset="utf-8"><style>${css} body{background:#fff;color:#111;margin:0} .report{border:none}</style></head><body>${innerHtml}</body></html>`;
    AB.sharePdf(html, name.replace(/[^A-Za-z0-9_-]/g, '_') + '.pdf', !!share); audit(share ? 'report.share_pdf' : 'report.save_pdf', p ? p.mrn : ''); persist();
  }
  /* Dictation buttons on all textareas */
  U.EXT.hooks.afterRender.push(() => {
    if (!has('startDictation')) return;
    const add = () => $$('textarea').forEach(ta => { if (ta.dataset.mic || ta.disabled) return; if (!ta.id) ta.id = 'ta' + Math.random().toString(36).slice(2, 8); ta.dataset.mic = 1;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm noprint'; b.textContent = '🎤'; b.title = t('dictation'); b.style.marginTop = '4px'; b.onclick = () => AB.startDictation(ta.id, lang() === 'ar' ? 'ar' : 'en-US'); ta.after(b); });
    add(); const main = document.querySelector('main'); if (main) { const mo = new MutationObserver(add); mo.observe(main, { childList: true, subtree: true }); }
  });

  U.EXT.pages.smartcam = pgSmart; U.EXT.pages.motion = pgMotion; U.EXT.pages.tools = pgTools;
  const i = U.NAV.findIndex(n => n[0] === 'camera'); U.NAV.splice(i + 1, 0, ['smartcam', 'nav_smart', '🤖'], ['motion', 'nav_motion', '📱'], ['tools', 'nav_tools', '🔔']);
})();
