/* AME PT — configurable clinical knowledge content (educational drafts, status: draft).
 * Source for test descriptions: Magee & Manske, Orthopedic Physical Assessment 7e; Cook & Hegedus,
 * Orthopedic Physical Examination Tests 2e. Diagnostic accuracy is intentionally NOT pre-filled:
 * it must be entered from an approved source by the knowledge administrator.
 */
(function (root) {
  'use strict';
  const AME = root.AME || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const L = AME.L;
  const SRC = 'Magee & Manske, Orthopedic Physical Assessment, 7th ed. (2021)';

  const REGIONS = {
    shoulder: L('Shoulder', 'الكتف'), elbow: L('Elbow', 'المرفق'), wrist_hand: L('Wrist & hand', 'الرسغ واليد'),
    cervical: L('Cervical spine', 'العمود الفقري العنقي'), thoracic: L('Thoracic spine', 'العمود الفقري الصدري'), lumbar: L('Lumbar spine', 'العمود الفقري القطني'),
    si: L('Sacroiliac region', 'المنطقة العجزية الحرقفية'), hip: L('Hip', 'الورك'), knee: L('Knee', 'الركبة'), ankle_foot: L('Ankle & foot', 'الكاحل والقدم'),
    nerves: L('Peripheral nerves', 'الأعصاب الطرفية'), neuro: L('Neurological examination', 'الفحص العصبي')
  };

  const T = (id, region, name, purpose, procedure, positive, structures, complementary) =>
    ({ id, region, name, purpose, procedure, positive, structures, complementary: complementary || [], accuracy: null, source: SRC, status: 'draft', version: '1.0',
       caution: L('A positive test is not definitive proof of a diagnosis; interpret with history and other findings.', 'الاختبار الإيجابي ليس دليلاً قاطعاً على التشخيص؛ فسّره مع التاريخ المرضي والنتائج الأخرى.') });

  const SPECIAL_TESTS = [
    T('neer', 'shoulder', L('Neer test', 'اختبار نير'), L('Subacromial pain / impingement', 'ألم/انحشار تحت الأخرم'),
      L('Patient sitting. Examiner stabilises scapula and passively elevates the internally rotated arm in the scapular plane.', 'المريض جالس. يثبت الفاحص لوح الكتف ويرفع الذراع المدوَّرة للداخل سلبياً في مستوى لوح الكتف.'),
      L('Reproduction of anterolateral shoulder pain', 'ظهور ألم في الجهة الأمامية الجانبية للكتف'), L('Supraspinatus tendon, subacromial bursa', 'وتر فوق الشوكة، الجراب تحت الأخرم'), ['hawkins', 'empty_can']),
    T('hawkins', 'shoulder', L('Hawkins–Kennedy test', 'اختبار هوكنز-كينيدي'), L('Subacromial pain / impingement', 'ألم/انحشار تحت الأخرم'),
      L('Shoulder and elbow flexed to 90°; examiner passively internally rotates the shoulder.', 'الكتف والمرفق مثنيان 90°؛ يدوّر الفاحص الكتف للداخل سلبياً.'),
      L('Shoulder pain during internal rotation', 'ألم في الكتف أثناء التدوير الداخلي'), L('Supraspinatus, coracoacromial arch', 'فوق الشوكة، القوس الغرابي الأخرمي'), ['neer']),
    T('empty_can', 'shoulder', L('Empty Can (Jobe) test', 'اختبار العلبة الفارغة (جوب)'), L('Supraspinatus pathology', 'إصابة العضلة فوق الشوكة'),
      L('Arm at 90° in scapular plane, full internal rotation (thumb down); patient resists downward pressure.', 'الذراع 90° في مستوى لوح الكتف مع تدوير داخلي كامل (الإبهام للأسفل)؛ يقاوم المريض ضغطاً للأسفل.'),
      L('Pain and/or weakness compared with other side', 'ألم و/أو ضعف مقارنة بالجهة الأخرى'), L('Supraspinatus', 'فوق الشوكة'), ['drop_arm']),
    T('drop_arm', 'shoulder', L('Drop Arm test', 'اختبار سقوط الذراع'), L('Full-thickness rotator cuff tear', 'تمزق كامل في الكفة المدورة'),
      L('Examiner abducts the arm to ~90°; patient slowly lowers it.', 'يُبعد الفاحص الذراع حتى ~90°؛ ينزلها المريض ببطء.'),
      L('Unable to lower arm smoothly / arm drops', 'عدم القدرة على إنزال الذراع بسلاسة / سقوطها'), L('Rotator cuff (supraspinatus)', 'الكفة المدورة (فوق الشوكة)'), ['empty_can']),
    T('speed', 'shoulder', L('Speed test', 'اختبار سبيد'), L('Long head of biceps / SLAP pathology', 'إصابة الرأس الطويل للعضلة ثنائية الرؤوس / SLAP'),
      L('Shoulder flexed forward against resistance with elbow extended and forearm supinated.', 'ثني الكتف للأمام ضد مقاومة مع بسط المرفق وتوجيه الساعد للأعلى.'),
      L('Pain in the bicipital groove', 'ألم في الأخدود ذي الرأسين'), L('Biceps long head tendon', 'وتر الرأس الطويل للعضلة ذات الرأسين'), ['yergason']),
    T('yergason', 'shoulder', L('Yergason test', 'اختبار يرغاسون'), L('Biceps tendon / transverse humeral ligament', 'وتر ذات الرأسين / الرباط العضدي المستعرض'),
      L('Elbow flexed 90°, forearm pronated; patient supinates and externally rotates against resistance.', 'المرفق مثني 90° والساعد مكبوب؛ يقوم المريض بالبسط والتدوير الخارجي ضد مقاومة.'),
      L('Pain in bicipital groove or tendon subluxation', 'ألم في الأخدود أو انزلاق الوتر'), L('Biceps long head, transverse ligament', 'الرأس الطويل، الرباط المستعرض'), ['speed']),
    T('phalen', 'wrist_hand', L('Phalen test', 'اختبار فالن'), L('Carpal tunnel syndrome', 'متلازمة النفق الرسغي'),
      L('Maximal wrist flexion held for up to 60 s.', 'ثني الرسغ الأقصى لمدة تصل إلى 60 ثانية.'),
      L('Tingling/numbness in median nerve distribution', 'تنميل/خدر في منطقة العصب المتوسط'), L('Median nerve', 'العصب المتوسط'), ['tinel']),
    T('tinel', 'nerves', L('Tinel sign', 'علامة تينل'), L('Nerve irritation / regeneration', 'تهيج العصب / تجدده'),
      L('Tap lightly over the nerve (e.g., median at carpal tunnel, ulnar at cubital tunnel).', 'النقر الخفيف فوق مسار العصب (مثل المتوسط عند النفق الرسغي أو الزندي عند المرفق).'),
      L('Tingling in the nerve distribution', 'تنميل في منطقة توزيع العصب'), L('Peripheral nerve', 'عصب طرفي'), ['phalen']),
    T('finkelstein', 'wrist_hand', L('Finkelstein test', 'اختبار فينكلستين'), L('De Quervain tenosynovitis', 'التهاب غمد الوتر (دي كيرفان)'),
      L('Patient makes a fist over the thumb; examiner ulnarly deviates the wrist.', 'يقبض المريض على إبهامه؛ يميل الفاحص الرسغ نحو الزند.'),
      L('Pain over the radial styloid / first dorsal compartment', 'ألم فوق الناتئ الإبري الكعبري / الحجرة الظهرية الأولى'), L('APL and EPB tendons', 'وترا APL وEPB')),
    T('spurling', 'cervical', L('Spurling test', 'اختبار سبيرلنغ'), L('Cervical radiculopathy', 'اعتلال الجذور العنقية'),
      L('Neck extended and side-flexed/rotated toward the symptomatic side; gentle axial compression applied.', 'بسط الرقبة مع ميلها/تدويرها نحو الجهة المصابة؛ ضغط محوري لطيف.'),
      L('Reproduction of radiating arm symptoms', 'ظهور الأعراض المنتشرة في الذراع'), L('Cervical nerve roots', 'الجذور العصبية العنقية')),
    T('slr', 'lumbar', L('Straight Leg Raise', 'اختبار رفع الساق المستقيمة'), L('Lumbosacral nerve root tension', 'شد الجذور العصبية القطنية العجزية'),
      L('Supine; examiner passively raises the straight leg until symptoms or end range.', 'المريض مستلقٍ؛ يرفع الفاحص الساق المستقيمة سلبياً حتى ظهور الأعراض أو نهاية المدى.'),
      L('Reproduction of radiating leg symptoms (typically 30–70°)', 'ظهور الأعراض المنتشرة في الساق (عادة بين 30–70°)'), L('L4–S1 nerve roots, sciatic nerve', 'جذور L4–S1، العصب الوركي'), ['slump']),
    T('slump', 'lumbar', L('Slump test', 'اختبار الانحناء (سلامب)'), L('Neural tension / neurodynamics', 'شد الأنسجة العصبية'),
      L('Sitting: thoracolumbar flexion, neck flexion, knee extension, ankle dorsiflexion sequentially; neck flexion released.', 'جلوس: ثني الجذع ثم الرقبة ثم بسط الركبة ثم ثني الكاحل للأعلى بالتتابع؛ ثم تحرير ثني الرقبة.'),
      L('Symptoms reproduced and eased by releasing neck flexion', 'ظهور الأعراض وتخفيفها عند تحرير ثني الرقبة'), L('Neuromeningeal structures', 'البنى العصبية والسحائية'), ['slr']),
    T('faber', 'hip', L('FABER (Patrick) test', 'اختبار فابر (باتريك)'), L('Hip joint or sacroiliac pain', 'ألم مفصل الورك أو العجزي الحرقفي'),
      L('Supine; hip flexed, abducted and externally rotated (figure-4); gentle overpressure to knee.', 'استلقاء؛ ثني الورك وإبعاده وتدويره للخارج (وضعية 4)؛ ضغط لطيف على الركبة.'),
      L('Groin pain (hip) or posterior pelvic pain (SI)', 'ألم في الأربية (الورك) أو خلف الحوض (العجزي الحرقفي)'), L('Hip joint, SI joint', 'مفصل الورك، المفصل العجزي الحرقفي'), ['fadir']),
    T('fadir', 'hip', L('FADIR test', 'اختبار فادير'), L('Femoroacetabular impingement / labral pathology', 'انحشار الفخذ الحُقّي / إصابة الشفا'),
      L('Supine; hip flexed to 90°, adducted and internally rotated.', 'استلقاء؛ ثني الورك 90° مع تقريبه وتدويره للداخل.'),
      L('Reproduction of anterior hip/groin pain', 'ظهور ألم أمامي في الورك/الأربية'), L('Acetabular labrum, femoral head-neck', 'الشفا الحقي، رأس وعنق الفخذ'), ['faber']),
    T('trendelenburg', 'hip', L('Trendelenburg test', 'اختبار ترندلنبرغ'), L('Hip abductor weakness', 'ضعف عضلات تبعيد الورك'),
      L('Patient stands on one leg for ~30 s; examiner observes pelvis.', 'يقف المريض على ساق واحدة نحو 30 ثانية؛ يلاحظ الفاحص الحوض.'),
      L('Pelvis drops on the non-stance side', 'هبوط الحوض في الجهة غير الحاملة'), L('Gluteus medius / minimus, superior gluteal nerve', 'الألوية الوسطى/الصغرى، العصب الألوي العلوي')),
    T('lachman', 'knee', L('Lachman test', 'اختبار لاكمان'), L('ACL integrity', 'سلامة الرباط الصليبي الأمامي'),
      L('Knee at 20–30° flexion; femur stabilised; tibia translated anteriorly.', 'الركبة مثنية 20–30°؛ تثبيت الفخذ؛ سحب الظنبوب للأمام.'),
      L('Increased anterior translation and/or soft end-feel vs other side', 'زيادة الانزلاق الأمامي و/أو إحساس نهائي لين مقارنة بالجهة الأخرى'), L('Anterior cruciate ligament', 'الرباط الصليبي الأمامي'), ['ant_drawer']),
    T('ant_drawer', 'knee', L('Anterior Drawer test', 'اختبار الدرج الأمامي'), L('ACL integrity', 'سلامة الرباط الصليبي الأمامي'),
      L('Supine, knee 90°, foot stabilised; tibia pulled anteriorly.', 'استلقاء، الركبة 90°، تثبيت القدم؛ سحب الظنبوب للأمام.'),
      L('Excessive anterior translation vs other side', 'انزلاق أمامي زائد مقارنة بالجهة الأخرى'), L('ACL', 'الرباط الصليبي الأمامي'), ['lachman']),
    T('post_drawer', 'knee', L('Posterior Drawer test', 'اختبار الدرج الخلفي'), L('PCL integrity', 'سلامة الرباط الصليبي الخلفي'),
      L('Supine, knee 90°, foot stabilised; tibia pushed posteriorly.', 'استلقاء، الركبة 90°، تثبيت القدم؛ دفع الظنبوب للخلف.'),
      L('Excessive posterior translation', 'انزلاق خلفي زائد'), L('Posterior cruciate ligament', 'الرباط الصليبي الخلفي')),
    T('mcmurray', 'knee', L('McMurray test', 'اختبار ماكموري'), L('Meniscal tear', 'تمزق الغضروف الهلالي'),
      L('From full knee flexion, tibia rotated and knee extended with varus/valgus stress.', 'من الثني الكامل للركبة، تدوير الظنبوب وبسط الركبة مع ضغط للداخل/للخارج.'),
      L('Painful click/clunk along joint line', 'طقطقة مؤلمة على خط المفصل'), L('Medial / lateral meniscus', 'الغضروف الهلالي الإنسي/الوحشي'), ['thessaly']),
    T('thessaly', 'knee', L('Thessaly test', 'اختبار ثيسالي'), L('Meniscal tear', 'تمزق الغضروف الهلالي'),
      L('Single-leg stance at 20° knee flexion with hands supported; patient rotates body three times each way.', 'الوقوف على ساق واحدة مع ثني الركبة 20° وسند اليدين؛ يدور المريض جسمه 3 مرات في كل اتجاه.'),
      L('Joint-line pain or locking/catching', 'ألم في خط المفصل أو انغلاق/علوق'), L('Menisci', 'الغضاريف الهلالية'), ['mcmurray']),
    T('varus', 'knee', L('Varus stress test', 'اختبار الإجهاد الأروح (فاروس)'), L('LCL integrity', 'سلامة الرباط الجانبي الوحشي'),
      L('Varus force applied at 0° and 30° knee flexion.', 'تطبيق قوة أروح عند 0° و30° ثني للركبة.'),
      L('Excess lateral gapping / pain', 'انفتاح جانبي زائد / ألم'), L('Lateral collateral ligament, posterolateral corner', 'الرباط الجانبي الوحشي، الزاوية الخلفية الوحشية')),
    T('valgus', 'knee', L('Valgus stress test', 'اختبار الإجهاد الأفحج (فالغس)'), L('MCL integrity', 'سلامة الرباط الجانبي الإنسي'),
      L('Valgus force applied at 0° and 30° knee flexion.', 'تطبيق قوة أفحج عند 0° و30° ثني للركبة.'),
      L('Excess medial gapping / pain', 'انفتاح إنسي زائد / ألم'), L('Medial collateral ligament', 'الرباط الجانبي الإنسي')),
    T('thompson', 'ankle_foot', L('Thompson test', 'اختبار طومسون'), L('Achilles tendon rupture', 'تمزق وتر العرقوب (أخيل)'),
      L('Prone, feet over table edge; examiner squeezes calf.', 'انبطاح مع القدمين خارج حافة السرير؛ يضغط الفاحص على بطة الساق.'),
      L('Absent plantarflexion', 'غياب ثني القدم للأسفل'), L('Achilles tendon', 'وتر العرقوب')),
    T('talar_tilt', 'ankle_foot', L('Talar Tilt test', 'اختبار ميل الكاحل'), L('CFL / lateral ankle ligament integrity', 'سلامة الرباط العقبي الشظوي / أربطة الكاحل الوحشية'),
      L('Ankle in neutral; calcaneus/talus tilted into inversion.', 'الكاحل في الوضع المحايد؛ إمالة العقب/الكاحل نحو الانقلاب الداخلي.'),
      L('Excess tilt vs other side or pain', 'ميل زائد مقارنة بالجهة الأخرى أو ألم'), L('Calcaneofibular ligament', 'الرباط العقبي الشظوي'))
  ];

  const EX = (id, region, type, name, objective, phase, equipment, instructions, stop, contraind) =>
    ({ id, region, type, name, objective, phase, equipment, instructions, stop, contraindications: contraind || L('Per patient-specific precautions and surgical restrictions.', 'حسب الاحتياطات الخاصة بالمريض والقيود الجراحية.'),
       dosage: { sets: null, reps: null, holdSec: null, restSec: null }, progression: L('Progress when performed with correct form and pain ≤ agreed limit for 2 sessions.', 'التقدم عند الأداء الصحيح مع ألم ضمن الحد المتفق عليه لجلستين.'),
       regression: L('Reduce range, load or support level if form deteriorates or symptoms increase.', 'قلّل المدى أو الحمل أو زد السند إذا ساء الأداء أو زادت الأعراض.'), status: 'draft', version: '1.0' });
  const STOP = L('Stop if chest pain, dizziness, new severe pain, unusual shortness of breath, or any safety alert.', 'توقف عند ألم الصدر، الدوخة، ألم شديد جديد، ضيق تنفس غير معتاد، أو أي تنبيه سلامة.');

  const EXERCISES = [
    EX('ankle_pumps', 'ankle_foot', 'arom', L('Ankle pumps', 'ضخ الكاحل'), L('Circulation, ankle ROM', 'الدورة الدموية، مدى الكاحل'), 'early', L('None', 'لا شيء'), L('Lying or sitting, move the foot up and down slowly through full range.', 'مستلقياً أو جالساً، حرّك القدم للأعلى والأسفل ببطء خلال المدى الكامل.'), STOP),
    EX('quad_sets', 'knee', 'isometric', L('Quadriceps setting', 'شد العضلة الرباعية'), L('Quadriceps activation', 'تفعيل العضلة الرباعية'), 'early', L('Towel roll', 'منشفة ملفوفة'), L('Push back of knee into towel, tighten thigh, hold, relax.', 'اضغط خلف الركبة على المنشفة، شد الفخذ، اثبت، ثم استرخِ.'), STOP),
    EX('slr_ex', 'hip', 'isotonic', L('Straight leg raise', 'رفع الساق مستقيمة'), L('Hip flexor / quadriceps strength', 'قوة ثاني الورك والرباعية'), 'early', L('None', 'لا شيء'), L('Lying, tighten thigh and lift straight leg to height of other bent knee, lower slowly.', 'مستلقياً، شد الفخذ وارفع الساق المستقيمة لارتفاع الركبة الأخرى المثنية، ثم أنزلها ببطء.'), STOP),
    EX('heel_slides', 'knee', 'aarom', L('Heel slides', 'سحب الكعب'), L('Knee flexion ROM', 'مدى ثني الركبة'), 'early', L('Sliding board / towel', 'لوح انزلاق / منشفة'), L('Slide heel toward buttock within permitted range, return slowly.', 'اسحب الكعب نحو المقعدة ضمن المدى المسموح ثم أعده ببطء.'), STOP),
    EX('sit_to_stand', 'hip', 'functional', L('Sit to stand', 'الوقوف من الجلوس'), L('Lower-limb functional strength, transfers', 'القوة الوظيفية للطرف السفلي، الانتقال'), 'intermediate', L('Chair with armrests', 'كرسي بمسندين'), L('Feet back, lean forward, stand up fully, sit down with control.', 'القدمان للخلف، مِل للأمام، قف بالكامل، ثم اجلس بتحكم.'), STOP),
    EX('bridging', 'hip', 'isotonic', L('Bridging', 'رفع الحوض (الجسر)'), L('Gluteal and trunk control', 'تحكم الألوية والجذع'), 'intermediate', L('Mat', 'فرشة'), L('Lying, knees bent, lift hips to a straight line, lower slowly.', 'مستلقياً والركبتان مثنيتان، ارفع الحوض لخط مستقيم ثم أنزله ببطء.'), STOP),
    EX('side_hip_abd', 'hip', 'isotonic', L('Side-lying hip abduction', 'تبعيد الورك مستلقياً على الجانب'), L('Hip abductor strength', 'قوة مبعدات الورك'), 'intermediate', L('Optional ankle weight', 'ثقل كاحل (اختياري)'), L('Lying on side, lift top leg slightly behind midline, lower slowly.', 'على الجانب، ارفع الساق العلوية خلف خط المنتصف قليلاً ثم أنزلها ببطء.'), STOP),
    EX('step_ups', 'knee', 'cKC', L('Step-ups', 'صعود الدرجة'), L('Functional strength, stair preparation', 'قوة وظيفية، تحضير للدرج'), 'advanced', L('Step, rail', 'درجة، درابزين'), L('Step up with affected leg leading, control knee alignment, step down.', 'اصعد بالساق المصابة أولاً مع ضبط محاذاة الركبة ثم انزل.'), STOP),
    EX('weight_shift', 'hip', 'balance', L('Weight shifting in standing', 'نقل الوزن وقوفاً'), L('Standing balance, prosthetic/limb loading', 'توازن الوقوف، تحميل الطرف/الطرف الصناعي'), 'intermediate', L('Parallel bars', 'متوازي'), L('In parallel bars, shift weight side to side and forward/back within allowed loading.', 'داخل المتوازي، انقل الوزن جانبياً وأماماً/خلفاً ضمن التحميل المسموح.'), STOP),
    EX('tandem_stance', 'ankle_foot', 'balance', L('Tandem stance', 'الوقوف الترادفي'), L('Static balance', 'التوازن الثابت'), 'advanced', L('Wall / support nearby', 'جدار / سند قريب'), L('Stand heel-to-toe near support, hold, swap feet. Supervision required if fall risk.', 'قف الكعب أمام الأصابع قرب سند، اثبت، ثم بدّل القدمين. يتطلب إشرافاً إذا وُجد خطر سقوط.'), STOP),
    EX('pendulum', 'shoulder', 'prom', L('Pendulum exercise', 'تمرين البندول'), L('Early shoulder mobility', 'تحريك مبكر للكتف'), 'early', L('Table', 'طاولة'), L('Lean on table, let arm hang and move in small circles using body sway.', 'استند على طاولة، اترك الذراع متدلية وحركها بدوائر صغيرة بتمايل الجسم.'), STOP),
    EX('scap_retraction', 'shoulder', 'motor_control', L('Scapular retraction', 'تقريب لوحي الكتف'), L('Scapular control', 'التحكم بلوح الكتف'), 'early', L('None', 'لا شيء'), L('Sit tall, squeeze shoulder blades gently back and down, hold, relax.', 'اجلس باستقامة، اضغط لوحي الكتف للخلف والأسفل بلطف، اثبت ثم استرخِ.'), STOP),
    EX('chin_tuck', 'cervical', 'motor_control', L('Chin tucks', 'سحب الذقن'), L('Deep neck flexor control', 'التحكم بالعضلات العميقة الثانية للرقبة'), 'early', L('None', 'لا شيء'), L('Gently draw chin back keeping eyes level, hold, relax.', 'اسحب الذقن للخلف بلطف مع إبقاء العينين مستويتين، اثبت ثم استرخِ.'), STOP),
    EX('diaphragmatic', 'thoracic', 'respiratory', L('Diaphragmatic breathing', 'التنفس الحجابي'), L('Breathing pattern, dyspnoea control', 'نمط التنفس، التحكم بضيق التنفس'), 'early', L('None', 'لا شيء'), L('Hand on abdomen, breathe in through nose letting abdomen rise, breathe out slowly.', 'ضع اليد على البطن، استنشق من الأنف ليرتفع البطن، ثم ازفر ببطء.'), STOP),
    EX('residual_limb_ext', 'hip', 'isotonic', L('Prone hip extension (residual limb)', 'بسط الورك منبطحاً (الطرف المتبقي)'), L('Hip extensor strength, contracture prevention', 'قوة باسطات الورك، منع التقلص'), 'early', L('Mat, towel roll', 'فرشة، منشفة'), L('Prone, lift residual limb toward ceiling keeping pelvis down, lower slowly.', 'منبطحاً، ارفع الطرف المتبقي للأعلى مع إبقاء الحوض على الأرض، ثم أنزله ببطء.'), STOP),
    EX('trunk_sitting', 'thoracic', 'motor_control', L('Sitting trunk control reaches', 'الوصول جالساً للتحكم بالجذع'), L('Sitting balance, trunk control', 'توازن الجلوس، التحكم بالجذع'), 'early', L('Plinth', 'سرير علاج'), L('Sit supported feet flat, reach forward/sideways beyond arm length, return to midline.', 'اجلس والقدمان مسطحتان، مُدّ يدك للأمام/للجانب أبعد من طول الذراع ثم عد للمنتصف.'), STOP)
  ];
  const EX_TYPES = { prom: L('Passive ROM', 'مدى حركي سلبي'), aarom: L('Active-assisted ROM', 'مدى نشط بمساعدة'), arom: L('Active ROM', 'مدى نشط'), isometric: L('Isometric', 'متساوي القياس'), isotonic: L('Isotonic', 'متساوي التوتر'), functional: L('Functional strengthening', 'تقوية وظيفية'), balance: L('Balance', 'توازن'), motor_control: L('Motor control', 'تحكم حركي'), cKC: L('Closed kinetic chain', 'سلسلة حركية مغلقة'), respiratory: L('Respiratory', 'تنفسي') };
  const PHASES = { early: L('Early', 'مبكرة'), intermediate: L('Intermediate', 'متوسطة'), advanced: L('Advanced', 'متقدمة') };

  const TECHNIQUES = [
    { id: 'maitland', name: L('Maitland joint mobilisation', 'تحريك المفاصل بطريقة ميتلاند'), evidence: L('Moderate for some spinal/peripheral pain conditions; variable by condition', 'متوسط لبعض حالات الألم الفقري/الطرفي؛ يختلف حسب الحالة'), competency: L('Postgraduate training recommended for high-grade techniques', 'يوصى بتدريب متقدم للدرجات العالية') },
    { id: 'mulligan', name: L('Mulligan mobilisation with movement', 'تحريك مع الحركة (موليغان)'), evidence: L('Low–moderate; condition-specific', 'منخفض–متوسط؛ حسب الحالة'), competency: L('Certified course recommended', 'يوصى بدورة معتمدة') },
    { id: 'mdt', name: L('McKenzie / MDT', 'طريقة ماكنزي (MDT)'), evidence: L('Moderate for classification-based LBP care', 'متوسط لآلام أسفل الظهر حسب التصنيف'), competency: L('MDT credentialing recommended', 'يوصى بشهادة MDT') },
    { id: 'pnf', name: L('PNF', 'التسهيل العصبي العضلي (PNF)'), evidence: L('Low–moderate; flexibility and neuro rehab', 'منخفض–متوسط؛ للمرونة والتأهيل العصبي'), competency: L('Trained clinician', 'معالج مدرَّب') },
    { id: 'bobath', name: L('Bobath / NDT', 'بوباث (NDT)'), evidence: L('Not superior to other approaches in stroke reviews', 'لم يثبت تفوقه على الطرق الأخرى في مراجعات السكتة'), competency: L('Trained clinician', 'معالج مدرَّب') },
    { id: 'task', name: L('Task-oriented / repetitive task training', 'التدريب الموجه للمهمة / المتكرر'), evidence: L('Supported for stroke functional recovery', 'مدعوم لاستعادة الوظيفة بعد السكتة'), competency: L('Physiotherapist', 'أخصائي علاج طبيعي') },
    { id: 'neural', name: L('Neural mobilisation', 'تحريك الأعصاب'), evidence: L('Low–moderate; condition-specific', 'منخفض–متوسط؛ حسب الحالة'), competency: L('Trained clinician', 'معالج مدرَّب') },
    { id: 'hvla', name: L('High-velocity thrust manipulation', 'التقويم بالدفع عالي السرعة'), evidence: L('Condition-specific; requires risk screening (e.g., cervical arterial)', 'حسب الحالة؛ يتطلب فحص المخاطر (مثل الشرايين العنقية)'), competency: L('HIGH-RISK: advanced certified training and screening required', 'عالي الخطورة: يتطلب تدريباً متقدماً معتمداً وفحصاً مسبقاً'), highRisk: true }
  ];

  const ACADEMY = {
    cases: [
      { id: 'c1', title: L('Case 1 — Left hemiparesis after stroke (synthetic)', 'الحالة 1 — شلل نصفي أيسر بعد سكتة (افتراضية)'), text: L('62-year-old, 5 weeks after right MCA stroke. Berg 38/56, gait speed 0.35 m/s, FAC 2, MAS elbow flexors 1+. Goal: walk to the bathroom.', 'عمره 62 سنة، بعد 5 أسابيع من سكتة في الشريان الدماغي الأوسط الأيمن. بيرغ 38/56، سرعة المشي 0.35 م/ث، FAC 2، MAS لثانيات المرفق 1+. الهدف: المشي إلى الحمام.'), question: L('Which problems would the reasoning engine list, and which goal is SMART?', 'ما المشكلات التي سيستخرجها محرك الاستدلال، وأي هدف يتوافق مع معايير SMART؟') },
      { id: 'c2', title: L('Case 2 — Bilateral transtibial amputation (synthetic)', 'الحالة 2 — بتر ثنائي تحت الركبة (افتراضية)'), text: L('28-year-old, blast injury 3 months ago. Residual limbs healed, mild knee flexion contracture R 10°. No physician clearance documented yet.', 'عمره 28 سنة، إصابة انفجار قبل 3 أشهر. الطرفان المتبقيان ملتئمان، تقلص بسيط في ثني الركبة اليمنى 10°. لم يُوثق إذن الطبيب بعد.'), question: L('Why should prosthetic gait training be blocked, and what can you do safely now?', 'لماذا يجب حظر تدريب المشي بالطرف الصناعي، وما الذي يمكن فعله بأمان الآن؟') },
      { id: 'c3', title: L('Case 3 — T4 complete SCI (synthetic)', 'الحالة 3 — إصابة حبل شوكي كاملة عند T4 (افتراضية)'), text: L('34-year-old, T4 AIS A. During standing frame session reports pounding headache; BP 168/96 (baseline 105/65).', 'عمره 34 سنة، T4 AIS A. أثناء جلسة إطار الوقوف يشكو صداعاً نابضاً؛ الضغط 168/96 (الأساسي 105/65).'), question: L('What is the immediate action?', 'ما الإجراء الفوري؟') }
    ],
    mcq: [
      { q: L('Maximum total score of the Berg Balance Scale?', 'ما أعلى مجموع لمقياس بيرغ للتوازن؟'), options: ['42', '56', '64', '100'], answer: 1, why: L('14 items × 4 points = 56.', '14 بنداً × 4 نقاط = 56.') },
      { q: L('Lachman test is performed with the knee at:', 'يُجرى اختبار لاكمان والركبة بزاوية:'), options: ['0°', '20–30°', '90°', '120°'], answer: 1, why: L('20–30° flexion relaxes secondary restraints and isolates the ACL.', 'ثني 20–30° يرخي المثبتات الثانوية ويعزل الرباط الصليبي الأمامي.') },
      { q: L('Autonomic dysreflexia most commonly occurs with SCI at or above:', 'يحدث خلل الانعكاس الذاتي غالباً مع إصابة الحبل الشوكي عند أو فوق:'), options: ['L1', 'T10', 'T6', 'S2'], answer: 2, why: L('Lesions at or above T6 disrupt splanchnic sympathetic control.', 'الإصابات عند T6 أو فوقها تعطل التحكم الودي الحشوي.') },
      { q: L('A positive Trendelenburg sign mainly indicates weakness of:', 'علامة ترندلنبرغ الإيجابية تدل أساساً على ضعف:'), options: ['Hip flexors / ثانيات الورك','Gluteus medius / الألوية الوسطى', 'Quadriceps / الرباعية', 'Hamstrings / أوتار الركبة'], answer: 1, why: L('The stance-side hip abductors fail to stabilise the pelvis.', 'تفشل مبعدات الورك في الجهة الحاملة في تثبيت الحوض.') },
      { q: L('In the stroke population, gait speed ≥ 0.8 m/s is associated with:', 'لدى مرضى السكتة، سرعة المشي ≥ 0.8 م/ث ترتبط بـ:'), options: ['Household ambulation / المشي المنزلي', 'Limited community / مجتمعي محدود', 'Community ambulation / المشي المجتمعي', 'Non-ambulant / عدم المشي'], answer: 2, why: L('Perry et al. 1995 classification.', 'تصنيف بيري وزملائه 1995.') },
      { q: L('Can a smartphone camera reliably measure SpO2?', 'هل يمكن لكاميرا الهاتف قياس تشبع الأكسجين بشكل موثوق؟'), options: ['Yes / نعم', 'No / لا'], answer: 1, why: L('Use a validated pulse oximeter and enter the value manually.', 'استخدم جهاز قياس أكسجين معتمد وأدخل القيمة يدوياً.') }
    ]
  };

  const INVENTORY_SEED = [
    { id: 'inv1', name: L('Treatment bed (plinth)', 'سرير علاج'), category: 'beds', qty: 6, minQty: 4, condition: 'good', costNIS: 2500, maintenance: '' },
    { id: 'inv2', name: L('Parallel bars', 'متوازي'), category: 'gait', qty: 2, minQty: 2, condition: 'good', costNIS: 4800, maintenance: '' },
    { id: 'inv3', name: L('Axillary crutches (pair)', 'عكازات إبطية (زوج)'), category: 'walking_aids', qty: 3, minQty: 10, condition: 'fair', costNIS: 180, maintenance: '' },
    { id: 'inv4', name: L('Walking frame', 'مشاية'), category: 'walking_aids', qty: 4, minQty: 6, condition: 'good', costNIS: 250, maintenance: '' },
    { id: 'inv5', name: L('Wheelchair', 'كرسي متحرك'), category: 'wheelchairs', qty: 5, minQty: 8, condition: 'fair', costNIS: 1200, maintenance: '' },
    { id: 'inv6', name: L('Resistance bands (set)', 'أربطة مقاومة (طقم)'), category: 'exercise', qty: 12, minQty: 10, condition: 'good', costNIS: 90, maintenance: '' },
    { id: 'inv7', name: L('TENS unit', 'جهاز TENS'), category: 'electro', qty: 1, minQty: 2, condition: 'good', costNIS: 900, maintenance: '', calibration: L('Per manufacturer', 'حسب الشركة المصنعة') },
    { id: 'inv8', name: L('Goniometer', 'منقلة قياس الزوايا'), category: 'instruments', qty: 4, minQty: 4, condition: 'good', costNIS: 60, maintenance: '' },
    { id: 'inv9', name: L('Pulse oximeter', 'جهاز قياس الأكسجين'), category: 'instruments', qty: 2, minQty: 3, condition: 'good', costNIS: 150, maintenance: '', calibration: L('Check against reference device', 'تحقق مقابل جهاز مرجعي') },
    { id: 'inv10', name: L('Balance foam pad', 'وسادة توازن إسفنجية'), category: 'balance', qty: 2, minQty: 2, condition: 'good', costNIS: 200, maintenance: '' }
  ];
  const ALTERNATIVES = { inv3: ['inv4'], inv4: ['inv3'], inv7: [], inv2: ['inv4'], inv10: [] };

  /* Synthetic patients (no real persons). */
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const SYNTHETIC_PATIENTS = () => [
    { id: 'p1', mrn: 'SYN-0001', name: 'مريض تجريبي ١ / Synthetic A', age: 62, sex: 'M', condition: 'stroke', injuryType: 'non_traumatic', diagnoses: ['Right MCA ischaemic stroke — left hemiparesis'], injuryDate: d(40), goals: 'Walk to the bathroom independently / المشي للحمام باستقلالية', weightBearing: 'FWB', fallsLast12m: 2, status: 'active', createdAt: d(35), consentPhoto: false,
      assessments: [ { at: d(30), type: 'berg', result: null, raw: [3,3,2,2,3,2,2,3,2,2,2,1,2,2] }, { at: d(30), type: 'tenMWT', raw: [17.1, 6] }, { at: d(30), type: 'fac', raw: 2 }, { at: d(30), type: 'nprs', raw: 2 },
        { at: d(16), type: 'berg', raw: [3,3,3,3,3,3,2,3,3,3,3,2,2,2] }, { at: d(16), type: 'tenMWT', raw: [13.0, 6] }, { at: d(2), type: 'berg', raw: [4,3,3,3,3,3,3,3,3,3,3,2,3,2] }, { at: d(2), type: 'tenMWT', raw: [11.6, 6] }, { at: d(30), type: 'mas', raw: '1+', muscle: 'L elbow flexors' }, { at: d(30), type: 'mmt', raw: '3-', muscle: 'L hip abductors' } ] },
    { id: 'p2', mrn: 'SYN-0002', name: 'مريض تجريبي ٢ / Synthetic B', age: 28, sex: 'M', condition: 'amputation', injuryType: 'blast', amputation: true, amputationDetail: 'Bilateral transtibial', diagnoses: ['Bilateral transtibial amputation — blast injury'], injuryDate: d(95), goals: 'Walk with prostheses outdoors / المشي بالأطراف الصناعية خارج المنزل', prostheticClearance: false, fallsLast12m: 0, status: 'active', createdAt: d(60),
      assessments: [ { at: d(20), type: 'rom', joint: 'knee_extension', raw: -10 }, { at: d(20), type: 'nprs', raw: 4 }, { at: d(20), type: 'mmt', raw: '4', muscle: 'Hip extensors' } ] },
    { id: 'p3', mrn: 'SYN-0003', name: 'مريض تجريبي ٣ / Synthetic C', age: 24, sex: 'F', condition: 'ortho', injuryType: 'sport', postoperative: true, diagnoses: ['Right ACL reconstruction (hamstring graft)'], surgeryDate: d(10), weightBearing: '', romRestrictions: '', goals: 'Return to walking without crutches / المشي دون عكازات', fallsLast12m: 0, status: 'active', createdAt: d(8),
      assessments: [ { at: d(7), type: 'rom', joint: 'knee_flexion', raw: 70 }, { at: d(7), type: 'nprs', raw: 5 } ] },
    { id: 'p4', mrn: 'SYN-0004', name: 'مريض تجريبي ٤ / Synthetic D', age: 34, sex: 'M', condition: 'sci', injuryType: 'gunshot', sciLevel: 'T4', baselineSBP: 105, diagnoses: ['T4 complete spinal cord injury (gunshot)'], injuryDate: d(120), goals: 'Independent wheelchair transfers / انتقال مستقل من وإلى الكرسي', fallsLast12m: 0, status: 'active', createdAt: d(90), impairedSensation: true,
      assessments: [ { at: d(60), type: 'isncsci', raw: ['T4', 'A'] }, { at: d(60), type: 'nprs', raw: 3 } ] },
    { id: 'p5', mrn: 'SYN-0005', name: 'مريض تجريبي ٥ / Synthetic E', age: 45, sex: 'F', condition: 'spine', injuryType: 'non_traumatic', lumbarCondition: true, diagnoses: ['L5 radiculopathy'], goals: 'Sit for 1 hour at work / الجلوس ساعة في العمل', fallsLast12m: 0, status: 'active', createdAt: d(25),
      assessments: [ { at: d(21), type: 'odi', raw: [3,2,3,3,2,3,1,2,2,3] }, { at: d(21), type: 'nprs', raw: 7 }, { at: d(7), type: 'odi', raw: [2,2,2,3,2,2,1,2,2,2] }, { at: d(7), type: 'nprs', raw: 5 } ] }
  ];

  Object.assign(AME, { REGIONS, SPECIAL_TESTS, EXERCISES, EX_TYPES, PHASES, TECHNIQUES, ACADEMY, INVENTORY_SEED, ALTERNATIVES, SYNTHETIC_PATIENTS });
  if (typeof module !== 'undefined' && module.exports) module.exports = AME;
})(typeof window !== 'undefined' ? window : globalThis);
