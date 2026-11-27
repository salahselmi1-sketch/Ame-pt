"""Build single-file AME PT app → web/dist/index.html and Android assets."""
import pathlib
here = pathlib.Path(__file__).parent
src = here / 'src'
css = (src / 'style.css').read_text()
js = '\n'.join((src / f).read_text() for f in ['engine.js', 'content.js', 'sensors.js', 'pose.js', 'app.js', 'app2.js'])
assert '</script' not in js
html = f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b5cad">
<title>AME PT</title><style>{css}</style></head><body><noscript>JavaScript required / يتطلب جافاسكربت</noscript><script>{js}</script></body></html>'''
for out in [here / 'dist' / 'index.html', here.parent / 'app' / 'src' / 'main' / 'assets' / 'index.html']:
    out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html)
print('built', len(html.encode()), 'bytes')
