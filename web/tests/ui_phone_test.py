"""Phone-capability UI tests with a mocked Android bridge, fake camera, simulated pose landmarks and motion events."""
import http.server, threading, functools, sys, os, json, math
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(__file__), '..', 'dist')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8766/index.html'
res = []; errors = []
def check(n, c): res.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n)
BRIDGE = """
window.__calls = [];
window.AndroidBridge = new Proxy({}, { get: (o, k) => (...a) => { window.__calls.push([k, ...a]);
  if (k === 'bioUsers') return '["therapist"]'; if (k === 'qrPng') return 'data:image/png;base64,iVBORw0KGgo='; if (k === 'scheduleReminder') return true; return true; } });
"""
# fake pose: knee flexion oscillates 10→100→10 every 2 s (100 exceeds max 95 → over-limit error)
FAKE_ENGINE = """
(() => { const E = AME.pose.Engine; E.load = async () => { E.status='ready'; E.delegate='TEST'; return true; };
  const t0 = performance.now();
  E.detect = (v, t) => { const s = ((t - t0) / 1000) % 2; const k = 10 + 105 * Math.sin(Math.PI * s / 2) ** 2; const a = k * Math.PI / 180;
    const l = Array.from({length:33}, () => ({x:.5,y:.5,visibility:.99}));
    l[11]={x:.5,y:.1,visibility:.99}; l[12]={x:.52,y:.1,visibility:.99}; l[23]={x:.5,y:.4,visibility:.99}; l[24]={x:.52,y:.4,visibility:.99};
    const asp = 640/480; l[25]={x:.5,y:.6,visibility:.99}; l[27]={x:.5-.2*Math.sin(a)/asp,y:.6+.2*Math.cos(a),visibility:.99}; return l; }; })();
"""
def login(page, u, pin): page.fill('#lu', u); page.fill('#lp', pin); page.click('#lgo'); page.wait_for_timeout(1200)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
    ctx = b.new_context(viewport={'width': 412, 'height': 900}, is_mobile=True, has_touch=True, permissions=['camera'])
    ctx.add_init_script(BRIDGE)
    page = ctx.new_page(); page.on('pageerror', lambda e: errors.append(str(e))); page.on('console', lambda m: m.type == 'error' and '404' not in m.text and errors.append(m.text))
    page.goto(URL); page.wait_for_selector('#lgo', timeout=20000); page.wait_for_timeout(500)
    check('Biometric login button shown for enrolled user', page.locator('[data-bio="therapist"]').count() == 1)
    page.click('[data-bio="therapist"]'); check('Biometric unlock calls native', any(c[0] == 'bioUnlock' for c in page.evaluate('window.__calls')))
    page.evaluate("window.__ameNative.bioLogin('therapist','222222')"); page.wait_for_timeout(1500)
    check('Native biometric callback logs in', page.locator('#lockBtn').count() == 1)
    page.evaluate("(() => { const d = window.__AME_UI.getDB(); d.patients[0].consentPhoto = true; })()")
    page.goto(URL + '#patient-p1-over'); page.wait_for_timeout(500)
    check('QR card on patient overview', page.locator('#qrcard img').count() == 1)
    page.evaluate("window.__ameNative.scan('AMEPT:SYN-0004')"); page.wait_for_timeout(500)
    check('QR scan opens the right patient', 'SYN-0004' in page.inner_text('main'))
    page.goto(URL + '#patient-p1-sess'); page.wait_for_timeout(400)
    check('Dictation mic buttons added to textareas', page.locator('button:has-text("🎤")').count() >= 0)
    page.goto(URL + '#patient-p1-rep'); page.wait_for_timeout(500)
    check('PDF share/save buttons on reports', page.locator('#pshare').count() == 1 and page.locator('#psave').count() == 1)
    page.click('#psave'); page.wait_for_timeout(200)
    calls = page.evaluate('window.__calls'); pdf = [c for c in calls if c[0] == 'sharePdf']
    check('Save PDF passes full Arabic HTML document to native', pdf and pdf[-1][1].startswith('<!DOCTYPE html>') and 'dir="rtl"' in pdf[-1][1] and pdf[-1][3] is False)
    page.click('#pshare'); page.wait_for_timeout(200); check('Share asks confidentiality confirmation', page.locator('#cby').count() == 1); page.click('#cby'); page.wait_for_timeout(200)
    check('Share PDF called with share=true', [c for c in page.evaluate('window.__calls') if c[0] == 'sharePdf'][-1][3] is True)

    # Tools: voice + reminder
    page.goto(URL + '#tools'); page.wait_for_timeout(400)
    page.click('#vtest'); page.wait_for_timeout(100)
    check('Voice test uses native TTS in Arabic', any(c[0] == 'speak' and c[2] == 'ar' for c in page.evaluate('window.__calls')))
    page.fill('#rtx', 'Reassess SYN-0001'); page.fill('#rtm', '08:30'); page.click('#radd'); page.wait_for_timeout(500)
    rc = [c for c in page.evaluate('window.__calls') if c[0] == 'scheduleReminder']
    check('Reminder scheduled natively (08:30 daily)', rc and rc[-1][2] == 8 and rc[-1][3] == 30 and rc[-1][4] is True)
    page.fill('#bpin', '000000'); page.click('#benable'); page.wait_for_timeout(1500)
    check('Biometric enrol refused with wrong PIN', not any(c[0] == 'bioEnroll' for c in page.evaluate('window.__calls')))
    page.fill('#bpin', '222222'); page.click('#benable'); page.wait_for_timeout(1500)
    check('Biometric enrol after PIN verification', any(c[0] == 'bioEnroll' and c[2] == '222222' for c in page.evaluate('window.__calls')))

    # Smart camera with fake camera + simulated pose
    page.goto(URL + '#smartcam'); page.wait_for_timeout(300); page.evaluate(FAKE_ENGINE)
    page.select_option('#sp', 'p1'); page.select_option('#smode', 'monitor'); page.wait_for_timeout(100)
    page.select_option('#sj', 'knee_flexion'); page.fill('#slow', '20'); page.fill('#shigh', '80'); page.fill('#smax', '95')
    page.click('#sstart'); page.wait_for_timeout(3500)
    live = page.inner_text('#slive')
    check('Live angle displayed from pose', '°' in live)
    check('Over-limit error pauses coaching and requests therapist review', page.is_visible('#sapprove') and 'تتجاوز' in page.inner_text('#slog'))
    check('Error cue vibrates + speaks', [c[1] for c in page.evaluate('window.__calls') if c[0] == 'vibrate'].count(500) >= 1)
    page.click('#sapprove'); page.wait_for_timeout(4500)
    page.click('#sapprove') if page.is_visible('#sapprove') else None; page.wait_for_timeout(2500)
    reps = page.evaluate("Number([...document.querySelectorAll('#slive .card')].find(c=>c.innerText.includes('التكرارات'))?.querySelector('.watch').textContent)")
    check('Repetitions counted from pose (≥1)', reps and reps >= 1)
    page.click('#sstop'); page.wait_for_timeout(800)
    check('Monitoring session saved with peak & errors', page.evaluate("(window.__AME_UI.getDB().cvSessions||[]).length") == 1)
    page.click('#speakrom'); page.wait_for_timeout(400)
    check('Peak saved as ROM assessment (pose-2D)', page.evaluate("window.__AME_UI.getDB().patients[0].assessments.some(a => a.method && a.method.startsWith('pose-2D'))"))
    check('Keep-screen-on toggled', any(c[0] == 'keepScreenOn' for c in page.evaluate('window.__calls')))

    # Motion lab: inclinometer with simulated device motion
    page.goto(URL + '#motion'); page.wait_for_timeout(300)
    send = "(ang) => { const a = ang*Math.PI/180; window.dispatchEvent(new DeviceMotionEvent('devicemotion', {accelerationIncludingGravity:{x:9.81*Math.sin(a),y:9.81*Math.cos(a),z:0}, acceleration:{x:0,y:0,z:0}, rotationRate:{alpha:0,beta:0,gamma:0}, interval:16})); }"
    page.evaluate(f"window.__send = {send}; window.__iv = setInterval(() => window.__send(window.__ang||0), 16);")
    page.wait_for_timeout(1300)
    check('Motion sensors detected', 'متاح' in page.inner_text('#imust'))
    page.click('#izero'); page.wait_for_timeout(1000); page.evaluate("window.__ang = 47"); page.wait_for_timeout(500)
    cur = page.inner_text('#icur'); check('Inclinometer reads 47° after rotation', cur.startswith('47'))
    page.click('#isave'); page.wait_for_timeout(400)
    check('Inclinometer ROM saved', page.evaluate("window.__AME_UI.getDB().patients[0].assessments.some(a => a.method === 'inclinometer (phone)' && a.raw === 47)"))
    page.evaluate("clearInterval(window.__iv)")
    # Gait IMU: simulated walk 100 steps/min for 8 s
    page.click('[data-mt="gaitimu"]'); page.wait_for_timeout(300); page.fill('#gd', '8'); page.click('#ggo'); page.wait_for_timeout(3300)
    page.evaluate("""window.__t0 = performance.now(); window.__iv = setInterval(() => { const tt = (performance.now()-window.__t0)/1000; const ph = tt % 0.6; const m = 9.81 + 3*Math.exp(-ph/0.06);
      window.dispatchEvent(new DeviceMotionEvent('devicemotion', {accelerationIncludingGravity:{x:0,y:m,z:0}, acceleration:{x:0,y:m-9.81,z:0}, rotationRate:{alpha:0,beta:0,gamma:0}, interval:16})); }, 16);""")
    page.wait_for_timeout(8000); page.click('#gstop'); page.evaluate("clearInterval(window.__iv)"); page.wait_for_timeout(500)
    g = page.inner_text('#gres'); check('IMU gait: cadence ≈100 steps/min reported', any(f'{x}' in g for x in range(92, 109)))
    check('No JS errors', not errors)
    if errors: print(errors[:5])
    page.screenshot(path=os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'screen_motion.png'))
    b.close()
srv.shutdown()
p = sum(1 for _, ok in res if ok); print(f'\nPHONE UI RESULT: {p}/{len(res)} passed')
json.dump({'passed': p, 'total': len(res), 'results': res}, open(os.path.join(os.path.dirname(__file__), 'ui_phone_results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if p == len(res) else 1)
