from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, os, re, json
p=Path(__file__).resolve().parents[1]; out=Path(os.environ.get('DQ_SCREENSHOTS','/tmp/dq-illustrated-qa'));out.mkdir(parents=True,exist_ok=True)
h=(p/'index.html').read_text();css=(p/'style.css').read_text();js=(p/'game.js').read_text();private=(p/'private.js').read_text()
for f in (p/'assets').glob('*.webp'):
 u='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode();css=css.replace('assets/'+f.name,u);js=js.replace('assets/'+f.name,u)
h=re.sub(r'<link rel="stylesheet" href="style.css[^\"]*">',lambda _: '<style>'+css+'</style>',h)
h=h.replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>','<script>Object.defineProperty(window,"localStorage",{value:(()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};})()});</script>')
h=re.sub(r'<script defer src="(?:game\.js[^\"]*|private\.js)"></script>','',h).replace('</body>','<script>'+js+'</script><script>'+private+'</script></body>')

def check(page):
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.evaluate('document.body.dataset.screen')
 assert page.evaluate("Array.from(document.querySelectorAll('#app img')).every(i=>i.complete&&i.naturalWidth>0)"), 'missing art'

def screen(page,name):
 page.wait_for_timeout(120);check(page);page.screenshot(path=str(out/f'{name}.png'),full_page=True)

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
 for w,height in ([] if os.environ.get("DQ_SKIP_VIEWPORTS") else [(320,568),(375,667),(390,844),(430,932),(768,844)]):
  page=b.new_page(viewport={'width':w,'height':height},has_touch=True,is_mobile=True,reduced_motion='reduce');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(h,wait_until='load');check(page)
  assert page.locator('.splash-play').is_visible();page.locator('#nav [data-act=map]').click();page.wait_for_timeout(120);check(page);assert page.locator('.tree-branch').count()==20;assert page.locator('.tree-branch.empty:disabled').count()==13
  assert page.evaluate("Array.from(document.querySelectorAll('.tree-branch')).every(el=>el.getBoundingClientRect().height>=44&&el.querySelector('.branch-name').scrollWidth<=el.querySelector('.branch-name').clientWidth+2)")
  if w==390:screen(page,'map')
  page.locator('.tree-stage[data-stage=hr]').click();page.wait_for_timeout(100);check(page);page.locator('[data-act=play-route]').click();page.wait_for_timeout(100);check(page)
  assert page.evaluate("Array.from(document.querySelectorAll('.option')).every(b=>b.getBoundingClientRect().height>=44)")
  if w==390:screen(page,'question')
  page.locator('[data-act=answer][data-i="0"]').click();page.wait_for_timeout(800);assert page.evaluate('activeTaskId')=='hr02';assert page.evaluate('state.wrong.hr01')
  page.locator('[data-act=prev-task]').click();assert page.evaluate('activeTaskId')=='hr01';assert page.locator('.feedback.bad').is_visible()
  page.locator('[data-act=retry-answer]').click();page.locator('[data-act=answer][data-i="1"]').click();page.wait_for_timeout(800);page.locator('[data-act=answer][data-i="2"]').click();page.wait_for_timeout(800);assert page.evaluate('totalXp()')==200;assert page.evaluate('isStageUnlocked("screen")');assert page.locator('.victory-screen').is_visible()
  if w==390:screen(page,'reward')
  page.locator('[data-act=after-reward]').click();page.wait_for_timeout(100);check(page);assert page.locator('.route-chip.empty:disabled').count()>0
  if w==390:screen(page,'stage')
  page.locator('#nav [data-act=review]').click();page.wait_for_timeout(100);check(page)
  if w==390:screen(page,'review')
  page.locator('#nav [data-act=profile]').click();page.wait_for_timeout(100);check(page);assert page.locator('#extra-slot').is_visible()
  if w==390:screen(page,'profile')
  assert not errs,errs;print(w,height,'all seven screens + quiz regression OK',flush=True);page.close()
 # Old progress and private data remain unaffected.
 page=b.new_page(viewport={'width':390,'height':844});page.set_content(h);page.evaluate('''()=>{localStorage.setItem(key,JSON.stringify({done:{b01:true,b02:true,b03:true,b04:true,b05:true,b06:true},wrong:{},due:{},step:{}}));state=JSON.parse(localStorage.getItem(key));render()}''');assert page.evaluate('totalXp()')==600
 page.locator('#nav [data-act=profile]').click();assert page.locator('#extra-slot').is_visible();print('Migration IDs retain 600 XP; private entry present',flush=True);page.close()
 # All stages, true touch gesture, replay, and local library.
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce');errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(h,wait_until='load')
 page.locator('.splash-play').click();page.locator('[data-act=play-route]').click();page.locator('[data-act=answer][data-i="1"]').click();page.wait_for_timeout(800)
 assert page.evaluate('activeTaskId')=='hr02'
 page.evaluate("""()=>{const el=document.querySelector('#app');const t=(x)=>new Touch({identifier:1,target:el,clientX:x,clientY:240});el.dispatchEvent(new TouchEvent('touchstart',{touches:[t(60)],changedTouches:[t(60)],bubbles:true}));el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[t(180)],bubbles:true,cancelable:true}))}""")
 assert page.evaluate('activeTaskId')=='hr01';assert page.locator('.feedback.ok').is_visible();page.locator('[data-act=retry-answer]').click();page.locator('[data-act=answer][data-i="1"]').click();page.wait_for_timeout(800);assert page.evaluate('totalXp()')==100
 page.locator('[data-act=answer][data-i="2"]').click();page.wait_for_timeout(800);assert page.evaluate('totalXp()')==200
 for stage in ['screen','deep','arch']:
  page.locator('[data-act=after-reward]').click();assert page.evaluate('selectedStage')==stage;page.locator('[data-act=play-route]').click()
  for n in range(2):
   correct=page.evaluate('taskById[activeTaskId].a');page.locator(f'[data-act=answer][data-i="{correct}"]').click();page.wait_for_timeout(800)
  assert page.locator('.victory-screen').is_visible()
 assert page.evaluate('totalXp()')==800;page.locator('[data-act=after-reward]').click();assert page.locator('.tree-finish.won').is_visible();screen(page,'map_completed')
 page.locator('#nav [data-act=profile]').click();page.locator('.private-entry summary').click();page.locator('#code-word').fill('bad');page.locator('#code-form button').click();assert page.locator('#code-error').inner_text();page.locator('#code-word').fill('КЕДР-27');page.locator('#code-form button').click();assert page.locator('#pack-file').count()==1
 path=os.environ.get('DQ_PRIVATE_PACK')
 if path:
  page.locator('#pack-file').set_input_files(path);page.wait_for_function('pack.length===300');assert page.evaluate('pack.length')==300;page.locator('select[data-extra-filter=stage]').select_option('Скрининг');assert page.evaluate('extraPool().length')>0;page.locator('[data-extra=ticket]').click();page.locator('[data-extra=reveal]').click();page.locator('[data-extra=rate][data-rate="3"]').click();assert page.evaluate('ticket.idx')==1
  print('Private pack: 300 records, filter, ticket, reveal, rating OK',flush=True)
 else:
  fixture={'format':'dq-private-v1','cards':[{'id':'test-1','title':'Тест','topic':'Go','stage':'Скрининг','type':'Теория','company':'Тест','source':'Синтетический тест','status':'Тест','question':[['p','Вопрос']],'answer':[['p','Ответ']]}]};page.locator('#pack-file').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(fixture).encode()});page.wait_for_function('pack.length===1');page.locator('[data-extra=ticket]').click();page.locator('[data-extra=reveal]').click();page.locator('[data-extra=rate][data-rate="3"]').click();assert page.evaluate('ticket.finished')
  print('Synthetic private pack, ticket and rating OK',flush=True)
 assert not errs,errs;print('All four stages, swipe, duplicate XP, finish and private library OK',flush=True);b.close()
