"""Smoke-check the delivered standalone HTML with external network requests disabled."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
project = Path(__file__).resolve().parents[1]
os.chdir(project)
(project/'qa').mkdir(exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(channel='msedge',headless=True)
 page=browser.new_page(viewport={'width':1440,'height':1000},locale='ru-RU',timezone_id='Europe/Moscow')
 page.route('https://**/*',lambda r:r.abort())
 errors=[];checks=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((project/'release'/'ОТП-Мания.html').as_uri(),wait_until='domcontentloaded')
 page.wait_for_selector('[data-login="egor"]')
 assert page.locator('[data-login]').count()==5
 checks.append('Standalone login renders all five roles without external assets')
 page.screenshot(path='qa/final-login.png',full_page=True)
 for id,route in [('egor','team'),('timur','home'),('anna','wardrobe'),('eva','admin'),('irina','admin')]:
  page.evaluate('([id,route])=>{ OM.logout(); OM.login(id); OM.state.onboarded=true; OM.save(); const h="#/"+route; if(location.hash===h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash=h; }',[id,route])
  page.wait_for_timeout(200)
  assert page.locator('#main').inner_text().strip()
  assert not page.evaluate('document.body.innerText.includes("NaN")')
  checks.append('Standalone role '+id+' renders '+route)
  if id=='timur':
   page.screenshot(path='qa/final-employee.png',full_page=True)
   page.set_viewport_size({'width':390,'height':844});page.screenshot(path='qa/final-employee-mobile.png',full_page=True)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.set_viewport_size({'width':1440,'height':1000})
 assert not errors,errors
 checks.append('No JavaScript errors; employee mobile fits 390px')
 Path('qa/release-results.json').write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'checks':len(checks),'errors':errors},ensure_ascii=False),flush=True)
 browser.close()
