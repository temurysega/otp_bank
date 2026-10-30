"""Browser acceptance checks for the core multi-role journeys (isolated browser storage)."""
import sys,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport={'width':1440,'height':1000}); page.set_default_timeout(10000)
 errors=[]; passed=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  page.evaluate('(r)=>location.hash="#/"+r',r);page.wait_for_timeout(180)
 def login(id):
  if page.locator('[data-me]').count():
   page.locator('[data-me]').click();page.locator('[data-mswitch]').click()
  page.locator('[data-login="'+id+'"]').click()
  page.wait_for_timeout(1600)
  if page.locator('[data-skip]').count():page.locator('[data-skip]').click()
  page.wait_for_timeout(100)
 def check(condition,label):
  assert condition,label
  passed.append(label);print('PASS',label,flush=True)
 page.goto('http://localhost:5178',wait_until='domcontentloaded')
 login('egor');route('team')
 page.locator('[data-act="award"][data-review="rv2"]').click()
 page.locator('[data-give]').click()
 check(page.evaluate('OM.state.mgr.awards.some(a=>a.who==="timur")'),'Manager award accepted')
 login('timur');route('bonuses')
 award=page.evaluate('OM.state.pending.find(x=>x.from==="egor"&&x.kind==="award")')
 check(bool(award),'Employee received manager award')
 page.locator('[data-act="claim"][data-id="'+award['id']+'"]').click()
 check(page.evaluate('OM.state.balance.ru')==award['amount'],'Award credited once')
 page.reload(wait_until='domcontentloaded');page.wait_for_timeout(150)
 check(page.evaluate('OM.state.balance.ru')==award['amount'],'Balance survives reload')
 route('home');page.locator('.quick [data-act="thank"]').click()
 page.locator('[data-in="q"]').fill('Анна')
 page.locator('[data-pick="anna"]').click()
 page.locator('[data-in="what"]').fill('Проверила выгрузку для закрытия месяца')
 page.locator('[data-in="help"]').fill('Убрала ошибки, отчёт ушёл вовремя')
 page.locator('[data-cat="result"]').click();page.locator('[data-vis="private"]').click();page.locator('[data-send]').click()
 check(page.evaluate('!OM.feed().some(f=>f.what==="Проверила выгрузку для закрытия месяца")'),'Private thanks excluded from public feed')
 page.locator('#modal-root [data-close]').last.click()
 page.locator('[data-act="completeTask"]').first.click()
 page.locator('[name="evidence"]').fill('Подготовлен FAQ из 12 ответов, проверен наставником')
 page.locator('[data-flow] button[type="submit"]').click()
 check(page.evaluate('OM.store.tasks().some(t=>t.who===OM.meId&&t.status==="review")'),'Employee task submitted for review')
 task=page.evaluate('OM.store.tasks().find(t=>t.who===OM.meId&&t.status==="review").id')
 login('egor');route('team')
 btn=page.locator('[data-task-review="'+task+'"][data-ok="1"]')
 if not btn.count():
  print('TASK BUTTONS',page.locator('[data-task-review]').evaluate_all('(els)=>els.map(e=>e.outerHTML)'),flush=True)
  raise AssertionError('Task approval button contract')
 btn.click()
 check(page.evaluate('(id)=>OM.store.tasks().find(t=>t.id===id).status',task)=='done','Manager confirmed task')
 login('timur');route('home')
 check(page.evaluate('OM.state.taskStreak.weeks')==1,'Confirmed task advances weekly streak once')
 route('admin');check(page.url.endswith('#/home'),'Employee cannot enter admin')
 # Login-page history must not silently log an employee out.
 route('login');check(page.evaluate('OM.account.id')=='timur','Back to login preserves active session')
 route('office');page.wait_for_timeout(500)
 for zone in ['reception','wardrobe','team','gallery','academy','lab']:
  if page.locator('#modal-root [data-close]').count():page.locator('#modal-root [data-close]').first.click()
  route('office')
  page.locator('button[data-zone="'+zone+'"]').click()
  page.wait_for_function('(id)=>OM.state.visited.includes(id)',arg=zone,timeout=20000)
  page.wait_for_timeout(1000)
 check(page.evaluate('OM.store.routeDone()'),'Employee walked all six office zones')
 check(not errors,'No JavaScript errors in core journeys')
 Path('qa').mkdir(exist_ok=True)
 Path('qa/core-results.json').write_text(json.dumps({'passed':passed,'errors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
 b.close()
