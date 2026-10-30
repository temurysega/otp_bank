import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
out = Path('qa'); out.mkdir(exist_ok=True)
phase = sys.argv[1] if len(sys.argv)>1 else 'current'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page(viewport={'width':1440,'height':1000}, device_scale_factor=1)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:5178', wait_until='domcontentloaded')
    page.wait_for_timeout(700)
    page.screenshot(path=str(out / (phase+'-login.png')), full_page=True)
    ids=page.evaluate('OM.DATA.accounts.map(a=>a.id)')
    for acc in ids:
        page.evaluate('(id)=>{ OM.login(id); OM.state.onboarded=true; OM.save(); location.hash="#/home"; }', acc)
        page.wait_for_timeout(300)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_timeout(200)
        page.screenshot(path=str(out / (phase+'-'+acc+'-home.png')), full_page=True)
        routes=page.evaluate('OM.account.canManage?["team"]:OM.account.canAdmin?["admin"]:["shop","bonuses","wardrobe","vote","profile/me","office"]')
        for route in routes:
            page.evaluate('(r)=>location.hash="#/"+r',route)
            page.wait_for_timeout(300)
            page.screenshot(path=str(out / (phase+'-'+acc+'-'+route.replace('/','-')+'.png')), full_page=True)
        print(acc, 'screenshots done', flush=True)
    print(json.dumps({'errors':errors},ensure_ascii=False),flush=True)
    browser.close()
