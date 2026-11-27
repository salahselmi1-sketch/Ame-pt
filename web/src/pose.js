/* AME PT — camera pose analysis (MediaPipe Pose Landmarker, 33 landmarks, normalised image coords).
 * Pure geometry is unit-tested; the live engine wrapper runs only where the MediaPipe files are bundled
 * (Android app). All values are 2-D projections: the camera must be perpendicular to the movement plane.
 */
(function (root) {
  'use strict';
  const AME = root.AME || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const L = AME.L;
  const r1 = v => Math.round(v * 10) / 10;

  const IDX = { nose: 0, l_ear: 7, r_ear: 8, l_shoulder: 11, r_shoulder: 12, l_elbow: 13, r_elbow: 14, l_wrist: 15, r_wrist: 16,
    l_hip: 23, r_hip: 24, l_knee: 25, r_knee: 26, l_ankle: 27, r_ankle: 28, l_heel: 29, r_heel: 30, l_foot: 31, r_foot: 32 };
  const pt = (side, name) => IDX[(side === 'R' ? 'r_' : 'l_') + name];

  /* Joint definitions: 3 landmarks (proximal, vertex, distal) + conversion from inter-segment angle θ to clinical ROM. */
  const JOINTS = {
    knee_flexion: { pts: ['hip', 'knee', 'ankle'], conv: 's180', view: 'sagittal' },
    hip_flexion: { pts: ['shoulder', 'hip', 'knee'], conv: 's180', view: 'sagittal' },
    elbow_flexion: { pts: ['shoulder', 'elbow', 'wrist'], conv: 's180', view: 'sagittal' },
    shoulder_flexion: { pts: ['hip', 'shoulder', 'elbow'], conv: 'direct', view: 'sagittal' },
    shoulder_abduction: { pts: ['hip', 'shoulder', 'elbow'], conv: 'direct', view: 'frontal' },
    hip_abduction: { pts: ['shoulder', 'hip', 'knee'], conv: 's180', view: 'frontal' },
    ankle_dorsiflexion: { pts: ['knee', 'ankle', 'foot'], conv: 's90', view: 'sagittal' }
  };
  const CONV = { direct: a => a, s180: a => 180 - a, s90: a => 90 - a };

  function angle3(a, b, c) {
    const v1x = a.x - b.x, v1y = a.y - b.y, v2x = c.x - b.x, v2y = c.y - b.y;
    const m1 = Math.hypot(v1x, v1y), m2 = Math.hypot(v2x, v2y);
    if (m1 < 1e-9 || m2 < 1e-9) return null;
    return Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)))) * 180 / Math.PI;
  }

  /* lms: array of {x,y,visibility} in normalised coords; aspect: width/height of the frame (to undo anisotropic scaling). */
  function jointAngle(lms, joint, side, opts) {
    opts = opts || {}; const def = JOINTS[joint]; if (!def || !lms) return { ok: false, reason: 'joint' };
    const aspect = opts.aspect || 1, minVis = opts.minVis === undefined ? 0.5 : opts.minVis;
    const ps = def.pts.map(n => lms[pt(side, n)]);
    if (ps.some(p => !p)) return { ok: false, reason: 'missing' };
    const quality = Math.min(...ps.map(p => p.visibility === undefined ? 1 : p.visibility));
    if (quality < minVis) return { ok: false, reason: 'low_visibility', quality: r1(quality * 100) / 100 };
    const sc = ps.map(p => ({ x: p.x * aspect, y: p.y }));
    const th = angle3(sc[0], sc[1], sc[2]); if (th === null) return { ok: false, reason: 'degenerate' };
    return { ok: true, theta: r1(th), rom: r1(CONV[def.conv](th)), quality: Math.round(quality * 100) / 100 };
  }

  /* Trunk lean from vertical (deg) using mid-shoulder → mid-hip line. 0 = upright. */
  function trunkLean(lms, aspect) {
    aspect = aspect || 1; const s = [lms[11], lms[12]], h = [lms[23], lms[24]]; if (s.some(x => !x) || h.some(x => !x)) return null;
    const ms = { x: (s[0].x + s[1].x) / 2 * aspect, y: (s[0].y + s[1].y) / 2 }, mh = { x: (h[0].x + h[1].x) / 2 * aspect, y: (h[0].y + h[1].y) / 2 };
    return r1(Math.abs(Math.atan2(ms.x - mh.x, mh.y - ms.y)) * 180 / Math.PI);
  }
  /* Line tilt vs horizontal (deg), e.g. shoulders or pelvis in frontal view. Positive = left side lower in image. */
  function lineTilt(a, b, aspect) { aspect = aspect || 1; if (!a || !b) return null; return r1(Math.atan2((a.y - b.y), Math.abs(a.x - b.x) * aspect) * 180 / Math.PI); }
  function posture(lms, aspect) {
    return { shoulderTilt: lineTilt(lms[11], lms[12], aspect), pelvisTilt: lineTilt(lms[23], lms[24], aspect), trunkLean: trunkLean(lms, aspect) };
  }
  /* Frontal knee alignment: signed medial deviation of knee from hip–ankle line, as fraction of limb length (+ = medial/valgus). */
  function kneeValgus(lms, side, aspect) {
    aspect = aspect || 1; const h = lms[pt(side, 'hip')], k = lms[pt(side, 'knee')], a = lms[pt(side, 'ankle')]; if (!h || !k || !a) return null;
    const hx = h.x * aspect, kx = k.x * aspect, ax = a.x * aspect; const len = Math.hypot(hx - ax, h.y - a.y); if (len < 1e-6) return null;
    const tLine = (k.y - h.y) / ((a.y - h.y) || 1e-6); const lineX = hx + (ax - hx) * tLine; const midX = ((lms[23].x + lms[24].x) / 2) * aspect;
    const dev = kx - lineX; const medialSign = Math.sign(midX - lineX) || 1; return Math.round(dev * medialSign / len * 100) / 100;
  }

  /* Median smoother for noisy per-frame angles. */
  class Smoother { constructor(n) { this.n = n || 5; this.b = []; } push(v) { if (v === null || v === undefined) return this.value(); this.b.push(v); if (this.b.length > this.n) this.b.shift(); return this.value(); } value() { if (!this.b.length) return null; const s = this.b.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; } }

  /* Repetition counter with hysteresis. A rep = rest(≤low) → target(≥high) → rest(≤low). Partial = left rest, returned without reaching target. */
  class RepCounter {
    constructor(low, high) { this.low = low; this.high = high; this.state = 'rest'; this.reps = 0; this.partials = 0; this.peak = null; this.events = []; this.margin = Math.max(3, (high - low) * 0.15); }
    push(v, t) {
      if (v === null || v === undefined) return null; let ev = null;
      if (this.state === 'rest' && v > this.low + this.margin) { this.state = 'moving'; this.peak = v; }
      else if (this.state === 'moving') { this.peak = Math.max(this.peak, v); if (v >= this.high) this.state = 'target'; else if (v <= this.low) { this.state = 'rest'; this.partials++; ev = { type: 'partial', t, peak: r1(this.peak) }; } }
      else if (this.state === 'target') { this.peak = Math.max(this.peak, v); if (v <= this.low) { this.state = 'rest'; this.reps++; ev = { type: 'rep', t, peak: r1(this.peak), n: this.reps }; } }
      if (ev) this.events.push(ev); return ev;
    }
  }

  /* Form checker: criteria configured by the therapist. Errors must persist ≥ holdMs to fire (debounce). */
  class FormChecker {
    constructor(c) { this.c = c || {}; this.since = {}; this.active = {}; }
    check(f, tMs) {
      const c = this.c, out = []; const cond = {
        over_limit: c.maxAngle !== undefined && c.maxAngle !== null && f.rom !== null && f.rom > c.maxAngle,
        trunk_lean: c.maxTrunkLean && f.trunkLean !== null && f.trunkLean > c.maxTrunkLean,
        knee_valgus: c.maxValgus && f.valgus !== null && f.valgus > c.maxValgus
      };
      for (const k in cond) {
        if (cond[k]) { if (this.since[k] === undefined) this.since[k] = tMs; if (!this.active[k] && tMs - this.since[k] >= (c.holdMs === undefined ? 300 : c.holdMs)) { this.active[k] = true; out.push(k); } }
        else { delete this.since[k]; this.active[k] = false; }
      }
      return out;
    }
  }
  const ERRORS = {
    over_limit: { text: L('Angle exceeds the permitted limit', 'الزاوية تتجاوز الحد المسموح'), cue: L('Stop. Do not bend further.', 'توقف. لا تَثنِ أكثر.'), severity: 'high' },
    trunk_lean: { text: L('Excessive trunk lean / compensation', 'ميل زائد في الجذع / تعويض'), cue: L('Keep your back straight.', 'حافظ على استقامة ظهرك.'), severity: 'moderate' },
    knee_valgus: { text: L('Knee moving inward (valgus)', 'الركبة تتجه للداخل'), cue: L('Keep your knee in line with your foot.', 'أبقِ ركبتك على خط قدمك.'), severity: 'moderate' },
    partial: { text: L('Incomplete repetition', 'تكرار غير مكتمل'), cue: L('Try to reach the full range.', 'حاول الوصول للمدى الكامل.'), severity: 'info' },
    tracking: { text: L('Tracking lost / low visibility', 'فقدان التتبع / رؤية ضعيفة'), cue: L('Move into the camera view.', 'تحرك إلى مجال الكاميرا.'), severity: 'info' }
  };

  /* Gait from side-view video: step events at extrema of horizontal ankle separation. frames: [{t (s), lms}] */
  function gaitFromFrames(frames, opts) {
    opts = opts || {}; const aspect = opts.aspect || 1;
    const f = frames.filter(fr => fr.lms && fr.lms[27] && fr.lms[28] && (fr.lms[27].visibility || 1) > 0.4 && (fr.lms[28].visibility || 1) > 0.4);
    if (f.length < 20) return { ok: false, error: L('Not enough tracked frames. Film from the side, whole body visible, good light.', 'إطارات غير كافية. صوّر من الجانب مع ظهور الجسم كاملاً وإضاءة جيدة.') };
    const t = f.map(fr => fr.t), sep = f.map(fr => (fr.lms[27].x - fr.lms[28].x) * aspect);
    const sm = AME.sensors.movingAvg(sep, 3); const amp = Math.max(...sm.map(Math.abs)); const thr = amp * 0.35;
    const ev = [];
    for (let i = 1; i < sm.length - 1; i++) {
      const isMax = sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && sm[i] > thr, isMin = sm[i] <= sm[i - 1] && sm[i] < sm[i + 1] && sm[i] < -thr;
      if ((isMax || isMin) && (!ev.length || t[i] - ev[ev.length - 1].t > 0.25) && (!ev.length || ev[ev.length - 1].sign !== (isMax ? 1 : -1))) ev.push({ t: t[i], sign: isMax ? 1 : -1 });
    }
    const g = AME.sensors.gaitMetrics(ev.map(e => e.t), opts.duration, opts.distance);
    if (!g.ok) return g;
    const kneeMax = side => { let m = null; f.forEach(fr => { const a = jointAngle(fr.lms, 'knee_flexion', side, { aspect, minVis: 0.4 }); if (a.ok) m = m === null ? a.rom : Math.max(m, a.rom); }); return m; };
    const leans = f.map(fr => trunkLean(fr.lms, aspect)).filter(x => x !== null);
    return Object.assign(g, { source: 'video-2D', kneeFlexPeakL: kneeMax('L'), kneeFlexPeakR: kneeMax('R'), trunkLeanMean: leans.length ? r1(AME.sensors.mean(leans)) : null, frames: f.length,
      note: L('Estimates from 2-D video; gait pattern classification is a hypothesis requiring clinical confirmation.', 'تقديرات من فيديو ثنائي الأبعاد؛ تصنيف نمط المشي فرضية تحتاج تأكيداً سريرياً.') });
  }

  /* ---- Live engine (browser only) ---- */
  const Engine = {
    status: 'idle', error: null, landmarker: null,
    async load(base) {
      if (this.landmarker) return true; this.status = 'loading';
      try {
        base = base || new URL('mp/', location.href).href;
        const mod = await import(base + 'vision_bundle.mjs');
        const fileset = await mod.FilesetResolver.forVisionTasks(base + 'wasm');
        const mk = delegate => mod.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: base + 'pose_landmarker_lite.task', delegate }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
        try { this.landmarker = await mk('GPU'); this.delegate = 'GPU'; } catch (e) { this.landmarker = await mk('CPU'); this.delegate = 'CPU'; }
        this.status = 'ready'; return true;
      } catch (e) { this.status = 'unavailable'; this.error = String(e && e.message || e); return false; }
    },
    detect(video, tMs) { if (!this.landmarker) return null; const r = this.landmarker.detectForVideo(video, tMs); return r && r.landmarks && r.landmarks[0] ? r.landmarks[0] : null; }
  };
  const EDGES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [27, 31], [28, 30], [30, 32], [28, 32]];

  AME.pose = { IDX, JOINTS, angle3, jointAngle, trunkLean, posture, kneeValgus, Smoother, RepCounter, FormChecker, ERRORS, gaitFromFrames, Engine, EDGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = AME;
})(typeof window !== 'undefined' ? window : globalThis);
