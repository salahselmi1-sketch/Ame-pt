"""End-to-end UI tests (Playwright/Chromium). Run: python3 tests/ui_test.py"""
import http.server, threading, functools, sys, json, os
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(__file__), '..', 'dist')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8765/index.html'
results = []; errors = []; warns = []
def check(name, cond):
    results.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name)

def login(page, u, pin):
    page.fill('#lu', u); page.fill('#lp', pin); page.click('#lgo'); page.wait_for_timeout(1200)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    page = ctx.new_page()
    page.on('console', lambda m: (warns if m.type == 'warning' else errors if (m.type == 'error' and '404' not in m.text) else []).append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('#lgo', timeout=20000)
    check('Login screen defaults to Arabic RTL', page.evaluate('document.documentElement.dir') == 'rtl')
    login(page, 'therapist', '000000')
    check('Wrong PIN rejected', 'غير صحيح' in page.inner_text('#lerr'))
    login(page, 'therapist', '222222')
    check('Therapist login → dashboard', page.locator('h1').first.inner_text() == 'لوحة التحكم')
    raw = page.evaluate("localStorage.getItem('amept_data_v1')")
    check('Stored data is encrypted (no plaintext MRN/name)', raw and 'SYN-' not in raw and 'Synthetic' not in raw and '"ct"' in raw)
    page.click('#langBtn'); page.wait_for_timeout(300)
    check('Language toggle → English LTR', page.evaluate('document.documentElement.dir') == 'ltr' and page.locator('h1').first.inner_text() == 'Dashboard')
    page.click('#langBtn'); page.wait_for_timeout(300)

    # every page in both languages
    pages = ['dash', 'patients', 'camera', 'tests', 'exercises', 'techniques', 'academy', 'inventory', 'dept', 'admin', 'about', 'newpatient', 'smartcam', 'motion', 'tools']
    tabs = ['over', 'assess', 'safety', 'reason', 'plan', 'sess', 'out', 'team', 'rep']
    for lang in ['ar', 'en']:
        for pg in pages:
            page.goto(URL + '#/' + pg); page.wait_for_timeout(150)
        for pid in ['p1', 'p2', 'p3', 'p4', 'p5']:
            for tb in tabs:
                page.goto(URL + f'#/patient/{pid}/{tb}'); page.wait_for_timeout(120)
        page.click('#langBtn'); page.wait_for_timeout(200)
    check('No JS errors across all pages/tabs in both languages', not errors)
    missing = [w for w in warns if 'i18n missing' in w]
    check('No missing translation keys', not missing)
    if missing: print(set(missing))
    page.evaluate("document.documentElement.lang") == 'ar' or page.click('#langBtn')

    # Assessment: Berg entry
    page.goto(URL + '#/patient/p1/assess'); page.wait_for_timeout(300)
    for i in range(14): page.select_option(f'#i{i}', '3')
    check('Berg live preview = 42 with fall-risk interpretation', '42' in page.inner_text('#aprev') and '45' in page.inner_text('#aprev'))
    page.click('#asave'); page.wait_for_timeout(500)
    check('Berg saved to history', page.locator('table tr').count() >= 12)
    # incomplete data rejected
    page.select_option('#atype', 'tug'); page.wait_for_timeout(100)
    check('Missing TUG time shows validation error', 'أدخل' in page.inner_text('#aprev'))

    # Reasoning → approve → plan → approve
    page.goto(URL + '#/patient/p1/reason'); page.wait_for_timeout(400)
    n = page.locator('[data-dec$="|approved"]').count()
    check('Reasoning lists problems for stroke patient', n >= 3)
    for i in range(n): page.locator('[data-dec$="|approved"]').nth(i).click(); page.wait_for_timeout(350)
    page.click('#mkplan'); page.wait_for_timeout(600)
    check('Plan draft created', 'مسودة' in page.inner_text('#tab'))
    page.click('#pappr'); page.wait_for_timeout(600)
    check('Therapist approves plan', 'معتمد' in page.inner_text('#tab') and page.locator('#prev').count() == 1)

    # Session with SOAP
    page.goto(URL + '#/patient/p1/sess'); page.wait_for_timeout(300)
    page.fill('#ss_hr', '82'); page.fill('#ss_sbp', '130'); page.fill('#ss_painBefore', '3'); page.click('#sstart'); page.wait_for_timeout(300)
    check('Session starts when no critical alert', page.is_visible('#sbody'))
    page.click('#repp'); page.click('#repp'); page.fill('#exs', '3'); page.fill('#exr', '10'); page.click('#exadd')
    page.click('#mflag'); check('Monitoring flag pauses', 'متوقف' in page.inner_text('#mstate')); page.click('#mok')
    page.fill('#se_painAfter', '2'); page.fill('#se_response', 'Tolerated well'); page.click('#gsoap')
    soap = page.input_value('#soap')
    check('SOAP built from recorded data, unrecorded fields marked', 'Tolerated well' in soap and 'غير مسجل' in soap)
    page.click('#ssave2'); page.wait_for_timeout(600)
    check('Session saved', page.locator('details').count() >= 1)

    # Safety: critical alert blocks session, cannot dismiss
    page.goto(URL + '#/patient/p1/safety'); page.wait_for_timeout(300)
    page.check('#sy_sudden_dyspnoea'); page.check('#sy_chest_pain'); page.click('#ssave'); page.wait_for_timeout(700)
    txt = page.inner_text('#tab')
    check('Critical PE alert shown with stop message', 'حرِج' in txt and 'انصمام' in txt)
    check('Critical alert has no acknowledge button (cannot dismiss)', page.locator('[data-ack]').count() == page.locator('.alert.high [data-ack], .alert.moderate [data-ack]').count())
    page.goto(URL + '#/patient/p1/sess'); page.wait_for_timeout(300); page.click('#sstart'); page.wait_for_timeout(300)
    check('Session blocked while critical alert open', 'لا يمكن بدء الجلسة' in page.inner_text('#sgate'))
    page.goto(URL + '#/patient/p1/safety'); page.wait_for_timeout(300)
    first = page.locator('[data-esc]').first.get_attribute('data-esc')
    page.click(f'[data-esc="{first}"]'); page.wait_for_timeout(300)
    check('Escalation without documentation refused', page.locator(f'[data-esc="{first}"]').count() == 1)
    page.fill(f'#esc_to_{first}', 'ER doctor on call'); page.fill(f'#esc_n_{first}', 'Called emergency team 10:20, patient transferred'); page.click(f'[data-esc="{first}"]'); page.wait_for_timeout(500)
    check('Documented escalation accepted', 'تم التصعيد' in page.inner_text('#alog'))

    # Postop missing info blocks loading in plan
    page.goto(URL + '#/patient/p3/reason'); page.wait_for_timeout(300)
    t3 = page.inner_text('#tab')
    check('ACL postop: missing weight-bearing flagged', 'حالة التحميل' in t3 and 'معلومات جراحية أساسية ناقصة' in t3)

    # Outcomes chart
    page.goto(URL + '#/patient/p1/out'); page.wait_for_timeout(300)
    check('Outcome charts rendered with trend', page.locator('#tab svg').count() >= 2 and 'تحسن محتمل' in page.inner_text('#tab'))

    # Report
    page.goto(URL + '#/patient/p1/rep'); page.wait_for_timeout(300); page.select_option('#rk', 'progress'); page.select_option('#rl', 'en'); page.click('#rg'); page.wait_for_timeout(200)
    check('English progress report generated inside Arabic UI', 'Progress Report' in page.inner_text('#rout') and page.get_attribute('#rout .report', 'dir') == 'ltr')

    # New patient + duplicate MRN
    page.goto(URL + '#/newpatient'); page.wait_for_timeout(300)
    page.fill('#f_mrn', 'SYN-0001'); page.fill('#f_name', 'Test'); page.click('#fsave'); page.wait_for_timeout(200)
    check('Duplicate MRN rejected', 'موجود' in page.inner_text('#ferr'))
    page.fill('#f_mrn', 'SYN-0099'); page.fill('#f_name', 'مريض اختبار'); page.click('#fsave'); page.wait_for_timeout(600)
    check('Patient registered', 'مريض اختبار' in page.inner_text('main'))

    page.screenshot(path=os.path.join(ROOT, '..', '..', 'docs', 'screen_desktop_ar.png'), full_page=False)

    # Reload persistence
    page.goto(URL); page.wait_for_timeout(1500); login(page, 'therapist', '222222'); page.goto(URL + '#/patients'); page.wait_for_timeout(400)
    check('Data persists across reload (decrypt OK)', 'مريض اختبار' in page.inner_text('#plist'))

    # Assistant permissions
    page.click('#lockBtn'); page.wait_for_timeout(300); login(page, 'assistant', '333333')
    page.goto(URL + '#/patient/p1/plan'); page.wait_for_timeout(300)
    check('Assistant cannot approve/revise plans', page.locator('#pappr').count() == 0 and page.locator('#prev').count() == 0)
    page.goto(URL + '#/patients'); page.wait_for_timeout(200)
    check('Assistant cannot create patients', 'مريض جديد' not in page.inner_text('main'))

    # Admin: clinical mode disables draft rules
    page.click('#lockBtn'); page.wait_for_timeout(300); login(page, 'admin', '111111')
    page.goto(URL + '#/admin'); page.wait_for_timeout(300); page.select_option('#mode', 'clinical'); page.click('#msave'); page.wait_for_timeout(500)
    page.goto(URL + '#/patient/p1/reason'); page.wait_for_timeout(300)
    check('Clinical mode: unapproved rules inactive', 'غير نشطة' in page.inner_text('#tab') and page.locator('[data-dec]').count() == 0)
    page.goto(URL + '#/admin'); page.wait_for_timeout(300)
    page.click('[data-rs="RSN-BAL|approved"]'); page.wait_for_timeout(400)
    page.goto(URL + '#/patient/p1/reason'); page.wait_for_timeout(300)
    check('Approved rule becomes active in clinical mode', page.locator('[data-dec="RSN-BAL|approved"]').count() == 1)
    page.goto(URL + '#/admin'); page.wait_for_timeout(300)
    check('Audit log records actions', 'plan.approve' in page.inner_text('main') and 'alert.escalated' in page.inner_text('main'))

    # Mobile Arabic screenshot
    m = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page(); mp.goto(URL); mp.wait_for_selector('#lgo'); mp.wait_for_timeout(800)
    mp.screenshot(path=os.path.join(ROOT, '..', '..', 'docs', 'screen_mobile_login.png'))
    login(mp, 'therapist', '222222'); mp.goto(URL + '#/patient/p1/reason'); mp.wait_for_timeout(600)
    mp.screenshot(path=os.path.join(ROOT, '..', '..', 'docs', 'screen_mobile_reason_ar.png'))
    mp.click('#langBtn'); mp.wait_for_timeout(300); mp.goto(URL + '#/patient/p1/out'); mp.wait_for_timeout(500)
    mp.screenshot(path=os.path.join(ROOT, '..', '..', 'docs', 'screen_mobile_outcomes_en.png'))
    ow = mp.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')
    check('No horizontal overflow on 390px mobile', ow)
    check('No JS errors overall', not errors)
    if errors: print(errors[:5])
    b.close()

srv.shutdown()
passed = sum(1 for _, ok in results if ok)
print(f'\nUI RESULT: {passed}/{len(results)} passed')
json.dump({'passed': passed, 'total': len(results), 'results': results}, open(os.path.join(os.path.dirname(__file__), 'ui_results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if passed == len(results) else 1)
