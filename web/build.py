import pathlib
src=pathlib.Path('src')
css=(src/'style.css').read_text()
js='\n'.join((src/f).read_text() for f in ['engine.js','content.js','app.js'])
assert '</script' not in js
html=f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b5cad">
<title>AME PT</title><style>{css}</style></head><body><noscript>JavaScript required / يتطلب جافاسكربت</noscript><script>{js}</script></body></html>'''
pathlib.Path('dist').mkdir(exist_ok=True)
pathlib.Path('dist/index.html').write_text(html)
print(len(html))
