/* AME PT — Clinical core engine (pure logic, no UI).
 * Scoring, safety screening, explainable reasoning, outcome trends, encryption.
 * All thresholds are DEFAULTS taken from the cited literature and must be reviewed
 * and approved by the department before clinical use. Not clinically validated.
 */
(function (root) {
  'use strict';
  const AME = { VERSION: '0.1.0' };
  const L = (en, ar) => ({ en, ar });
  AME.L = L;

  /* ------------------------------------------------------------------ */
  /* References                                                          */
  /* ------------------------------------------------------------------ */
  const REF = {
    berg: 'Berg KO et al. Measuring balance in the elderly: validation of an instrument. Can J Public Health. 1992;83 Suppl 2:S7-11.',
    tug: 'Shumway-Cook A et al. Predicting the probability for falls in community-dwelling older adults using the Timed Up & Go Test. Phys Ther. 2000;80(9):896-903.',
    perry: 'Perry J et al. Classification of walking handicap in the stroke population. Stroke. 1995;26(6):982-989.',
    sts: 'Buatois S et al. Five times sit to stand test is a predictor of recurrent falls in healthy community-living subjects aged 65 and older. J Am Geriatr Soc. 2008;56(8):1575-1577.',
    frt: 'Duncan PW et al. Functional reach: predictive validity in a sample of elderly male veterans. J Gerontol. 1992;47(3):M93-98.',
    odi: 'Fairbank JC, Pynsent PB. The Oswestry Disability Index. Spine. 2000;25(22):2940-2952.',
    ndi: 'Vernon H, Mior S. The Neck Disability Index: a study of reliability and validity. J Manipulative Physiol Ther. 1991;14(7):409-415.',
    lefs: 'Binkley JM et al. The Lower Extremity Functional Scale (LEFS). Phys Ther. 1999;79(4):371-383.',
    mas: 'Bohannon RW, Smith MB. Interrater reliability of a modified Ashworth scale of muscle spasticity. Phys Ther. 1987;67(2):206-207.',
    fac: 'Holden MK et al. Clinical gait assessment in the neurologically impaired. Phys Ther. 1984;64(1):35-40.',
    amp: 'Gailey RS et al. The Amputee Mobility Predictor. Arch Phys Med Rehabil. 2002;83(5):613-627.',
    isncsci: 'ASIA/ISCoS. International Standards for Neurological Classification of Spinal Cord Injury (ISNCSCI), rev. 2019.',
    ad: 'Consortium for Spinal Cord Medicine. Evaluation and Management of Autonomic Dysreflexia. Clinical Practice Guideline, 2020.',
    ces: 'GIRFT / BASS. National Suspected Cauda Equina Syndrome Pathway, 2023.',
    dvt: 'NICE NG158. Venous thromboembolic diseases: diagnosis, management and thrombophilia testing, 2020 (Wells score).',
    acsm: 'ACSM\'s Guidelines for Exercise Testing and Prescription, 11th ed., 2021 (contraindications to exercise).',
    epa: 'Houghton PE et al. Electrophysical agents — contraindications and precautions: an evidence-based approach to clinical decision making in physical therapy. Physiother Can. 2010;62(5):1-80.',
    befast: 'Aroor S et al. BE-FAST: Balance, Eyes, Face, Arm, Speech, Time. Stroke. 2017;48(2):479-481.',
    falls: 'Sherrington C et al. Exercise for preventing falls in older people living in the community. Cochrane Database Syst Rev. 2019;1:CD012424.',
    stroke_gait: 'Mehrholz J et al. / Teasell R et al. Evidence-Based Review of Stroke Rehabilitation (EBRSR), task-specific gait training.',
    prt: 'Liu CJ, Latham NK. Progressive resistance strength training for improving physical function in older adults. Cochrane Database Syst Rev. 2009;(3):CD002759.',
    rom: 'Norkin CC, White DJ. Measurement of Joint Motion: A Guide to Goniometry, 5th ed. (AAOS reference values).',
    nprs: 'Farrar JT et al. Clinical importance of changes in chronic pain intensity measured on an 11-point NPRS. Pain. 2001;94(2):149-158.',
    gs_mcid: 'Perera S et al. Meaningful change and responsiveness in common physical performance measures in older adults. J Am Geriatr Soc. 2006;54(5):743-749.',
    tug_mdc: 'Flansbjer UB et al. Reliability of gait performance tests in men and women with hemiparesis after stroke. J Rehabil Med. 2005;37(2):75-82.',
    odi_mcid: 'Ostelo RW et al. Interpreting change scores for pain and functional status in low back pain. Spine. 2008;33(1):90-94.',
    ndi_mcid: 'MacDermid JC et al. Measurement properties of the Neck Disability Index: a systematic review. JOSPT. 2009;39(5):400-417.',
    magee: 'Magee DJ, Manske RC. Orthopedic Physical Assessment, 7th ed. Elsevier, 2021.',
    dept: 'Department default — must be configured and approved locally.'
  };
  AME.REF = REF;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function num(v) { if (v === '' || v === null || v === undefined) return null; const n = Number(v); return isFinite(n) ? n : null; }
  function err(en, ar) { return { ok: false, error: L(en, ar) }; }
  function round(v, d) { const p = Math.pow(10, d || 0); return Math.round(v * p) / p; }
  AME.num = num;

  function intItems(items, n, min, max, allowMissing) {
    if (!Array.isArray(items) || items.length !== n) return { bad: true };
    let missing = 0, sum = 0;
    for (const raw of items) {
      const v = num(raw);
      if (v === null) { missing++; continue; }
      if (!Number.isInteger(v) || v < min || v > max) return { bad: true, range: true };
      sum += v;
    }
    if (missing > (allowMissing || 0)) return { bad: true, missing };
    return { sum, missing, answered: n - missing };
  }

  /* ------------------------------------------------------------------ */
  /* Standardised measures                                               */
  /* ------------------------------------------------------------------ */
  const S = {};

  S.berg = function (items) {
    const r = intItems(items, 14, 0, 4, 0);
    if (r.bad) return err('Berg requires all 14 items scored 0–4.', 'مقياس بيرغ يتطلب تقييم البنود الـ14 كلها بدرجات 0–4.');
    const total = r.sum;
    let band;
    if (total <= 20) band = L('0–20: wheelchair-bound range', '0–20: نطاق الاعتماد على الكرسي المتحرك');
    else if (total <= 40) band = L('21–40: walking with assistance range', '21–40: نطاق المشي بمساعدة');
    else band = L('41–56: independent range', '41–56: نطاق الاستقلالية');
    const fallRisk = total < 45;
    return { ok: true, value: total, max: 56, unit: '/56', band, fallRisk,
      interpretation: fallRisk ? L('Score < 45: associated with increased fall risk.', 'الدرجة أقل من 45: ترتبط بزيادة خطر السقوط.')
                               : L('Score ≥ 45.', 'الدرجة 45 فأكثر.'), ref: REF.berg };
  };

  S.tug = function (seconds) {
    const t = num(seconds);
    if (t === null || t <= 0 || t > 600) return err('Enter TUG time in seconds (> 0).', 'أدخل زمن اختبار TUG بالثواني (أكبر من 0).');
    const fallRisk = t >= 13.5;
    return { ok: true, value: round(t, 1), unit: 's', fallRisk,
      interpretation: fallRisk ? L('≥ 13.5 s: associated with increased fall risk (community-dwelling older adults).', '13.5 ثانية فأكثر: ترتبط بزيادة خطر السقوط (كبار السن في المجتمع).')
                               : L('< 13.5 s.', 'أقل من 13.5 ثانية.'), ref: REF.tug };
  };

  S.tenMWT = function (seconds, distanceM) {
    const t = num(seconds); const d = num(distanceM === undefined ? 6 : distanceM);
    if (t === null || t <= 0) return err('Enter the timed walking duration in seconds.', 'أدخل زمن المشي بالثواني.');
    if (d === null || d <= 0) return err('Enter the timed distance in metres.', 'أدخل المسافة المقيسة بالأمتار.');
    const speed = d / t;
    let cat;
    if (speed < 0.4) cat = L('< 0.4 m/s: household ambulation range', 'أقل من 0.4 م/ث: نطاق المشي داخل المنزل');
    else if (speed < 0.8) cat = L('0.4–0.8 m/s: limited community ambulation range', '0.4–0.8 م/ث: نطاق المشي المجتمعي المحدود');
    else cat = L('≥ 0.8 m/s: community ambulation range', '0.8 م/ث فأكثر: نطاق المشي المجتمعي');
    return { ok: true, value: round(speed, 2), unit: 'm/s', category: cat, interpretation: cat,
      note: L('Categories derived from a stroke population.', 'التصنيفات مشتقة من دراسة على مرضى السكتة الدماغية.'), ref: REF.perry };
  };

  S.sixMWT = function (metres) {
    const d = num(metres);
    if (d === null || d < 0 || d > 1500) return err('Enter distance walked in metres.', 'أدخل المسافة المقطوعة بالأمتار.');
    return { ok: true, value: round(d, 0), unit: 'm', avgSpeed: round(d / 360, 2),
      interpretation: L('Mean speed ' + round(d / 360, 2) + ' m/s. No single universal cut-off; compare with population-specific norms and baseline.',
                        'متوسط السرعة ' + round(d / 360, 2) + ' م/ث. لا توجد نقطة فصل واحدة عامة؛ قارن بالقيم المرجعية للفئة وبخط الأساس.'), ref: REF.gs_mcid };
  };

  S.fiveSTS = function (seconds) {
    const t = num(seconds);
    if (t === null || t <= 0 || t > 300) return err('Enter 5xSTS time in seconds.', 'أدخل زمن اختبار الوقوف من الجلوس 5 مرات بالثواني.');
    const fallRisk = t > 15;
    return { ok: true, value: round(t, 1), unit: 's', fallRisk,
      interpretation: fallRisk ? L('> 15 s: associated with recurrent falls (adults ≥ 65).', 'أكثر من 15 ثانية: يرتبط بالسقوط المتكرر (65 سنة فأكثر).') : L('≤ 15 s.', '15 ثانية أو أقل.'), ref: REF.sts };
  };

  S.frt = function (cm) {
    const d = num(cm);
    if (d === null || d < 0 || d > 100) return err('Enter reach distance in cm.', 'أدخل مسافة الوصول بالسنتيمتر.');
    let interp, fallRisk = false;
    if (d <= 15.3) { interp = L('≤ 15.3 cm (6 in): highest fall-risk category in derivation study.', '15.3 سم أو أقل: أعلى فئة خطر سقوط في دراسة الاشتقاق.'); fallRisk = true; }
    else if (d <= 25.4) { interp = L('15.4–25.4 cm: moderately increased fall risk category.', '15.4–25.4 سم: فئة خطر سقوط متوسط.'); fallRisk = true; }
    else interp = L('> 25.4 cm.', 'أكثر من 25.4 سم.');
    return { ok: true, value: round(d, 1), unit: 'cm', fallRisk, interpretation: interp, ref: REF.frt };
  };

  S.odi = function (items) {
    const r = intItems(items, 10, 0, 5, 1);
    if (r.bad) return err('ODI requires ≥ 9 of 10 sections scored 0–5.', 'مؤشر ODI يتطلب الإجابة على 9 أقسام على الأقل من 10 بدرجات 0–5.');
    const pct = round((r.sum / (5 * r.answered)) * 100, 1);
    let band;
    if (pct <= 20) band = L('0–20%: minimal disability', '0–20%: إعاقة بسيطة');
    else if (pct <= 40) band = L('21–40%: moderate disability', '21–40%: إعاقة متوسطة');
    else if (pct <= 60) band = L('41–60%: severe disability', '41–60%: إعاقة شديدة');
    else if (pct <= 80) band = L('61–80%: crippling back pain', '61–80%: ألم ظهر معيق جداً');
    else band = L('81–100%: bed-bound or symptom exaggeration — clinical review', '81–100%: ملازم للفراش أو مبالغة بالأعراض — يحتاج مراجعة سريرية');
    return { ok: true, value: pct, unit: '%', answered: r.answered, interpretation: band, ref: REF.odi };
  };

  S.ndi = function (items) {
    const r = intItems(items, 10, 0, 5, 0);
    if (r.bad) return err('NDI requires all 10 items scored 0–5.', 'مؤشر NDI يتطلب الإجابة على البنود الـ10 كلها بدرجات 0–5.');
    const t = r.sum; let band;
    if (t <= 4) band = L('0–4: no disability', '0–4: لا إعاقة');
    else if (t <= 14) band = L('5–14: mild disability', '5–14: إعاقة بسيطة');
    else if (t <= 24) band = L('15–24: moderate disability', '15–24: إعاقة متوسطة');
    else if (t <= 34) band = L('25–34: severe disability', '25–34: إعاقة شديدة');
    else band = L('35–50: complete disability', '35–50: إعاقة كاملة');
    return { ok: true, value: t, unit: '/50', percent: t * 2, interpretation: band, ref: REF.ndi };
  };

  S.lefs = function (items) {
    const r = intItems(items, 20, 0, 4, 0);
    if (r.bad) return err('LEFS requires all 20 items scored 0–4.', 'مقياس LEFS يتطلب الإجابة على البنود الـ20 كلها بدرجات 0–4.');
    return { ok: true, value: r.sum, unit: '/80', interpretation: L('Higher score = better function. MCID ≈ 9 points.', 'الدرجة الأعلى = وظيفة أفضل. الحد الأدنى للفرق المهم سريرياً ≈ 9 نقاط.'), ref: REF.lefs };
  };

  const MAS_GRADES = ['0', '1', '1+', '2', '3', '4'];
  const MAS_DESC = {
    '0': L('No increase in muscle tone', 'لا زيادة في التوتر العضلي'),
    '1': L('Slight increase: catch and release or minimal resistance at end of ROM', 'زيادة طفيفة: إمساك وتحرر أو مقاومة بسيطة في نهاية المدى'),
    '1+': L('Slight increase: catch followed by minimal resistance through less than half of ROM', 'زيادة طفيفة: إمساك تتبعه مقاومة بسيطة في أقل من نصف المدى'),
    '2': L('More marked increase through most of ROM, part still easily moved', 'زيادة أوضح في معظم المدى مع سهولة تحريك الجزء'),
    '3': L('Considerable increase, passive movement difficult', 'زيادة كبيرة وصعوبة الحركة السلبية'),
    '4': L('Affected part rigid in flexion or extension', 'الجزء المصاب متيبس في الثني أو البسط')
  };
  S.mas = function (grade) {
    const g = String(grade === undefined || grade === null ? '' : grade).trim();
    if (!MAS_GRADES.includes(g)) return err('MAS grade must be one of 0, 1, 1+, 2, 3, 4.', 'درجة MAS يجب أن تكون: 0، 1، 1+، 2، 3، 4.');
    return { ok: true, value: g, ordinal: MAS_GRADES.indexOf(g), interpretation: MAS_DESC[g], ref: REF.mas };
  };
  S.MAS_GRADES = MAS_GRADES;

  const FAC_DESC = [
    L('0: non-functional ambulator', '0: لا يمشي وظيفياً'),
    L('1: dependent, continuous manual contact', '1: معتمد، يحتاج تلامساً يدوياً مستمراً'),
    L('2: dependent, intermittent manual contact', '2: معتمد، يحتاج تلامساً يدوياً متقطعاً'),
    L('3: dependent, verbal supervision/standby', '3: يحتاج إشرافاً لفظياً أو مرافقة'),
    L('4: independent on level surfaces only', '4: مستقل على الأسطح المستوية فقط'),
    L('5: independent on all surfaces', '5: مستقل على جميع الأسطح')
  ];
  S.fac = function (v) {
    const n = num(v);
    if (n === null || !Number.isInteger(n) || n < 0 || n > 5) return err('FAC must be an integer 0–5.', 'تصنيف FAC يجب أن يكون عدداً صحيحاً 0–5.');
    return { ok: true, value: n, unit: '/5', interpretation: FAC_DESC[n], ref: REF.fac };
  };

  S.nprs = function (v) {
    const n = num(v);
    if (n === null || n < 0 || n > 10) return err('Pain (NPRS) must be 0–10.', 'شدة الألم يجب أن تكون 0–10.');
    return { ok: true, value: n, unit: '/10', interpretation: n >= 7 ? L('Severe pain range (7–10)', 'نطاق ألم شديد (7–10)') : n >= 4 ? L('Moderate pain range (4–6)', 'نطاق ألم متوسط (4–6)') : L('Mild/no pain range (0–3)', 'نطاق ألم خفيف أو لا ألم (0–3)'), ref: REF.nprs };
  };

  S.amp = function (total, withProsthesis) {
    const n = num(total); const max = withProsthesis ? 47 : 42;
    if (n === null || !Number.isInteger(n) || n < 0 || n > max) return err('AMP total must be an integer 0–' + max + '.', 'مجموع AMP يجب أن يكون عدداً صحيحاً من 0 إلى ' + max + '.');
    return { ok: true, value: n, unit: '/' + max, interpretation: L('Total recorded. K-level classification must be made by a trained clinician using the official AMP manual.', 'تم تسجيل المجموع. تصنيف مستوى K يجب أن يحدده معالج مدرَّب باستخدام الدليل الرسمي لـAMP.'), ref: REF.amp };
  };

  S.mmt = function (v) {
    const ok = ['0', '1', '2', '2+', '3-', '3', '3+', '4-', '4', '4+', '5'];
    const g = String(v === undefined || v === null ? '' : v).trim();
    if (!ok.includes(g)) return err('MMT grade (Oxford 0–5).', 'درجة اختبار العضلات اليدوي (أكسفورد 0–5).');
    return { ok: true, value: g, numeric: parseFloat(g) || 0, interpretation: L('Oxford grade ' + g, 'درجة أكسفورد ' + g), ref: REF.magee };
  };

  // AAOS reference values (degrees) — Norkin & White.
  const ROM_REF = {
    shoulder_flexion: 180, shoulder_abduction: 180, shoulder_er: 90, elbow_flexion: 150,
    wrist_extension: 70, hip_flexion: 120, hip_abduction: 45, knee_flexion: 135, knee_extension: 0, ankle_dorsiflexion: 20, ankle_plantarflexion: 50
  };
  S.ROM_REF = ROM_REF;
  S.rom = function (joint, degrees) {
    const d = num(degrees);
    if (!(joint in ROM_REF)) return err('Unknown joint movement.', 'حركة مفصل غير معروفة.');
    if (d === null || d < -60 || d > 220) return err('Enter ROM in degrees.', 'أدخل المدى الحركي بالدرجات.');
    const ref = ROM_REF[joint];
    let deficit;
    if (joint === 'knee_extension') deficit = d < 0 ? -d : 0; // lag/flexion contracture entered as negative
    else deficit = Math.max(0, ref - d);
    return { ok: true, value: d, unit: '°', reference: ref, deficit,
      interpretation: L('Reference ' + ref + '°, deficit ' + deficit + '°. Compare with contralateral side.', 'المرجع ' + ref + '°، النقص ' + deficit + '°. قارن بالجهة المقابلة.'), ref: REF.rom };
  };

  S.borg = function (v) {
    const n = num(v);
    if (n === null || n < 0 || n > 10) return err('Modified Borg dyspnoea 0–10.', 'مقياس بورغ المعدل لضيق التنفس 0–10.');
    return { ok: true, value: n, unit: '/10', interpretation: L('Modified Borg ' + n, 'بورغ المعدل ' + n) };
  };

  S.isncsci = function (level, ais) {
    const lv = String(level || '').trim().toUpperCase();
    const g = String(ais || '').trim().toUpperCase();
    if (!/^(C[1-8]|T([1-9]|1[0-2])|L[1-5]|S[1-5])$/.test(lv)) return err('Neurological level e.g. C5, T4, L1.', 'المستوى العصبي مثل C5 أو T4 أو L1.');
    if (!['A', 'B', 'C', 'D', 'E'].includes(g)) return err('AIS grade A–E.', 'درجة AIS من A إلى E.');
    return { ok: true, value: lv + ' AIS ' + g, level: lv, ais: g,
      interpretation: L('Manually recorded by a trained examiner. Full ISNCSCI algorithm not computed by this app.', 'سُجّل يدوياً من فاحص مدرَّب. هذا التطبيق لا يحسب خوارزمية ISNCSCI الكاملة.'), ref: REF.isncsci };
  };

  AME.scoring = S;

  /* Score a stored assessment record {type, raw, joint?, muscle?, withProsthesis?}. */
  AME.score = function (a) {
    const r = a.raw;
    switch (a.type) {
      case 'berg': case 'odi': case 'ndi': case 'lefs': return S[a.type](r);
      case 'tug': case 'sixMWT': case 'fiveSTS': case 'frt': case 'fac': case 'nprs': case 'mas': case 'mmt': case 'borg': return S[a.type](r);
      case 'tenMWT': return S.tenMWT(Array.isArray(r) ? r[0] : r, Array.isArray(r) ? r[1] : 6);
      case 'amp': return S.amp(r, !!a.withProsthesis);
      case 'rom': return S.rom(a.joint, r);
      case 'isncsci': return S.isncsci(Array.isArray(r) ? r[0] : '', Array.isArray(r) ? r[1] : '');
      default: return err('Unknown assessment type.', 'نوع تقييم غير معروف.');
    }
  };

  /* Build latest-results map for reasoning/safety from a list of assessments (sorted by date). */
  AME.latestResults = function (assessments) {
    const out = { mas: [], mmt: [], rom: [] };
    const seen = {};
    const sorted = (assessments || []).slice().sort((x, y) => String(y.at).localeCompare(String(x.at)));
    for (const a of sorted) {
      const res = AME.score(a);
      if (!res.ok) continue;
      if (a.type === 'mas' || a.type === 'mmt' || a.type === 'rom') {
        const key = a.type + '|' + (a.muscle || a.joint || '');
        if (seen[key]) continue; seen[key] = 1;
        out[a.type].push({ muscle: a.muscle, joint: a.joint, result: res, at: a.at });
      } else if (!out[a.type]) { out[a.type] = res; out[a.type].at = a.at; }
    }
    return out;
  };

  /* Time series per measure for outcome tracking. */
  AME.series = function (assessments, type, subKey) {
    return (assessments || []).filter(a => a.type === type && (!subKey || (a.joint || a.muscle) === subKey))
      .slice().sort((x, y) => String(x.at).localeCompare(String(y.at)))
      .map(a => ({ at: a.at, res: AME.score(a) })).filter(x => x.res.ok && typeof x.res.value === 'number')
      .map(x => ({ at: x.at, value: x.res.value }));
  };

  /* Measure catalogue used by UI + outcomes. higherIsBetter & default MCID/MDC (configurable). */
  AME.MEASURES = {
    berg: { name: L('Berg Balance Scale', 'مقياس بيرغ للتوازن'), unit: '/56', higher: true, mcid: 5, mcidRef: REF.dept, items: 14 },
    tug: { name: L('Timed Up and Go', 'اختبار القيام والمشي الموقوت (TUG)'), unit: 's', higher: false, mcid: 2.9, mcidRef: REF.tug_mdc },
    tenMWT: { name: L('10-Metre Walk Test (speed)', 'اختبار المشي 10 أمتار (السرعة)'), unit: 'm/s', higher: true, mcid: 0.1, mcidRef: REF.gs_mcid },
    sixMWT: { name: L('6-Minute Walk Test', 'اختبار المشي 6 دقائق'), unit: 'm', higher: true, mcid: 50, mcidRef: REF.gs_mcid },
    fiveSTS: { name: L('Five Times Sit to Stand', 'الوقوف من الجلوس 5 مرات'), unit: 's', higher: false, mcid: 2.3, mcidRef: REF.dept },
    frt: { name: L('Functional Reach Test', 'اختبار الوصول الوظيفي'), unit: 'cm', higher: true, mcid: 5, mcidRef: REF.dept },
    odi: { name: L('Oswestry Disability Index', 'مؤشر أوزويستري للإعاقة (ODI)'), unit: '%', higher: false, mcid: 10, mcidRef: REF.odi_mcid, items: 10 },
    ndi: { name: L('Neck Disability Index', 'مؤشر إعاقة الرقبة (NDI)'), unit: '/50', higher: false, mcid: 5, mcidRef: REF.ndi_mcid, items: 10 },
    lefs: { name: L('Lower Extremity Functional Scale', 'مقياس الطرف السفلي الوظيفي (LEFS)'), unit: '/80', higher: true, mcid: 9, mcidRef: REF.lefs, items: 20 },
    fac: { name: L('Functional Ambulation Categories', 'تصنيفات المشي الوظيفي (FAC)'), unit: '/5', higher: true, mcid: 1, mcidRef: REF.dept },
    nprs: { name: L('Pain (NPRS)', 'شدة الألم (NPRS)'), unit: '/10', higher: false, mcid: 2, mcidRef: REF.nprs },
    amp: { name: L('Amputee Mobility Predictor (total)', 'مؤشر حركة مبتوري الأطراف (AMP)'), unit: '', higher: true, mcid: 3, mcidRef: REF.dept },
    mas: { name: L('Modified Ashworth Scale', 'مقياس أشورث المعدل'), unit: '', higher: false, mcid: 1, mcidRef: REF.dept, ordinal: true },
    borg: { name: L('Modified Borg Dyspnoea', 'مقياس بورغ لضيق التنفس'), unit: '/10', higher: false, mcid: 1, mcidRef: REF.dept },
    rom: { name: L('Goniometric ROM', 'المدى الحركي بالمنقلة'), unit: '°', higher: true, mcid: 5, mcidRef: REF.dept },
    mmt: { name: L('Manual Muscle Test', 'اختبار العضلات اليدوي'), unit: '', higher: true, mcid: 1, mcidRef: REF.dept },
    isncsci: { name: L('ISNCSCI (level / AIS)', 'تصنيف إصابة الحبل الشوكي ISNCSCI'), unit: '', higher: true, mcid: null, mcidRef: REF.dept }
  };

  /* ------------------------------------------------------------------ */
  /* Outcome trend detection (transparent rules)                         */
  /* ------------------------------------------------------------------ */
  AME.trend = function (values, opts) {
    const v = (values || []).map(num).filter(x => x !== null);
    const mcid = opts && isNum(opts.mcid) ? opts.mcid : null;
    const higher = !(opts && opts.higher === false);
    if (v.length < 2 || mcid === null) return { status: 'insufficient', reason: L('Fewer than 2 measurements or no change threshold.', 'أقل من قياسين أو لا يوجد حد للتغير.') };
    const first = v[0], last = v[v.length - 1];
    const delta = round(last - first, 2);
    const signed = higher ? delta : -delta;
    if (v.length >= 3) {
      const last3 = v.slice(-3);
      const span = Math.max(...last3) - Math.min(...last3);
      if (span < mcid) return { status: 'plateau', delta, reason: L('Last 3 values vary by ' + round(span, 2) + ' (< threshold ' + mcid + ').', 'آخر 3 قيم تتفاوت بمقدار ' + round(span, 2) + ' (أقل من الحد ' + mcid + ').') };
    }
    if (signed >= mcid) return { status: 'improved', delta, reason: L('Change ' + delta + ' ≥ threshold ' + mcid + '.', 'التغير ' + delta + ' ≥ الحد ' + mcid + '.') };
    if (signed <= -mcid) return { status: 'deteriorated', delta, reason: L('Change ' + delta + ' worse than threshold ' + mcid + '.', 'التغير ' + delta + ' أسوأ من الحد ' + mcid + '.') };
    return { status: 'stable', delta, reason: L('Change ' + delta + ' smaller than threshold ' + mcid + '.', 'التغير ' + delta + ' أصغر من الحد ' + mcid + '.') };
  };

  /* ------------------------------------------------------------------ */
  /* Clinical Safety Engine                                              */
  /* ------------------------------------------------------------------ */
  // Severity order
  const SEV = { critical: 4, high: 3, moderate: 2, info: 1 };
  AME.SEV = SEV;

  function sciLevelAtOrAboveT6(level) {
    if (!level) return false;
    const m = String(level).toUpperCase().match(/^(C|T)(\d+)/);
    if (!m) return false;
    if (m[1] === 'C') return true;
    return Number(m[2]) <= 6;
  }
  AME.sciLevelAtOrAboveT6 = sciLevelAtOrAboveT6;

  const LE_LOADING = ['weight_bearing_gait', 'stairs', 'standing_balance', 'lower_limb_resistance', 'prosthetic_gait'];
  const ELECTRO = ['tens', 'nmes', 'fes'];
  AME.ACTIVITIES = {
    weight_bearing_gait: L('Weight-bearing gait training', 'تدريب المشي مع التحميل'),
    stairs: L('Stair training', 'تدريب الدرج'),
    standing_balance: L('Standing balance training', 'تدريب التوازن وقوفاً'),
    lower_limb_resistance: L('Lower-limb resistance exercise', 'تمارين مقاومة للطرف السفلي'),
    upper_limb_resistance: L('Upper-limb resistance exercise', 'تمارين مقاومة للطرف العلوي'),
    prosthetic_gait: L('Prosthetic gait training', 'تدريب المشي بالطرف الصناعي'),
    rom_exercise: L('ROM exercise', 'تمارين المدى الحركي'),
    aerobic: L('Aerobic / endurance training', 'تدريب التحمل الهوائي'),
    manual_therapy: L('Manual therapy', 'العلاج اليدوي'),
    breathing: L('Breathing exercises', 'تمارين التنفس')
  };
  AME.MODALITIES = {
    tens: L('TENS', 'التحفيز الكهربائي عبر الجلد (TENS)'), nmes: L('NMES', 'التحفيز الكهربائي العصبي العضلي (NMES)'), fes: L('FES', 'التحفيز الكهربائي الوظيفي (FES)'),
    ultrasound: L('Therapeutic ultrasound', 'الموجات فوق الصوتية العلاجية'), laser: L('Low-level laser', 'الليزر منخفض الطاقة'),
    shockwave: L('Shockwave', 'الموجات التصادمية'), heat: L('Heat therapy', 'العلاج الحراري'), cryo: L('Cryotherapy', 'العلاج بالتبريد'),
    traction: L('Traction', 'الشد'), cpm: L('CPM', 'جهاز الحركة السلبية المستمرة (CPM)')
  };
  AME.SYMPTOMS = {
    calf_swelling_unilateral: L('Unilateral calf/leg swelling', 'تورم أحادي الجانب في الساق'),
    calf_pain_tenderness: L('Calf pain / tenderness', 'ألم أو إيلام في بطة الساق'),
    sudden_dyspnoea: L('Sudden shortness of breath', 'ضيق تنفس مفاجئ'),
    chest_pain: L('Chest pain', 'ألم في الصدر'),
    haemoptysis: L('Coughing blood', 'سعال مصحوب بدم'),
    new_focal_weakness: L('New focal weakness / facial droop / speech change', 'ضعف بؤري جديد / تدلي الوجه / تغير الكلام'),
    new_confusion: L('New confusion / reduced consciousness', 'تشوش جديد / انخفاض مستوى الوعي'),
    saddle_anaesthesia: L('Saddle anaesthesia', 'خدر في منطقة السرج'),
    new_bladder_bowel: L('New bladder/bowel dysfunction', 'خلل جديد في المثانة أو الأمعاء'),
    bilateral_leg_neuro: L('Bilateral leg neurological symptoms', 'أعراض عصبية في الساقين معاً'),
    deformity_after_fall: L('Deformity / bony pain after fall or trauma', 'تشوه أو ألم عظمي بعد سقوط أو إصابة'),
    wound_discharge: L('Wound discharge / dehiscence', 'إفرازات أو تفتق في الجرح'),
    spreading_redness: L('Spreading redness / warmth', 'احمرار أو سخونة منتشرة'),
    limb_cold_pale: L('Cold, pale or pulseless limb', 'طرف بارد أو شاحب أو بلا نبض'),
    ad_symptoms: L('Pounding headache / flushing / sweating above lesion', 'صداع نابض / احمرار / تعرق فوق مستوى الإصابة'),
    residual_limb_skin_breakdown: L('Residual-limb skin breakdown / blister', 'تقرح أو فقاعة في جلد الطرف المتبقي'),
    increased_work_of_breathing: L('Increased work of breathing', 'زيادة جهد التنفس'),
    severe_unexpected_pain: L('Severe unexpected pain', 'ألم شديد غير متوقع')
  };

  /* Each safety rule is data: id, source, version, status, severity, evaluate(ctx) -> findings[]|null */
  const SAFETY_RULES = [
    { id: 'SAF-PE', severity: 'critical', source: REF.dvt, title: L('Possible pulmonary embolism', 'اشتباه انصمام رئوي'),
      action: L('Stop activity. Emergency medical assessment now.', 'أوقف النشاط. تقييم طبي طارئ فوراً.'),
      evaluate: c => { const f = []; const s = c.symptoms;
        if (s.sudden_dyspnoea && (s.chest_pain || s.haemoptysis || (isNum(c.vitals.hr) && c.vitals.hr > 100) || (isNum(c.vitals.spo2) && c.vitals.spo2 < 90))) {
          f.push('sudden_dyspnoea'); if (s.chest_pain) f.push('chest_pain'); if (s.haemoptysis) f.push('haemoptysis'); if (c.vitals.hr > 100) f.push('HR ' + c.vitals.hr); if (c.vitals.spo2 < 90) f.push('SpO2 ' + c.vitals.spo2); return f; }
        return null; }, blocks: ['ALL'] },
    { id: 'SAF-DVT', severity: 'high', source: REF.dvt, title: L('Possible deep vein thrombosis', 'اشتباه خثار وريدي عميق'),
      action: L('Hold lower-limb exercise and mobilisation. Urgent medical review (Wells score / imaging).', 'أوقف تمارين الطرف السفلي والتحريك. مراجعة طبية عاجلة (مقياس ويلز / تصوير).'),
      evaluate: c => { const s = c.symptoms; if (s.calf_swelling_unilateral && s.calf_pain_tenderness) return ['calf_swelling_unilateral', 'calf_pain_tenderness']; if (s.calf_swelling_unilateral && c.patient.recentSurgeryOrImmobilisation) return ['calf_swelling_unilateral', 'recent surgery/immobilisation']; return null; },
      blocks: LE_LOADING.concat(['rom_exercise', 'manual_therapy', 'aerobic']).concat(ELECTRO, ['ultrasound', 'heat']) },
    { id: 'SAF-NEURO', severity: 'critical', source: REF.befast, title: L('Acute neurological deterioration', 'تدهور عصبي حاد'),
      action: L('Stop. Activate stroke/medical emergency pathway. Record time of onset.', 'أوقف. فعّل مسار الطوارئ للسكتة/الطبي. سجّل وقت البداية.'),
      evaluate: c => { const f = []; if (c.symptoms.new_focal_weakness) f.push('new_focal_weakness'); if (c.symptoms.new_confusion) f.push('new_confusion'); return f.length ? f : null; }, blocks: ['ALL'] },
    { id: 'SAF-CES', severity: 'critical', source: REF.ces, title: L('Suspected cauda equina syndrome', 'اشتباه متلازمة ذيل الفرس'),
      action: L('Same-day emergency referral for MRI and surgical assessment.', 'إحالة طارئة في اليوم نفسه للرنين المغناطيسي والتقييم الجراحي.'),
      evaluate: c => { const s = c.symptoms; const f = []; if (s.saddle_anaesthesia) f.push('saddle_anaesthesia'); if (s.new_bladder_bowel) f.push('new_bladder_bowel'); if (f.length === 0 && s.bilateral_leg_neuro && c.patient.lumbarCondition) f.push('bilateral_leg_neuro'); return f.length ? f : null; }, blocks: ['ALL'] },
    { id: 'SAF-AD', severity: 'critical', source: REF.ad, title: L('Possible autonomic dysreflexia', 'اشتباه خلل الانعكاس الذاتي'),
      action: L('Sit patient upright, loosen clothing, check bladder/bowel/skin trigger, monitor BP every 2–5 min, call medical team.', 'أجلس المريض مستقيماً، أرخِ الملابس، افحص المثانة/الأمعاء/الجلد كمحفز، راقب الضغط كل 2–5 دقائق، اتصل بالفريق الطبي.'),
      evaluate: c => { if (!sciLevelAtOrAboveT6(c.patient.sciLevel)) return null; const f = ['SCI level ' + c.patient.sciLevel];
        const base = num(c.patient.baselineSBP); const sbp = c.vitals.sbp;
        const rise = isNum(sbp) && base !== null && sbp - base >= 20;
        if (rise) f.push('SBP ' + sbp + ' (baseline ' + base + ', +' + (sbp - base) + ')');
        if (c.symptoms.ad_symptoms) f.push('ad_symptoms');
        return (rise || c.symptoms.ad_symptoms) ? f : null; }, blocks: ['ALL'] },
    { id: 'SAF-VASC', severity: 'critical', source: REF.acsm, title: L('Possible acute vascular compromise', 'اشتباه قصور وعائي حاد'),
      action: L('Stop. Urgent medical/vascular assessment.', 'أوقف. تقييم طبي/وعائي عاجل.'),
      evaluate: c => c.symptoms.limb_cold_pale ? ['limb_cold_pale'] : null, blocks: ['ALL'] },
    { id: 'SAF-FX', severity: 'high', source: REF.magee, title: L('Suspected fracture', 'اشتباه كسر'),
      action: L('No loading of the area. Medical review and imaging.', 'لا تحميل على المنطقة. مراجعة طبية وتصوير.'),
      evaluate: c => c.symptoms.deformity_after_fall ? ['deformity_after_fall'] : null, blocks: LE_LOADING.concat(['manual_therapy', 'upper_limb_resistance']) },
    { id: 'SAF-INF', severity: 'high', source: REF.dept, title: L('Suspected infection / wound complication', 'اشتباه عدوى / مضاعفات الجرح'),
      action: L('Inform medical/nursing team. Avoid modalities and manual therapy over the area.', 'أبلغ الفريق الطبي/التمريضي. تجنب الأجهزة العلاجية والعلاج اليدوي فوق المنطقة.'),
      evaluate: c => { const f = []; const s = c.symptoms; if (s.wound_discharge) f.push('wound_discharge'); if (s.spreading_redness) f.push('spreading_redness'); if (isNum(c.vitals.temp) && c.vitals.temp >= 38) f.push('Temp ' + c.vitals.temp + '°C'); return (f.length >= 1 && (s.wound_discharge || s.spreading_redness)) || (isNum(c.vitals.temp) && c.vitals.temp >= 38.5) ? f : null; },
      blocks: ['manual_therapy', 'ultrasound', 'heat', 'laser', 'shockwave'].concat(ELECTRO) },
    { id: 'SAF-CV', severity: 'high', source: REF.acsm, title: L('Cardiovascular instability', 'عدم استقرار قلبي وعائي'),
      action: L('Hold exercise. Recheck after rest; inform medical team if persists.', 'أوقف التمرين. أعد القياس بعد الراحة؛ أبلغ الفريق الطبي إذا استمر.'),
      evaluate: c => { const v = c.vitals; const f = [];
        if (isNum(v.sbp) && v.sbp >= 200) f.push('SBP ' + v.sbp + ' ≥ 200'); if (isNum(v.dbp) && v.dbp >= 110) f.push('DBP ' + v.dbp + ' ≥ 110');
        if (isNum(v.sbp) && v.sbp < 90) f.push('SBP ' + v.sbp + ' < 90'); if (isNum(v.hr) && v.hr > 120) f.push('HR ' + v.hr + ' > 120 at rest'); if (isNum(v.hr) && v.hr < 40) f.push('HR ' + v.hr + ' < 40');
        if (c.symptoms.chest_pain && !c.symptoms.sudden_dyspnoea) f.push('chest_pain');
        return f.length ? f : null; }, blocks: ['aerobic', 'lower_limb_resistance', 'upper_limb_resistance', 'weight_bearing_gait', 'stairs', 'prosthetic_gait', 'standing_balance'] },
    { id: 'SAF-RESP', severity: 'high', source: REF.dept, title: L('Respiratory deterioration', 'تدهور تنفسي'),
      action: L('Stop activity, position for breathing, recheck SpO2 (manual device), escalate to medical team.', 'أوقف النشاط، ضع المريض بوضعية مريحة للتنفس، أعد قياس الأكسجين بجهاز طبي، صعّد للفريق الطبي.'),
      evaluate: c => { const v = c.vitals; const f = []; if (isNum(v.spo2) && v.spo2 < 90) f.push('SpO2 ' + v.spo2 + '% < 90'); if (isNum(v.rr) && v.rr > 30) f.push('RR ' + v.rr + ' > 30'); if (c.symptoms.increased_work_of_breathing) f.push('increased_work_of_breathing'); return f.length ? f : null; },
      escalateTo: c => (isNum(c.vitals.spo2) && c.vitals.spo2 < 85) ? 'critical' : null,
      blocks: ['aerobic', 'lower_limb_resistance', 'upper_limb_resistance', 'weight_bearing_gait', 'stairs', 'prosthetic_gait'] },
    { id: 'SAF-PAIN', severity: 'high', source: REF.dept, title: L('Unexpected severe pain', 'ألم شديد غير متوقع'),
      action: L('Stop the provoking activity; reassess; medical review if unexplained.', 'أوقف النشاط المسبب؛ أعد التقييم؛ مراجعة طبية إن لم يكن له تفسير.'),
      evaluate: c => (c.symptoms.severe_unexpected_pain || (isNum(c.vitals.pain) && c.vitals.pain >= 8 && c.symptoms.pain_new)) ? ['severe_unexpected_pain' + (isNum(c.vitals.pain) ? ' NPRS ' + c.vitals.pain : '')] : null, blocks: [] },
    { id: 'SAF-SKIN', severity: 'high', source: REF.dept, title: L('Prosthetic-related skin injury', 'إصابة جلدية مرتبطة بالطرف الصناعي'),
      action: L('Stop prosthetic use until skin reviewed; inform prosthetist and medical team.', 'أوقف استخدام الطرف الصناعي حتى مراجعة الجلد؛ أبلغ أخصائي الأطراف والفريق الطبي.'),
      evaluate: c => c.symptoms.residual_limb_skin_breakdown ? ['residual_limb_skin_breakdown'] : null, blocks: ['prosthetic_gait'] },
    { id: 'SAF-WB', severity: 'high', source: REF.dept, title: L('Contraindicated loading', 'تحميل غير مسموح'),
      action: L('Planned loading conflicts with recorded weight-bearing status. Activity blocked.', 'التحميل المخطط يتعارض مع حالة التحميل المسجلة. تم حظر النشاط.'),
      evaluate: c => { const wb = c.patient.weightBearing; if (wb !== 'NWB' && wb !== 'TTWB') return null; const p = (c.planned || []).filter(a => ['weight_bearing_gait', 'stairs', 'lower_limb_resistance', 'standing_balance', 'prosthetic_gait'].includes(a)); return p.length ? ['WB status ' + wb, 'planned: ' + p.join(', ')] : null; },
      blocks: ['weight_bearing_gait', 'stairs', 'lower_limb_resistance', 'standing_balance', 'prosthetic_gait'] },
    { id: 'SAF-POSTOP-MISSING', severity: 'high', source: REF.dept, title: L('Essential surgical information missing', 'معلومات جراحية أساسية ناقصة'),
      action: L('Obtain surgeon instructions (date, weight-bearing, ROM limits). Loading recommendations blocked.', 'احصل على تعليمات الجراح (التاريخ، التحميل، حدود المدى). تم حظر توصيات التحميل.'),
      evaluate: c => { if (!c.patient.postoperative) return null; const f = []; if (!c.patient.surgeryDate) f.push('surgery date missing'); if (!c.patient.weightBearing) f.push('weight-bearing status missing'); if (!c.patient.romRestrictions && c.patient.romRestrictions !== 'none') f.push('ROM restrictions not documented'); return f.length ? f : null; },
      blocks: LE_LOADING.concat(['manual_therapy']) },
    { id: 'SAF-PROST-CLEAR', severity: 'high', source: REF.dept, title: L('No medical clearance for prosthetic progression', 'لا يوجد إذن طبي للتقدم بالطرف الصناعي'),
      action: L('Obtain rehabilitation physician clearance before loading / prosthetic training.', 'احصل على إذن طبيب التأهيل قبل التحميل أو التدريب بالطرف الصناعي.'),
      evaluate: c => (c.patient.amputation && !c.patient.prostheticClearance && (c.planned || []).includes('prosthetic_gait')) ? ['amputation', 'clearance missing', 'planned: prosthetic_gait'] : null, blocks: ['prosthetic_gait'] },
    { id: 'SAF-MOD', severity: 'high', source: REF.epa, title: L('Contraindicated physical modality', 'جهاز علاجي غير مسموح'),
      action: L('Modality blocked. Review contraindication with the responsible clinician.', 'تم حظر الجهاز. راجع موانع الاستعمال مع المعالج المسؤول.'),
      evaluate: c => { const m = c.modalities || []; const p = c.patient; const f = [];
        if (p.pacemaker && m.some(x => ELECTRO.includes(x) || x === 'shockwave')) f.push('implanted cardiac device + electrical stimulation/shockwave');
        if (p.malignancyAtSite && m.some(x => ['ultrasound', 'laser', 'shockwave', 'heat'].concat(ELECTRO).includes(x))) f.push('known malignancy at treatment site');
        if (p.pregnant && m.some(x => ['ultrasound', 'shockwave'].concat(ELECTRO).includes(x))) f.push('pregnancy — avoid over abdomen/low back/pelvis');
        if (c.symptoms.calf_swelling_unilateral && m.some(x => ['ultrasound', 'heat', 'shockwave'].concat(ELECTRO).includes(x))) f.push('possible DVT at site');
        return f.length ? f : null; }, blocks: [], blocksFn: c => (c.modalities || []).slice() },
    { id: 'SAF-MOD-SENS', severity: 'moderate', source: REF.epa, title: L('Modality precaution: impaired sensation', 'احتياط: ضعف الإحساس'),
      action: L('Thermal agents only with close monitoring and skin checks; consider alternatives.', 'العوامل الحرارية فقط مع مراقبة دقيقة وفحص الجلد؛ فكّر ببدائل.'),
      evaluate: c => (c.patient.impairedSensation && (c.modalities || []).some(x => ['heat', 'cryo'].includes(x))) ? ['impaired sensation + thermal agent'] : null, blocks: [] },
    { id: 'SAF-FALL', severity: 'moderate', source: REF.falls, title: L('Increased fall risk', 'خطر سقوط مرتفع'),
      action: L('Supervised mobility; gait belt; no unsupervised high-risk balance exercise.', 'حركة تحت الإشراف؛ حزام مشي؛ لا تمارين توازن عالية الخطورة دون إشراف.'),
      evaluate: c => { const f = []; const a = c.latest || {};
        if (a.berg && a.berg.fallRisk) f.push('Berg ' + a.berg.value); if (a.tug && a.tug.fallRisk) f.push('TUG ' + a.tug.value + ' s'); if (a.fiveSTS && a.fiveSTS.fallRisk) f.push('5xSTS ' + a.fiveSTS.value + ' s'); if (a.frt && a.frt.fallRisk) f.push('FRT ' + a.frt.value + ' cm');
        if (num(c.patient.fallsLast12m) >= 1) f.push('falls in last 12 months: ' + c.patient.fallsLast12m); return f.length ? f : null; }, blocks: [] }
  ];
  SAFETY_RULES.forEach(r => { r.version = r.version || '1.0'; r.status = r.status || 'draft'; r.kind = 'safety'; r.author = 'AME PT dev team'; r.reviewer = null; });
  AME.SAFETY_RULES = SAFETY_RULES;

  function blankCtx(ctx) {
    ctx = ctx || {};
    return { patient: ctx.patient || {}, vitals: ctx.vitals || {}, symptoms: ctx.symptoms || {}, planned: ctx.planned || [], modalities: ctx.modalities || [], latest: ctx.latest || {} };
  }

  /* ruleStatus: map id -> 'approved'|'draft'|'rejected'; mode: 'demo' runs approved+draft, 'clinical' only approved. */
  AME.evaluateSafety = function (ctx, opts) {
    const c = blankCtx(ctx);
    ['hr', 'sbp', 'dbp', 'spo2', 'rr', 'temp', 'pain'].forEach(k => { c.vitals[k] = num(c.vitals[k]); });
    const mode = (opts && opts.mode) || 'demo'; const status = (opts && opts.ruleStatus) || {};
    const alerts = []; const inactive = [];
    for (const r of SAFETY_RULES) {
      const st = status[r.id] || r.status;
      const active = st === 'approved' || (mode === 'demo' && st === 'draft');
      if (!active) { inactive.push(r.id); continue; }
      const findings = r.evaluate(c);
      if (!findings) continue;
      let sev = r.severity; if (r.escalateTo) { const e = r.escalateTo(c); if (e && SEV[e] > SEV[sev]) sev = e; }
      const blocks = r.blocksFn ? r.blocksFn(c) : r.blocks;
      alerts.push({ ruleId: r.id, severity: sev, title: r.title, action: r.action, findings, source: r.source, ruleStatus: st, blocks,
        stopCoaching: sev === 'critical', requiresEscalation: sev === 'critical' });
    }
    alerts.sort((a, b) => SEV[b.severity] - SEV[a.severity]);
    const blockAll = alerts.some(a => a.blocks.includes('ALL'));
    const blocked = new Set(); alerts.forEach(a => a.blocks.forEach(b => blocked.add(b)));
    return { alerts, inactiveRules: inactive, blockAll, blocked: Array.from(blocked), highest: alerts.length ? alerts[0].severity : null,
      isBlocked: act => blockAll || blocked.has(act) };
  };

  /* Critical alert handling: cannot be dismissed, only escalated with documentation. */
  AME.resolveAlert = function (alert, action) {
    action = action || {};
    if (alert.severity === 'critical') {
      if (action.type === 'dismiss') return { ok: false, error: L('Critical alerts cannot be dismissed. Document escalation.', 'لا يمكن تجاهل التنبيهات الحرجة. وثّق التصعيد.') };
      if (action.type === 'escalate' && action.escalatedTo && action.note && action.note.trim().length >= 5) return { ok: true, state: 'escalated' };
      return { ok: false, error: L('Escalation requires recipient and note.', 'التصعيد يتطلب جهة التصعيد وملاحظة.') };
    }
    if (action.type === 'acknowledge' && action.note && action.note.trim().length >= 3) return { ok: true, state: 'acknowledged' };
    if (action.type === 'escalate' && action.escalatedTo) return { ok: true, state: 'escalated' };
    return { ok: false, error: L('Acknowledgement requires a note.', 'الإقرار يتطلب ملاحظة.') };
  };

  /* ------------------------------------------------------------------ */
  /* Explainable Clinical Reasoning Engine                               */
  /* ------------------------------------------------------------------ */
  /* latest: { berg:{result}, tug:{...}, tenMWT, sixMWT, fiveSTS, frt, odi, ndi, lefs, fac, nprs, mas:[{muscle, result}], mmt:[{muscle, result}], rom:[{joint, result}] } */
  const REASON_RULES = [
    { id: 'RSN-BAL', source: REF.falls,
      when: a => (a.berg && a.berg.fallRisk) || (a.frt && a.frt.fallRisk) ? [a.berg && a.berg.fallRisk ? 'Berg ' + a.berg.value + '/56' : null, a.frt && a.frt.fallRisk ? 'FRT ' + a.frt.value + ' cm' : null].filter(Boolean) : null,
      impairment: L('Impaired static/dynamic balance', 'ضعف التوازن الثابت/الديناميكي'),
      activity: L('Limited safe standing and walking', 'محدودية الوقوف والمشي الآمن'),
      participation: L('Restricted community mobility; fall risk', 'تقييد التنقل المجتمعي؛ خطر السقوط'),
      goal: L('Improve Berg score by ≥ 5 points within 4 weeks to allow supervised household ambulation.', 'تحسين درجة بيرغ بـ5 نقاط على الأقل خلال 4 أسابيع للسماح بالمشي المنزلي تحت الإشراف.'),
      intervention: { id: 'standing_balance', text: L('Progressive supervised balance training (static → dynamic → dual-task)', 'تدريب توازن تدريجي تحت الإشراف (ثابت ← ديناميكي ← مهمة مزدوجة)') } },
    { id: 'RSN-GAIT', source: REF.perry + ' | ' + REF.stroke_gait,
      when: a => a.tenMWT && a.tenMWT.value < 0.8 ? ['Gait speed ' + a.tenMWT.value + ' m/s'] : null,
      impairment: L('Reduced gait speed', 'انخفاض سرعة المشي'),
      activity: L('Limited walking speed for community tasks', 'سرعة مشي غير كافية للمهام المجتمعية'),
      participation: L('Restricted community ambulation', 'تقييد المشي المجتمعي'),
      goal: L('Increase comfortable gait speed by ≥ 0.1 m/s within 6 weeks.', 'زيادة سرعة المشي المريحة بـ0.1 م/ث على الأقل خلال 6 أسابيع.'),
      intervention: { id: 'weight_bearing_gait', text: L('Task-specific overground gait training with progressive speed/distance', 'تدريب مشي على الأرض موجه للمهمة مع زيادة تدريجية للسرعة/المسافة') } },
    { id: 'RSN-TUG', source: REF.tug,
      when: a => a.tug && a.tug.fallRisk ? ['TUG ' + a.tug.value + ' s'] : null,
      impairment: L('Reduced functional mobility (sit–stand–walk–turn)', 'ضعف الحركة الوظيفية (جلوس-وقوف-مشي-دوران)'),
      activity: L('Difficulty with transfers and turning', 'صعوبة في الانتقال والدوران'),
      participation: L('Reduced independence at home', 'انخفاض الاستقلالية في المنزل'),
      goal: L('Reduce TUG time by ≥ 3 s within 6 weeks.', 'تقليل زمن TUG بـ3 ثوانٍ على الأقل خلال 6 أسابيع.'),
      intervention: { id: 'weight_bearing_gait', text: L('Transfer and turning practice; functional mobility circuit', 'تدريب الانتقال والدوران؛ دائرة حركة وظيفية') } },
    { id: 'RSN-STS', source: REF.sts + ' | ' + REF.prt,
      when: a => a.fiveSTS && a.fiveSTS.fallRisk ? ['5xSTS ' + a.fiveSTS.value + ' s'] : null,
      impairment: L('Reduced lower-limb functional strength/power', 'ضعف القوة الوظيفية للطرف السفلي'),
      activity: L('Difficulty rising from chair', 'صعوبة القيام من الكرسي'),
      participation: L('Reduced independence in daily transfers', 'انخفاض الاستقلالية في الانتقالات اليومية'),
      goal: L('Reduce 5xSTS time below 15 s within 8 weeks.', 'تقليل زمن الوقوف 5 مرات لأقل من 15 ثانية خلال 8 أسابيع.'),
      intervention: { id: 'lower_limb_resistance', text: L('Progressive resistance training: sit-to-stand, step-ups, leg press', 'تدريب مقاومة تدريجي: الوقوف من الجلوس، صعود الدرجة، دفع الساقين') } },
    { id: 'RSN-WEAK', source: REF.prt,
      when: a => { const w = (a.mmt || []).filter(m => m.result && m.result.ok && m.result.numeric < 4); return w.length ? w.map(m => 'MMT ' + m.muscle + ' ' + m.result.value) : null; },
      impairment: L('Muscle weakness', 'ضعف عضلي'),
      activity: L('Reduced ability to perform strength-dependent tasks', 'انخفاض القدرة على المهام المعتمدة على القوة'),
      participation: L('Dependent on others for some tasks', 'اعتماد على الآخرين في بعض المهام'),
      goal: L('Increase strength of affected muscle groups by ≥ 1 MMT grade within 6–8 weeks.', 'زيادة قوة المجموعات العضلية المصابة درجة واحدة على الأقل خلال 6–8 أسابيع.'),
      intervention: { id: 'lower_limb_resistance', text: L('Graded strengthening matched to MMT grade (assisted → antigravity → resisted)', 'تقوية متدرجة حسب درجة العضلة (مساعدة ← ضد الجاذبية ← مقاومة)') } },
    { id: 'RSN-SPAS', source: REF.mas,
      when: a => { const s = (a.mas || []).filter(m => m.result && m.result.ok && m.result.ordinal >= 3); return s.length ? s.map(m => 'MAS ' + m.muscle + ' ' + m.result.value) : null; },
      impairment: L('Spasticity (MAS ≥ 2)', 'تشنج عضلي (MAS ≥ 2)'),
      activity: L('Spasticity may limit positioning, hygiene, transfers or gait', 'قد يحد التشنج من الوضعيات والنظافة والانتقال والمشي'),
      participation: L('Increased caregiver burden', 'زيادة العبء على مقدم الرعاية'),
      goal: L('Maintain/improve passive ROM of affected joints; reduce spasticity-related functional limitation.', 'الحفاظ على/تحسين المدى السلبي للمفاصل المصابة؛ تقليل القيود الوظيفية الناتجة عن التشنج.'),
      intervention: { id: 'rom_exercise', text: L('Positioning, sustained stretching, active task practice', 'وضعيات، إطالة مستمرة، تدريب مهام نشط') },
      referral: L('Rehabilitation physician: review spasticity management options', 'طبيب التأهيل: مراجعة خيارات علاج التشنج') },
    { id: 'RSN-ROM', source: REF.rom,
      when: a => { const r = (a.rom || []).filter(x => x.result && x.result.ok && x.result.deficit >= 20); return r.length ? r.map(x => x.joint + ' ' + x.result.value + '° (deficit ' + x.result.deficit + '°)') : null; },
      impairment: L('Restricted joint range of motion', 'تقييد المدى الحركي للمفصل'),
      activity: L('ROM restriction may limit functional tasks', 'قد يحد تقييد المدى من المهام الوظيفية'),
      participation: L('Task-dependent restriction', 'تقييد حسب المهمة'),
      goal: L('Increase ROM of the restricted joint by ≥ 10° within 4 weeks (within surgical limits).', 'زيادة المدى الحركي للمفصل المقيد بـ10 درجات على الأقل خلال 4 أسابيع (ضمن الحدود الجراحية).'),
      intervention: { id: 'rom_exercise', text: L('ROM exercise (passive → active-assisted → active) within permitted range', 'تمارين المدى (سلبي ← نشط بمساعدة ← نشط) ضمن المدى المسموح') } },
    { id: 'RSN-PAIN', source: REF.nprs,
      when: a => a.nprs && a.nprs.value >= 7 ? ['NPRS ' + a.nprs.value + '/10'] : null,
      impairment: L('Severe pain', 'ألم شديد'),
      activity: L('Pain limiting activity tolerance', 'الألم يحد من تحمل النشاط'),
      participation: L('Reduced participation due to pain', 'انخفاض المشاركة بسبب الألم'),
      goal: L('Reduce pain by ≥ 2 points on NPRS within 2–4 weeks.', 'تقليل الألم نقطتين على الأقل خلال 2–4 أسابيع.'),
      intervention: { id: 'manual_therapy', text: L('Pain management per approved protocol (education, graded activity, manual therapy if indicated)', 'إدارة الألم حسب البروتوكول المعتمد (تثقيف، نشاط متدرج، علاج يدوي إذا استدعى)') } },
    { id: 'RSN-ODI', source: REF.odi,
      when: a => a.odi && a.odi.value > 40 ? ['ODI ' + a.odi.value + '%'] : null,
      impairment: L('Low back pain–related disability', 'إعاقة مرتبطة بألم أسفل الظهر'),
      activity: L('Limited lifting, sitting, walking tolerance', 'محدودية الرفع والجلوس والمشي'),
      participation: L('Restricted work/social participation', 'تقييد المشاركة في العمل والمجتمع'),
      goal: L('Reduce ODI by ≥ 10 percentage points within 6 weeks.', 'تقليل ODI بـ10 نقاط مئوية على الأقل خلال 6 أسابيع.'),
      intervention: { id: 'aerobic', text: L('Graded activity, motor control/stabilisation exercise, education', 'نشاط متدرج، تمارين التحكم الحركي/الثبات، تثقيف') } },
    { id: 'RSN-FAC', source: REF.fac,
      when: a => a.fac && a.fac.value <= 3 ? ['FAC ' + a.fac.value] : null,
      impairment: L('Dependent ambulation', 'المشي يحتاج مساعدة'),
      activity: L('Requires physical assistance or supervision to walk', 'يحتاج مساعدة جسدية أو إشرافاً للمشي'),
      participation: L('Dependent mobility at home', 'تنقل معتمد على الغير في المنزل'),
      goal: L('Improve FAC by ≥ 1 category within 4–6 weeks.', 'تحسين FAC فئة واحدة على الأقل خلال 4–6 أسابيع.'),
      intervention: { id: 'weight_bearing_gait', text: L('Assisted gait training (parallel bars → walking aid), caregiver training', 'تدريب مشي بمساعدة (متوازي ← أداة مساعدة)، تدريب مقدم الرعاية') } }
  ];
  REASON_RULES.forEach(r => { r.version = '1.0'; r.status = 'draft'; r.kind = 'reasoning'; r.author = 'AME PT dev team'; r.reviewer = null; });
  AME.REASON_RULES = REASON_RULES;

  AME.reason = function (ctx, opts) {
    const c = blankCtx(ctx); const a = c.latest; const p = c.patient;
    const mode = (opts && opts.mode) || 'demo'; const status = (opts && opts.ruleStatus) || {};
    const safety = AME.evaluateSafety(c, opts);
    const out = { problems: [], missing: [], conflicts: [], referrals: [], safety, inactiveRules: [] };

    for (const r of REASON_RULES) {
      const st = status[r.id] || r.status;
      if (!(st === 'approved' || (mode === 'demo' && st === 'draft'))) { out.inactiveRules.push(r.id); continue; }
      const findings = r.when(a);
      if (!findings) continue;
      const blocked = safety.isBlocked(r.intervention.id);
      out.problems.push({ ruleId: r.id, ruleStatus: st, supportingFindings: findings, impairment: r.impairment, activity: r.activity, participation: r.participation,
        goalDraft: r.goal, intervention: Object.assign({}, r.intervention, { blocked, blockedBy: blocked ? safety.alerts.filter(x => x.blocks.includes('ALL') || x.blocks.includes(r.intervention.id)).map(x => x.ruleId) : [] }),
        source: r.source, decision: 'pending' });
      if (r.referral) out.referrals.push({ ruleId: r.id, text: r.referral, findings });
    }

    // Missing information
    const miss = (en, ar, field) => out.missing.push({ field, text: L(en, ar) });
    if (!p.diagnoses || !p.diagnoses.length) miss('Medical diagnosis (from referring physician)', 'التشخيص الطبي (من الطبيب المحيل)', 'diagnoses');
    if (!a.nprs) miss('Pain score (NPRS)', 'درجة الألم (NPRS)', 'nprs');
    if (!p.goals || !p.goals.trim()) miss('Patient-stated goals', 'أهداف المريض كما يذكرها', 'goals');
    if (p.postoperative && !p.surgeryDate) miss('Surgery date', 'تاريخ العملية', 'surgeryDate');
    if (p.postoperative && !p.weightBearing) miss('Weight-bearing status from surgeon', 'حالة التحميل من الجراح', 'weightBearing');
    if (p.amputation && !p.prostheticClearance) miss('Medical clearance for prosthetic loading', 'الإذن الطبي لتحميل الطرف الصناعي', 'prostheticClearance');
    if (p.sciLevel && !num(p.baselineSBP)) miss('Baseline systolic BP (needed for autonomic dysreflexia screening)', 'ضغط الدم الانقباضي الأساسي (لازم لفحص خلل الانعكاس الذاتي)', 'baselineSBP');
    if (p.condition === 'sci' && !a.isncsci) miss('ISNCSCI neurological level / AIS grade', 'المستوى العصبي ودرجة AIS حسب ISNCSCI', 'isncsci');
    const hasGaitMeasure = a.tenMWT || a.sixMWT || a.tug || a.fac;
    if ((p.condition === 'stroke' || p.amputation || p.condition === 'tbi') && !hasGaitMeasure) miss('A walking/mobility measure (10MWT, TUG or FAC)', 'مقياس للمشي/الحركة (10MWT أو TUG أو FAC)', 'gait');
    if (!a.berg && !a.tug && !a.frt && num(p.fallsLast12m) >= 1) miss('Balance measure for a patient with falls history', 'مقياس توازن لمريض لديه تاريخ سقوط', 'balance');

    // Conflicting findings
    const conf = (en, ar, f) => out.conflicts.push({ text: L(en, ar), findings: f });
    if (a.fac && a.fac.value >= 4 && a.tenMWT && a.tenMWT.value < 0.4) conf('FAC ≥ 4 (independent) but gait speed < 0.4 m/s — verify both measures.', 'FAC ≥ 4 (مستقل) لكن سرعة المشي أقل من 0.4 م/ث — تحقق من القياسين.', ['FAC ' + a.fac.value, 'speed ' + a.tenMWT.value]);
    if (a.berg && a.berg.value >= 50 && num(p.fallsLast12m) >= 2) conf('High Berg score but recurrent falls — consider other causes (vision, cognition, orthostatic hypotension, medication, environment).', 'درجة بيرغ مرتفعة مع سقوط متكرر — فكر بأسباب أخرى (البصر، الإدراك، هبوط الضغط الانتصابي، الأدوية، البيئة).', ['Berg ' + a.berg.value, 'falls ' + p.fallsLast12m]);
    if (a.fac && a.fac.value === 0 && (a.tenMWT || a.sixMWT)) conf('FAC 0 (non-ambulant) but a walking test is recorded.', 'FAC = 0 (لا يمشي) مع وجود اختبار مشي مسجل.', ['FAC 0']);
    if (a.tug && a.tug.value < 10 && a.berg && a.berg.value < 30) conf('Fast TUG with very low Berg score — re-check scoring.', 'زمن TUG سريع مع درجة بيرغ منخفضة جداً — أعد التحقق من التسجيل.', ['TUG ' + a.tug.value, 'Berg ' + a.berg.value]);

    // Referrals from safety
    safety.alerts.filter(x => SEV[x.severity] >= SEV.high).forEach(x => out.referrals.push({ ruleId: x.ruleId, text: x.action, findings: x.findings }));
    return out;
  };

  /* Treatment plan: drafts require therapist approval; every intervention linked to a goal; versioned. */
  AME.createPlanDraft = function (reasoning, meta) {
    const goals = []; const interventions = [];
    reasoning.problems.forEach((p, i) => {
      const gid = 'G' + (i + 1);
      goals.push({ id: gid, text: p.goalDraft, term: 'short', fromRule: p.ruleId, baseline: p.supportingFindings.join('; ') });
      interventions.push({ id: 'I' + (i + 1), goalId: gid, activity: p.intervention.id, text: p.intervention.text, blocked: p.intervention.blocked, blockedBy: p.intervention.blockedBy, dosage: { sets: null, reps: null, minutes: null, frequency: null }, dosageApproved: false });
    });
    return { status: 'draft', version: 1, createdAt: (meta && meta.at) || new Date().toISOString(), createdBy: meta && meta.by, goals, interventions, frequency: '', reassessment: '', discharge: '', homeProgram: '', history: [] };
  };

  AME.validatePlan = function (plan) {
    const errors = [];
    const gids = new Set(plan.goals.map(g => g.id));
    if (!plan.goals.length) errors.push(L('At least one goal is required.', 'مطلوب هدف واحد على الأقل.'));
    plan.interventions.forEach(iv => {
      if (!iv.goalId || !gids.has(iv.goalId)) errors.push(L('Intervention "' + (iv.text.en || iv.text) + '" is not linked to a goal.', 'التدخل غير مرتبط بهدف.'));
      if (iv.blocked && !iv.removed) errors.push(L('Plan contains a safety-blocked intervention: ' + iv.activity, 'الخطة تحتوي تدخلاً محظوراً لأسباب السلامة: ' + iv.activity));
    });
    plan.goals.forEach(g => { const t = typeof g.text === 'string' ? g.text : (g.text.en || ''); if (!/\d/.test(t)) errors.push(L('Goal "' + t.slice(0, 40) + '" lacks a measurable number/timeframe (SMART).', 'الهدف يفتقر إلى رقم/إطار زمني قابل للقياس (SMART).')); });
    return { ok: errors.length === 0, errors };
  };

  AME.approvePlan = function (plan, user, at) {
    if (!user || !['therapist', 'admin'].includes(user.role)) return { ok: false, error: L('Only a physiotherapist can approve a plan.', 'فقط أخصائي العلاج الطبيعي يمكنه اعتماد الخطة.') };
    const v = AME.validatePlan(plan);
    if (!v.ok) return { ok: false, error: v.errors[0], errors: v.errors };
    const snapshot = JSON.parse(JSON.stringify(Object.assign({}, plan, { history: undefined })));
    const next = Object.assign({}, plan, { status: 'approved', approvedBy: user.username, approvedAt: at || new Date().toISOString(), history: (plan.history || []).concat([snapshot]) });
    return { ok: true, plan: next };
  };

  AME.revisePlan = function (plan, user, at) {
    const snapshot = JSON.parse(JSON.stringify(Object.assign({}, plan, { history: undefined })));
    return Object.assign({}, plan, { status: 'draft', version: (plan.version || 1) + 1, revisedBy: user && user.username, revisedAt: at || new Date().toISOString(), approvedBy: null, approvedAt: null, history: (plan.history || []).concat([snapshot]) });
  };

  /* SOAP note from recorded data only — never invents observations. */
  AME.buildSOAP = function (session, lang) {
    const tx = o => (o && typeof o === 'object' && ('en' in o)) ? o[lang] : (o || '');
    const nr = lang === 'ar' ? 'غير مسجل' : 'not recorded';
    const S_ = [session.subjective || nr, (lang === 'ar' ? 'الألم قبل/بعد: ' : 'Pain before/after: ') + (session.painBefore ?? nr) + ' / ' + (session.painAfter ?? nr)].join('\n');
    const v = session.vitals || {};
    const vit = ['hr', 'sbp', 'dbp', 'spo2', 'rr'].filter(k => num(v[k]) !== null).map(k => k.toUpperCase() + ' ' + v[k]).join(', ');
    const O_ = [(lang === 'ar' ? 'العلامات الحيوية: ' : 'Vitals: ') + (vit || nr),
      (lang === 'ar' ? 'التمارين: ' : 'Exercises: ') + ((session.exercises || []).map(e => tx(e.name) + (e.sets ? ' ' + e.sets + '×' + (e.reps || '?') : '')).join('; ') || nr),
      (lang === 'ar' ? 'ملاحظات المعالج: ' : 'Therapist observations: ') + (session.observations || nr),
      (lang === 'ar' ? 'أحداث سلبية: ' : 'Adverse events: ') + (session.adverseEvents || (lang === 'ar' ? 'لم يُسجل أي حدث' : 'none recorded'))].join('\n');
    const A_ = (lang === 'ar' ? 'استجابة المريض: ' : 'Patient response: ') + (session.response || nr);
    const P_ = [(lang === 'ar' ? 'تعليمات منزلية: ' : 'Home instructions: ') + (session.homeInstructions || nr), (lang === 'ar' ? 'الجلسة القادمة: ' : 'Next session: ') + (session.nextPlan || nr)].join('\n');
    return { S: S_, O: O_, A: A_, P: P_, text: 'S: ' + S_ + '\n\nO: ' + O_ + '\n\nA: ' + A_ + '\n\nP: ' + P_ };
  };

  /* Manual goniometry from 3 image points (vertex = B). Returns degrees 0..180. */
  AME.angleFromPoints = function (A, B, C) {
    const v1 = [A.x - B.x, A.y - B.y], v2 = [C.x - B.x, C.y - B.y];
    const m1 = Math.hypot(v1[0], v1[1]), m2 = Math.hypot(v2[0], v2[1]);
    if (m1 === 0 || m2 === 0) return null;
    let cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (m1 * m2); cos = Math.max(-1, Math.min(1, cos));
    return round(Math.acos(cos) * 180 / Math.PI, 1);
  };

  /* ------------------------------------------------------------------ */
  /* Permissions                                                         */
  /* ------------------------------------------------------------------ */
  AME.ROLES = {
    admin: ['patients.read', 'patients.write', 'assess.write', 'plan.approve', 'session.write', 'reports', 'inventory.write', 'users.manage', 'rules.approve', 'audit.read', 'backup', 'stats', 'alerts.escalate'],
    therapist: ['patients.read', 'patients.write', 'assess.write', 'plan.approve', 'session.write', 'reports', 'inventory.read', 'stats', 'alerts.escalate'],
    assistant: ['patients.read', 'session.write', 'inventory.read', 'alerts.escalate'],
    manager: ['stats', 'inventory.read', 'inventory.write', 'audit.read']
  };
  AME.can = (user, perm) => !!(user && AME.ROLES[user.role] && (AME.ROLES[user.role].includes(perm) || (perm === 'inventory.read' && AME.ROLES[user.role].includes('inventory.write'))));

  /* ------------------------------------------------------------------ */
  /* Crypto: PBKDF2 key wrapping + AES-GCM data encryption               */
  /* ------------------------------------------------------------------ */
  const subtle = () => (root.crypto || (typeof globalThis !== 'undefined' && globalThis.crypto)).subtle;
  const rnd = n => { const a = new Uint8Array(n); (root.crypto || globalThis.crypto).getRandomValues(a); return a; };
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  const enc = new TextEncoder(), dec = new TextDecoder();
  const ITER = 150000;
  AME.crypto = {
    ITER,
    async kekFromPin(pin, saltB64) {
      const base = await subtle().importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveKey']);
      return subtle().deriveKey({ name: 'PBKDF2', salt: unb64(saltB64), iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    },
    newSalt: () => b64(rnd(16)),
    async newDataKey() { return subtle().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']); },
    async wrap(dataKey, kek) { const raw = new Uint8Array(await subtle().exportKey('raw', dataKey)); const iv = rnd(12); const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, kek, raw)); return { iv: b64(iv), ct: b64(ct) }; },
    async unwrap(w, kek) { const raw = await subtle().decrypt({ name: 'AES-GCM', iv: unb64(w.iv) }, kek, unb64(w.ct)); return subtle().importKey('raw', raw, { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']); },
    async encryptJSON(obj, key) { const iv = rnd(12); const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)))); return { v: 1, iv: b64(iv), ct: b64(ct) }; },
    async decryptJSON(blob, key) { const pt = await subtle().decrypt({ name: 'AES-GCM', iv: unb64(blob.iv) }, key, unb64(blob.ct)); return JSON.parse(dec.decode(pt)); }
  };

  /* Anonymised export: strips identifiers. */
  AME.anonymise = function (patients) {
    return (patients || []).map((p, i) => ({ id: 'P' + String(i + 1).padStart(4, '0'), ageBand: p.age ? (Math.floor(p.age / 10) * 10) + '-' + (Math.floor(p.age / 10) * 10 + 9) : '', sex: p.sex || '', condition: p.condition || '', injuryType: p.injuryType || '', status: p.status || '' }));
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AME; else root.AME = AME;
})(typeof window !== 'undefined' ? window : globalThis);
