// node --test web/tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const AME = require('../src/engine.js'); require('../src/content.js'); require('../src/sensors.js'); require('../src/pose.js');
const S = AME.sensors, P = AME.pose;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ` got ${a}, expected ${b}±${tol}`);

test('Inclinometer: 90° rotation and 30° tilt', () => {
  near(S.inclination({ x: 0, y: 9.81, z: 0 }, { x: 9.81, y: 0, z: 0 }), 90, 0.1);
  const a = 30 * Math.PI / 180; near(S.inclination({ x: 0, y: 9.81, z: 0 }, { x: 9.81 * Math.sin(a), y: 9.81 * Math.cos(a), z: 0 }), 30, 0.1);
  assert.equal(S.inclination({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }), null);
  assert.equal(S.isStill([9.8, 9.82, 9.79, 9.81, 9.8]), true); assert.equal(S.isStill([5, 14, 9, 2, 12]), false);
});

function walkSignal(cadence, secs, fs, noise, asym) {
  const t = [], m = []; const stepT = 60 / cadence; let k = 0;
  for (let i = 0; i < secs * fs; i++) { const tt = i / fs; t.push(tt); const ph = (tt % (2 * stepT)); const which = ph < stepT * (asym || 1) ? 0 : 1; const local = which ? (ph - stepT * (asym || 1)) : ph; const dur = which ? 2 * stepT - stepT * (asym || 1) : stepT * (asym || 1);
    m.push(9.81 + 3 * Math.exp(-local / 0.06) * (local < dur ? 1 : 0) + (noise ? noise * Math.sin(17.3 * tt + k++) : 0)); }
  return { t, m };
}
test('Step detection & gait metrics on synthetic walk (100 steps/min, 12 s)', () => {
  const { t, m } = walkSignal(100, 12, 60, 0.2);
  const steps = S.detectSteps(t, m); near(steps.length, 20, 1, 'steps');
  const g = S.gaitMetrics(steps, 12, 10); assert.ok(g.ok); near(g.cadence, 100, 4, 'cadence'); assert.ok(g.stepTimeCV < 8); near(g.symmetryRatio, 1, 0.08); assert.equal(g.speed, 0.83);
});
test('Gait asymmetry detected (limping pattern)', () => {
  const { t, m } = walkSignal(90, 14, 60, 0, 1.4);
  const g = S.gaitMetrics(S.detectSteps(t, m), 14); assert.ok(g.ok); assert.ok(g.symmetryRatio > 1.5, 'ratio ' + g.symmetryRatio);
});
test('Gait: too few steps rejected', () => { assert.equal(S.gaitMetrics([0, 1, 2], 3).ok, false); assert.deepEqual(S.detectSteps([0, 1], [9, 9]), []); });

test('Sway: larger oscillation → larger RMS and ellipse area', () => {
  const mk = A => { const t = [], x = [], y = []; for (let i = 0; i < 30 * 50; i++) { const tt = i / 50; t.push(tt); x.push(A * Math.sin(2 * Math.PI * 0.7 * tt)); y.push(A * 0.6 * Math.cos(2 * Math.PI * 0.4 * tt)); } return S.swayMetrics(t, x, y); };
  const small = mk(0.05), big = mk(0.3); assert.ok(small.ok && big.ok); assert.ok(big.rmsTotal > small.rmsTotal * 4); assert.ok(big.ellipseArea95 > small.ellipseArea95 * 10); near(small.duration, 30, 0.1);
  assert.equal(S.swayMetrics([0, 1], [0, 0], [0, 0]).ok, false);
});

test('Turn detection & iTUG: two 180° turns', () => {
  const t = [], r = []; for (let i = 0; i < 15 * 50; i++) { const tt = i / 50; t.push(tt); r.push((tt > 5 && tt < 7) ? 90 : (tt > 11 && tt < 13.5) ? -72 : 2); }
  const tr = S.detectTurns(t, r); assert.equal(tr.length, 2); near(Math.abs(tr[0].angle), 180, 15); near(tr[0].duration, 2, 0.4);
  const it = S.itug(t, r, 15); near(it.midTurn, 2, 0.4); near(it.turnToSit, 2.5, 0.4);
});

const lmsBase = () => Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.99 }));
function legPose(kneeFlex) { // left side sagittal: hip at (0.5,0.4), thigh down, shank rotated by flexion
  const l = lmsBase(); const a = kneeFlex * Math.PI / 180;
  l[11] = { x: 0.5, y: 0.1, visibility: .99 }; l[12] = { x: 0.52, y: 0.1, visibility: .99 }; l[23] = { x: 0.5, y: 0.4, visibility: .99 }; l[24] = { x: 0.52, y: 0.4, visibility: .99 };
  l[25] = { x: 0.5, y: 0.6, visibility: .99 }; l[27] = { x: 0.5 - 0.2 * Math.sin(a), y: 0.6 + 0.2 * Math.cos(a), visibility: .99 }; return l;
}
test('Pose: knee flexion angle from landmarks', () => {
  near(P.jointAngle(legPose(0), 'knee_flexion', 'L').rom, 0, 0.2); near(P.jointAngle(legPose(90), 'knee_flexion', 'L').rom, 90, 0.2); near(P.jointAngle(legPose(45), 'knee_flexion', 'L').rom, 45, 0.2);
  const low = legPose(30); low[25].visibility = 0.2; assert.equal(P.jointAngle(low, 'knee_flexion', 'L').reason, 'low_visibility');
  assert.equal(P.trunkLean(legPose(0)), 0);
});
test('Pose: aspect-ratio correction', () => {
  // On a 16:9 frame, a true 90° angle looks different in normalised coords unless corrected.
  const l = lmsBase(); l[23] = { x: 0.5, y: 0.3, visibility: 1 }; l[25] = { x: 0.5, y: 0.6, visibility: 1 }; l[27] = { x: 0.5 - 0.3 * 9 / 16, y: 0.6, visibility: 1 };
  near(P.jointAngle(l, 'knee_flexion', 'L', { aspect: 16 / 9 }).rom, 90, 0.2);
});
test('RepCounter: full reps, partial reps, hysteresis', () => {
  const rc = new P.RepCounter(10, 80); const seq = [];
  const cycle = (peak) => { for (let v = 0; v <= peak; v += 5) seq.push(v); for (let v = peak; v >= 0; v -= 5) seq.push(v); };
  cycle(90); cycle(85); cycle(50); cycle(90);
  seq.forEach((v, i) => rc.push(v, i)); assert.equal(rc.reps, 3); assert.equal(rc.partials, 1);
  const noisy = new P.RepCounter(10, 80); [0, 12, 9, 13, 8, 0].forEach(v => noisy.push(v)); assert.equal(noisy.reps + noisy.partials, 0, 'noise around rest must not count');
});
test('FormChecker: over-limit fires once after hold time, resets', () => {
  const fc = new P.FormChecker({ maxAngle: 90, holdMs: 300 });
  assert.deepEqual(fc.check({ rom: 95, trunkLean: 0, valgus: 0 }, 0), []);
  assert.deepEqual(fc.check({ rom: 96, trunkLean: 0, valgus: 0 }, 350), ['over_limit']);
  assert.deepEqual(fc.check({ rom: 97, trunkLean: 0, valgus: 0 }, 500), []);
  fc.check({ rom: 60 }, 600); fc.check({ rom: 95 }, 700); assert.deepEqual(fc.check({ rom: 95 }, 1100), ['over_limit']);
  const tl = new P.FormChecker({ maxTrunkLean: 20, holdMs: 0 }); assert.deepEqual(tl.check({ rom: 10, trunkLean: 30, valgus: null }, 0), ['trunk_lean']);
});
test('Gait from side-view frames: cadence from ankle separation', () => {
  const frames = []; const fs = 30, cad = 100; // steps/min → separation sign changes each step
  for (let i = 0; i < 8 * fs; i++) { const t = i / fs; const s = 0.12 * Math.sin(Math.PI * t * cad / 60); const l = legPose(20); l[27] = { x: 0.5 + s / 2, y: 0.8, visibility: .9 }; l[28] = { x: 0.5 - s / 2, y: 0.8, visibility: .9 }; l[26] = { x: 0.5, y: 0.6, visibility: .9 }; frames.push({ t, lms: l }); }
  const g = P.gaitFromFrames(frames, { duration: 8 }); assert.ok(g.ok, JSON.stringify(g)); near(g.cadence, 100, 5);
  assert.equal(P.gaitFromFrames(frames.slice(0, 5)).ok, false);
});
test('Posture & valgus helpers', () => {
  const l = lmsBase(); l[11] = { x: 0.4, y: 0.30 }; l[12] = { x: 0.6, y: 0.30 }; l[23] = { x: 0.42, y: 0.6 }; l[24] = { x: 0.58, y: 0.62 };
  const p = P.posture(l); assert.equal(p.shoulderTilt, 0); assert.ok(p.pelvisTilt !== 0);
  // left leg: hip 0.42, ankle 0.42, knee moved medially (toward midline 0.5)
  l[25] = { x: 0.46, y: 0.75 }; l[27] = { x: 0.42, y: 0.9 }; assert.ok(P.kneeValgus(l, 'L') > 0.1);
  l[25] = { x: 0.38, y: 0.75 }; assert.ok(P.kneeValgus(l, 'L') < 0);
});
