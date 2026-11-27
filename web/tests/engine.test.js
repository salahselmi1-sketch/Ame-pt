// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const AME = require('../src/engine.js');
require('../src/content.js');
const S = AME.scoring;

test('Berg: total, fall-risk cut-off, incomplete rejected', () => {
  assert.equal(S.berg(Array(14).fill(4)).value, 56);
  assert.equal(S.berg(Array(14).fill(3)).value, 42);
  assert.equal(S.berg(Array(14).fill(3)).fallRisk, true);
  const r45 = S.berg([4,4,4,4,4,3,3,3,3,3,3,3,2,2]); assert.equal(r45.value, 45); assert.equal(r45.fallRisk, false);
  assert.equal(S.berg(Array(13).fill(4)).ok, false);
  assert.equal(S.berg([5,4,4,4,4,4,4,4,4,4,4,4,4,4]).ok, false);
  assert.equal(S.berg([null,4,4,4,4,4,4,4,4,4,4,4,4,4]).ok, false);
});

test('TUG / 5xSTS / FRT thresholds', () => {
  assert.equal(S.tug(13.4).fallRisk, false); assert.equal(S.tug(13.5).fallRisk, true);
  assert.equal(S.tug(0).ok, false); assert.equal(S.tug('abc').ok, false);
  assert.equal(S.fiveSTS(15).fallRisk, false); assert.equal(S.fiveSTS(15.1).fallRisk, true);
  assert.equal(S.frt(15).fallRisk, true); assert.equal(S.frt(30).fallRisk, false);
});

test('10MWT speed and Perry categories', () => {
  assert.equal(S.tenMWT(6, 6).value, 1); assert.equal(S.tenMWT(20, 6).value, 0.3);
  assert.match(S.tenMWT(20, 6).category.en, /household/);
  assert.match(S.tenMWT(10, 6).category.en, /limited/);
  assert.match(S.tenMWT(6, 6).category.en, /community ambulation/);
  assert.equal(S.tenMWT(0, 6).ok, false);
});

test('ODI percentage incl. one missing section; NDI; LEFS', () => {
  assert.equal(S.odi(Array(10).fill(5)).value, 100);
  assert.equal(S.odi([1,1,1,1,1,1,1,1,1,null]).value, 20); // 9/45
  assert.equal(S.odi([1,1,1,1,1,1,1,1,null,null]).ok, false);
  assert.equal(S.ndi(Array(10).fill(2)).value, 20); assert.match(S.ndi(Array(10).fill(2)).interpretation.en, /moderate/);
  assert.equal(S.lefs(Array(20).fill(4)).value, 80); assert.equal(S.lefs(Array(19).fill(4)).ok, false);
});

test('MAS, FAC, MMT, ROM, AMP, ISNCSCI validation', () => {
  assert.equal(S.mas('1+').ordinal, 2); assert.equal(S.mas('5').ok, false);
  assert.equal(S.fac(4).ok, true); assert.equal(S.fac(6).ok, false); assert.equal(S.fac(2.5).ok, false);
  assert.equal(S.mmt('3-').numeric, 3); assert.equal(S.mmt('6').ok, false);
  assert.equal(S.rom('knee_flexion', 90).deficit, 45); assert.equal(S.rom('knee_extension', -10).deficit, 10);
  assert.equal(S.rom('nope', 10).ok, false);
  assert.equal(S.amp(48, true).ok, false); assert.equal(S.amp(40, true).ok, true); assert.equal(S.amp(45, false).ok, false);
  assert.equal(S.isncsci('T4', 'A').ok, true); assert.equal(S.isncsci('T13', 'A').ok, false); assert.equal(S.isncsci('C5', 'F').ok, false);
});

test('Trend detection: improved / deteriorated / plateau / insufficient', () => {
  assert.equal(AME.trend([30, 36], { mcid: 5, higher: true }).status, 'improved');
  assert.equal(AME.trend([20, 14], { mcid: 2.9, higher: false }).status, 'improved'); // TUG faster
  assert.equal(AME.trend([14, 20], { mcid: 2.9, higher: false }).status, 'deteriorated');
  assert.equal(AME.trend([30, 40, 41, 42], { mcid: 5, higher: true }).status, 'plateau');
  assert.equal(AME.trend([30], { mcid: 5 }).status, 'insufficient');
  assert.equal(AME.trend([30, 32], { mcid: 5 }).status, 'stable');
});

test('Safety: PE is critical and blocks everything', () => {
  const r = AME.evaluateSafety({ symptoms: { sudden_dyspnoea: true, chest_pain: true }, vitals: { hr: 118 } });
  assert.equal(r.highest, 'critical'); assert.equal(r.blockAll, true); assert.equal(r.alerts[0].stopCoaching, true);
  assert.equal(r.isBlocked('rom_exercise'), true);
});

test('Safety: DVT blocks LE exercise but not breathing', () => {
  const r = AME.evaluateSafety({ symptoms: { calf_swelling_unilateral: true, calf_pain_tenderness: true } });
  assert.ok(r.alerts.find(a => a.ruleId === 'SAF-DVT'));
  assert.equal(r.isBlocked('weight_bearing_gait'), true); assert.equal(r.isBlocked('breathing'), false);
});

test('Safety: autonomic dysreflexia only for SCI ≥ T6 with BP rise or symptoms', () => {
  const p = { sciLevel: 'T4', baselineSBP: 105 };
  assert.ok(AME.evaluateSafety({ patient: p, vitals: { sbp: 130 } }).alerts.find(a => a.ruleId === 'SAF-AD'));
  assert.ok(!AME.evaluateSafety({ patient: p, vitals: { sbp: 115 } }).alerts.find(a => a.ruleId === 'SAF-AD'));
  assert.ok(!AME.evaluateSafety({ patient: { sciLevel: 'T10', baselineSBP: 105 }, vitals: { sbp: 140 } }).alerts.find(a => a.ruleId === 'SAF-AD'));
  assert.ok(AME.evaluateSafety({ patient: { sciLevel: 'C6' }, symptoms: { ad_symptoms: true } }).alerts.find(a => a.ruleId === 'SAF-AD'));
  assert.equal(AME.sciLevelAtOrAboveT6('T6'), true); assert.equal(AME.sciLevelAtOrAboveT6('T7'), false);
});

test('Safety: cauda equina critical', () => {
  const r = AME.evaluateSafety({ symptoms: { saddle_anaesthesia: true } });
  assert.equal(r.alerts[0].ruleId, 'SAF-CES'); assert.equal(r.alerts[0].severity, 'critical');
});

test('Safety: vital-sign thresholds (CV and respiratory, SpO2 escalation)', () => {
  assert.ok(AME.evaluateSafety({ vitals: { sbp: 205 } }).alerts.find(a => a.ruleId === 'SAF-CV'));
  assert.ok(!AME.evaluateSafety({ vitals: { sbp: 150, hr: 80 } }).alerts.length);
  const resp = AME.evaluateSafety({ vitals: { spo2: 88 } }).alerts.find(a => a.ruleId === 'SAF-RESP'); assert.equal(resp.severity, 'high');
  const resp2 = AME.evaluateSafety({ vitals: { spo2: 82 } }).alerts.find(a => a.ruleId === 'SAF-RESP'); assert.equal(resp2.severity, 'critical');
  assert.ok(!AME.evaluateSafety({ vitals: { spo2: '' } }).alerts.length, 'empty input must not trigger');
});

test('Postoperative restrictions: missing WB blocks loading; NWB blocks gait', () => {
  const r = AME.evaluateSafety({ patient: { postoperative: true, surgeryDate: '2026-11-10' } });
  assert.ok(r.alerts.find(a => a.ruleId === 'SAF-POSTOP-MISSING')); assert.equal(r.isBlocked('weight_bearing_gait'), true);
  const r2 = AME.evaluateSafety({ patient: { weightBearing: 'NWB' }, planned: ['weight_bearing_gait', 'upper_limb_resistance'] });
  assert.ok(r2.alerts.find(a => a.ruleId === 'SAF-WB')); assert.equal(r2.isBlocked('upper_limb_resistance'), false);
  const r3 = AME.evaluateSafety({ patient: { weightBearing: 'FWB' }, planned: ['weight_bearing_gait'] });
  assert.ok(!r3.alerts.find(a => a.ruleId === 'SAF-WB'));
});

test('Amputation: prosthetic gait blocked without clearance and with skin injury', () => {
  const r = AME.evaluateSafety({ patient: { amputation: true, prostheticClearance: false }, planned: ['prosthetic_gait'] });
  assert.ok(r.isBlocked('prosthetic_gait'));
  const r2 = AME.evaluateSafety({ patient: { amputation: true, prostheticClearance: true }, planned: ['prosthetic_gait'], symptoms: { residual_limb_skin_breakdown: true } });
  assert.ok(r2.isBlocked('prosthetic_gait'));
  const r3 = AME.evaluateSafety({ patient: { amputation: true, prostheticClearance: true }, planned: ['prosthetic_gait'] });
  assert.equal(r3.isBlocked('prosthetic_gait'), false);
});

test('Modality contraindications', () => {
  const r = AME.evaluateSafety({ patient: { pacemaker: true }, modalities: ['tens', 'cryo'] });
  const a = r.alerts.find(x => x.ruleId === 'SAF-MOD'); assert.ok(a); assert.ok(r.isBlocked('tens'));
  const r2 = AME.evaluateSafety({ patient: { impairedSensation: true }, modalities: ['heat'] });
  assert.ok(r2.alerts.find(x => x.ruleId === 'SAF-MOD-SENS'));
  assert.ok(!AME.evaluateSafety({ patient: {}, modalities: ['tens'] }).alerts.length);
});

test('Critical alerts cannot be dismissed; escalation needs documentation', () => {
  const crit = { severity: 'critical' };
  assert.equal(AME.resolveAlert(crit, { type: 'dismiss' }).ok, false);
  assert.equal(AME.resolveAlert(crit, { type: 'escalate', escalatedTo: 'Dr X' }).ok, false);
  assert.equal(AME.resolveAlert(crit, { type: 'escalate', escalatedTo: 'Dr X', note: 'Called ER team 10:20' }).ok, true);
  assert.equal(AME.resolveAlert({ severity: 'moderate' }, { type: 'acknowledge', note: 'gait belt used' }).ok, true);
});

test('Clinical mode: unapproved (draft) rules are inactive', () => {
  const ctx = { symptoms: { saddle_anaesthesia: true } };
  assert.equal(AME.evaluateSafety(ctx, { mode: 'clinical' }).alerts.length, 0);
  assert.ok(AME.evaluateSafety(ctx, { mode: 'clinical' }).inactiveRules.includes('SAF-CES'));
  assert.equal(AME.evaluateSafety(ctx, { mode: 'clinical', ruleStatus: { 'SAF-CES': 'approved' } }).alerts.length, 1);
  assert.equal(AME.evaluateSafety(ctx, { mode: 'demo', ruleStatus: { 'SAF-CES': 'rejected' } }).alerts.length, 0);
});

test('Reasoning: stroke scenario produces explainable problems with findings and sources', () => {
  const pts = AME.SYNTHETIC_PATIENTS(); const p = pts[0];
  const latest = AME.latestResults(p.assessments);
  const r = AME.reason({ patient: p, latest });
  const ids = r.problems.map(x => x.ruleId);
  assert.ok(ids.includes('RSN-BAL')); assert.ok(ids.includes('RSN-GAIT')); assert.ok(ids.includes('RSN-FAC')); assert.ok(ids.includes('RSN-WEAK'));
  r.problems.forEach(x => { assert.ok(x.supportingFindings.length > 0); assert.ok(x.source); assert.equal(x.decision, 'pending'); assert.equal(JSON.stringify(x).includes('%confidence'), false); });
  assert.ok(r.safety.alerts.find(a => a.ruleId === 'SAF-FALL'));
});

test('Reasoning: missing data detection (postop ACL without WB)', () => {
  const p = AME.SYNTHETIC_PATIENTS()[2];
  const r = AME.reason({ patient: p, latest: AME.latestResults(p.assessments) });
  assert.ok(r.missing.find(m => m.field === 'weightBearing'));
  const romProb = r.problems.find(x => x.ruleId === 'RSN-ROM'); assert.ok(romProb);
  assert.ok(r.safety.alerts.find(a => a.ruleId === 'SAF-POSTOP-MISSING'));
});

test('Reasoning: conflicting findings detected', () => {
  const latest = { fac: S.fac(5), tenMWT: S.tenMWT(20, 6) };
  const r = AME.reason({ patient: { diagnoses: ['x'], goals: 'y' }, latest });
  assert.ok(r.conflicts.length >= 1);
});

test('Reasoning: SCI without baseline BP flagged missing; amputee clearance missing', () => {
  const r = AME.reason({ patient: { sciLevel: 'T4', condition: 'sci' }, latest: {} });
  assert.ok(r.missing.find(m => m.field === 'baselineSBP'));
  const p2 = AME.SYNTHETIC_PATIENTS()[1];
  const r2 = AME.reason({ patient: p2, latest: AME.latestResults(p2.assessments) });
  assert.ok(r2.missing.find(m => m.field === 'prostheticClearance'));
});

test('Treatment plan: blocked interventions & approval rules & versioning', () => {
  const p = AME.SYNTHETIC_PATIENTS()[2];
  const r = AME.reason({ patient: p, latest: AME.latestResults(p.assessments) });
  const plan = AME.createPlanDraft(r, { by: 'ther' });
  assert.ok(plan.interventions.every(i => plan.goals.find(g => g.id === i.goalId)));
  const blockedIv = plan.interventions.find(i => i.blocked);
  // ROM rule's intervention is rom_exercise -> not blocked by postop missing
  assert.equal(AME.approvePlan(plan, { role: 'assistant', username: 'a' }).ok, false);
  if (blockedIv) assert.equal(AME.approvePlan(plan, { role: 'therapist', username: 't' }).ok, false);

  const p1 = AME.SYNTHETIC_PATIENTS()[0];
  const r1 = AME.reason({ patient: p1, latest: AME.latestResults(p1.assessments) });
  const plan1 = AME.createPlanDraft(r1, { by: 'ther' });
  const ap = AME.approvePlan(plan1, { role: 'therapist', username: 't1' });
  assert.equal(ap.ok, true); assert.equal(ap.plan.status, 'approved'); assert.equal(ap.plan.history.length, 1);
  const rev = AME.revisePlan(ap.plan, { username: 't1' });
  assert.equal(rev.version, 2); assert.equal(rev.status, 'draft'); assert.equal(rev.history.length, 2);

  const bad = Object.assign({}, plan1, { interventions: plan1.interventions.concat([{ id: 'X', goalId: 'NOPE', text: 'x', activity: 'x' }]) });
  assert.equal(AME.validatePlan(bad).ok, false);
  const noNum = Object.assign({}, plan1, { goals: [{ id: 'G1', text: 'Improve walking' }], interventions: [] });
  assert.equal(AME.validatePlan(noNum).ok, false);
});

test('SOAP note never fabricates observations', () => {
  const s = AME.buildSOAP({ painBefore: 5 }, 'en');
  assert.match(s.O, /not recorded/); assert.match(s.A, /not recorded/); assert.match(s.S, /5 \/ not recorded/);
  const ar = AME.buildSOAP({}, 'ar'); assert.match(ar.O, /غير مسجل/);
});

test('Angle from points (manual goniometry)', () => {
  assert.equal(AME.angleFromPoints({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 }), 90);
  assert.equal(AME.angleFromPoints({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }), 180);
  assert.equal(AME.angleFromPoints({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }), null);
});

test('Permissions', () => {
  assert.equal(AME.can({ role: 'assistant' }, 'plan.approve'), false);
  assert.equal(AME.can({ role: 'therapist' }, 'plan.approve'), true);
  assert.equal(AME.can({ role: 'therapist' }, 'rules.approve'), false);
  assert.equal(AME.can({ role: 'admin' }, 'rules.approve'), true);
  assert.equal(AME.can(null, 'patients.read'), false);
});

test('Encryption: wrap/unwrap data key with PIN, wrong PIN fails, round-trip JSON', async () => {
  const salt = AME.crypto.newSalt();
  const kek = await AME.crypto.kekFromPin('246810', salt);
  const dk = await AME.crypto.newDataKey();
  const wrapped = await AME.crypto.wrap(dk, kek);
  const blob = await AME.crypto.encryptJSON({ name: 'مريض', mrn: 'SYN-1' }, dk);
  assert.equal(blob.ct.includes('SYN-1'), false);
  const dk2 = await AME.crypto.unwrap(wrapped, await AME.crypto.kekFromPin('246810', salt));
  assert.deepEqual(await AME.crypto.decryptJSON(blob, dk2), { name: 'مريض', mrn: 'SYN-1' });
  await assert.rejects(async () => AME.crypto.unwrap(wrapped, await AME.crypto.kekFromPin('000000', salt)));
});

test('Anonymised export removes identifiers', () => {
  const a = AME.anonymise(AME.SYNTHETIC_PATIENTS());
  const s = JSON.stringify(a);
  assert.equal(s.includes('SYN-'), false); assert.equal(s.includes('Synthetic'), false); assert.equal(a[0].ageBand, '60-69');
});

test('Content library completeness: 24 named special tests, bilingual fields', () => {
  assert.equal(AME.SPECIAL_TESTS.length, 24);
  for (const t of AME.SPECIAL_TESTS) for (const f of ['name', 'purpose', 'procedure', 'positive']) { assert.ok(t[f].en && t[f].ar, t.id + ' ' + f); }
  AME.SPECIAL_TESTS.forEach(t => assert.equal(t.accuracy, null, 'accuracy must not be fabricated'));
  AME.EXERCISES.forEach(e => { assert.ok(e.name.ar && e.instructions.ar && e.stop.ar); assert.equal(e.dosage.sets, null); });
  AME.ACADEMY.mcq.forEach(q => assert.ok(q.answer < q.options.length));
});

test('Synthetic scenarios: all five patients score without errors', () => {
  for (const p of AME.SYNTHETIC_PATIENTS()) {
    for (const a of p.assessments) assert.equal(AME.score(a).ok, true, p.mrn + ' ' + a.type);
    const r = AME.reason({ patient: p, latest: AME.latestResults(p.assessments) });
    assert.ok(Array.isArray(r.problems));
  }
  const p1 = AME.SYNTHETIC_PATIENTS()[0];
  const ser = AME.series(p1.assessments, 'berg');
  assert.deepEqual(ser.map(x => x.value), [31, 38, 41]);
  assert.equal(AME.trend(ser.map(x => x.value), { mcid: 5, higher: true }).status, 'improved'); // span 10 ≥ 5, delta +10
});
