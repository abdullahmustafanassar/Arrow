"""Regenerate the portfolio's WebP artwork. Run node build.mjs first.
Serve dist on localhost, then run: python tools/render-portfolio-phone-covers.py
Requires Playwright Chromium and Pillow; set CHROMIUM_EXECUTABLE if necessary.
"""
import io
import json
import os
from html import escape
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

root = Path('dist/assets')
cases = json.loads(Path('src/cases.json').read_text())
origin = os.getenv('PORTFOLIO_RENDER_ORIGIN', 'http://127.0.0.1:8776')
office = '''.plate{position:relative;width:1280px;height:768px;isolation:isolate;overflow:hidden;background:
radial-gradient(ellipse at 82% 38%,color-mix(in srgb,var(--accent) 17%,#13111e),transparent 70%),#141320;color:#fbf9ff;
font-family:Manrope,Arial,sans-serif}.plate:before{content:"";position:absolute;inset:58px;border-radius:29px;
border:1px solid color-mix(in srgb,var(--accent) 27%,transparent);background:repeating-linear-gradient(141deg,transparent 0 103px,#ffffff08 104px 105px,transparent 106px 130px);pointer-events:none}
.identity{position:absolute;inset:80px 96px auto;display:flex;align-items:center;gap:11px;font-size:15px;font-weight:bold;letter-spacing:.15em;text-transform:uppercase}
.identity svg{width:37px;height:31px}.case-copy{position:absolute;inset:248px auto auto 96px;max-width:480px}
.case-copy h1{font-size:83px;line-height:.99;letter-spacing:-.061em;font-family:Manrope,Arial,sans-serif;margin:14px 0 19px;color:inherit}
.case-copy p{font-size:16px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--accent);margin:0}
.case-browser{position:absolute;inset:158px auto auto 584px;width:565px;overflow:hidden;
border:1px solid #f7eeff55;border-radius:21px;box-shadow:0 20px 42px #0009;background:#272635}
.case-browser span{display:block;padding:8px 13px;color:#d9d5ea;letter-spacing:3px;font-size:13px}
.case-browser img{width:100%;height:385px;display:block;object-fit:cover;object-position:top}
.plate .iphone18-pm{position:absolute;inset:320px 72px auto auto;width:164px}
.plate:after{content:"SELECTED WORK";position:absolute;left:96px;bottom:98px;font-size:15px;letter-spacing:.14em;color:var(--accent);font-weight:700}
'''
def save(locator, name):
    image = Image.open(io.BytesIO(locator.screenshot(animations='disabled')))
    assert image.width == 1280 and image.height in (768,769), image.size
    image = image.crop((0,0,1280,768))
    image.convert('RGB').save(root/name, 'WEBP', quality=87, method=6)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':1000},color_scheme='dark',reduced_motion='reduce')
    for project in cases:
        if project.get('planned'): continue
        slug=project['slug']
        if os.getenv('PORTFOLIO_SLUG') not in (None,slug): continue
        if slug=='mwslaty':
            for lang in ('en','ar'):
                prefix='/ar' if lang=='ar' else ''
                page.goto(origin+prefix+'/work/mwslaty/',wait_until='networkidle')
                page.add_style_tag(content='.whatsapp-float{display:none!important}.mw-showcase{width:1280px;height:768px;box-sizing:border-box}.mw-cover{max-width:none;width:auto; margin-inline:0; padding:0}.mw-panel .mw-device{inline-size:227px}.mw-panel h2{min-block-size:0;margin-block-end:.5em}')
                page.evaluate('document.fonts.ready')
                save(page.locator('.mw-showcase'),f'dimensioned-mwslaty-iphone18-cover-{lang}.webp')
            continue
        desktop=project['captures']['desktop']['image']
        mobile=project['captures']['mobile']['image']
        name=escape(project['name'])
        sector=escape(project['sector'])
        tint=escape(project['tint'])
        page.goto(origin+'/work/'+slug+'/',wait_until='domcontentloaded')
        page.set_content(f"""<!doctype html><html lang=en data-theme=dark><head><meta charset=utf-8>
          <link rel=stylesheet href="{origin}/assets/site.css"><style>{office}</style></head><body>
          <main class=plate style="--accent:{tint}"><div class=identity><svg aria-hidden=true viewBox="0 0 38 30"><path fill="#fff" d="M0 30 16 0h6l16 30h-8L19 10 8 30Z"/><path fill="{tint}" d="m12 27 12-5-2-4-7 3Z"/></svg>Arrow Solutions</div>
          <div class=case-copy><p>{sector}</p><h1>{name}</h1></div>
          <div class=case-browser><span aria-hidden=true>● ● ●</span><img src="{origin}/assets/{desktop}" alt=""></div>
          <span class="iphone18-pm site-phone" data-device="iphone-18-pro-max"><i class=iphone18-buttons></i><span class=iphone18-display><img src="{origin}/assets/{mobile}" alt=""></span></span>
          </main></body></html>""",wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        save(page.locator('.plate'),f'dimensioned-{slug}-portfolio-cover-iphone18.webp')
    browser.close()
