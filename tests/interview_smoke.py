"""Browser smoke test using inline actual resources and a localStorage mock (no external HTTP). Optional --pack PATH tests private import."""
import argparse, json, os, mimetypes, base64, re
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--pack',type=Path);parser.add_argument('--screens',type=Path);parser.add_argument('--private-only',action='store_true');a=parser.parse_args()
root=Path(__file__).resolve().parents[1]
if a.screens:a.screens.mkdir(parents=True,exist_ok=True)
def bind(page,store=None):
 h=(root/'index.html').read_text();css=(root/'style.css').read_text();game=(root/'game.js').read_text();private=(root/'private.js').read_text()
 # Inline assets to avoid this sandbox's network-navigation policy.
 for f in (root/'assets').glob('*.webp'):
  uri='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode();path='assets/'+f.name;game=game.replace(path,uri);css=css.replace(path,uri);private=private.replace(path,uri)
 mock='<script>window.__store='+json.dumps(store or {},ensure_ascii=True).replace('<','\\u003c')+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>Object.hasOwn(__store,k)?__store[k]:null,setItem:(k,v)=>__store[k]=String(v),removeItem:k=>delete __store[k]}});Object.defineProperty(window,"indexedDB",{value:undefined});</script>'
 h=re.sub(r'<link rel="stylesheet"[^>]+>',lambda m:'<style>'+css+'</style>',h)
 h=re.sub(r'<script[^>]+src="https://telegram.org/[^"]+"[^>]*></script>',lambda m:mock,h)
 h=re.sub(r'<script defer src="(?:game|private)\.js(?:\?[^"]*)?"></script>','',h)
 h=h.replace('</body>','<script>'+game+'</script><script>'+private+'</script></body>');page.set_content(h);page.wait_for_function('typeof PUBLIC_TASKS!=="undefined" && typeof validatePack!=="undefined"')
def restart(browser,page,errors):
 store=page.evaluate('__store');page.close();p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce');p.on('pageerror',lambda e: errors.append(str(e)));bind(p,store);return p
def shot(page,name):
 if a.screens:page.screenshot(path=str(a.screens/name),full_page=True)
def fits(page):assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),page.evaluate('[document.documentElement.scrollWidth,innerWidth]')
def answer(page,correct=True):
 i=page.evaluate('taskById[activeTaskId].a');i=i if correct else (i+1)%4;page.locator(f'[data-act=answer][data-i="{i}"]').click();page.wait_for_timeout(720)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
 for w in ([] if a.private_only else [320,375,390,430,768]):
  page=browser.new_page(viewport={'width':w,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e: errors.append(str(e)));bind(page)
  assert page.evaluate('TASKS.length===8 && TASKS.every(t=>t.id.startsWith("PUB2-"))');fits(page)
  page.locator('#nav [data-act=map]').click();assert page.locator('.tree-branch').count()==20;fits(page)
  page.locator('.tree-stage[data-stage=hr]').click();page.locator('[data-act=play-route]').click();fits(page)
  if w==390:shot(page,'public_question.png')
  answer(page,False);assert page.evaluate('run.idx')==1 and page.evaluate('totalXp()')==0
  page.locator('[data-act=prev-task]').click();assert page.locator('.feedback.bad').count()==1;page.locator('[data-act=retry-answer]').click();answer(page);answer(page);assert page.evaluate('totalXp()')==200;assert page.evaluate('view')=='reward';fits(page)
  page.locator('[data-act=after-reward]').click();assert page.evaluate('selectedStage')=='screen'
  page.locator('[data-act=play-route]').click();answer(page);answer(page);assert page.evaluate('totalXp()')==400;page.locator('[data-act=after-reward]').click()
  page.locator('[data-act=play-route]').click();answer(page);answer(page);assert page.evaluate('totalXp()')==600;page.locator('[data-act=after-reward]').click()
  page.locator('[data-act=play-route]').click();answer(page);answer(page);assert page.evaluate('totalXp()')==800;assert page.evaluate('view')=='reward';fits(page)
  assert not errors,errors;page.close();print(f'{w}px: new public questions, wrong/right, retry, all 4 stages, 800 XP, no overflow/errors')
 if a.pack:
  page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e: errors.append(str(e)));bind(page)
  page.locator('#nav [data-act=profile]').click();page.locator('.private-entry summary').click();page.locator('#code-word').fill('КЕДР-27');page.locator('#code-form button').click();page.locator('#pack-file').set_input_files(str(a.pack));page.wait_for_function('pack.length===109 && interviewMode && view==="private"');assert page.evaluate('TASKS.length')==97;assert page.evaluate('pack.filter(c=>c.mode==="quiz").length')==14;assert page.evaluate('pack.filter(c=>!c.scored).length')==12;shot(page,'library.png')
  page.locator('[data-extra=play-pack]').click();assert page.locator('.tree-stage:not(:disabled)').count()==4;assert page.locator('.tree-branch.empty:disabled').count()==2;fits(page);shot(page,'full_map.png')
  assert page.evaluate('stageProgress("hr").total')==4;assert page.evaluate('stageProgress("screen").total')==56;assert page.evaluate('stageProgress("deep").total')==29;assert page.evaluate('stageProgress("arch").total')==8
  assert page.evaluate('routeTaskIds("screen","bundle:go").length')==56;assert page.evaluate('routeTaskIds("screen","bundle:nogo").every(id=>!taskById[id].isGo)')
  page.locator('.tree-stage[data-stage=hr]').click();page.locator('[data-act=play-task][data-id="RQ-014"]').click();assert page.locator('textarea, .answers').count()==0;assert page.locator('.full-solution').count()==0;shot(page,'open_question.png');page.locator('[data-act=reveal-answer]').click();assert page.locator('.full-solution[open]').count()==1;assert 'flame graph' in page.locator('.full-solution').inner_text();shot(page,'solution.png');page.locator('[data-act=answer][data-i="2"]').click();page.wait_for_timeout(720);assert page.evaluate('state.wrong["RQ-014"]===true && totalXp()===0');assert page.evaluate('activeTaskId')=='RQ-015';assert page.locator('.answers, textarea').count()==0;assert page.locator('.original-question').count()==1
  # Swipe right (in-page touch events) and prior response are retained.
  page.evaluate('''()=>{const el=document.querySelector('.question-shell');const t=(x)=>new Touch({identifier:1,target:el,clientX:x,clientY:100});el.dispatchEvent(new TouchEvent('touchstart',{touches:[t(20)],changedTouches:[t(20)],bubbles:true}));el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[t(150)],bubbles:true,cancelable:true}));}''');assert page.evaluate('activeTaskId')=='RQ-014';assert page.locator('.full-solution[open]').count()==1
  page.locator('[data-act=retry-answer]').click();page.locator('[data-act=reveal-answer]').click();page.locator('[data-act=answer][data-i="3"]').click();page.wait_for_timeout(720);assert page.evaluate('totalXp()')==100
  page.locator('[data-act=prev-task]').click();page.locator('[data-act=retry-answer]').click();page.locator('[data-act=reveal-answer]').click();page.locator('[data-act=answer][data-i="3"]').click();page.wait_for_timeout(720);assert page.evaluate('totalXp()')==100
  # Test the original format of a quiz card and the separate quiz route.
  page.locator('#nav [data-act=map]').click();page.locator('.tree-stage[data-stage=hr]').click();page.locator('[data-act=play-task][data-id="RQ-013"]').click();assert page.locator('.answers, textarea, .full-solution').count()==0;page.locator('[data-act=next-task]').click();assert page.evaluate('activeTaskId')=='RQ-014';assert page.evaluate('totalXp()')==100;assert not page.evaluate('Boolean(state.wrong["RQ-013"])')
  page.locator('#nav [data-act=map]').click();page.locator('.tree-stage[data-stage=hr]').click();page.locator('[data-act=play-tests]').click();assert page.evaluate('run.format')=='quiz';assert page.locator('.answers .option').count()==4;assert page.locator('textarea').count()==0;answer(page,False);assert page.evaluate('totalXp()')==100
  # Cache task: interface visible, implementation hidden, no text field, next without rating.
  page.evaluate('openStage("deep");selectedRoute="topic:Live Coding";render()');page.locator('[data-act=play-task][data-id="RQ-067"]').click();assert 'Get(k string)' in page.locator('.original-question').inner_text();assert 'type MemoryCache struct' not in page.locator('.question-card').inner_text();assert page.locator('textarea,.answers').count()==0;shot(page,'cache_hidden.png');page.locator('[data-act=reveal-answer]').click();assert 'type MemoryCache struct' in page.locator('.full-solution').inner_text();assert page.locator('.full-solution pre').count()>0;shot(page,'cache_revealed.png');page.locator('[data-act=next-task]').click();assert page.evaluate('totalXp()')==100
  # New answer label appears and the answer remains hidden until requested.
  page.evaluate('openStage("screen");selectedRoute="topic:Linux / ОС";render()');page.locator('[data-act=play-task][data-id="RQ-019"]').click();assert page.locator('.new-answer-label').count()==1;assert page.locator('.full-solution').count()==0;page.locator('[data-act=reveal-answer]').click();assert 'Новый ответ' in page.locator('.full-solution').inner_text();shot(page,'new_answer.png')
  # Long original source, image, real code. Answer remains hidden until explicitly opened.
  page.locator('#nav [data-act=map]').click();page.locator('.tree-stage[data-stage=screen]').click();page.locator('[data-act=route][data-key="topic:SQL"]').click();page.locator('[data-act=play-task][data-id="RQ-055"]').click();assert page.locator('.source-image').count()==1;assert page.locator('.original-question pre').count()>0;fits(page);shot(page,'sql_original.png')
  page=restart(browser,page,errors);page.wait_for_function('interviewMode && TASKS.length===97');assert page.evaluate('totalXp()')==100;assert page.evaluate('pack.length')==109
  page.locator('#nav [data-act=profile]').click();page.locator('[data-extra=enter]').click();page.locator('[data-extra-filter=stage]').select_option('screen');assert page.evaluate('extraPool().length')==62;page.locator('[data-extra=ticket]').click();assert page.evaluate('ticket.ids.length')==3;assert page.evaluate('ticket.ids.every(id=>pack.find(c=>c.id===id).scored)');page.locator('[data-extra=reveal]').click();page.locator('[data-extra=rate][data-rate="3"]').click();assert page.evaluate('ticket.idx')==1
  page.locator('[data-extra=back]').click();page.locator('[data-extra=play-public]').click();assert page.evaluate('!interviewMode && TASKS.length===8 && totalXp()===0');page=restart(browser,page,errors);page.wait_for_function('pack.length===109');assert page.evaluate('!interviewMode');assert not errors,errors;page.close();print('Private 109/97/12/14, 4 stages, filters, source images/code, open answer, swipe, XP, persistence, tickets, mode switching: PASS')
 browser.close()
