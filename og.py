from playwright.sync_api import sync_playwright
html = '''<meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400..800&family=Golos+Text:wght@400..700&display=swap" rel="stylesheet">
<body style="margin:0;width:1200px;height:630px;background:#eef0ee;color:#141821;font-family:'Golos Text';position:relative;overflow:hidden">
<div style="position:absolute;right:0;top:0;width:440px;height:630px;background:#d3dbec"></div>
<div style="position:absolute;right:95px;top:95px;width:270px;height:390px;background:#fcfcfa;transform:rotate(-8deg);box-shadow:0 16px 40px rgba(20,24,33,.15)"></div>
<div style="position:absolute;right:75px;top:110px;width:270px;height:390px;background:#fcfcfa;transform:rotate(3deg);box-shadow:0 16px 40px rgba(20,24,33,.2)">
<div style="position:absolute;left:22px;top:60px;bottom:60px;border-left:5px dashed #1d45b8"></div>
<div style="margin:55px 20px 0 52px;font:800 40px/1.1 Literata">Решение суда</div>
<div style="margin:30px 30px 0 52px;height:150px;background:repeating-linear-gradient(#d3d7df 0 7px,transparent 7px 30px)"></div></div>
<div style="position:absolute;left:70px;top:90px;width:680px;font:800 68px/1.06 Literata;letter-spacing:-.03em">Дело от первого листа до решения суда</div>
<div style="position:absolute;left:70px;bottom:78px;font-size:30px;line-height:1.5"><b style="color:#1d45b8">Юрист Елена Ковалева</b><br>Москва и Подмосковье. Первая консультация бесплатно</div></body>'''
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1200,'height':630})
    pg.set_content(html, wait_until='networkidle'); pg.evaluate('document.fonts.ready'); pg.screenshot(path='og.png'); b.close()
