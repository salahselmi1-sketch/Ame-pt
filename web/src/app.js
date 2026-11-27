/* AME PT — bilingual (Arabic RTL / English LTR) offline-first UI. */
(function () {
  'use strict';
  const A = window.AME;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const nowISO = () => new Date().toISOString();
  const uid = p => (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------------- Dictionary ---------------- */
  const D = {
    app: ['AME PT', 'AME PT'], tagline: ['Adult Physiotherapy Intelligence System', 'نظام ذكاء العلاج الطبيعي للبالغين'],
    hospital: ['Adult Rehabilitation — Hamad Rehabilitation Hospital, Gaza (pending institutional approval)', 'تأهيل البالغين — مستشفى حمد للتأهيل، غزة (بانتظار الموافقة المؤسسية)'],
    lang: ['العربية', 'English'], theme: ['Theme', 'المظهر'], lock: ['Lock', 'قفل'], login: ['Sign in', 'تسجيل الدخول'], username: ['Username', 'اسم المستخدم'], pin: ['PIN (6 digits)', 'الرمز السري (6 أرقام)'],
    badLogin: ['Wrong username or PIN.', 'اسم المستخدم أو الرمز السري غير صحيح.'], demoUsers: ['Demo accounts (synthetic data only) — change PINs before any real use:', 'حسابات تجريبية (بيانات افتراضية فقط) — غيّر الرموز قبل أي استخدام حقيقي:'],
    offline: ['Offline', 'غير متصل'], online: ['Online', 'متصل'], demoMode: ['Demo mode', 'وضع تجريبي'], clinicalMode: ['Clinical mode', 'الوضع السريري'],
    notValidated: ['Not clinically validated. Synthetic data. Decision support only — the physiotherapist remains responsible for all clinical decisions.', 'غير مُتحقق منه سريرياً. بيانات افتراضية. أداة دعم قرار فقط — أخصائي العلاج الطبيعي هو المسؤول عن جميع القرارات السريرية.'],
    memOnly: ['Browser storage unavailable: data is kept in memory only and will be lost when the page closes. Use Backup to save.', 'تخزين المتصفح غير متاح: البيانات في الذاكرة فقط وستُفقد عند إغلاق الصفحة. استخدم النسخ الاحتياطي للحفظ.'],
    nav_dash: ['Dashboard', 'لوحة التحكم'], nav_patients: ['Patients', 'المرضى'], nav_tests: ['Special tests', 'الاختبارات الخاصة'], nav_ex: ['Exercise library', 'مكتبة التمارين'], nav_tech: ['Manual therapy', 'العلاج اليدوي'],
    nav_cam: ['Camera goniometry', 'قياس الزوايا بالكاميرا'], nav_inv: ['Equipment & inventory', 'المعدات والمخزون'], nav_rep: ['Department reports', 'تقارير القسم'], nav_admin: ['Administration', 'الإدارة'], nav_acad: ['Physiotherapy Academy', 'أكاديمية العلاج الطبيعي'], nav_about: ['Limitations & about', 'القيود وحول التطبيق'],
    g_clin: ['Clinical', 'سريري'], g_lib: ['Knowledge', 'المعرفة'], g_dept: ['Department', 'القسم'],
    active: ['Active patients', 'المرضى النشطون'], discharged: ['Discharged', 'المُخرَّجون'], waiting: ['Waiting list', 'قائمة الانتظار'], sessionsMonth: ['Sessions this month', 'الجلسات هذا الشهر'], openAlerts: ['Open safety alerts', 'تنبيهات سلامة مفتوحة'], shortages: ['Equipment shortages', 'نقص المعدات'],
    byCondition: ['Patients by condition', 'المرضى حسب الحالة'], byInjury: ['Patients by injury mechanism', 'المرضى حسب آلية الإصابة'],
    newPatient: ['New patient', 'مريض جديد'], search: ['Search name or MRN…', 'ابحث بالاسم أو رقم الملف…'], save: ['Save', 'حفظ'], cancel: ['Cancel', 'إلغاء'], edit: ['Edit', 'تعديل'], del: ['Delete', 'حذف'], open: ['Open', 'فتح'], back: ['Back', 'رجوع'], none: ['None', 'لا يوجد'],
    mrn: ['Medical record number', 'رقم الملف الطبي'], name: ['Name', 'الاسم'], age: ['Age', 'العمر'], sex: ['Sex', 'الجنس'], male: ['Male', 'ذكر'], female: ['Female', 'أنثى'], condition: ['Primary pathway', 'المسار الرئيسي'], injuryType: ['Injury mechanism', 'آلية الإصابة'],
    diagnoses: ['Medical diagnoses (one per line, from physician)', 'التشخيصات الطبية (سطر لكل تشخيص، من الطبيب)'], injuryDate: ['Injury date', 'تاريخ الإصابة'], referral: ['Referral source / details', 'جهة الإحالة / تفاصيلها'],
    postop: ['Postoperative', 'بعد عملية جراحية'], surgeryProc: ['Surgical procedure', 'العملية الجراحية'], surgeryDate: ['Surgery date', 'تاريخ العملية'], surgeonInstr: ['Surgeon instructions', 'تعليمات الجراح'], wb: ['Weight-bearing status', 'حالة التحميل'], romRestr: ['ROM restrictions (or "none")', 'قيود المدى الحركي (أو "none")'],
    amputation: ['Amputation', 'بتر'], ampDetail: ['Amputation level / side', 'مستوى البتر / الجهة'], prostClear: ['Medical clearance for prosthetic loading documented', 'الإذن الطبي لتحميل الطرف الصناعي موثّق'],
    sciLevel: ['SCI neurological level (e.g., T4)', 'مستوى إصابة الحبل الشوكي (مثل T4)'], baseSBP: ['Baseline systolic BP (mmHg)', 'الضغط الانقباضي الأساسي (ملم زئبق)'],
    pacemaker: ['Pacemaker / implanted cardiac device', 'منظم قلب / جهاز قلبي مزروع'], pregnant: ['Pregnant', 'حامل'], malig: ['Known malignancy at treatment site', 'ورم خبيث معروف في منطقة العلاج'], sens: ['Impaired sensation', 'ضعف الإحساس'], lumbar: ['Lumbar spine condition', 'حالة في العمود القطني'], immob: ['Recent surgery / immobilisation (VTE risk)', 'عملية حديثة / عدم حركة (خطر الخثار)'],
    falls: ['Falls in last 12 months', 'عدد مرات السقوط خلال 12 شهراً'], meds: ['Medications', 'الأدوية'], history: ['Relevant medical history', 'التاريخ المرضي ذو الصلة'], prevMob: ['Previous mobility', 'الحركة السابقة'], curMob: ['Current mobility', 'الحركة الحالية'], devices: ['Assistive devices', 'الأدوات المساعدة'], env: ['Environmental barriers (home, stairs, electricity, access)', 'العوائق البيئية (المنزل، الدرج، الكهرباء، الوصول)'], goals: ['Patient goals (patient\'s words)', 'أهداف المريض (بكلماته)'],
    consentPhoto: ['Consent for clinical photographs/video recorded', 'موافقة على الصور/الفيديو السريرية مسجلة'], consentTx: ['Consent to physiotherapy assessment & treatment recorded', 'موافقة على التقييم والعلاج الطبيعي مسجلة'], status: ['Status', 'الحالة'], st_active: ['Active', 'نشط'], st_discharged: ['Discharged', 'مُخرَّج'], st_waiting: ['Waiting', 'انتظار'],
    req: ['Required field', 'حقل مطلوب'], dupMrn: ['MRN already exists.', 'رقم الملف موجود مسبقاً.'], saved: ['Saved', 'تم الحفظ'],
    t_over: ['Overview', 'نظرة عامة'], t_assess: ['Assessment', 'التقييم'], t_safety: ['Safety', 'السلامة'], t_reason: ['Clinical reasoning', 'الاستدلال السريري'], t_plan: ['Treatment plan', 'الخطة العلاجية'], t_sess: ['Sessions', 'الجلسات'], t_out: ['Outcomes', 'النتائج'], t_team: ['Team & referrals', 'الفريق والإحالات'], t_rep: ['Reports', 'التقارير'],
    addAssess: ['Add assessment', 'إضافة تقييم'], type: ['Type', 'النوع'], date: ['Date', 'التاريخ'], result: ['Result', 'النتيجة'], interp: ['Interpretation', 'التفسير'], by: ['By', 'بواسطة'], note: ['Note', 'ملاحظة'], noData: ['No records yet.', 'لا توجد سجلات بعد.'],
    item: ['Item', 'البند'], seconds: ['Time (s)', 'الزمن (ث)'], distance: ['Distance (m)', 'المسافة (م)'], timedDist: ['Timed distance (m) — usually middle 6 m', 'المسافة المقيسة (م) — عادة 6 م الوسطى'], reachCm: ['Reach (cm)', 'الوصول (سم)'], muscle: ['Muscle / group', 'العضلة / المجموعة'], joint: ['Joint movement', 'حركة المفصل'], side: ['Side', 'الجهة'], left: ['Left', 'يسار'], right: ['Right', 'يمين'], degrees: ['Degrees', 'الدرجات'], grade: ['Grade', 'الدرجة'], total: ['Total', 'المجموع'], withPro: ['With prosthesis (AMPPRO)', 'مع الطرف الصناعي (AMPPRO)'], level: ['Neurological level', 'المستوى العصبي'], ais: ['AIS grade', 'درجة AIS'],
    start: ['Start', 'ابدأ'], stop: ['Stop', 'أوقف'], reset: ['Reset', 'إعادة'], useTime: ['Use time', 'استخدم الزمن'],
    licensedForm: ['Use the licensed, validated (Arabic/English) questionnaire form with the patient, then enter each section score here. Item wording is not reproduced in this app.', 'استخدم النموذج المرخّص والمُتحقق من ترجمته (عربي/إنجليزي) مع المريض، ثم أدخل درجة كل قسم هنا. نص البنود غير منسوخ في هذا التطبيق.'],
    vitals: ['Vital signs (manually measured)', 'العلامات الحيوية (مقيسة يدوياً)'], hr: ['Heart rate', 'النبض'], sbp: ['Systolic BP', 'الضغط الانقباضي'], dbp: ['Diastolic BP', 'الضغط الانبساطي'], spo2: ['SpO₂ % (pulse oximeter)', 'تشبع الأكسجين % (جهاز طبي)'], rr: ['Respiratory rate', 'معدل التنفس'], temp: ['Temperature °C', 'الحرارة °م'], painNow: ['Pain now (0–10)', 'الألم الآن (0–10)'], painNew: ['Pain is new / unexpected', 'الألم جديد / غير متوقع'],
    symptoms: ['Red-flag screening', 'فحص العلامات الحمراء'], planned: ['Planned activities today', 'الأنشطة المخططة اليوم'], modalities: ['Planned modalities', 'الأجهزة العلاجية المخططة'], runScreen: ['Run safety screening', 'تشغيل فحص السلامة'], saveScreen: ['Save screening & alerts', 'حفظ الفحص والتنبيهات'],
    noAlerts: ['No alerts triggered by the active rules. This does not exclude pathology — use clinical judgement.', 'لم تُطلق القواعد النشطة أي تنبيه. هذا لا ينفي وجود مشكلة — استخدم الحكم السريري.'],
    findings: ['Findings', 'المعطيات'], action: ['Action', 'الإجراء'], source: ['Source', 'المصدر'], ruleStatus: ['Rule status', 'حالة القاعدة'], blocks: ['Blocks', 'يحظر'], allAct: ['ALL activity', 'كل الأنشطة'],
    critStop: ['CRITICAL — automated coaching stopped. Medical assessment / emergency escalation required. This alert cannot be dismissed.', 'حرِج — تم إيقاف التوجيه الآلي. مطلوب تقييم طبي / تصعيد طارئ. لا يمكن تجاهل هذا التنبيه.'],
    escalate: ['Document escalation', 'توثيق التصعيد'], escalatedTo: ['Escalated to (name / team)', 'تم التصعيد إلى (الاسم / الفريق)'], ack: ['Acknowledge', 'إقرار'], alertLog: ['Alert log', 'سجل التنبيهات'], state: ['State', 'الحالة'], open_: ['open', 'مفتوح'], acknowledged: ['acknowledged', 'تم الإقرار'], escalated: ['escalated', 'تم التصعيد'],
    inactiveRules: ['rules inactive (not approved) in clinical mode', 'قواعد غير نشطة (غير معتمدة) في الوضع السريري'],
    sev_critical: ['Critical', 'حرِج'], sev_high: ['High', 'مرتفع'], sev_moderate: ['Moderate', 'متوسط'], sev_info: ['Info', 'معلومة'],
    runReason: ['Run clinical reasoning', 'تشغيل الاستدلال السريري'], missing: ['Missing information', 'معلومات ناقصة'], conflicts: ['Conflicting findings', 'نتائج متعارضة'], problems: ['Functional problem list (hypotheses for therapist review)', 'قائمة المشكلات الوظيفية (فرضيات لمراجعة المعالج)'], referrals: ['Suggested referrals / escalation', 'إحالات / تصعيد مقترح'],
    impairment: ['Impairment', 'الخلل'], activity: ['Activity limitation', 'محدودية النشاط'], participation: ['Participation', 'المشاركة'], goalDraft: ['Draft SMART goal', 'مسودة هدف SMART'], intervention: ['Intervention option', 'خيار التدخل'], supporting: ['Recorded findings', 'المعطيات المسجلة'],
    approve: ['Approve', 'اعتماد'], reject: ['Reject', 'رفض'], explain: ['Explain', 'شرح'], decision: ['Decision', 'القرار'], pending: ['pending', 'قيد المراجعة'], approved: ['approved', 'معتمد'], rejected: ['rejected', 'مرفوض'], draft: ['draft', 'مسودة'],
    blockedBy: ['BLOCKED by safety rule', 'محظور بقاعدة سلامة'], noConfidence: ['No probability / confidence percentages are generated. Recorded findings are shown separately from hypotheses.', 'لا يتم توليد نسب احتمال أو ثقة. تظهر المعطيات المسجلة منفصلة عن الفرضيات.'],
    makePlan: ['Create plan draft from approved problems', 'إنشاء مسودة خطة من المشكلات المعتمدة'], needApproved: ['Approve at least one problem first.', 'اعتمد مشكلة واحدة على الأقل أولاً.'],
    plan: ['Treatment plan', 'الخطة العلاجية'], version: ['Version', 'الإصدار'], goalsH: ['Goals', 'الأهداف'], term: ['Term', 'المدى'], short: ['Short-term', 'قصير المدى'], long: ['Long-term', 'طويل المدى'], addGoal: ['Add goal', 'إضافة هدف'], interventions: ['Interventions (each linked to a goal)', 'التدخلات (كل تدخل مرتبط بهدف)'], linkedGoal: ['Linked goal', 'الهدف المرتبط'],
    sets: ['Sets', 'المجموعات'], reps: ['Reps', 'التكرارات'], minutes: ['Minutes', 'الدقائق'], freq: ['Frequency', 'التكرار الأسبوعي'], remove: ['Remove', 'إزالة'], addIv: ['Add intervention', 'إضافة تدخل'], txFreq: ['Treatment frequency', 'تكرار الجلسات'], reassess: ['Reassessment schedule', 'موعد إعادة التقييم'], discharge: ['Discharge criteria', 'معايير الإخراج'], hep: ['Home exercise program', 'برنامج التمارين المنزلية'], equipment: ['Equipment / assistive devices', 'المعدات / الأدوات المساعدة'],
    saveDraft: ['Save draft', 'حفظ المسودة'], approvePlan: ['Approve plan (physiotherapist)', 'اعتماد الخطة (أخصائي)'], revise: ['Revise (new version)', 'مراجعة (إصدار جديد)'], versions: ['Version history', 'سجل الإصدارات'], noPlan: ['No plan yet. Run clinical reasoning, approve problems, then create a draft.', 'لا توجد خطة بعد. شغّل الاستدلال السريري واعتمد المشكلات ثم أنشئ مسودة.'], approvedBy: ['Approved by', 'اعتمدها'],
    dosageNote: ['Patient-specific dosage requires physiotherapist approval (plan approval).', 'الجرعة الخاصة بالمريض تتطلب اعتماد أخصائي العلاج الطبيعي (اعتماد الخطة).'],
    newSession: ['New treatment session', 'جلسة علاج جديدة'], preCheck: ['Pre-session safety check', 'فحص السلامة قبل الجلسة'], startSession: ['Start session', 'بدء الجلسة'], sessBlocked: ['Session cannot start: critical alert. Escalate via the Safety tab.', 'لا يمكن بدء الجلسة: تنبيه حرج. صعّد من تبويب السلامة.'],
    painBefore: ['Pain before (0–10)', 'الألم قبل (0–10)'], painAfter: ['Pain after (0–10)', 'الألم بعد (0–10)'], subjective: ['Subjective (patient report)', 'ذاتي (ما يذكره المريض)'], exercises: ['Exercises performed', 'التمارين المنفذة'], addEx: ['Add exercise', 'إضافة تمرين'], repCounter: ['Repetition counter', 'عدّاد التكرارات'],
    monitoring: ['Monitoring log (therapist-observed)', 'سجل المراقبة (بملاحظة المعالج)'], flagError: ['Flag movement error (pause)', 'تسجيل خطأ حركي (إيقاف مؤقت)'], approveCont: ['Therapist approves continuation', 'المعالج يوافق على الاستمرار'], paused: ['PAUSED — review error, give corrective guidance', 'متوقف مؤقتاً — راجع الخطأ وقدّم التصحيح'],
    response: ['Patient response', 'استجابة المريض'], observations: ['Therapist observations', 'ملاحظات المعالج'], adverse: ['Adverse events', 'الأحداث السلبية'], homeInstr: ['Home instructions', 'التعليمات المنزلية'], nextPlan: ['Next-session plan', 'خطة الجلسة القادمة'], soap: ['SOAP note (editable, built only from recorded data)', 'ملاحظة SOAP (قابلة للتعديل، مبنية فقط على البيانات المسجلة)'], genSoap: ['Generate SOAP', 'توليد SOAP'], saveSession: ['Save session', 'حفظ الجلسة'], sessionTimer: ['Session timer', 'مؤقت الجلسة'],
    trend: ['Trend', 'الاتجاه'], improved: ['possible improvement', 'تحسن محتمل'], deteriorated: ['possible deterioration', 'تراجع محتمل'], plateau: ['possible plateau', 'ثبات محتمل'], stable: ['no meaningful change', 'لا تغير مهم'], insufficient: ['insufficient data', 'بيانات غير كافية'], trendNote: ['Transparent rule: change vs. configurable threshold. The plan is never changed automatically.', 'قاعدة شفافة: التغير مقارنة بحد قابل للضبط. لا تُعدَّل الخطة تلقائياً.'], threshold: ['Threshold', 'الحد'],
    referTo: ['Refer to', 'إحالة إلى'], reason: ['Reason', 'السبب'], addRef: ['Add referral / team note', 'إضافة إحالة / ملاحظة فريق'], shareId: ['Share identifiable data (authorised)', 'مشاركة بيانات معرّفة (مصرّح)'],
    reportType: ['Report type', 'نوع التقرير'], reportLang: ['Report language', 'لغة التقرير'], generate: ['Generate', 'إنشاء'], print: ['Print / Save as PDF', 'طباعة / حفظ PDF'],
    r_initial: ['Initial Physiotherapy Assessment', 'التقييم الأولي للعلاج الطبيعي'], r_plan: ['Treatment Plan', 'الخطة العلاجية'], r_progress: ['Progress Report', 'تقرير التقدم'], r_soap: ['Latest SOAP Note', 'آخر ملاحظة SOAP'], r_hep: ['Home Exercise Program', 'برنامج التمارين المنزلية'], r_referral: ['Referral Report', 'تقرير إحالة'], r_discharge: ['Discharge Summary', 'ملخص الخروج'],
    region: ['Region', 'المنطقة'], all: ['All', 'الكل'], purpose: ['Clinical purpose', 'الغرض السريري'], procedure: ['Procedure', 'طريقة الإجراء'], positive: ['Positive finding', 'النتيجة الإيجابية'], structures: ['Structures', 'البنى التشريحية'], accuracy: ['Diagnostic accuracy', 'الدقة التشخيصية'], notEntered: ['Not entered — add from an approved source (knowledge admin).', 'غير مُدخلة — تضاف من مصدر معتمد (مسؤول المعرفة).'], complementary: ['Complementary tests', 'اختبارات مكملة'], recordTest: ['Record result for patient', 'تسجيل النتيجة لمريض'],
    phase: ['Phase', 'المرحلة'], objective: ['Objective', 'الهدف'], instructions: ['Instructions', 'التعليمات'], stopCrit: ['Stopping criteria', 'معايير التوقف'], contra: ['Contraindications', 'موانع الاستعمال'], progression: ['Progression', 'التدرج'], regression: ['Regression', 'التراجع'], evidence: ['Evidence', 'الدليل العلمي'], competency: ['Competency', 'الكفاءة المطلوبة'], highRisk: ['High-risk technique', 'تقنية عالية الخطورة'],
    camIntro: ['Manual photo goniometry: capture or upload a photo, then tap 3 points — proximal segment, joint centre (vertex), distal segment. The angle is an estimate; record measurement uncertainty. Automatic pose estimation (MediaPipe) is not included in this build.', 'قياس الزوايا يدوياً من صورة: التقط أو ارفع صورة ثم اضغط 3 نقاط — الجزء القريب، مركز المفصل (الرأس)، الجزء البعيد. الزاوية تقديرية؛ سجّل هامش الخطأ. تقدير الوضعية التلقائي (MediaPipe) غير متضمن في هذا الإصدار.'],
    camStart: ['Start camera', 'تشغيل الكاميرا'], capture: ['Capture frame', 'التقاط صورة'], upload: ['Upload photo', 'رفع صورة'], clearPts: ['Clear points', 'مسح النقاط'], angle: ['Angle', 'الزاوية'], lighting: ['Lighting', 'الإضاءة'], tooDark: ['Too dark — improve lighting', 'مظلمة جداً — حسّن الإضاءة'], tooBright: ['Over-exposed', 'إضاءة زائدة'], lightOk: ['Acceptable', 'مقبولة'], camFail: ['Camera unavailable (permission denied or not supported here). Use Upload photo.', 'الكاميرا غير متاحة (رُفض الإذن أو غير مدعومة هنا). استخدم رفع صورة.'], noConsent: ['Photo consent not recorded for this patient.', 'لم تُسجّل موافقة التصوير لهذا المريض.'], saveAsRom: ['Save as ROM assessment', 'حفظ كتقييم مدى حركي'], uncertainty: ['Estimated uncertainty (±°)', 'هامش الخطأ التقديري (±°)'], patient: ['Patient', 'المريض'], camPositioning: ['Positioning: camera perpendicular to the movement plane, whole limb in view, landmarks marked if possible.', 'الوضعية: الكاميرا عمودية على مستوى الحركة، الطرف كاملاً في الصورة، وعلّم النقاط التشريحية إن أمكن.'],
    qty: ['Qty', 'الكمية'], minQty: ['Min.', 'الحد الأدنى'], cond: ['Condition', 'الحالة'], cost: ['Cost (NIS)', 'التكلفة (شيكل)'], maint: ['Maintenance / calibration', 'الصيانة / المعايرة'], shortage: ['Shortage', 'نقص'], alt: ['Available alternative', 'بديل متاح'], addItem: ['Add item', 'إضافة صنف'], good: ['good', 'جيد'], fair: ['fair', 'مقبول'], poor: ['poor', 'سيء'],
    monthStats: ['Monthly statistics', 'الإحصاءات الشهرية'], month: ['Month', 'الشهر'], newPts: ['New patients', 'مرضى جدد'], sessions: ['Sessions', 'الجلسات'], adverseCount: ['Adverse events recorded', 'الأحداث السلبية المسجلة'], sessPerTher: ['Sessions per therapist (workload, not performance ranking)', 'الجلسات لكل معالج (عبء عمل، وليس تقييم أداء)'], exportAnon: ['Export anonymised CSV', 'تصدير CSV مجهول الهوية'],
    users: ['Users & roles', 'المستخدمون والأدوار'], role: ['Role', 'الدور'], r_admin: ['Administrator', 'مسؤول'], r_therapist: ['Physiotherapist', 'أخصائي علاج طبيعي'], r_assistant: ['PT assistant / student', 'مساعد / طالب'], r_manager: ['Department manager', 'مدير القسم'], addUser: ['Add user', 'إضافة مستخدم'], pinRule: ['PIN must be 6 digits.', 'الرمز يجب أن يكون 6 أرقام.'], changePin: ['Change my PIN', 'تغيير رمزي'], newPin: ['New PIN', 'الرمز الجديد'],
    rules: ['Clinical knowledge rules', 'قواعد المعرفة السريرية'], kind: ['Kind', 'النوع'], reviewer: ['Reviewer', 'المراجع'], mode: ['Operating mode', 'وضع التشغيل'], modeNote: ['Clinical mode activates ONLY approved rules. Demo mode also runs draft rules (labelled).', 'الوضع السريري يفعّل القواعد المعتمدة فقط. الوضع التجريبي يشغّل أيضاً المسودات (مع تمييزها).'],
    audit: ['Audit log', 'سجل التدقيق'], when: ['When', 'الوقت'], user: ['User', 'المستخدم'], backup: ['Encrypted backup', 'نسخة احتياطية مشفرة'], doBackup: ['Download encrypted backup', 'تنزيل نسخة احتياطية مشفرة'], restore: ['Restore from backup', 'استعادة من نسخة احتياطية'], restored: ['Backup restored. Sign in again.', 'تمت الاستعادة. سجّل الدخول مجدداً.'], resetDemo: ['Reset demo database', 'إعادة تعيين قاعدة البيانات التجريبية'], confirmReset: ['Type RESET to erase all data on this device', 'اكتب RESET لمسح جميع البيانات على هذا الجهاز'],
    noPerm: ['You do not have permission for this.', 'ليس لديك صلاحية لهذا الإجراء.'], cases: ['Synthetic clinical cases', 'حالات سريرية افتراضية'], quiz: ['Multiple-choice questions', 'أسئلة اختيار من متعدد'], score: ['Score', 'النتيجة'], acadNote: ['Educational environment — kept separate from clinical records.', 'بيئة تعليمية — منفصلة عن السجلات السريرية.'], why: ['Explanation', 'الشرح'],
    pathways: ['Pathway notes', 'ملاحظات المسار'], highest: ['Highest alert', 'أعلى تنبيه'], latest: ['Latest results', 'أحدث النتائج'], lastScreen: ['Last screening', 'آخر فحص'], noScreen: ['No safety screening recorded yet.', 'لم يُسجّل فحص سلامة بعد.'],
    conv: ['Angle → ROM conversion', 'تحويل الزاوية إلى مدى حركي'], convNote: ['θ = angle between the two segments at the vertex. Check that the conversion matches your goniometric convention (default suggested per joint).', 'θ = الزاوية بين الجزأين عند الرأس. تأكد أن التحويل يطابق طريقة القياس المعتمدة (الافتراضي مقترح لكل مفصل).'],
    printNote: ['If Print or Download does nothing here (embedded viewer), open the AME PT HTML file directly in Chrome/Edge — printing to PDF, downloads and the camera work there.', 'إذا لم تعمل الطباعة أو التنزيل هنا (عارض مضمّن)، افتح ملف AME PT مباشرة في Chrome أو Edge — الطباعة PDF والتنزيل والكاميرا تعمل هناك.'],
    copy: ['Copy text', 'نسخ النص'], copied: ['Copied', 'تم النسخ'],
    locked: ['Session locked after inactivity.', 'تم قفل الجلسة بسبب عدم النشاط.'], dark: ['Dark', 'داكن'], light: ['Light', 'فاتح']
  };
  let prefs = { lang: 'ar', theme: 'light' };
  const t = k => { const v = D[k]; if (!v) { console.warn('i18n missing', k); return k; } return v[prefs.lang === 'ar' ? 1 : 0]; };
  const tx = o => o && typeof o === 'object' && 'en' in o ? (o[prefs.lang] || o.en) : (o === undefined || o === null ? '' : String(o));
  window.__AME_DICT = D;

  const CONDITIONS = { stroke: ['Stroke / hemiplegia', 'سكتة دماغية / شلل نصفي'], tbi: ['Traumatic brain injury', 'إصابة دماغية رضّية'], sci: ['Spinal cord injury', 'إصابة الحبل الشوكي'], pni: ['Peripheral nerve / brachial plexus', 'إصابة عصب طرفي / الضفيرة العضدية'], amputation: ['Amputation', 'بتر'], ortho: ['Orthopaedic / postoperative', 'عظام / ما بعد الجراحة'], fracture: ['Fractures / polytrauma', 'كسور / إصابات متعددة'], spine: ['Spine (cervical / lumbar / radiculopathy)', 'العمود الفقري (عنقي / قطني / اعتلال جذري)'], burns: ['Burns & contractures', 'حروق وتقلصات'], crps: ['CRPS', 'متلازمة الألم الناحي المركب'], balance: ['Balance / gait disorder', 'اضطراب التوازن / المشي'], respiratory: ['Respiratory rehabilitation', 'التأهيل التنفسي'], decond: ['General deconditioning', 'ضعف لياقة عام'], other: ['Other', 'أخرى'] };
  const INJURY = { gunshot: ['Gunshot', 'طلق ناري'], blast: ['Blast', 'انفجار'], crush: ['Crush', 'هرس'], fall: ['Fall', 'سقوط'], rta: ['Road traffic', 'حادث سير'], sport: ['Sport', 'رياضية'], non_traumatic: ['Non-traumatic', 'غير رضّية'], other: ['Other', 'أخرى'] };
  const WB = { '': ['— not documented —', '— غير موثق —'], NWB: ['Non weight-bearing (NWB)', 'بدون تحميل (NWB)'], TTWB: ['Toe-touch (TTWB)', 'لمس بالأصابع (TTWB)'], PWB: ['Partial (PWB)', 'تحميل جزئي (PWB)'], WBAT: ['As tolerated (WBAT)', 'حسب التحمل (WBAT)'], FWB: ['Full (FWB)', 'تحميل كامل (FWB)'] };
  const pick = o => o[prefs.lang === 'ar' ? 1 : 0];
  const BERG_ITEMS = [['Sitting to standing', 'من الجلوس إلى الوقوف'], ['Standing unsupported', 'الوقوف دون سند'], ['Sitting unsupported', 'الجلوس دون سند'], ['Standing to sitting', 'من الوقوف إلى الجلوس'], ['Transfers', 'الانتقال'], ['Standing eyes closed', 'الوقوف مغمض العينين'], ['Standing feet together', 'الوقوف بقدمين متلاصقتين'], ['Reaching forward', 'الوصول للأمام'], ['Retrieving object from floor', 'التقاط شيء من الأرض'], ['Turning to look behind', 'الالتفات للخلف'], ['Turning 360°', 'الدوران 360°'], ['Alternate foot on stool', 'وضع القدمين بالتناوب على مقعد'], ['Standing one foot in front', 'الوقوف بقدم أمام الأخرى'], ['Standing on one leg', 'الوقوف على ساق واحدة']];
  const ODI_SEC = [['Pain intensity', 'شدة الألم'], ['Personal care', 'العناية الشخصية'], ['Lifting', 'الرفع'], ['Walking', 'المشي'], ['Sitting', 'الجلوس'], ['Standing', 'الوقوف'], ['Sleeping', 'النوم'], ['Sex life', 'الحياة الجنسية'], ['Social life', 'الحياة الاجتماعية'], ['Travelling', 'السفر']];
  const NDI_SEC = [['Pain intensity', 'شدة الألم'], ['Personal care', 'العناية الشخصية'], ['Lifting', 'الرفع'], ['Reading', 'القراءة'], ['Headaches', 'الصداع'], ['Concentration', 'التركيز'], ['Work', 'العمل'], ['Driving', 'القيادة'], ['Sleeping', 'النوم'], ['Recreation', 'الترفيه']];
  const JOINTS = { shoulder_flexion: ['Shoulder flexion', 'ثني الكتف'], shoulder_abduction: ['Shoulder abduction', 'تبعيد الكتف'], shoulder_er: ['Shoulder external rotation', 'التدوير الخارجي للكتف'], elbow_flexion: ['Elbow flexion', 'ثني المرفق'], wrist_extension: ['Wrist extension', 'بسط الرسغ'], hip_flexion: ['Hip flexion', 'ثني الورك'], hip_abduction: ['Hip abduction', 'تبعيد الورك'], knee_flexion: ['Knee flexion', 'ثني الركبة'], knee_extension: ['Knee extension (lag as negative)', 'بسط الركبة (النقص بالسالب)'], ankle_dorsiflexion: ['Ankle dorsiflexion', 'ثني الكاحل للأعلى'], ankle_plantarflexion: ['Ankle plantarflexion', 'ثني الكاحل للأسفل'] };
  const ASSESS_TYPES = ['berg', 'tug', 'tenMWT', 'sixMWT', 'fiveSTS', 'frt', 'fac', 'nprs', 'mas', 'mmt', 'rom', 'odi', 'ndi', 'lefs', 'amp', 'isncsci', 'borg', 'special'];
  const TEAM = { ot: ['Occupational therapy', 'العلاج الوظيفي'], rehab_med: ['Rehabilitation medicine', 'طب التأهيل'], ortho: ['Orthopaedic surgery', 'جراحة العظام'], neuro: ['Neurology', 'الأعصاب'], po: ['Prosthetics & orthotics', 'الأطراف الصناعية والجبائر'], nursing: ['Nursing', 'التمريض'], slt: ['Speech therapy', 'علاج النطق'], psych: ['Psychology', 'علم النفس'], sw: ['Social work', 'الخدمة الاجتماعية'] };

  /* ---------------- Storage + crypto session ---------------- */
  const MEM = {}; let memOnly = false;
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return v === null && k in MEM ? MEM[k] : v; } catch (e) { memOnly = true; return k in MEM ? MEM[k] : null; } },
    set(k, v) { MEM[k] = v; try { localStorage.setItem(k, v); } catch (e) { memOnly = true; } },
    del(k) { delete MEM[k]; try { localStorage.removeItem(k); } catch (e) { } }
  };
  const K_META = 'amept_meta_v1', K_DATA = 'amept_data_v1', K_PREFS = 'amept_prefs_v1';
  try { Object.assign(prefs, JSON.parse(store.get(K_PREFS) || '{}')); } catch (e) { }
  const savePrefs = () => store.set(K_PREFS, JSON.stringify(prefs));

  let meta = null; let DB = null; let session = null; // session: {user, key}
  const DEMO = [{ username: 'admin', name: 'Admin (demo)', role: 'admin', pin: '111111' }, { username: 'therapist', name: 'PT Therapist (demo)', role: 'therapist', pin: '222222' }, { username: 'assistant', name: 'PT Assistant (demo)', role: 'assistant', pin: '333333' }, { username: 'manager', name: 'Dept Manager (demo)', role: 'manager', pin: '444444' }];

  async function addUserRecord(u, dataKey) {
    const salt = A.crypto.newSalt();
    const kek = await A.crypto.kekFromPin(u.pin, salt);
    return { id: uid('u'), username: u.username, name: u.name, role: u.role, salt, wrapped: await A.crypto.wrap(dataKey, kek), active: true, createdAt: nowISO() };
  }
  async function firstRun() {
    const dk = await A.crypto.newDataKey();
    const users = []; for (const u of DEMO) users.push(await addUserRecord(u, dk));
    meta = { version: 1, createdAt: nowISO(), users, demo: true };
    const pts = A.SYNTHETIC_PATIENTS().map(p => Object.assign(p, { consentTx: true, assessments: p.assessments.map(a => Object.assign({ id: uid('a'), by: 'therapist' }, a)) }));
    DB = { patients: pts, plans: {}, sessions: [], screenings: [], alerts: [], decisions: {}, referrals: [], inventory: JSON.parse(JSON.stringify(A.INVENTORY_SEED)), audit: [], ruleStatus: {}, settings: { mode: 'demo' }, academy: { answers: {} } };
    store.set(K_META, JSON.stringify(meta));
    session = { user: users[0], key: dk }; await persist(); session = null; DB = null;
  }
  async function persist() { if (!session) return; store.set(K_DATA, JSON.stringify(await A.crypto.encryptJSON(DB, session.key))); store.set(K_META, JSON.stringify(meta)); }
  function audit(action, target) { DB.audit.unshift({ at: nowISO(), user: session.user.username, action, target: target || '' }); if (DB.audit.length > 3000) DB.audit.length = 3000; }
  async function commit(action, target) { if (action) audit(action, target); await persist(); }
  const can = p => A.can(session && session.user, p);
  const opts = () => ({ mode: DB.settings.mode, ruleStatus: DB.ruleStatus });

  async function login(username, pin) {
    const u = meta.users.find(x => x.username === username.trim() && x.active);
    if (!u) return false;
    try {
      const key = await A.crypto.unwrap(u.wrapped, await A.crypto.kekFromPin(pin, u.salt));
      const raw = store.get(K_DATA);
      DB = raw ? await A.crypto.decryptJSON(JSON.parse(raw), key) : null;
      if (!DB) return false;
      session = { user: u, key }; audit('login', u.username); await persist(); return true;
    } catch (e) { return false; }
  }
  function lock(msg) { session = null; DB = null; location.hash = '#'; renderLogin(msg); }
  let idleT; const IDLE_MS = 5 * 60 * 1000;
  const bump = () => { clearTimeout(idleT); if (session) idleT = setTimeout(() => lock(t('locked')), IDLE_MS); };
  ['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, bump, { passive: true }));

  /* ---------------- UI helpers ---------------- */
  function applyDir() { document.documentElement.lang = prefs.lang; document.documentElement.dir = prefs.lang === 'ar' ? 'rtl' : 'ltr'; document.documentElement.dataset.theme = prefs.theme; document.title = 'AME PT — ' + t('tagline'); }
  function toast(m) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  const sevChip = s => `<span class="chip ${s === 'critical' ? 'crit' : s}">${t('sev_' + s)}</span>`;
  const statusChip = s => `<span class="chip ${s === 'approved' ? 'ok' : s === 'rejected' ? 'crit' : 'draft'}">${t(s) || s}</span>`;
  const opt = (v, label, sel) => `<option value="${esc(v)}" ${String(sel) === String(v) ? 'selected' : ''}>${esc(label)}</option>`;
  const field = (lbl, html) => `<div><label>${esc(lbl)}</label>${html}</div>`;
  const inp = (id, val, type, extra) => `<input id="${id}" type="${type || 'text'}" value="${esc(val)}" ${extra || ''}>`;
  const chk = (id, label, on) => `<label class="chk"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
  const val = id => { const e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : undefined; };
  const getP = id => DB.patients.find(p => p.id === id);
  function doPrint() { try { if (window.AndroidBridge && window.AndroidBridge.print) return window.AndroidBridge.print(); window.print(); } catch (e) { toast(t('printNote')); } }
  function download(name, text, mime) {
    if (window.AndroidBridge && window.AndroidBridge.saveFile) { try { window.AndroidBridge.saveFile(name, text, mime || 'application/json'); return; } catch (e) { } }
    try { const b = new Blob([text], { type: mime || 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
    catch (e) { toast('Download blocked: ' + e.message); }
  }
  const measName = type => type === 'special' ? (prefs.lang === 'ar' ? 'اختبار خاص' : 'Special test') : tx(A.MEASURES[type] && A.MEASURES[type].name) || type;

  /* ---------------- Login ---------------- */
  function renderLogin(msg) {
    applyDir();
    document.body.innerHTML = `<div class="login">
      <div class="row end"><button class="btn sm" id="langBtn">${t('lang')}</button></div>
      <div class="card"><h1 style="color:var(--pri);margin:0">AME PT</h1><div class="muted">${t('tagline')}</div><div class="muted" style="margin-top:4px">${t('hospital')}</div></div>
      <div class="card">${msg ? `<div class="banner">${esc(msg)}</div>` : ''}
        ${field(t('username'), inp('lu', '', 'text', 'autocomplete="username" autocapitalize="none"'))}<div style="height:8px"></div>
        ${field(t('pin'), inp('lp', '', 'password', 'inputmode="numeric" autocomplete="current-password" maxlength="6"'))}
        <div id="lerr" class="blocked" style="margin-top:8px"></div>
        <button class="btn pri" style="width:100%;margin-top:10px" id="lgo">${t('login')}</button></div>
      ${meta && meta.demo ? `<div class="card muted">${t('demoUsers')}<br><span class="ltr">admin / 111111 · therapist / 222222 · assistant / 333333 · manager / 444444</span></div>` : ''}
      <div class="banner">${t('notValidated')}</div></div>`;
    $('#langBtn').onclick = () => { prefs.lang = prefs.lang === 'ar' ? 'en' : 'ar'; savePrefs(); renderLogin(msg); };
    const go = async () => { $('#lgo').disabled = true; const ok = await login(val('lu'), val('lp')); if (ok) { bump(); location.hash = '#dash'; render(); } else { $('#lerr').textContent = t('badLogin'); $('#lgo').disabled = false; } };
    $('#lgo').onclick = go; $('#lp').onkeydown = e => { if (e.key === 'Enter') go(); };
    EXT.hooks.login.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  }

  /* ---------------- Shell ---------------- */
  const EXT = { pages: {}, hooks: { patientOverview: [], report: [], login: [], afterRender: [] } };
  const NAV = [['g_clin'], ['dash', 'nav_dash', '▦'], ['patients', 'nav_patients', '👤'], ['camera', 'nav_cam', '📷'], ['g_lib'], ['tests', 'nav_tests', '🔎'], ['exercises', 'nav_ex', '🏋'], ['techniques', 'nav_tech', '✋'], ['academy', 'nav_acad', '🎓'], ['g_dept'], ['inventory', 'nav_inv', '📦'], ['dept', 'nav_rep', '📊'], ['admin', 'nav_admin', '⚙'], ['about', 'nav_about', 'ℹ']];
  function shell(route, content) {
    const crit = DB.alerts.filter(a => a.state === 'open' && a.severity === 'critical').length;
    document.body.innerHTML = `<header class="top"><button class="btn sm" id="menuBtn" aria-label="menu">☰</button><span class="brand">AME PT</span>
      <span class="chip hide-sm" id="netChip">${navigator.onLine ? t('online') : t('offline')}</span>
      <span class="chip">${DB.settings.mode === 'clinical' ? t('clinicalMode') : t('demoMode')}</span><span class="sp"></span>
      <button class="btn sm" id="langBtn">${t('lang')}</button><button class="btn sm hide-sm" id="themeBtn">${prefs.theme === 'dark' ? t('light') : t('dark')}</button>
      <span class="hide-sm" style="font-size:13px">${esc(session.user.name)} · ${t('r_' + session.user.role)}</span><button class="btn sm" id="lockBtn">${t('lock')}</button></header>
      <div class="layout"><nav class="side" id="side">${NAV.map(n => n.length === 1 ? `<div class="grp">${t(n[0])}</div>` : `<a href="#${n[0]}" class="${route === n[0] ? 'on' : ''}"><span aria-hidden="true">${n[2]}</span>${t(n[1])}</a>`).join('')}</nav>
      <main>${memOnly ? `<div class="banner">${t('memOnly')}</div>` : ''}${crit ? `<div class="banner crit">⚠ ${crit} × ${t('sev_critical')} — ${t('openAlerts')}</div>` : ''}${content}<div class="muted noprint" style="margin-top:24px">${t('notValidated')}</div></main></div>`;
    $('#langBtn').onclick = () => { prefs.lang = prefs.lang === 'ar' ? 'en' : 'ar'; savePrefs(); render(); };
    $('#themeBtn').onclick = () => { prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'; savePrefs(); render(); };
    $('#lockBtn').onclick = () => lock();
    $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  }
  window.addEventListener('online', () => { const c = $('#netChip'); if (c) c.textContent = t('online'); });
  window.addEventListener('offline', () => { const c = $('#netChip'); if (c) c.textContent = t('offline'); });

  /* ---------------- Router ---------------- */
  function render() {
    applyDir();
    if (!session) return renderLogin();
    const parts = location.hash.replace(/^#\/?/, '').split(/[-\/]/);
    const r = parts[0] || 'dash';
    const pages = { dash: pgDash, patients: pgPatients, patient: pgPatient, newpatient: pgPatientForm, editpatient: pgPatientForm, camera: pgCamera, tests: pgTests, exercises: pgExercises, techniques: pgTech, academy: pgAcademy, inventory: pgInventory, dept: pgDept, admin: pgAdmin, about: pgAbout };
    (pages[r] || EXT.pages[r] || pgDash)(parts.slice(1), r);
    EXT.hooks.afterRender.forEach(f => { try { f(r); } catch (e) { console.error(e); } });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => { if (session) render(); });

  /* ---------------- Dashboard ---------------- */
  function bars(counts, labels) {
    const ents = Object.entries(counts).sort((a, b) => b[1] - a[1]); const max = Math.max(1, ...ents.map(e => e[1]));
    return ents.length ? ents.map(([k, v]) => `<div style="margin:6px 0"><div class="row" style="justify-content:space-between;font-size:13px"><span>${esc(labels[k] ? pick(labels[k]) : k)}</span><b>${v}</b></div><div style="height:10px;background:var(--pri-soft);border-radius:6px"><div style="height:10px;width:${(v / max) * 100}%;background:var(--pri);border-radius:6px"></div></div></div>`).join('') : `<div class="muted">${t('noData')}</div>`;
  }
  function pgDash() {
    const P = DB.patients; const m = today().slice(0, 7);
    const cnt = (arr, k) => arr.reduce((o, x) => { const v = x[k] || 'other'; o[v] = (o[v] || 0) + 1; return o; }, {});
    const short = DB.inventory.filter(i => i.qty < i.minQty);
    const open = DB.alerts.filter(a => a.state === 'open');
    shell('dash', `<h1>${t('nav_dash')}</h1>
      <div class="grid g3">
        <div class="card"><div class="muted">${t('active')}</div><div class="stat">${P.filter(p => p.status === 'active').length}</div></div>
        <div class="card"><div class="muted">${t('waiting')}</div><div class="stat">${P.filter(p => p.status === 'waiting').length}</div></div>
        <div class="card"><div class="muted">${t('discharged')}</div><div class="stat">${P.filter(p => p.status === 'discharged').length}</div></div>
        <div class="card"><div class="muted">${t('sessionsMonth')}</div><div class="stat">${DB.sessions.filter(s => (s.at || '').startsWith(m)).length}</div></div>
        <div class="card"><div class="muted">${t('openAlerts')}</div><div class="stat" style="color:${open.length ? 'var(--crit)' : 'var(--pri)'}">${open.length}</div></div>
        <div class="card"><div class="muted">${t('shortages')}</div><div class="stat" style="color:${short.length ? 'var(--high)' : 'var(--pri)'}">${short.length}</div></div></div>
      ${open.length ? `<div class="card"><h3>${t('openAlerts')}</h3>${open.slice(0, 8).map(a => { const p = getP(a.patientId); return `<div class="row" style="margin:6px 0">${sevChip(a.severity)} <a href="#patient-${a.patientId}-safety">${esc(p ? p.name : '?')}</a> — ${esc(tx(a.title))}</div>`; }).join('')}</div>` : ''}
      <div class="grid"><div class="card"><h3>${t('byCondition')}</h3>${bars(cnt(P, 'condition'), CONDITIONS)}</div><div class="card"><h3>${t('byInjury')}</h3>${bars(cnt(P, 'injuryType'), INJURY)}</div>
      ${short.length ? `<div class="card"><h3>${t('shortages')}</h3>${short.map(i => `<div>${esc(tx(i.name))}: <b>${i.qty}</b> / ${i.minQty}</div>`).join('')}</div>` : ''}</div>`);
  }

  /* ---------------- Patients ---------------- */
  function pgPatients() {
    if (!can('patients.read')) return shell('patients', `<div class="banner">${t('noPerm')}</div>`);
    shell('patients', `<div class="row" style="justify-content:space-between"><h1>${t('nav_patients')}</h1>${can('patients.write') ? `<a class="btn pri" href="#newpatient" style="text-decoration:none;display:inline-flex;align-items:center">+ ${t('newPatient')}</a>` : ''}</div>
      <input id="q" placeholder="${t('search')}" style="margin-bottom:12px"><div id="plist"></div>`);
    const draw = () => {
      const q = val('q').toLowerCase();
      const list = DB.patients.filter(p => !q || (p.name + ' ' + p.mrn).toLowerCase().includes(q));
      $('#plist').innerHTML = list.length ? list.map(p => {
        const a = DB.alerts.filter(x => x.patientId === p.id && x.state === 'open').sort((x, y) => A.SEV[y.severity] - A.SEV[x.severity])[0];
        return `<a href="#patient-${p.id}-over" class="card" style="display:block;text-decoration:none;color:inherit"><div class="row" style="justify-content:space-between"><b>${esc(p.name)}</b><span class="chip ltr">${esc(p.mrn)}</span></div>
        <div class="row muted">${esc(CONDITIONS[p.condition] ? pick(CONDITIONS[p.condition]) : '')} · ${esc((p.diagnoses || [])[0] || '')}</div>
        <div class="row" style="margin-top:6px"><span class="chip">${t('st_' + (p.status || 'active'))}</span>${p.weightBearing ? `<span class="chip">${esc(p.weightBearing)}</span>` : ''}${a ? sevChip(a.severity) : ''}</div></a>`;
      }).join('') : `<div class="muted">${t('noData')}</div>`;
    };
    $('#q').oninput = draw; draw();
  }

  function pgPatientForm(args, r) {
    if (!can('patients.write')) return shell('patients', `<div class="banner">${t('noPerm')}</div>`);
    const p = r === 'editpatient' ? getP(args[0]) : { status: 'active', sex: 'M', condition: 'stroke', injuryType: 'gunshot', diagnoses: [], assessments: [] };
    if (!p) return pgPatients();
    const sel = (id, map, cur) => `<select id="${id}">${Object.keys(map).map(k => opt(k, pick(map[k]), cur)).join('')}</select>`;
    shell('patients', `<h1>${r === 'editpatient' ? t('edit') : t('newPatient')}</h1>
      <div class="card"><div class="grid">${field(t('mrn') + ' *', inp('f_mrn', p.mrn))}${field(t('name') + ' *', inp('f_name', p.name))}${field(t('age'), inp('f_age', p.age, 'number', 'min="16" max="110"'))}
      ${field(t('sex'), `<select id="f_sex">${opt('M', t('male'), p.sex)}${opt('F', t('female'), p.sex)}</select>`)}${field(t('condition'), sel('f_condition', CONDITIONS, p.condition))}${field(t('injuryType'), sel('f_injuryType', INJURY, p.injuryType))}
      ${field(t('injuryDate'), inp('f_injuryDate', p.injuryDate, 'date'))}${field(t('status'), `<select id="f_status">${['active', 'waiting', 'discharged'].map(s => opt(s, t('st_' + s), p.status)).join('')}</select>`)}${field(t('falls'), inp('f_fallsLast12m', p.fallsLast12m, 'number', 'min="0"'))}</div>
      ${field(t('diagnoses'), `<textarea id="f_diagnoses">${esc((p.diagnoses || []).join('\n'))}</textarea>`)}${field(t('referral'), inp('f_referral', p.referral))}</div>
      <div class="card"><h3>${t('postop')} / ${t('amputation')} / SCI</h3>${chk('f_postoperative', t('postop'), p.postoperative)}
      <div class="grid">${field(t('surgeryProc'), inp('f_surgeryProc', p.surgeryProc))}${field(t('surgeryDate'), inp('f_surgeryDate', p.surgeryDate, 'date'))}${field(t('wb'), sel('f_weightBearing', WB, p.weightBearing || ''))}${field(t('romRestr'), inp('f_romRestrictions', p.romRestrictions))}</div>
      ${field(t('surgeonInstr'), `<textarea id="f_surgeonInstr">${esc(p.surgeonInstr)}</textarea>`)}
      ${chk('f_amputation', t('amputation'), p.amputation)}<div class="grid">${field(t('ampDetail'), inp('f_amputationDetail', p.amputationDetail))}</div>${chk('f_prostheticClearance', t('prostClear'), p.prostheticClearance)}
      <div class="grid">${field(t('sciLevel'), inp('f_sciLevel', p.sciLevel))}${field(t('baseSBP'), inp('f_baselineSBP', p.baselineSBP, 'number'))}</div></div>
      <div class="card"><h3>${t('contra')}</h3>${chk('f_pacemaker', t('pacemaker'), p.pacemaker)}${chk('f_pregnant', t('pregnant'), p.pregnant)}${chk('f_malignancyAtSite', t('malig'), p.malignancyAtSite)}${chk('f_impairedSensation', t('sens'), p.impairedSensation)}${chk('f_lumbarCondition', t('lumbar'), p.lumbarCondition)}${chk('f_recentSurgeryOrImmobilisation', t('immob'), p.recentSurgeryOrImmobilisation)}</div>
      <div class="card"><div class="grid">${['meds', 'history', 'prevMob', 'curMob', 'devices', 'env'].map(k => field(t(k), `<textarea id="f_${k}">${esc(p[k])}</textarea>`)).join('')}</div>${field(t('goals'), `<textarea id="f_goals">${esc(p.goals)}</textarea>`)}
      ${chk('f_consentTx', t('consentTx'), p.consentTx)}${chk('f_consentPhoto', t('consentPhoto'), p.consentPhoto)}</div>
      <div id="ferr" class="blocked"></div><div class="row end"><a class="btn" href="${p.id ? '#patient-' + p.id + '-over' : '#patients'}" style="text-decoration:none;display:inline-flex;align-items:center">${t('cancel')}</a><button class="btn pri" id="fsave">${t('save')}</button></div>`);
    $('#fsave').onclick = async () => {
      const g = k => val('f_' + k);
      if (!g('mrn').trim() || !g('name').trim()) return ($('#ferr').textContent = t('req') + ': ' + t('mrn') + ' / ' + t('name'));
      if (DB.patients.some(x => x.mrn === g('mrn').trim() && x.id !== p.id)) return ($('#ferr').textContent = t('dupMrn'));
      const upd = { mrn: g('mrn').trim(), name: g('name').trim(), age: A.num(g('age')), sex: g('sex'), condition: g('condition'), injuryType: g('injuryType'), injuryDate: g('injuryDate'), status: g('status'), fallsLast12m: A.num(g('fallsLast12m')) || 0,
        diagnoses: g('diagnoses').split('\n').map(s => s.trim()).filter(Boolean), referral: g('referral'), postoperative: g('postoperative'), surgeryProc: g('surgeryProc'), surgeryDate: g('surgeryDate'), weightBearing: g('weightBearing'), romRestrictions: g('romRestrictions'), surgeonInstr: g('surgeonInstr'),
        amputation: g('amputation'), amputationDetail: g('amputationDetail'), prostheticClearance: g('prostheticClearance'), sciLevel: g('sciLevel').trim().toUpperCase(), baselineSBP: A.num(g('baselineSBP')),
        pacemaker: g('pacemaker'), pregnant: g('pregnant'), malignancyAtSite: g('malignancyAtSite'), impairedSensation: g('impairedSensation'), lumbarCondition: g('lumbarCondition'), recentSurgeryOrImmobilisation: g('recentSurgeryOrImmobilisation'),
        meds: g('meds'), history: g('history'), prevMob: g('prevMob'), curMob: g('curMob'), devices: g('devices'), env: g('env'), goals: g('goals'), consentTx: g('consentTx'), consentPhoto: g('consentPhoto'), updatedAt: nowISO() };
      if (p.id) { Object.assign(p, upd); await commit('patient.update', p.mrn); }
      else { const np = Object.assign({ id: uid('p'), createdAt: today(), assessments: [] }, upd); DB.patients.push(np); p.id = np.id; await commit('patient.create', np.mrn); }
      toast(t('saved')); location.hash = '#patient-' + p.id + '-over';
    };
  }

  /* ---------------- Patient workspace ---------------- */
  const TABS = ['over', 'assess', 'safety', 'reason', 'plan', 'sess', 'out', 'team', 'rep'];
  function pgPatient(args) {
    const p = getP(args[0]); if (!p) return pgPatients();
    const tab = TABS.includes(args[1]) ? args[1] : 'over';
    audit('patient.view', p.mrn);
    const open = DB.alerts.filter(x => x.patientId === p.id && x.state === 'open').sort((x, y) => A.SEV[y.severity] - A.SEV[x.severity]);
    const head = `<div class="card"><div class="row" style="justify-content:space-between"><div><h1 style="margin:0">${esc(p.name)}</h1><div class="muted"><span class="ltr">${esc(p.mrn)}</span> · ${esc(p.age || '')} · ${esc(CONDITIONS[p.condition] ? pick(CONDITIONS[p.condition]) : '')}</div></div>
      <div class="row">${p.weightBearing ? `<span class="chip">${esc(pick(WB[p.weightBearing]))}</span>` : (p.postoperative ? `<span class="chip crit">${t('wb')}: ?</span>` : '')}${open[0] ? sevChip(open[0].severity) : ''}${can('patients.write') ? `<a class="btn sm" href="#editpatient-${p.id}" style="text-decoration:none;display:inline-flex;align-items:center">${t('edit')}</a>` : ''}</div></div></div>
      <div class="tabs noprint">${TABS.map(k => `<a href="#patient-${p.id}-${k}" class="${tab === k ? 'on' : ''}">${t('t_' + k)}</a>`).join('')}</div>`;
    const fn = { over: tabOver, assess: tabAssess, safety: tabSafety, reason: tabReason, plan: tabPlan, sess: tabSess, out: tabOut, team: tabTeam, rep: tabRep }[tab];
    shell('patients', head + '<div id="tab"></div>');
    fn(p);
  }
  const tabEl = () => $('#tab');

  function resultLine(a) { const r = A.score(a); if (a.type === 'special') return `${esc(a.testName || '')}: <b>${esc(a.raw)}</b>`; return r.ok ? `<b class="ltr">${esc(r.value)}${esc(r.unit && r.unit !== '' && !String(r.value).includes(r.unit) ? ' ' + r.unit : '')}</b> — ${esc(tx(r.interpretation || r.category))}` : `<span class="blocked">${esc(tx(r.error))}</span>`; }

  function tabOver(p) { tabOver0(p); EXT.hooks.patientOverview.forEach(f => { try { f(p, tabEl()); } catch (e) { console.error(e); } }); }
  function tabOver0(p) {
    const latest = A.latestResults(p.assessments);
    const lastScr = DB.screenings.filter(s => s.patientId === p.id).slice(-1)[0];
    const kv = (k, v) => v ? `<div><b class="muted">${esc(t(k))}</b><div>${esc(v)}</div></div>` : '';
    tabEl().innerHTML = `<div class="grid"><div class="card"><h3>${t('diagnoses').split('(')[0]}</h3>${(p.diagnoses || []).map(d => `<div>• ${esc(d)}</div>`).join('') || `<div class="blocked">${t('none')}</div>`}
      <div style="height:8px"></div>${kv('goals', p.goals)}${kv('injuryDate', p.injuryDate)}${kv('surgeryProc', p.surgeryProc)}${kv('surgeryDate', p.surgeryDate)}${kv('romRestr', p.romRestrictions)}${kv('ampDetail', p.amputationDetail)}${kv('sciLevel', p.sciLevel)}</div>
      <div class="card"><h3>${t('latest')}</h3>${Object.keys(latest).filter(k => !Array.isArray(latest[k])).map(k => `<div style="margin:4px 0">${esc(measName(k))}: <b class="ltr">${esc(latest[k].value)}</b> <span class="muted">${esc(latest[k].at)}</span></div>`).join('') || `<div class="muted">${t('noData')}</div>`}</div>
      <div class="card"><h3>${t('lastScreen')}</h3>${lastScr ? `<div class="muted">${esc(lastScr.at.slice(0, 16).replace('T', ' '))}</div>${lastScr.alerts.length ? lastScr.alerts.map(a => `<div>${sevChip(a.severity)} ${esc(tx(a.title))}</div>`).join('') : `<div>${t('noAlerts')}</div>`}` : `<div class="muted">${t('noScreen')}</div>`}</div>
      <div class="card">${kv('meds', p.meds)}${kv('history', p.history)}${kv('prevMob', p.prevMob)}${kv('curMob', p.curMob)}${kv('devices', p.devices)}${kv('env', p.env)}
      <div class="row" style="margin-top:8px"><span class="chip ${p.consentTx ? 'ok' : 'crit'}">${t('consentTx').split('recorded')[0].split('مسجلة')[0]}${p.consentTx ? '✓' : '✗'}</span><span class="chip ${p.consentPhoto ? 'ok' : 'draft'}">📷 ${p.consentPhoto ? '✓' : '✗'}</span></div></div></div>`;
  }

  /* --- Assessment --- */
  function stopwatch(target) {
    return `<div class="card" style="background:var(--pri-soft)"><div class="watch ltr" id="sw">0.0 s</div><div class="row"><button class="btn sm" data-sw="start">${t('start')}</button><button class="btn sm" data-sw="stop">${t('stop')}</button><button class="btn sm" data-sw="reset">${t('reset')}</button><button class="btn sm pri" data-sw="use" data-target="${target}">${t('useTime')}</button></div></div>`;
  }
  function bindStopwatch() {
    let t0 = 0, acc = 0, timer = null;
    const show = () => { const el = $('#sw'); if (el) el.textContent = ((acc + (t0 ? Date.now() - t0 : 0)) / 1000).toFixed(1) + ' s'; };
    $$('[data-sw]').forEach(b => b.onclick = () => {
      const a = b.dataset.sw;
      if (a === 'start' && !t0) { t0 = Date.now(); timer = setInterval(show, 100); }
      if (a === 'stop' && t0) { acc += Date.now() - t0; t0 = 0; clearInterval(timer); show(); }
      if (a === 'reset') { t0 = 0; acc = 0; clearInterval(timer); show(); }
      if (a === 'use') { const e = document.getElementById(b.dataset.target); if (e) { e.value = ((acc + (t0 ? Date.now() - t0 : 0)) / 1000).toFixed(1); e.dispatchEvent(new Event('input')); } }
    });
  }
  function assessForm(type) {
    const selN = (id, n) => `<select id="${id}" class="ai"><option value="">—</option>${Array.from({ length: n + 1 }, (_, i) => opt(i, i)).join('')}</select>`;
    switch (type) {
      case 'berg': return `<div class="grid">${BERG_ITEMS.map((it, i) => field((i + 1) + '. ' + pick(it), selN('i' + i, 4))).join('')}</div>`;
      case 'odi': case 'ndi': return `<div class="banner">${t('licensedForm')}</div><div class="grid">${(type === 'odi' ? ODI_SEC : NDI_SEC).map((it, i) => field((i + 1) + '. ' + pick(it), selN('i' + i, 5))).join('')}</div>`;
      case 'lefs': return `<div class="banner">${t('licensedForm')}</div><div class="grid g3">${Array.from({ length: 20 }, (_, i) => field(t('item') + ' ' + (i + 1), selN('i' + i, 4))).join('')}</div>`;
      case 'tug': case 'fiveSTS': return stopwatch('v0') + field(t('seconds'), inp('v0', '', 'number', 'step="0.1" class="ai"'));
      case 'tenMWT': return stopwatch('v0') + `<div class="grid">${field(t('seconds'), inp('v0', '', 'number', 'step="0.1" class="ai"'))}${field(t('timedDist'), inp('v1', '6', 'number', 'step="0.5" class="ai"'))}</div>`;
      case 'sixMWT': return field(t('distance'), inp('v0', '', 'number', 'class="ai"'));
      case 'frt': return field(t('reachCm'), inp('v0', '', 'number', 'step="0.5" class="ai"'));
      case 'fac': return field(t('grade'), `<select id="v0" class="ai"><option value="">—</option>${[0, 1, 2, 3, 4, 5].map(i => opt(i, tx(A.scoring.fac(i).interpretation))).join('')}</select>`);
      case 'nprs': case 'borg': return field(t('grade'), selN('v0', 10));
      case 'mas': return `<div class="grid">${field(t('muscle'), inp('vm', '', 'text', 'class="ai"'))}${field(t('grade'), `<select id="v0" class="ai"><option value="">—</option>${A.scoring.MAS_GRADES.map(g => opt(g, g)).join('')}</select>`)}</div>`;
      case 'mmt': return `<div class="grid">${field(t('muscle'), inp('vm', '', 'text', 'class="ai"'))}${field(t('grade'), `<select id="v0" class="ai"><option value="">—</option>${['0', '1', '2', '2+', '3-', '3', '3+', '4-', '4', '4+', '5'].map(g => opt(g, g)).join('')}</select>`)}</div>`;
      case 'rom': return `<div class="grid">${field(t('joint'), `<select id="vj" class="ai">${Object.keys(JOINTS).map(k => opt(k, pick(JOINTS[k]))).join('')}</select>`)}${field(t('side'), `<select id="vs">${opt('L', t('left'))}${opt('R', t('right'))}</select>`)}${field(t('degrees'), inp('v0', '', 'number', 'class="ai"'))}</div>`;
      case 'amp': return `<div class="grid">${field(t('total'), inp('v0', '', 'number', 'class="ai"'))}</div>${chk('vp', t('withPro'), true)}`;
      case 'isncsci': return `<div class="grid">${field(t('level'), inp('v0', '', 'text', 'class="ai" placeholder="T4"'))}${field(t('ais'), `<select id="v1" class="ai"><option value="">—</option>${['A', 'B', 'C', 'D', 'E'].map(g => opt(g, g)).join('')}</select>`)}</div>`;
      case 'special': return `<div class="grid">${field(t('nav_tests'), `<select id="vt">${A.SPECIAL_TESTS.map(x => opt(x.id, tx(x.name))).join('')}</select>`)}${field(t('side'), `<select id="vs">${opt('L', t('left'))}${opt('R', t('right'))}</select>`)}${field(t('result'), `<select id="v0">${opt('positive', prefs.lang === 'ar' ? 'إيجابي' : 'positive')}${opt('negative', prefs.lang === 'ar' ? 'سلبي' : 'negative')}${opt('inconclusive', prefs.lang === 'ar' ? 'غير حاسم' : 'inconclusive')}</select>`)}</div><div class="muted">${tx(A.SPECIAL_TESTS[0].caution)}</div>`;
    }
    return '';
  }
  function readAssess(type) {
    const rec = { type };
    const items = n => Array.from({ length: n }, (_, i) => val('i' + i) === '' ? null : Number(val('i' + i)));
    if (type === 'berg') rec.raw = items(14); else if (type === 'odi' || type === 'ndi') rec.raw = items(10); else if (type === 'lefs') rec.raw = items(20);
    else if (type === 'tenMWT') rec.raw = [A.num(val('v0')), A.num(val('v1'))];
    else if (type === 'isncsci') rec.raw = [val('v0'), val('v1')];
    else if (type === 'rom') { rec.raw = A.num(val('v0')); rec.joint = val('vj'); rec.side = val('vs'); }
    else if (type === 'mas' || type === 'mmt') { rec.raw = val('v0'); rec.muscle = val('vm').trim(); }
    else if (type === 'amp') { rec.raw = A.num(val('v0')); rec.withProsthesis = val('vp'); }
    else if (type === 'special') { const st = A.SPECIAL_TESTS.find(x => x.id === val('vt')); rec.testId = st.id; rec.testName = tx(st.name) + ' (' + val('vs') + ')'; rec.raw = val('v0'); }
    else rec.raw = ['fac', 'nprs', 'borg'].includes(type) ? (val('v0') === '' ? null : Number(val('v0'))) : A.num(val('v0'));
    return rec;
  }
  function tabAssess(p) {
    const w = can('assess.write');
    tabEl().innerHTML = `${w ? `<div class="card"><h3>${t('addAssess')}</h3><div class="grid">${field(t('type'), `<select id="atype">${ASSESS_TYPES.map(k => opt(k, measName(k))).join('')}</select>`)}${field(t('date'), inp('adate', today(), 'date'))}</div>
      <div id="aform" style="margin-top:10px"></div>${field(t('note'), inp('anote', ''))}<div id="aprev" class="card" style="margin-top:10px;background:var(--pri-soft)"></div><div class="row end"><button class="btn pri" id="asave">${t('save')}</button></div></div>` : `<div class="banner">${t('noPerm')}</div>`}
      <div class="card"><h3>${t('t_assess')}</h3><div style="overflow-x:auto"><table><tr><th>${t('date')}</th><th>${t('type')}</th><th>${t('result')}</th><th>${t('by')}</th></tr>
      ${p.assessments.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map(a => `<tr><td class="ltr">${esc(a.at)}</td><td>${esc(measName(a.type))}${a.muscle ? ' — ' + esc(a.muscle) : ''}${a.joint ? ' — ' + esc(pick(JOINTS[a.joint] || [a.joint, a.joint])) + (a.side ? ' (' + a.side + ')' : '') : ''}${a.method ? ' <span class="chip">' + esc(a.method) + '</span>' : ''}</td><td>${resultLine(a)}${a.note ? '<div class="muted">' + esc(a.note) + '</div>' : ''}</td><td>${esc(a.by)}</td></tr>`).join('') || `<tr><td colspan="4" class="muted">${t('noData')}</td></tr>`}</table></div></div>`;
    if (!w) return;
    const prev = () => { const type = val('atype'); const rec = readAssess(type); if (type === 'special') { $('#aprev').innerHTML = esc(rec.testName) + ': <b>' + esc(rec.raw) + '</b>'; return; } const r = A.score(rec); $('#aprev').innerHTML = r.ok ? `<b class="ltr">${esc(r.value)} ${esc(r.unit || '')}</b> — ${esc(tx(r.interpretation || r.category))}${r.band ? '<div>' + esc(tx(r.band)) + '</div>' : ''}${r.note ? '<div class="muted">' + esc(tx(r.note)) + '</div>' : ''}<div class="muted">${t('source')}: ${esc(r.ref || '')}</div>` : `<span class="blocked">${esc(tx(r.error))}</span>`; };
    const setForm = () => { $('#aform').innerHTML = assessForm(val('atype')); bindStopwatch(); $$('#aform input, #aform select').forEach(e => { e.oninput = prev; e.onchange = prev; }); prev(); };
    $('#atype').onchange = setForm; setForm();
    $('#asave').onclick = async () => {
      const type = val('atype'); const rec = readAssess(type);
      if (type !== 'special') { const r = A.score(rec); if (!r.ok) return toast(tx(r.error)); }
      Object.assign(rec, { id: uid('a'), at: val('adate') || today(), by: session.user.username, note: val('anote') });
      p.assessments.push(rec); await commit('assessment.add', p.mrn + ' ' + type); toast(t('saved')); tabAssess(p);
    };
  }

  /* --- Safety --- */
  function screenCtx(p, s) { return { patient: p, vitals: s.vitals, symptoms: s.symptoms, planned: s.planned, modalities: s.modalities, latest: A.latestResults(p.assessments) }; }
  function alertCard(a, extra) {
    const blocks = a.blocks.includes('ALL') ? t('allAct') : a.blocks.map(b => tx(A.ACTIVITIES[b] || A.MODALITIES[b]) || b).join('، ');
    return `<div class="alert ${a.severity}"><div class="row" style="justify-content:space-between"><span class="t">${esc(tx(a.title))}</span><span class="row">${sevChip(a.severity)}${statusChip(a.ruleStatus)}</span></div>
      ${a.severity === 'critical' ? `<div class="blocked" style="margin:6px 0">${t('critStop')}</div>` : ''}
      <div><b>${t('action')}:</b> ${esc(tx(a.action))}</div><div><b>${t('findings')}:</b> ${a.findings.map(f => esc(A.SYMPTOMS[f] ? tx(A.SYMPTOMS[f]) : f)).join(' · ')}</div>
      ${blocks ? `<div><b>${t('blocks')}:</b> ${esc(blocks)}</div>` : ''}<div class="muted"><b>${t('source')}:</b> ${esc(a.source)} · ${esc(a.ruleId)}</div>${extra || ''}</div>`;
  }
  function tabSafety(p) {
    const last = DB.screenings.filter(s => s.patientId === p.id).slice(-1)[0] || { vitals: {}, symptoms: {}, planned: [], modalities: [] };
    const V = ['hr', 'sbp', 'dbp', 'spo2', 'rr', 'temp'];
    const pa = DB.alerts.filter(a => a.patientId === p.id).slice().reverse();
    tabEl().innerHTML = `<div class="card"><h3>${t('vitals')}</h3><div class="grid g3">${V.map(k => field(t(k), inp('sv_' + k, '', 'number', 'step="0.1"'))).join('')}${field(t('painNow'), inp('sv_pain', '', 'number', 'min="0" max="10"'))}</div>${chk('sy_pain_new', t('painNew'), false)}</div>
      <div class="card"><h3>${t('symptoms')}</h3><div class="grid">${Object.keys(A.SYMPTOMS).map(k => chk('sy_' + k, tx(A.SYMPTOMS[k]), false)).join('')}</div></div>
      <div class="grid"><div class="card"><h3>${t('planned')}</h3>${Object.keys(A.ACTIVITIES).map(k => chk('pl_' + k, tx(A.ACTIVITIES[k]), (last.planned || []).includes(k))).join('')}</div>
      <div class="card"><h3>${t('modalities')}</h3>${Object.keys(A.MODALITIES).map(k => chk('md_' + k, tx(A.MODALITIES[k]), (last.modalities || []).includes(k))).join('')}</div></div>
      <div class="row"><button class="btn" id="srun">${t('runScreen')}</button>${can('session.write') || can('assess.write') ? `<button class="btn pri" id="ssave">${t('saveScreen')}</button>` : ''}</div>
      <div id="sres" style="margin-top:12px"></div>
      <h2>${t('alertLog')}</h2><div id="alog">${pa.length ? pa.map(a => alertCard(a, alertActions(a))).join('') : `<div class="muted">${t('noData')}</div>`}</div>`;
    const read = () => ({ vitals: Object.fromEntries(V.concat(['pain']).map(k => [k, A.num(val('sv_' + k))])), symptoms: Object.assign(Object.fromEntries(Object.keys(A.SYMPTOMS).map(k => [k, val('sy_' + k)])), { pain_new: val('sy_pain_new') }),
      planned: Object.keys(A.ACTIVITIES).filter(k => val('pl_' + k)), modalities: Object.keys(A.MODALITIES).filter(k => val('md_' + k)) });
    const run = () => { const s = read(); const r = A.evaluateSafety(screenCtx(p, s), opts());
      $('#sres').innerHTML = (r.inactiveRules.length ? `<div class="banner">${r.inactiveRules.length} ${t('inactiveRules')}</div>` : '') + (r.alerts.length ? r.alerts.map(a => alertCard(a)).join('') : `<div class="alert" style="border-color:var(--ok);background:var(--ok-soft)">${t('noAlerts')}</div>`); return { s, r }; };
    $('#srun').onclick = run;
    if ($('#ssave')) $('#ssave').onclick = async () => { const { s, r } = run(); const at = nowISO();
      DB.screenings.push(Object.assign({ id: uid('s'), patientId: p.id, at, by: session.user.username, alerts: r.alerts.map(a => ({ ruleId: a.ruleId, severity: a.severity, title: a.title })) }, s));
      r.alerts.forEach(a => DB.alerts.push(Object.assign({ id: uid('al'), patientId: p.id, at, by: session.user.username, state: 'open' }, a)));
      await commit('safety.screen', p.mrn + ' alerts=' + r.alerts.length); toast(t('saved')); pgPatient([p.id, 'safety']); };
    bindAlertActions(p);
  }
  function alertActions(a) {
    if (a.state !== 'open') return `<div style="margin-top:6px"><span class="chip ok">${t(a.state)}</span> ${esc(a.resolvedBy || '')} ${esc(a.escalatedTo ? '→ ' + a.escalatedTo : '')} <span class="muted">${esc(a.resolution || '')}</span></div>`;
    if (!can('alerts.escalate')) return '';
    return `<div class="noprint" style="margin-top:8px"><div class="grid">${field(t('escalatedTo'), inp('esc_to_' + a.id, ''))}${field(t('note'), inp('esc_n_' + a.id, ''))}</div><div class="row" style="margin-top:6px"><button class="btn sm danger" data-esc="${a.id}">${t('escalate')}</button>${a.severity !== 'critical' ? `<button class="btn sm" data-ack="${a.id}">${t('ack')}</button>` : ''}</div></div>`;
  }
  function bindAlertActions(p) {
    const act = async (id, type) => { const a = DB.alerts.find(x => x.id === id); const res = A.resolveAlert(a, { type, escalatedTo: val('esc_to_' + id), note: val('esc_n_' + id) });
      if (!res.ok) return toast(tx(res.error)); Object.assign(a, { state: res.state, resolvedBy: session.user.username, resolvedAt: nowISO(), escalatedTo: val('esc_to_' + id), resolution: val('esc_n_' + id) });
      await commit('alert.' + res.state, p.mrn + ' ' + a.ruleId); pgPatient([p.id, 'safety']); };
    $$('[data-esc]').forEach(b => b.onclick = () => act(b.dataset.esc, 'escalate'));
    $$('[data-ack]').forEach(b => b.onclick = () => act(b.dataset.ack, 'acknowledge'));
  }

  /* --- Reasoning --- */
  function tabReason(p) {
    const last = DB.screenings.filter(s => s.patientId === p.id).slice(-1)[0] || {};
    const r = A.reason(screenCtx(p, last), opts());
    const dec = DB.decisions[p.id] = DB.decisions[p.id] || {};
    const w = can('plan.approve');
    tabEl().innerHTML = `<div class="banner">${t('noConfidence')}</div>
      ${r.inactiveRules.length ? `<div class="banner">${r.inactiveRules.length} ${t('inactiveRules')}</div>` : ''}
      ${r.safety.alerts.length ? r.safety.alerts.map(a => alertCard(a)).join('') : ''}
      <div class="grid"><div class="card"><h3>${t('missing')} (${r.missing.length})</h3>${r.missing.map(m => `<div>• ${esc(tx(m.text))}</div>`).join('') || `<div class="muted">${t('none')}</div>`}</div>
      <div class="card"><h3>${t('conflicts')} (${r.conflicts.length})</h3>${r.conflicts.map(c => `<div>• ${esc(tx(c.text))} <span class="muted ltr">[${esc(c.findings.join(', '))}]</span></div>`).join('') || `<div class="muted">${t('none')}</div>`}</div></div>
      <h2>${t('problems')}</h2>${r.problems.map(pr => { const d = dec[pr.ruleId] || 'pending'; return `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(tx(pr.impairment))}</b><span class="row">${statusChip(d)}<span class="chip draft">${esc(pr.ruleId)} · ${t(pr.ruleStatus)}</span></span></div>
        <div class="chain" style="margin-top:8px"><b>${t('supporting')}</b><div class="ltr" style="text-align:start">${esc(pr.supportingFindings.join(' · '))}</div><b>${t('impairment')}</b><div>${esc(tx(pr.impairment))}</div><b>${t('activity')}</b><div>${esc(tx(pr.activity))}</div><b>${t('participation')}</b><div>${esc(tx(pr.participation))}</div><b>${t('goalDraft')}</b><div>${esc(tx(pr.goalDraft))}</div>
        <b>${t('intervention')}</b><div>${esc(tx(pr.intervention.text))} ${pr.intervention.blocked ? `<div class="blocked">⛔ ${t('blockedBy')}: ${esc(pr.intervention.blockedBy.join(', '))}</div>` : ''}</div><b>${t('source')}</b><div class="muted">${esc(pr.source)}</div></div>
        ${w ? `<div class="row end" style="margin-top:8px"><button class="btn sm" data-ex="${pr.ruleId}">${t('explain')}</button><button class="btn sm" data-dec="${pr.ruleId}|rejected">${t('reject')}</button><button class="btn sm pri" data-dec="${pr.ruleId}|approved">${t('approve')}</button></div><div id="exp_${pr.ruleId}" class="muted"></div>` : ''}</div>`; }).join('') || `<div class="muted">${t('none')}</div>`}
      <div class="card"><h3>${t('referrals')}</h3>${r.referrals.map(x => `<div>• ${esc(tx(x.text))} <span class="muted ltr">[${esc(x.findings.join(', '))}]</span></div>`).join('') || `<div class="muted">${t('none')}</div>`}</div>
      ${w ? `<div class="row end"><button class="btn pri" id="mkplan">${t('makePlan')}</button></div>` : ''}`;
    $$('[data-dec]').forEach(b => b.onclick = async () => { const [id, d] = b.dataset.dec.split('|'); dec[id] = d; await commit('reasoning.' + d, p.mrn + ' ' + id); tabReason(p); });
    $$('[data-ex]').forEach(b => b.onclick = () => { const rule = A.REASON_RULES.find(x => x.id === b.dataset.ex); $('#exp_' + rule.id).innerHTML = `${t('version')} ${rule.version} · ${t('ruleStatus')}: ${t(rule.status)} · ${t('by')}: ${esc(rule.author)} · ${t('reviewer')}: ${esc(rule.reviewer || '—')}<br>${prefs.lang === 'ar' ? 'شرط التفعيل: وجود المعطيات المسجلة المذكورة أعلاه بالقيم المحددة في المصدر. يمكنك رفض الاقتراح أو تعديله في الخطة.' : 'Trigger: the recorded findings listed above meet the threshold from the cited source. You may reject this suggestion or edit it in the plan.'}`; });
    if ($('#mkplan')) $('#mkplan').onclick = async () => {
      const appr = { problems: r.problems.filter(x => dec[x.ruleId] === 'approved') };
      if (!appr.problems.length) return toast(t('needApproved'));
      const plan = A.createPlanDraft(appr, { by: session.user.username });
      plan.goals.forEach(g => { g.text = tx(g.text); }); plan.interventions.forEach(i => { i.text = tx(i.text); });
      const old = DB.plans[p.id]; if (old) { plan.version = (old.version || 1) + 1; plan.history = (old.history || []).concat([Object.assign({}, old, { history: undefined })]); }
      DB.plans[p.id] = plan; await commit('plan.draft', p.mrn); location.hash = '#patient-' + p.id + '-plan';
    };
  }

  /* --- Plan --- */
  function tabPlan(p) {
    const plan = DB.plans[p.id]; const w = can('plan.approve');
    if (!plan) { tabEl().innerHTML = `<div class="card muted">${t('noPlan')}</div>`; return; }
    const last = DB.screenings.filter(s => s.patientId === p.id).slice(-1)[0] || {};
    const safety = A.evaluateSafety(screenCtx(p, Object.assign({}, last, { planned: plan.interventions.map(i => i.activity) })), opts());
    plan.interventions.forEach(i => { i.blocked = safety.isBlocked(i.activity); i.blockedBy = i.blocked ? safety.alerts.filter(a => a.blocks.includes('ALL') || a.blocks.includes(i.activity)).map(a => a.ruleId) : []; });
    const ro = plan.status === 'approved' || !w ? 'disabled' : '';
    tabEl().innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3>${t('plan')} — ${t('version')} ${plan.version}</h3>${statusChip(plan.status)}</div>${plan.approvedBy ? `<div class="muted">${t('approvedBy')}: ${esc(plan.approvedBy)} · ${esc((plan.approvedAt || '').slice(0, 16))}</div>` : ''}<div class="muted">${t('dosageNote')}</div></div>
      <div class="card"><h3>${t('goalsH')}</h3>${plan.goals.map((g, i) => `<div class="grid" style="grid-template-columns:70px 1fr 150px;align-items:end;margin-bottom:8px"><b>${g.id}</b>${field(g.baseline ? 'Baseline: ' + g.baseline : '', `<textarea id="g_t_${i}" ${ro}>${esc(g.text)}</textarea>`)}${field(t('term'), `<select id="g_m_${i}" ${ro}>${opt('short', t('short'), g.term)}${opt('long', t('long'), g.term)}</select>`)}</div>`).join('')}
        ${!ro ? `<button class="btn sm" id="addg">+ ${t('addGoal')}</button>` : ''}</div>
      <div class="card"><h3>${t('interventions')}</h3>${plan.interventions.map((iv, i) => `<div class="card" style="${iv.blocked ? 'border-color:var(--crit)' : ''}"><div class="row" style="justify-content:space-between"><b>${esc(tx(A.ACTIVITIES[iv.activity]) || iv.activity)}</b>${iv.blocked ? `<span class="blocked">⛔ ${t('blockedBy')}: ${esc(iv.blockedBy.join(', '))}</span>` : ''}</div>
        ${field(t('intervention'), `<textarea id="iv_t_${i}" ${ro}>${esc(iv.text)}</textarea>`)}<div class="grid g3">${field(t('linkedGoal'), `<select id="iv_g_${i}" ${ro}>${plan.goals.map(g => opt(g.id, g.id, iv.goalId)).join('')}</select>`)}${field(t('type'), `<select id="iv_a_${i}" ${ro}>${Object.keys(A.ACTIVITIES).map(k => opt(k, tx(A.ACTIVITIES[k]), iv.activity)).join('')}</select>`)}
        ${['sets', 'reps', 'minutes'].map(k => field(t(k), inp('iv_' + k + '_' + i, iv.dosage[k], 'number', ro))).join('')}${field(t('freq'), inp('iv_frequency_' + i, iv.dosage.frequency, 'text', ro))}</div>${!ro ? `<button class="btn sm" data-rm="${i}">${t('remove')}</button>` : ''}</div>`).join('')}
        ${!ro ? `<button class="btn sm" id="addi">+ ${t('addIv')}</button>` : ''}</div>
      <div class="card"><div class="grid">${[['frequency', 'txFreq'], ['reassessment', 'reassess'], ['discharge', 'discharge'], ['equipment', 'equipment']].map(([k, l]) => field(t(l), `<textarea id="pl_${k}" ${ro}>${esc(plan[k])}</textarea>`)).join('')}</div>${field(t('hep'), `<textarea id="pl_homeProgram" ${ro}>${esc(plan.homeProgram)}</textarea>`)}</div>
      <div id="perr" class="blocked"></div>
      <div class="row end">${w && plan.status === 'draft' ? `<button class="btn" id="psave">${t('saveDraft')}</button><button class="btn pri" id="pappr">${t('approvePlan')}</button>` : ''}${w && plan.status === 'approved' ? `<button class="btn" id="prev">${t('revise')}</button>` : ''}</div>
      <div class="card"><h3>${t('versions')}</h3>${(plan.history || []).map(h => `<div>v${h.version} · ${statusChip(h.status)} · ${esc(h.approvedBy || h.createdBy || '')} · <span class="ltr">${esc((h.approvedAt || h.createdAt || '').slice(0, 16))}</span></div>`).join('') || `<div class="muted">${t('none')}</div>`}</div>`;
    const readPlan = () => {
      plan.goals.forEach((g, i) => { g.text = val('g_t_' + i); g.term = val('g_m_' + i); });
      plan.interventions.forEach((iv, i) => { iv.text = val('iv_t_' + i); iv.goalId = val('iv_g_' + i); iv.activity = val('iv_a_' + i); ['sets', 'reps', 'minutes'].forEach(k => iv.dosage[k] = A.num(val('iv_' + k + '_' + i))); iv.dosage.frequency = val('iv_frequency_' + i); });
      ['frequency', 'reassessment', 'discharge', 'equipment', 'homeProgram'].forEach(k => plan[k] = val('pl_' + k));
    };
    if ($('#addg')) $('#addg').onclick = () => { readPlan(); plan.goals.push({ id: 'G' + (plan.goals.length + 1) + '-' + Math.random().toString(36).slice(2, 4), text: '', term: 'long' }); tabPlan(p); };
    if ($('#addi')) $('#addi').onclick = () => { readPlan(); plan.interventions.push({ id: uid('I'), goalId: plan.goals[0] && plan.goals[0].id, activity: 'rom_exercise', text: '', dosage: { sets: null, reps: null, minutes: null, frequency: '' } }); tabPlan(p); };
    $$('[data-rm]').forEach(b => b.onclick = () => { readPlan(); plan.interventions.splice(Number(b.dataset.rm), 1); tabPlan(p); });
    if ($('#psave')) $('#psave').onclick = async () => { readPlan(); await commit('plan.save', p.mrn); toast(t('saved')); };
    if ($('#pappr')) $('#pappr').onclick = async () => { readPlan(); const res = A.approvePlan(plan, session.user); if (!res.ok) { $('#perr').innerHTML = (res.errors || [res.error]).map(e => '• ' + esc(tx(e))).join('<br>'); return; }
      res.plan.interventions.forEach(i => i.dosageApproved = true); DB.plans[p.id] = res.plan; await commit('plan.approve', p.mrn + ' v' + res.plan.version); tabPlan(p); };
    if ($('#prev')) $('#prev').onclick = async () => { DB.plans[p.id] = A.revisePlan(plan, session.user); await commit('plan.revise', p.mrn); tabPlan(p); };
  }

  /* --- Sessions --- */
  function tabSess(p) {
    const plan = DB.plans[p.id]; const list = DB.sessions.filter(s => s.patientId === p.id).slice().reverse();
    const w = can('session.write');
    tabEl().innerHTML = `${w ? `<div class="card"><h3>${t('newSession')}</h3>${!plan || plan.status !== 'approved' ? `<div class="banner">${t('noPlan')}</div>` : ''}
      <h3>${t('preCheck')}</h3><div class="grid g3">${['hr', 'sbp', 'dbp', 'spo2', 'rr'].map(k => field(t(k), inp('ss_' + k, '', 'number'))).join('')}${field(t('painBefore'), inp('ss_painBefore', '', 'number', 'min="0" max="10"'))}</div>
      <button class="btn pri" id="sstart" style="margin-top:8px">${t('startSession')}</button><div id="sgate" style="margin-top:8px"></div><div id="sbody" style="display:none"></div></div>` : ''}
      <div class="card"><h3>${t('t_sess')}</h3>${list.map(s => `<details style="margin:6px 0"><summary><b class="ltr">${esc(s.at.slice(0, 16).replace('T', ' '))}</b> · ${esc(s.by)} · ${esc(s.durationMin || 0)} min</summary><pre style="white-space:pre-wrap;font:inherit;font-size:13px">${esc(s.soap)}</pre>${(s.monitor || []).length ? `<div class="muted">${(s.monitor || []).map(m => esc(m.at.slice(11, 19) + ' ' + m.type + (m.note ? ': ' + m.note : ''))).join('<br>')}</div>` : ''}</details>`).join('') || `<div class="muted">${t('noData')}</div>`}</div>`;
    if (!w) return;
    $('#sstart').onclick = () => {
      const vit = Object.fromEntries(['hr', 'sbp', 'dbp', 'spo2', 'rr'].map(k => [k, A.num(val('ss_' + k))]));
      const last = DB.screenings.filter(s => s.patientId === p.id).slice(-1)[0] || {};
      const r = A.evaluateSafety(screenCtx(p, Object.assign({}, last, { vitals: Object.assign({}, vit, { pain: A.num(val('ss_painBefore')) }) })), opts());
      const openCrit = DB.alerts.some(a => a.patientId === p.id && a.state === 'open' && a.severity === 'critical');
      $('#sgate').innerHTML = r.alerts.map(a => alertCard(a)).join('');
      if (r.blockAll || openCrit) { $('#sgate').innerHTML += `<div class="banner crit">${t('sessBlocked')}</div>`; return; }
      startSessionBody(p, plan, vit, r);
    };
  }
  function startSessionBody(p, plan, vit, safety) {
    const t0 = Date.now(); const exs = []; const monitor = []; let reps = 0;
    const planEx = plan && plan.status === 'approved' ? plan.interventions.filter(i => !safety.isBlocked(i.activity)) : [];
    const b = $('#sbody'); b.style.display = 'block'; $('#sstart').disabled = true;
    b.innerHTML = `<div class="row"><div class="card" style="flex:1"><div class="muted">${t('sessionTimer')}</div><div class="watch ltr" id="stimer">00:00</div></div><div class="card" style="flex:1"><div class="muted">${t('repCounter')}</div><div class="watch ltr" id="reps">0</div><div class="row"><button class="btn pri" id="repp">+1</button><button class="btn sm" id="repr">${t('reset')}</button></div></div></div>
      ${plan && plan.status === 'approved' ? `<div class="card"><h3>${t('goalsH')}</h3>${plan.goals.map(g => `<div>• ${esc(g.id)}: ${esc(g.text)}</div>`).join('')}</div>` : ''}
      ${safety.alerts.length ? `<div class="card"><h3>${t('contra')}</h3>${safety.alerts.map(a => `<div>${sevChip(a.severity)} ${esc(tx(a.title))}</div>`).join('')}</div>` : ''}
      <div class="card"><h3>${t('exercises')}</h3><div class="grid">${field(t('addEx'), `<select id="exsel">${planEx.map(i => opt('plan:' + i.id, '★ ' + i.text)).join('')}${A.EXERCISES.map(e => opt('lib:' + e.id, tx(e.name))).join('')}</select>`)}${field(t('sets'), inp('exs', '', 'number'))}${field(t('reps'), inp('exr', '', 'number'))}</div><button class="btn sm" id="exadd" style="margin-top:6px">+ ${t('addEx')}</button><div id="exlist" style="margin-top:6px"></div></div>
      <div class="card"><h3>${t('monitoring')}</h3><div id="mstate"></div><div class="row">${field(t('note'), inp('mnote', ''))}</div><div class="row" style="margin-top:6px"><button class="btn sm danger" id="mflag">${t('flagError')}</button><button class="btn sm pri" id="mok">${t('approveCont')}</button></div><div id="mlog" class="muted"></div></div>
      <div class="card"><div class="grid">${field(t('subjective'), '<textarea id="se_subjective"></textarea>')}${field(t('observations'), '<textarea id="se_observations"></textarea>')}${field(t('response'), '<textarea id="se_response"></textarea>')}${field(t('adverse'), '<textarea id="se_adverse"></textarea>')}${field(t('homeInstr'), '<textarea id="se_home"></textarea>')}${field(t('nextPlan'), '<textarea id="se_next"></textarea>')}</div>${field(t('painAfter'), inp('se_painAfter', '', 'number', 'min="0" max="10"'))}</div>
      <div class="card"><div class="row" style="justify-content:space-between"><h3>${t('soap')}</h3><button class="btn sm" id="gsoap">${t('genSoap')}</button></div><textarea id="soap" style="min-height:220px"></textarea></div><div class="row end"><button class="btn pri" id="ssave2">${t('saveSession')}</button></div>`;
    const tick = setInterval(() => { const el = $('#stimer'); if (!el) return clearInterval(tick); const s = Math.floor((Date.now() - t0) / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
    $('#repp').onclick = () => { reps++; $('#reps').textContent = reps; }; $('#repr').onclick = () => { reps = 0; $('#reps').textContent = 0; };
    const drawEx = () => $('#exlist').innerHTML = exs.map(e => `<div>• ${esc(tx(e.name))} ${e.sets ? esc(e.sets + '×' + (e.reps || '?')) : ''}</div>`).join('');
    $('#exadd').onclick = () => { const v = val('exsel'); const [src, id] = v.split(':'); const name = src === 'plan' ? planEx.find(i => i.id === id).text : A.EXERCISES.find(e => e.id === id).name; exs.push({ name, sets: A.num(val('exs')), reps: A.num(val('exr')) || reps || null }); drawEx(); };
    let paused = false;
    const drawM = () => { $('#mstate').innerHTML = paused ? `<div class="banner crit">${t('paused')}</div>` : ''; $('#mlog').innerHTML = monitor.map(m => esc(m.at.slice(11, 19) + ' — ' + m.type + (m.note ? ': ' + m.note : ''))).join('<br>'); };
    $('#mflag').onclick = () => { paused = true; monitor.push({ at: nowISO(), type: 'error_flagged', note: val('mnote') }); drawM(); };
    $('#mok').onclick = () => { if (!paused) return; paused = false; monitor.push({ at: nowISO(), type: 'continuation_approved_by_' + session.user.username, note: val('mnote') }); drawM(); };
    const buildS = () => ({ painBefore: A.num(val('ss_painBefore')), painAfter: A.num(val('se_painAfter')), vitals: vit, exercises: exs, subjective: val('se_subjective'), observations: val('se_observations'), response: val('se_response'), adverseEvents: val('se_adverse'), homeInstructions: val('se_home'), nextPlan: val('se_next') });
    $('#gsoap').onclick = () => { $('#soap').value = A.buildSOAP(buildS(), prefs.lang).text; };
    $('#ssave2').onclick = async () => { const s = buildS(); if (!$('#soap').value.trim()) $('#soap').value = A.buildSOAP(s, prefs.lang).text;
      DB.sessions.push(Object.assign({ id: uid('se'), patientId: p.id, at: nowISO(), by: session.user.username, durationMin: Math.round((Date.now() - t0) / 60000), monitor, soap: $('#soap').value, planVersion: plan ? plan.version : null }, s));
      if (A.num(s.painAfter) !== null) p.assessments.push({ id: uid('a'), type: 'nprs', raw: s.painAfter, at: today(), by: session.user.username, note: 'post-session' });
      clearInterval(tick); await commit('session.save', p.mrn); toast(t('saved')); tabSess(p); };
  }

  /* --- Outcomes --- */
  function lineChart(series, unit) {
    const W = 520, H = 180, P = 34; const vs = series.map(s => s.value); const min = Math.min(...vs), max = Math.max(...vs); const span = max - min || 1;
    const x = i => P + (series.length === 1 ? (W - 2 * P) / 2 : i * (W - 2 * P) / (series.length - 1)); const y = v => H - P - ((v - min) / span) * (H - 2 * P);
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;direction:ltr" role="img"><line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}" stroke="var(--line)"/><text x="4" y="${y(max) + 4}">${max}</text><text x="4" y="${y(min) + 4}">${min}</text>
      <polyline fill="none" stroke="var(--pri)" stroke-width="2.5" points="${series.map((s, i) => x(i) + ',' + y(s.value)).join(' ')}"/>${series.map((s, i) => `<circle cx="${x(i)}" cy="${y(s.value)}" r="4" fill="var(--pri)"><title>${s.at}: ${s.value} ${unit}</title></circle><text x="${x(i) - 22}" y="${H - 12}">${s.at.slice(5)}</text><text x="${x(i) - 8}" y="${y(s.value) - 8}" style="fill:var(--ink)">${s.value}</text>`).join('')}</svg>`;
  }
  function tabOut(p) {
    const types = [...new Set(p.assessments.map(a => a.type))].filter(k => A.MEASURES[k] && !['mas', 'mmt', 'isncsci'].includes(k));
    const blocks = [];
    types.forEach(type => {
      const subs = type === 'rom' ? [...new Set(p.assessments.filter(a => a.type === 'rom').map(a => a.joint))] : [null];
      subs.forEach(sub => { const s = A.series(p.assessments, type, sub); if (!s.length) return; const M = A.MEASURES[type]; const tr = A.trend(s.map(x => x.value), { mcid: M.mcid, higher: M.higher });
        blocks.push(`<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(tx(M.name))}${sub ? ' — ' + esc(pick(JOINTS[sub] || [sub, sub])) : ''}</h3><span class="chip ${tr.status === 'improved' ? 'ok' : tr.status === 'deteriorated' ? 'crit' : 'draft'}">${t('trend')}: ${t(tr.status)}</span></div>${lineChart(s, M.unit)}<div class="muted">${esc(tx(tr.reason))} · ${t('threshold')}: ${M.mcid} (${esc(M.mcidRef)})</div></div>`); });
    });
    tabEl().innerHTML = `<div class="banner">${t('trendNote')}</div>${blocks.join('') || `<div class="muted">${t('noData')}</div>`}`;
  }

  /* --- Team & referrals --- */
  function tabTeam(p) {
    const refs = DB.referrals.filter(r => r.patientId === p.id).slice().reverse(); const w = can('patients.write');
    tabEl().innerHTML = `${w ? `<div class="card"><h3>${t('addRef')}</h3><div class="grid">${field(t('referTo'), `<select id="rt">${Object.keys(TEAM).map(k => opt(k, pick(TEAM[k]))).join('')}</select>`)}</div>${field(t('reason'), '<textarea id="rr"></textarea>')}${chk('rid', t('shareId'), false)}<div class="row end"><button class="btn pri" id="rsave">${t('save')}</button></div></div>` : ''}
      <div class="card"><h3>${t('t_team')}</h3>${refs.map(r => `<div style="margin:6px 0"><b>${esc(pick(TEAM[r.to]))}</b> · <span class="ltr">${esc(r.at.slice(0, 10))}</span> · ${esc(r.by)} ${r.identifiable ? '<span class="chip draft">ID</span>' : ''}<div>${esc(r.reason)}</div></div>`).join('') || `<div class="muted">${t('noData')}</div>`}</div>
      <div class="muted">AME OT: ${prefs.lang === 'ar' ? 'التكامل المستقبلي عبر واجهات FHIR مصرّح بها — غير مُفعّل في هذا الإصدار. لا تتم مشاركة البيانات تلقائياً.' : 'future interoperability via authorised FHIR-compatible APIs — not enabled in this build. No data is shared automatically.'}</div>`;
    if ($('#rsave')) $('#rsave').onclick = async () => { if (!val('rr').trim()) return toast(t('req')); DB.referrals.push({ id: uid('r'), patientId: p.id, to: val('rt'), reason: val('rr'), identifiable: val('rid'), at: nowISO(), by: session.user.username }); await commit('referral.add', p.mrn + ' → ' + val('rt')); tabTeam(p); };
  }

  /* --- Reports --- */
  function reportHTML(p, kind, L_) {
    const save = prefs.lang; prefs.lang = L_;
    const plan = DB.plans[p.id]; const latest = A.latestResults(p.assessments); const sess = DB.sessions.filter(s => s.patientId === p.id);
    const row = (k, v) => `<tr><th style="width:35%">${esc(k)}</th><td>${esc(v || '—')}</td></tr>`;
    const hdr = `<div style="display:flex;justify-content:space-between;gap:10px"><div><b>AME PT</b><div style="font-size:12px">${esc(t('hospital'))}</div></div><div style="font-size:12px;text-align:end">${esc(t('date'))}: ${today()}<br>${esc(t('by'))}: ${esc(session.user.name)}</div></div>
      <h2>${esc(t('r_' + kind))}</h2><table>${row(t('name'), p.name)}${row(t('mrn'), p.mrn)}${row(t('age'), p.age)}${row(t('condition'), CONDITIONS[p.condition] ? pick(CONDITIONS[p.condition]) : '')}${row(t('diagnoses').split('(')[0], (p.diagnoses || []).join('; '))}</table>`;
    const assessTable = `<h3>${esc(t('t_assess'))}</h3><table><tr><th>${t('date')}</th><th>${t('type')}</th><th>${t('result')}</th></tr>${p.assessments.slice().sort((a, b) => String(a.at).localeCompare(String(b.at))).map(a => { const r = A.score(a); return `<tr><td>${esc(a.at)}</td><td>${esc(measName(a.type))} ${esc(a.muscle || (a.joint ? pick(JOINTS[a.joint] || [a.joint, a.joint]) : '') || a.testName || '')}</td><td>${r.ok ? esc(r.value + ' ' + (r.unit || '')) + ' — ' + esc(tx(r.interpretation || r.category)) : esc(a.raw)}</td></tr>`; }).join('')}</table>`;
    const planHTML = plan ? `<h3>${t('plan')} (v${plan.version}, ${t(plan.status)})</h3><ol>${plan.goals.map(g => `<li><b>${esc(g.id)}</b> (${t(g.term || 'short')}): ${esc(g.text)}<ul>${plan.interventions.filter(i => i.goalId === g.id).map(i => `<li>${esc(i.text)} ${i.dosage.sets ? esc(i.dosage.sets + '×' + (i.dosage.reps || '')) : ''} ${esc(i.dosage.frequency || '')}</li>`).join('')}</ul></li>`).join('')}</ol><table>${row(t('txFreq'), plan.frequency)}${row(t('reassess'), plan.reassessment)}${row(t('discharge'), plan.discharge)}${row(t('approvedBy'), plan.approvedBy)}</table>` : `<p>${t('noPlan')}</p>`;
    let body = '';
    if (kind === 'initial') body = `<table>${row(t('goals'), p.goals)}${row(t('history'), p.history)}${row(t('meds'), p.meds)}${row(t('prevMob'), p.prevMob)}${row(t('curMob'), p.curMob)}${row(t('devices'), p.devices)}${row(t('env'), p.env)}${row(t('wb'), p.weightBearing)}${row(t('surgeryProc'), p.surgeryProc)}${row(t('romRestr'), p.romRestrictions)}</table>${assessTable}`;
    if (kind === 'plan') body = planHTML;
    if (kind === 'progress') { body = assessTable + `<h3>${t('trend')}</h3><ul>${Object.keys(A.MEASURES).map(k => { const s = A.series(p.assessments, k); if (s.length < 2) return ''; const M = A.MEASURES[k]; const tr = A.trend(s.map(x => x.value), { mcid: M.mcid, higher: M.higher }); return `<li>${esc(tx(M.name))}: ${s[0].value} → ${s[s.length - 1].value} — ${t(tr.status)}</li>`; }).join('')}</ul><p>${t('sessions')}: ${sess.length}</p>` + planHTML; }
    if (kind === 'soap') body = sess.length ? `<pre style="white-space:pre-wrap;font:inherit">${esc(sess[sess.length - 1].soap)}</pre>` : `<p>${t('noData')}</p>`;
    if (kind === 'hep') body = (plan && plan.homeProgram ? `<p style="white-space:pre-wrap">${esc(plan.homeProgram)}</p>` : `<p>${t('noData')}</p>`) + `<h3>${t('stopCrit')}</h3><p>${esc(tx(A.EXERCISES[0].stop))}</p>`;
    if (kind === 'referral') { const refs = DB.referrals.filter(r => r.patientId === p.id); body = refs.length ? refs.map(r => `<p><b>${esc(pick(TEAM[r.to]))}</b> (${esc(r.at.slice(0, 10))}): ${esc(r.reason)}</p>`).join('') : `<p>${t('noData')}</p>`; body += assessTable; }
    if (kind === 'discharge') body = assessTable + planHTML + `<table>${row(t('status'), t('st_' + p.status))}${row(t('sessions'), sess.length)}${row(t('devices'), p.devices)}</table>`;
    const out = `<div class="report" dir="${L_ === 'ar' ? 'rtl' : 'ltr'}">${hdr}${body}<p style="font-size:11px;margin-top:20px">${esc(t('notValidated'))}</p><p style="font-size:12px;margin-top:30px">${esc(t('approvedBy'))}: ____________________</p></div>`;
    prefs.lang = save; return out;
  }
  function tabRep(p) {
    if (!can('reports')) { tabEl().innerHTML = `<div class="banner">${t('noPerm')}</div>`; return; }
    tabEl().innerHTML = `<div class="card noprint"><div class="grid">${field(t('reportType'), `<select id="rk">${['initial', 'plan', 'progress', 'soap', 'hep', 'referral', 'discharge'].map(k => opt(k, t('r_' + k))).join('')}</select>`)}${field(t('reportLang'), `<select id="rl">${opt('ar', 'العربية', prefs.lang)}${opt('en', 'English', prefs.lang)}</select>`)}</div>
      <div class="row end" style="margin-top:8px"><button class="btn" id="rg">${t('generate')}</button><button class="btn" id="rc">${t('copy')}</button><button class="btn pri" id="rp">${t('print')}</button></div><div class="muted">${t('printNote')}</div></div><div id="rout"></div>`;
    const gen = () => { $('#rout').innerHTML = reportHTML(p, val('rk'), val('rl')); audit('report.generate', p.mrn + ' ' + val('rk')); EXT.hooks.report.forEach(f => { try { f(p, val('rk'), val('rl')); } catch (e) { console.error(e); } }); };
    $('#rc').onclick = () => { try { navigator.clipboard.writeText($('#rout').innerText).then(() => toast(t('copied')), () => toast(t('printNote'))); } catch (e) { toast(t('printNote')); } };
    $('#rg').onclick = gen; $('#rp').onclick = () => { gen(); persist(); doPrint(); }; gen();
  }

  /* ---------------- Camera goniometry ---------------- */
  function pgCamera() {
    const pts = DB.patients.filter(x => x.status !== 'discharged');
    shell('camera', `<h1>${t('nav_cam')}</h1><div class="banner">${t('camIntro')}</div><div class="muted" style="margin-bottom:8px">${t('camPositioning')}</div>
      <div class="card"><div class="grid">${field(t('patient'), `<select id="cp">${pts.map(x => opt(x.id, x.name + ' — ' + x.mrn)).join('')}</select>`)}${field(t('joint'), `<select id="cj">${Object.keys(JOINTS).map(k => opt(k, pick(JOINTS[k]))).join('')}</select>`)}${field(t('side'), `<select id="cs">${opt('L', t('left'))}${opt('R', t('right'))}</select>`)}${field(t('uncertainty'), inp('cu', '5', 'number'))}${field(t('conv'), `<select id="cconv">${opt('direct', 'ROM = θ')}${opt('s180', 'ROM = 180° − θ')}${opt('s90', 'ROM = 90° − θ')}${opt('m90', 'ROM = θ − 90°')}${opt('lag', 'ROM = −(180° − θ)')}</select>`)}</div><div class="muted">${t('convNote')}</div><div id="ccons" class="blocked"></div>
      <div class="row" style="margin-top:8px"><button class="btn" id="cstart">${t('camStart')}</button><button class="btn" id="ccap" disabled>${t('capture')}</button><label class="btn" style="margin:0;display:inline-flex;align-items:center;color:var(--ink)">${t('upload')}<input type="file" accept="image/*" id="cfile" style="display:none"></label><button class="btn" id="cclr">${t('clearPts')}</button></div></div>
      <video id="cv" playsinline muted style="display:none;max-width:100%"></video><canvas id="cc" class="cam" width="640" height="480"></canvas>
      <div class="card"><div class="row"><div><div class="muted">${t('angle')}</div><div class="watch ltr" id="cang">—</div></div><div><div class="muted">${t('lighting')}</div><div id="clight">—</div></div></div><button class="btn pri" id="csave" disabled>${t('saveAsRom')}</button><div id="cerr" class="blocked"></div></div>`);
    const cv = $('#cv'), cc = $('#cc'), ctx = cc.getContext('2d'); let img = null, points = [], stream = null, raf = null;
    const chkConsent = () => { const p = getP(val('cp')); $('#ccons').textContent = p && !p.consentPhoto ? t('noConsent') : ''; return p && p.consentPhoto; };
    $('#cp').onchange = chkConsent; chkConsent();
    const defConv = () => { const j = val('cj'); $('#cconv').value = j.startsWith('shoulder') ? 'direct' : j === 'knee_extension' ? 'lag' : j === 'ankle_dorsiflexion' ? 's90' : j === 'ankle_plantarflexion' ? 'm90' : 's180'; };
    $('#cj').onchange = defConv; defConv();
    const draw = () => { ctx.clearRect(0, 0, cc.width, cc.height); if (img) ctx.drawImage(img, 0, 0, cc.width, cc.height);
      ctx.strokeStyle = '#38bdf8'; ctx.fillStyle = '#facc15'; ctx.lineWidth = 3; if (points.length > 1) { ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y); points.slice(1).forEach(q => ctx.lineTo(q.x, q.y)); ctx.stroke(); }
      points.forEach((q, i) => { ctx.beginPath(); ctx.arc(q.x, q.y, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(String(i + 1), q.x + 9, q.y - 9); ctx.fillStyle = '#facc15'; });
      const ang = points.length === 3 ? A.angleFromPoints(points[0], points[1], points[2]) : null; $('#cang').textContent = ang === null ? '—' : ang + '°'; $('#csave').disabled = ang === null || !can('assess.write'); };
    const light = () => { try { const d = ctx.getImageData(0, 0, cc.width, cc.height).data; let s = 0; for (let i = 0; i < d.length; i += 40) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; const m = s / (d.length / 40); $('#clight').innerHTML = `<span class="chip ${m < 60 || m > 200 ? 'high' : 'ok'}">${m < 60 ? t('tooDark') : m > 200 ? t('tooBright') : t('lightOk')} (${Math.round(m)})</span>`; } catch (e) { } };
    const setImg = (src, w, h) => { const sc = Math.min(1, 900 / w); cc.width = Math.round(w * sc); cc.height = Math.round(h * sc); img = src; points = []; draw(); light(); };
    $('#cstart').onclick = async () => { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); cv.srcObject = stream; await cv.play(); $('#ccap').disabled = false; cc.width = cv.videoWidth || 640; cc.height = cv.videoHeight || 480;
      const loop = () => { if (!stream) return; ctx.drawImage(cv, 0, 0, cc.width, cc.height); raf = requestAnimationFrame(loop); }; loop(); } catch (e) { $('#cerr').textContent = t('camFail'); } };
    $('#ccap').onclick = () => { cancelAnimationFrame(raf); const snap = document.createElement('canvas'); snap.width = cc.width; snap.height = cc.height; snap.getContext('2d').drawImage(cv, 0, 0, cc.width, cc.height); stream.getTracks().forEach(x => x.stop()); stream = null; $('#ccap').disabled = true; setImg(snap, snap.width, snap.height); };
    $('#cfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const im = new Image(); im.onload = () => setImg(im, im.naturalWidth, im.naturalHeight); im.src = URL.createObjectURL(f); };
    cc.addEventListener('pointerdown', e => { if (!img) return; const r = cc.getBoundingClientRect(); if (points.length >= 3) points = []; points.push({ x: (e.clientX - r.left) * cc.width / r.width, y: (e.clientY - r.top) * cc.height / r.height }); draw(); });
    $('#cclr').onclick = () => { points = []; draw(); };
    $('#csave').onclick = async () => { if (!chkConsent()) return toast(t('noConsent')); const p = getP(val('cp')); const ang = A.angleFromPoints(points[0], points[1], points[2]); const jt = val('cj');
      const cv_ = val('cconv'); const raw = Math.round({ direct: ang, s180: 180 - ang, s90: 90 - ang, m90: ang - 90, lag: -(180 - ang) }[cv_]);
      p.assessments.push({ id: uid('a'), type: 'rom', joint: jt, side: val('cs'), raw, at: today(), by: session.user.username, method: 'photo ±' + val('cu') + '°', note: (prefs.lang === 'ar' ? 'زاوية بين النقاط ' : 'Inter-segment angle ') + ang + '° → ROM ' + raw + '°' });
      await commit('camera.rom', p.mrn + ' ' + jt); toast(t('saved') + ': ' + raw + '°'); };
    draw();
  }

  /* ---------------- Libraries ---------------- */
  function pgTests() {
    shell('tests', `<h1>${t('nav_tests')}</h1><div class="grid">${field(t('region'), `<select id="tr">${opt('', t('all'))}${Object.keys(A.REGIONS).map(k => opt(k, tx(A.REGIONS[k]))).join('')}</select>`)}${field(t('search'), inp('tq', ''))}</div><div id="tl" style="margin-top:12px"></div>`);
    const draw = () => { const r = val('tr'), q = val('tq').toLowerCase();
      $('#tl').innerHTML = A.SPECIAL_TESTS.filter(x => (!r || x.region === r) && (!q || (x.name.en + x.name.ar + x.purpose.en + x.purpose.ar).toLowerCase().includes(q))).map(x => `<details class="card"><summary><b>${esc(tx(x.name))}</b> · <span class="muted">${esc(tx(A.REGIONS[x.region]))} — ${esc(tx(x.purpose))}</span></summary>
        <div class="chain" style="margin-top:8px"><b>${t('purpose')}</b><div>${esc(tx(x.purpose))}</div><b>${t('procedure')}</b><div>${esc(tx(x.procedure))}</div><b>${t('positive')}</b><div>${esc(tx(x.positive))}</div><b>${t('structures')}</b><div>${esc(tx(x.structures))}</div><b>${t('accuracy')}</b><div class="muted">${x.accuracy ? esc(x.accuracy) : t('notEntered')}</div><b>${t('complementary')}</b><div>${x.complementary.map(c => esc(tx((A.SPECIAL_TESTS.find(y => y.id === c) || {}).name))).join('، ') || '—'}</div><b>${t('source')}</b><div class="muted">${esc(x.source)} · ${statusChip(x.status)}</div></div><div class="banner" style="margin-top:8px">${esc(tx(x.caution))}</div></details>`).join(''); };
    $('#tr').onchange = draw; $('#tq').oninput = draw; draw();
  }
  function pgExercises() {
    shell('exercises', `<h1>${t('nav_ex')}</h1><div class="grid">${field(t('region'), `<select id="er">${opt('', t('all'))}${Object.keys(A.REGIONS).map(k => opt(k, tx(A.REGIONS[k]))).join('')}</select>`)}${field(t('type'), `<select id="et">${opt('', t('all'))}${Object.keys(A.EX_TYPES).map(k => opt(k, tx(A.EX_TYPES[k]))).join('')}</select>`)}${field(t('phase'), `<select id="ep">${opt('', t('all'))}${Object.keys(A.PHASES).map(k => opt(k, tx(A.PHASES[k]))).join('')}</select>`)}${field(t('search'), inp('eq', ''))}</div><div class="banner" style="margin-top:10px">${t('dosageNote')}</div><div id="el"></div>`);
    const draw = () => { const r = val('er'), ty = val('et'), ph = val('ep'), q = val('eq').toLowerCase();
      $('#el').innerHTML = A.EXERCISES.filter(e => (!r || e.region === r) && (!ty || e.type === ty) && (!ph || e.phase === ph) && (!q || (e.name.en + e.name.ar + e.objective.en + e.objective.ar).toLowerCase().includes(q))).map(e => `<details class="card"><summary><b>${esc(tx(e.name))}</b> · <span class="muted">${esc(tx(A.EX_TYPES[e.type]))} · ${esc(tx(A.PHASES[e.phase]))} · ${esc(tx(A.REGIONS[e.region]))}</span></summary>
        <div class="chain" style="margin-top:8px"><b>${t('objective')}</b><div>${esc(tx(e.objective))}</div><b>${t('equipment')}</b><div>${esc(tx(e.equipment))}</div><b>${t('instructions')}</b><div>${esc(tx(e.instructions))}</div><b>${t('contra')}</b><div>${esc(tx(e.contraindications))}</div><b>${t('progression')}</b><div>${esc(tx(e.progression))}</div><b>${t('regression')}</b><div>${esc(tx(e.regression))}</div><b>${t('stopCrit')}</b><div class="blocked">${esc(tx(e.stop))}</div><b>${t('sets')}/${t('reps')}</b><div class="muted">${t('dosageNote')}</div></div></details>`).join('') || `<div class="muted">${t('noData')}</div>`; };
    ['er', 'et', 'ep'].forEach(i => $('#' + i).onchange = draw); $('#eq').oninput = draw; draw();
  }
  function pgTech() {
    shell('techniques', `<h1>${t('nav_tech')}</h1><div class="banner">${prefs.lang === 'ar' ? 'لا تتساوى جميع التقنيات في قوة الدليل. التقنيات عالية الخطورة تتطلب تدريباً وفحصاً مناسبين.' : 'Techniques do not have equal evidence. High-risk techniques require appropriate training and screening.'}</div>
      ${A.TECHNIQUES.map(x => `<div class="card" style="${x.highRisk ? 'border-color:var(--crit)' : ''}"><div class="row" style="justify-content:space-between"><b>${esc(tx(x.name))}</b>${x.highRisk ? `<span class="chip crit">${t('highRisk')}</span>` : ''}</div><div class="chain" style="margin-top:6px"><b>${t('evidence')}</b><div>${esc(tx(x.evidence))}</div><b>${t('competency')}</b><div>${esc(tx(x.competency))}</div></div></div>`).join('')}`);
  }

  /* ---------------- Academy ---------------- */
  function pgAcademy() {
    const ans = DB.academy.answers = DB.academy.answers || {};
    const sc = A.ACADEMY.mcq.filter((q, i) => ans[i] === q.answer).length;
    shell('academy', `<h1>${t('nav_acad')}</h1><div class="banner">${t('acadNote')}</div><h2>${t('cases')}</h2>${A.ACADEMY.cases.map(c => `<div class="card"><b>${esc(tx(c.title))}</b><p>${esc(tx(c.text))}</p><div class="muted">❓ ${esc(tx(c.question))}</div></div>`).join('')}
      <h2>${t('quiz')} — ${t('score')}: <span class="ltr">${sc}/${A.ACADEMY.mcq.length}</span></h2>${A.ACADEMY.mcq.map((q, i) => `<div class="card q"><b>${i + 1}. ${esc(tx(q.q))}</b>${q.options.map((o, j) => `<button class="btn opt ${ans[i] !== undefined ? (j === q.answer ? 'right' : ans[i] === j ? 'wrong' : '') : ''}" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join('')}${ans[i] !== undefined ? `<div class="muted"><b>${t('why')}:</b> ${esc(tx(q.why))}</div>` : ''}</div>`).join('')}
      <button class="btn sm" id="qreset">${t('reset')}</button>`);
    $$('[data-q]').forEach(b => b.onclick = async () => { ans[b.dataset.q] = Number(b.dataset.o); await persist(); pgAcademy(); });
    $('#qreset').onclick = async () => { DB.academy.answers = {}; await persist(); pgAcademy(); };
  }

  /* ---------------- Inventory ---------------- */
  function pgInventory() {
    if (!can('inventory.read')) return shell('inventory', `<div class="banner">${t('noPerm')}</div>`);
    const w = can('inventory.write');
    shell('inventory', `<h1>${t('nav_inv')}</h1><div class="card" style="overflow-x:auto"><table><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('minQty')}</th><th>${t('cond')}</th><th>${t('cost')}</th><th>${t('maint')}</th><th></th></tr>
      ${DB.inventory.map((i, k) => { const alt = (A.ALTERNATIVES[i.id] || []).map(id => DB.inventory.find(x => x.id === id)).filter(x => x && x.qty > 0); return `<tr><td><b>${esc(tx(i.name))}</b>${i.qty < i.minQty ? ` <span class="chip high">${t('shortage')}</span>${alt.length ? `<div class="muted">${t('alt')}: ${alt.map(a => esc(tx(a.name)) + ' (' + a.qty + ')').join('، ')}</div>` : ''}` : ''}</td>
        <td>${w ? inp('iq' + k, i.qty, 'number', 'style="width:80px"') : i.qty}</td><td>${w ? inp('im' + k, i.minQty, 'number', 'style="width:80px"') : i.minQty}</td><td>${w ? `<select id="ic${k}">${['good', 'fair', 'poor'].map(c => opt(c, t(c), i.condition)).join('')}</select>` : t(i.condition)}</td><td>${w ? inp('ip' + k, i.costNIS, 'number', 'style="width:90px"') : i.costNIS}</td><td>${w ? inp('ix' + k, i.maintenance || tx(i.calibration)) : esc(i.maintenance || tx(i.calibration))}</td><td></td></tr>`; }).join('')}</table>
      ${w ? `<div class="row" style="margin-top:10px">${inp('nn', '', 'text', 'placeholder="' + t('name') + '" style="max-width:260px"')}<button class="btn sm" id="iadd">+ ${t('addItem')}</button><span class="sp" style="flex:1"></span><button class="btn pri" id="isave">${t('save')}</button></div>` : ''}</div>`);
    if (!w) return;
    $('#isave').onclick = async () => { DB.inventory.forEach((i, k) => { i.qty = A.num(val('iq' + k)) || 0; i.minQty = A.num(val('im' + k)) || 0; i.condition = val('ic' + k); i.costNIS = A.num(val('ip' + k)); i.maintenance = val('ix' + k); }); await commit('inventory.update'); toast(t('saved')); pgInventory(); };
    $('#iadd').onclick = async () => { const n = val('nn').trim(); if (!n) return; DB.inventory.push({ id: uid('inv'), name: { en: n, ar: n }, qty: 0, minQty: 1, condition: 'good', costNIS: null, maintenance: '' }); await commit('inventory.add', n); pgInventory(); };
  }

  /* ---------------- Department reports ---------------- */
  function pgDept() {
    if (!can('stats')) return shell('dept', `<div class="banner">${t('noPerm')}</div>`);
    const months = {}; const add = (m, k) => { months[m] = months[m] || { newPts: 0, sessions: 0, adverse: 0, alerts: 0 }; months[m][k]++; };
    DB.patients.forEach(p => add((p.createdAt || '').slice(0, 7), 'newPts')); DB.sessions.forEach(s => { add(s.at.slice(0, 7), 'sessions'); if ((s.adverseEvents || '').trim()) add(s.at.slice(0, 7), 'adverse'); }); DB.alerts.forEach(a => add(a.at.slice(0, 7), 'alerts'));
    const per = {}; DB.sessions.forEach(s => per[s.by] = (per[s.by] || 0) + 1);
    shell('dept', `<h1>${t('nav_rep')}</h1><div class="card" style="overflow-x:auto"><h3>${t('monthStats')}</h3><table><tr><th>${t('month')}</th><th>${t('newPts')}</th><th>${t('sessions')}</th><th>${t('openAlerts').replace('Open ', '')}</th><th>${t('adverseCount')}</th></tr>
      ${Object.keys(months).sort().reverse().map(m => `<tr><td class="ltr">${m}</td><td>${months[m].newPts}</td><td>${months[m].sessions}</td><td>${months[m].alerts}</td><td>${months[m].adverse}</td></tr>`).join('')}</table></div>
      <div class="card"><h3>${t('sessPerTher')}</h3>${bars(per, {})}</div><div class="card"><h3>${t('byCondition')}</h3>${bars(DB.patients.reduce((o, p) => (o[p.condition] = (o[p.condition] || 0) + 1, o), {}), CONDITIONS)}</div>
      <div class="row"><button class="btn pri" id="anon">${t('exportAnon')}</button><button class="btn" id="dprint">${t('print')}</button></div>`);
    $('#anon').onclick = async () => { const rows = A.anonymise(DB.patients); const csv = ['id,ageBand,sex,condition,injuryType,status'].concat(rows.map(r => [r.id, r.ageBand, r.sex, r.condition, r.injuryType, r.status].join(','))).join('\n'); download('amept_anonymised_' + today() + '.csv', csv, 'text/csv'); await commit('export.anonymised'); };
    $('#dprint').onclick = () => doPrint();
  }

  /* ---------------- Admin ---------------- */
  function pgAdmin() {
    const isAdmin = can('users.manage'); const allRules = A.SAFETY_RULES.concat(A.REASON_RULES);
    shell('admin', `<h1>${t('nav_admin')}</h1>
      <div class="card"><h3>${t('changePin')}</h3><div class="row">${inp('np1', '', 'password', 'inputmode="numeric" maxlength="6" placeholder="' + t('newPin') + '" style="max-width:200px"')}<button class="btn" id="cpin">${t('save')}</button></div></div>
      ${isAdmin ? `<div class="card"><h3>${t('mode')}</h3><div class="muted">${t('modeNote')}</div><div class="row" style="margin-top:6px"><select id="mode" style="max-width:240px">${opt('demo', t('demoMode'), DB.settings.mode)}${opt('clinical', t('clinicalMode'), DB.settings.mode)}</select><button class="btn" id="msave">${t('save')}</button></div></div>
      <div class="card" style="overflow-x:auto"><h3>${t('users')}</h3><table><tr><th>${t('username')}</th><th>${t('name')}</th><th>${t('role')}</th><th></th></tr>${meta.users.map(u => `<tr><td class="ltr">${esc(u.username)}</td><td>${esc(u.name)}</td><td>${t('r_' + u.role)}</td><td>${u.active ? (u.id !== session.user.id ? `<button class="btn sm" data-deact="${u.id}">✕</button>` : '') : '<span class="chip">off</span>'}</td></tr>`).join('')}</table>
        <div class="grid" style="margin-top:8px">${field(t('username'), inp('nu', ''))}${field(t('name'), inp('nn2', ''))}${field(t('role'), `<select id="nr">${Object.keys(A.ROLES).map(r => opt(r, t('r_' + r))).join('')}</select>`)}${field(t('pin'), inp('npin', '', 'password', 'inputmode="numeric" maxlength="6"'))}</div><button class="btn sm" id="uadd" style="margin-top:6px">+ ${t('addUser')}</button></div>` : ''}
      <div class="card" style="overflow-x:auto"><h3>${t('rules')}</h3><table><tr><th>ID</th><th>${t('kind')}</th><th>${t('name')}</th><th>${t('version')}</th><th>${t('source')}</th><th>${t('ruleStatus')}</th><th></th></tr>
        ${allRules.map(r => { const st = DB.ruleStatus[r.id] || r.status; return `<tr><td class="ltr">${r.id}</td><td>${r.kind}</td><td>${esc(tx(r.title || r.impairment))}</td><td>${r.version}</td><td class="muted" style="font-size:12px">${esc(r.source)}</td><td>${statusChip(st)}</td><td>${can('rules.approve') ? `<button class="btn sm" data-rs="${r.id}|approved">✓</button><button class="btn sm" data-rs="${r.id}|rejected">✕</button><button class="btn sm" data-rs="${r.id}|draft">↺</button>` : ''}</td></tr>`; }).join('')}</table></div>
      ${can('backup') ? `<div class="card"><h3>${t('backup')}</h3><div class="row"><button class="btn pri" id="bk">${t('doBackup')}</button><span class="muted">${t('printNote')}</span><label class="btn" style="margin:0;display:inline-flex;align-items:center;color:var(--ink)">${t('restore')}<input type="file" id="rs" accept=".json,application/json" style="display:none"></label></div>
        <div class="row" style="margin-top:12px">${inp('rst', '', 'text', 'placeholder="' + t('confirmReset') + '" style="max-width:340px"')}<button class="btn danger" id="rsb">${t('resetDemo')}</button></div></div>` : ''}
      ${can('audit.read') ? `<div class="card" style="overflow-x:auto"><h3>${t('audit')}</h3><table><tr><th>${t('when')}</th><th>${t('user')}</th><th>${t('action')}</th><th></th></tr>${DB.audit.slice(0, 150).map(a => `<tr><td class="ltr">${esc(a.at.slice(0, 19).replace('T', ' '))}</td><td>${esc(a.user)}</td><td class="ltr">${esc(a.action)}</td><td>${esc(a.target)}</td></tr>`).join('')}</table></div>` : ''}`);
    $('#cpin').onclick = async () => { const pin = val('np1'); if (!/^\d{6}$/.test(pin)) return toast(t('pinRule')); const u = meta.users.find(x => x.id === session.user.id); const salt = A.crypto.newSalt(); u.salt = salt; u.wrapped = await A.crypto.wrap(session.key, await A.crypto.kekFromPin(pin, salt)); meta.demo = false; await commit('user.pin_change', u.username); toast(t('saved')); };
    if ($('#msave')) $('#msave').onclick = async () => { DB.settings.mode = val('mode'); await commit('settings.mode', DB.settings.mode); render(); };
    if ($('#uadd')) $('#uadd').onclick = async () => { const un = val('nu').trim(); if (!un || meta.users.some(u => u.username === un)) return toast(t('req')); if (!/^\d{6}$/.test(val('npin'))) return toast(t('pinRule')); meta.users.push(await addUserRecord({ username: un, name: val('nn2') || un, role: val('nr'), pin: val('npin') }, session.key)); await commit('user.add', un); pgAdmin(); };
    $$('[data-deact]').forEach(b => b.onclick = async () => { const u = meta.users.find(x => x.id === b.dataset.deact); u.active = false; await commit('user.deactivate', u.username); pgAdmin(); });
    $$('[data-rs]').forEach(b => b.onclick = async () => { const [id, st] = b.dataset.rs.split('|'); DB.ruleStatus[id] = st; const r = allRules.find(x => x.id === id); if (st === 'approved') r.reviewer = session.user.username; await commit('rule.' + st, id); pgAdmin(); });
    if ($('#bk')) $('#bk').onclick = async () => { await persist(); download('amept_backup_' + today() + '.json', JSON.stringify({ app: 'AME PT', version: A.VERSION, at: nowISO(), meta: JSON.parse(store.get(K_META)), data: JSON.parse(store.get(K_DATA)) })); await commit('backup.export'); };
    if ($('#rs')) $('#rs').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const b = JSON.parse(r.result); if (b.app !== 'AME PT' || !b.meta || !b.data || !b.data.ct) throw new Error('format'); store.set(K_META, JSON.stringify(b.meta)); store.set(K_DATA, JSON.stringify(b.data)); meta = b.meta; lock(t('restored')); } catch (err) { toast('Invalid backup file'); } }; r.readAsText(f); };
    if ($('#rsb')) $('#rsb').onclick = async () => { if (val('rst') !== 'RESET') return toast(t('confirmReset')); store.del(K_META); store.del(K_DATA); session = null; DB = null; await firstRun(); meta = JSON.parse(store.get(K_META)); lock(); };
  }

  /* ---------------- About / limitations ---------------- */
  function pgAbout() {
    const en = prefs.lang !== 'ar';
    const items = en ? [
      'Delivered as an offline-capable web application (works on Android, tablet and desktop browsers). The specified Flutter/Android APK could not be built in the development environment (no Flutter/Android SDK, no network).',
      'Data are encrypted on the device (AES-GCM 256, data key wrapped per user with PBKDF2-SHA256, 150,000 iterations). Browser storage is not equivalent to an encrypted SQLite database; institutional security review is required.',
      'Automatic pose estimation, repetition counting and gait parameter extraction from video (MediaPipe / TensorFlow Lite) are NOT implemented. Camera function is limited to manual 3-point photo goniometry and lighting check.',
      'Gait analysis is limited to timed tests (10MWT, 6MWT, TUG) and therapist observation. No ground reaction forces, plantar pressure or weight distribution. SpO₂ is entered from a pulse oximeter, never estimated from the camera.',
      'The AI clinical assistant / language-model chat is not included. Reasoning is a local deterministic rule engine with visible sources. No external AI processing.',
      'All clinical rules and content are DRAFTS from the cited literature (status: draft). In clinical mode only rules approved by an administrator are active. Thresholds must be reviewed by the department.',
      'Questionnaire item text for ODI, NDI, LEFS is not reproduced (licensing/validated translations). Enter section scores from the licensed form. AMP K-level and full ISNCSCI classification are not computed.',
      'Reports print to PDF via the browser. DOCX/XLSX export, institutional logo, FHIR/HL7 interoperability with AME OT and the Python/FastAPI backend are not implemented.',
      'Automated tests are technical tests only and do not constitute clinical validation. All patients are synthetic.'
    ] : [
      'تم التسليم كتطبيق ويب يعمل دون إنترنت (على متصفح أندرويد والتابلت والكمبيوتر). لم يكن بالإمكان بناء تطبيق Flutter/APK في بيئة التطوير (لا يوجد Flutter ولا Android SDK ولا إنترنت).',
      'البيانات مشفّرة على الجهاز (AES-GCM 256، ومفتاح البيانات مغلّف لكل مستخدم عبر PBKDF2-SHA256 بـ150,000 تكرار). تخزين المتصفح لا يعادل قاعدة SQLite مشفرة؛ يلزم مراجعة أمنية مؤسسية.',
      'تقدير الوضعية التلقائي وعدّ التكرارات واستخراج معايير المشي من الفيديو (MediaPipe / TensorFlow Lite) غير مُنفّذة. الكاميرا تقتصر على قياس الزوايا يدوياً بثلاث نقاط وفحص الإضاءة.',
      'تحليل المشي يقتصر على الاختبارات الموقوتة (10MWT، 6MWT، TUG) وملاحظة المعالج. لا قياس لقوى رد الأرض أو ضغط القدم أو توزيع الوزن. تشبع الأكسجين يُدخل من جهاز طبي ولا يُقدّر بالكاميرا.',
      'المساعد السريري بالذكاء الاصطناعي / المحادثة بنموذج لغوي غير متضمن. الاستدلال محرك قواعد محلي حتمي مع مصادر ظاهرة. لا معالجة خارجية بالذكاء الاصطناعي.',
      'جميع القواعد والمحتوى السريري مسودات من المراجع المذكورة. في الوضع السريري تعمل فقط القواعد المعتمدة من المسؤول. يجب أن يراجع القسم الحدود الرقمية.',
      'نصوص بنود استبيانات ODI وNDI وLEFS غير منسوخة (الترخيص والترجمات المعتمدة). أدخل درجات الأقسام من النموذج المرخّص. لا يتم حساب مستوى K لمقياس AMP ولا تصنيف ISNCSCI الكامل.',
      'التقارير تُطبع PDF من المتصفح. تصدير DOCX/XLSX، شعار المؤسسة، التكامل FHIR/HL7 مع AME OT، وخادم Python/FastAPI غير مُنفّذة.',
      'الاختبارات الآلية تقنية فقط ولا تُعدّ تحققاً سريرياً. جميع المرضى افتراضيون.'
    ];
    shell('about', `<h1>${t('nav_about')}</h1><div class="card"><b>AME PT v${A.VERSION}</b><div class="muted">${t('tagline')}</div><div class="muted">${t('hospital')}</div></div><div class="card"><ol>${items.map(i => `<li style="margin:6px 0">${esc(i)}</li>`).join('')}</ol></div>`);
  }

  /* ---------------- Boot ---------------- */
  async function boot() {
    await Promise.resolve();
    applyDir();
    if (!window.crypto || !window.crypto.subtle) { document.body.innerHTML = '<div class="login"><div class="banner crit">WebCrypto unavailable — open over HTTPS or localhost. / التشفير غير متاح.</div></div>'; return; }
    const m = store.get(K_META);
    if (!m || !store.get(K_DATA)) await firstRun();
    meta = JSON.parse(store.get(K_META));
    renderLogin();
  }
  async function doLogin(u, pin) { const ok = await login(u, pin); if (ok) { bump(); location.hash = '#dash'; render(); } return ok; }
  window.__AME_TEST = { login, getDB: () => DB, t, D };
  window.__AME_UI = { D, t, tx, esc, $, $$, today, nowISO, uid, shell, toast, sevChip, statusChip, opt, field, inp, chk, val, getP, pick, JOINTS, CONDITIONS, can, commit, persist, audit, render, download, doPrint, reportHTML, doLogin,
    getDB: () => DB, getSession: () => session, getMeta: () => meta, opts, EXT, NAV, prefs: () => prefs, savePrefs, screenCtx, lock };
  boot();
})();
