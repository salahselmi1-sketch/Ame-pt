/* AME PT — phone motion-sensor algorithms (pure functions, unit-tested).
 * Inputs come from DeviceMotionEvent (accelerationIncludingGravity, acceleration, rotationRate).
 * Outputs are INSTRUMENTED ESTIMATES. They are not validated against laboratory systems in this build.
 */
(function (root) {
  'use strict';
  const AME = root.AME || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const r2 = (v, d) => { const p = Math.pow(10, d === undefined ? 2 : d); return Math.round(v * p) / p; };
  const mean = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
  const std = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1)); };
  const movingAvg = (x, w) => { const out = new Array(x.length); let s = 0; const q = []; for (let i = 0; i < x.length; i++) { q.push(x[i]); s += x[i]; if (q.length > w) s -= q.shift(); out[i] = s / q.length; } return out; };
  const detrend = x => { const m = mean(x); return x.map(v => v - m); };
  const fsOf = t => t.length > 1 ? (t.length - 1) / (t[t.length - 1] - t[0]) : 0;

  const S = { mean, std, movingAvg, detrend, fsOf };

  /* Inclinometer: angle (deg) between baseline gravity vector g0 and current g1. Orientation-independent. */
  S.inclination = function (g0, g1) {
    const d = g0.x * g1.x + g0.y * g1.y + g0.z * g1.z;
    const n0 = Math.hypot(g0.x, g0.y, g0.z), n1 = Math.hypot(g1.x, g1.y, g1.z);
    if (n0 < 1e-6 || n1 < 1e-6) return null;
    return r2(Math.acos(Math.max(-1, Math.min(1, d / (n0 * n1)))) * 180 / Math.PI, 1);
  };
  /* Phone is stable enough to read: gravity magnitude ≈ 9.81 and low variance over the window. */
  S.isStill = function (mags, tol) { tol = tol || 0.35; return mags.length >= 5 && std(mags) < tol && Math.abs(mean(mags) - 9.81) < 1.2; };
  S.avgVec = vs => ({ x: mean(vs.map(v => v.x)), y: mean(vs.map(v => v.y)), z: mean(vs.map(v => v.z)) });

  /* Step detection from acceleration magnitude (m/s²). Returns step event times (s). */
  S.detectSteps = function (t, mag, opts) {
    opts = opts || {}; const fs = fsOf(t); if (fs < 10 || t.length < 20) return [];
    const sm = detrend(movingAvg(mag, Math.max(1, Math.round(fs * 0.1))));
    const sd = std(sm); const thr = Math.max(opts.minPeak || 0.6, (opts.k || 0.6) * sd);
    const minGap = opts.minGap || 0.3; const steps = [];
    for (let i = 1; i < sm.length - 1; i++) {
      if (sm[i] > thr && sm[i] >= sm[i - 1] && sm[i] > sm[i + 1]) {
        if (!steps.length || t[i] - steps[steps.length - 1] >= minGap) steps.push(t[i]);
        else if (sm[i] > sm[t.indexOf(steps[steps.length - 1])]) steps[steps.length - 1] = t[i];
      }
    }
    return steps;
  };

  /* Temporal gait metrics from step times; spatial values only when the walked distance is known. */
  S.gaitMetrics = function (stepTimes, durationSec, distanceM) {
    const n = stepTimes.length;
    if (n < 4) return { ok: false, error: AME.L('Fewer than 4 steps detected — repeat with the phone firmly fixed at the waist.', 'تم رصد أقل من 4 خطوات — أعد المحاولة مع تثبيت الهاتف جيداً على الخصر.') };
    const iv = []; for (let i = 1; i < n; i++) iv.push(stepTimes[i] - stepTimes[i - 1]);
    const cadence = (n - 1) / (stepTimes[n - 1] - stepTimes[0]) * 60;
    const odd = iv.filter((_, i) => i % 2 === 0), even = iv.filter((_, i) => i % 2 === 1);
    const mo = mean(odd), me = mean(even);
    const symmetry = mo && me ? Math.max(mo, me) / Math.min(mo, me) : null;
    const out = { ok: true, steps: n, cadence: r2(cadence, 1), meanStepTime: r2(mean(iv), 3), stepTimeCV: r2(std(iv) / mean(iv) * 100, 1), symmetryRatio: symmetry ? r2(symmetry, 2) : null };
    const d = Number(distanceM), T = Number(durationSec);
    if (d > 0 && T > 0) { out.speed = r2(d / T, 2); out.stepLength = r2(d / n, 2); }
    return out;
  };

  /* Postural sway from horizontal accelerations (phone fixed at lower back). Units m/s². */
  S.swayMetrics = function (t, ml, ap) {
    if (t.length < 30) return { ok: false, error: AME.L('Recording too short.', 'التسجيل قصير جداً.') };
    const fs = fsOf(t); const w = Math.max(1, Math.round(fs / 8)); // ~ low-pass smoothing
    const x = detrend(movingAvg(ml, w)), y = detrend(movingAvg(ap, w));
    const rms = a => Math.sqrt(mean(a.map(v => v * v)));
    let path = 0; for (let i = 1; i < x.length; i++) path += Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
    const dur = t[t.length - 1] - t[0];
    const sxx = mean(x.map(v => v * v)), syy = mean(y.map(v => v * v)), sxy = mean(x.map((v, i) => v * y[i]));
    const det = Math.max(0, sxx * syy - sxy * sxy);
    return { ok: true, duration: r2(dur, 1), rmsML: r2(rms(x), 3), rmsAP: r2(rms(y), 3), rmsTotal: r2(Math.sqrt(rms(x) ** 2 + rms(y) ** 2), 3),
      jerkPath: r2(path / dur, 3), ellipseArea95: r2(Math.PI * 5.991 * Math.sqrt(det), 4) };
  };

  /* Turns from vertical-axis angular velocity (deg/s). Returns segments with integrated angle ≥ minAngle. */
  S.detectTurns = function (t, rate, opts) {
    opts = opts || {}; const thr = opts.threshold || 15, minAngle = opts.minAngle || 90;
    const fs = fsOf(t); if (fs < 5) return [];
    const sm = movingAvg(rate, Math.max(1, Math.round(fs * 0.15)));
    const turns = []; let start = -1, ang = 0;
    for (let i = 1; i < sm.length; i++) {
      const dt = t[i] - t[i - 1];
      if (Math.abs(sm[i]) > thr) { if (start < 0) { start = i; ang = 0; } ang += sm[i] * dt; }
      else if (start >= 0) { if (Math.abs(ang) >= minAngle) turns.push({ start: r2(t[start], 2), end: r2(t[i], 2), duration: r2(t[i] - t[start], 2), angle: r2(ang, 0) }); start = -1; }
    }
    if (start >= 0 && Math.abs(ang) >= minAngle) turns.push({ start: r2(t[start], 2), end: r2(t[t.length - 1], 2), duration: r2(t[t.length - 1] - t[start], 2), angle: r2(ang, 0) });
    return turns;
  };

  /* Instrumented TUG summary. */
  S.itug = function (t, yawRate, totalSec) {
    const turns = S.detectTurns(t, yawRate, { minAngle: 120 });
    return { ok: true, total: r2(totalSec, 1), turns, midTurn: turns[0] ? turns[0].duration : null, turnToSit: turns.length > 1 ? turns[turns.length - 1].duration : null };
  };

  AME.sensors = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = AME;
})(typeof window !== 'undefined' ? window : globalThis);
