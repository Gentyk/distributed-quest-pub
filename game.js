'use strict';
const STAGES=[
  {id:'hr',order:1,title:'HR-скрининг',subtitle:'Стартовый рубеж',icon:'🎙️',intro:'Разогрев перед технической частью: самопрезентация, мотивация и стиль ответа.'},
  {id:'screen',order:2,title:'Скрининг и алгоритмы',subtitle:'Тропы базовых знаний',icon:'🧠',intro:'Короткие технические вопросы и базовые алгоритмы.'},
  {id:'deep',order:3,title:'Глубокий скрининг и Live Coding',subtitle:'Мост к боевым задачам',icon:'⚙️',intro:'Go internals, конкурентность и более глубокий технический разговор.'},
  {id:'arch',order:4,title:'Архитектура',subtitle:'Финальная цитадель',icon:'🏰',intro:'Системное мышление, надёжность и архитектурные компромиссы.'}
];

const TASKS=[
  {id:'hr01',stage:'hr',topic:'HR',family:'hr',isGo:false,title:'Самопрезентация',q:'Какой ответ обычно лучше на открытии HR-скрининга, когда просят коротко рассказать о себе?',opts:['Полный пересказ биографии с детства','Структурированный рассказ: текущая роль, ключевой опыт, сильные стороны и цель перехода','Сразу спросить уровень зарплаты и бонусы','Перечислить все технологии без контекста'],a:1,why:'На старте ценится короткая структурированная самопрезентация: кто ты сейчас, в чём силён, какой релевантный опыт и зачем рассматриваешь позицию.'},
  {id:'hr02',stage:'hr',topic:'HR',family:'hr',isGo:false,title:'Мотивация перехода',q:'Как лучше формулировать причину смены работы на HR-этапе?',opts:['Жаловаться на коллег и руководство','Говорить только про деньги','Фокусироваться на профессиональном росте, продуктовых задачах и желаемом следующем шаге','Отвечать: «Просто захотелось попробовать»'],a:2,why:'Сильный ответ показывает осознанную мотивацию: рост, влияние на продукт, новая сложность задач, зона ответственности. Это звучит взрослее и надёжнее.'},

{id:'b01',stage:'deep',isGo:true,title:'Срезы в Go',topic:'Go internals',q:'Что произойдёт при append к срезу, если его ёмкости достаточно?',code:'a := []int{1, 2, 3}\nb := a[:1]\nb = append(b, 9)\nfmt.Println(a)',opts:['[1 9 3]','[1 2 3]','[1 9]','Паника'],a:0,why:'Срезы a и b разделяют массив. При достаточной cap append использует тот же массив, поэтому a[1] становится 9. Длина a не меняется.'},
{id:'b02',stage:'screen',isGo:false,title:'Транзакции',topic:'БД',q:'Какое свойство ACID гарантирует, что транзакция либо выполняется полностью, либо не выполняется вовсе?',opts:['Изоляция','Атомарность','Долговечность','Согласованность'],a:1,why:'Атомарность обеспечивает принцип «всё или ничего». При откате изменения транзакции не должны стать видимым частичным результатом.'},
{id:'b03',stage:'screen',isGo:false,title:'Правильные скобки',topic:'Алгоритмы',q:'Какую структуру данных удобно использовать для проверки правильной вложенности скобок за O(n)?',code:'s := "({[]})"',opts:['Очередь FIFO','Стек','Отсортированный массив','Двоичное дерево поиска'],a:1,why:'Стек хранит незакрытые открывающие скобки. Закрывающая должна совпадать с вершиной. В конце стек пуст. Время O(n), память O(n) в худшем случае.'},
{id:'b04',stage:'deep',isGo:false,title:'Дубликаты в SQL',topic:'SQL',q:'Как найти адреса email, встречающиеся в таблице users более одного раза?',opts:['SELECT DISTINCT email FROM users','SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1','SELECT email FROM users WHERE COUNT(*) > 1','SELECT email FROM users ORDER BY email'],a:1,why:'GROUP BY собирает записи по email, а HAVING фильтрует группы после агрегации. Если NULL не должен считаться адресом, добавь WHERE email IS NOT NULL.'},
{id:'b05',stage:'arch',isGo:false,title:'Сетевое разделение',topic:'Архитектура',q:'Чем приходится жертвовать при сетевом разделении, если система сохраняет линейризуемость?',opts:['Доступностью части запросов','Хранением данных на диске','Любой репликацией','Шифрованием'],a:0,why:'При partition теорема CAP не позволяет одновременно гарантировать линейризуемость и ответ на каждый запрос к неотказавшему узлу. Система может отклонять запросы, чтобы сохранить согласованность.'},
{id:'b06',stage:'arch',isGo:false,title:'Надёжная публикация',topic:'Архитектура',q:'Как transactional outbox связывает изменение бизнес-данных и отправку события?',opts:['Отправляет событие до транзакции','Сохраняет изменение и запись outbox в одной транзакции БД','Отключает повторные доставки в брокере','Создаёт глобальную транзакцию Kafka и БД'],a:1,why:'Бизнес-изменение и outbox фиксируются атомарно в БД. Отдельный обработчик публикует событие; потребитель должен учитывать повторную доставку.'}
];

const TOPIC_STRUCTURE={
  screen:{
    title:'Скрининг и алгоритмы',
    topics:['БД','SQL','Linux / ОС','Сети','Алгоритмы','Go','Общая теория'],
    groups:['Всё с Go','Всё без Go']
  },
  deep:{
    title:'Глубокий скрининг и Live Coding',
    topics:['БД','SQL','Linux / ОС','Сети','Алгоритмы','Go internals','Конкурентность','Live Coding','Kafka'],
    groups:['Всё с Go','Всё без Go']
  }
};

const taskById=Object.fromEntries(TASKS.map(t=>[t.id,t]));
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand()}catch{}
const key='dq-beta-v1:'+(tg?.initDataUnsafe?.user?.id||'browser');
let state={done:{},wrong:{},due:{},step:{}};
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&typeof old==='object'){for(const k of ['done','wrong','due','step'])if(old[k]&&typeof old[k]==='object')state[k]=old[k]}}catch{}
let homeStage=null;
let view='home',selectedStage='hr',selectedRoute='',activeTaskId=null,activeSelection=null,run=null,rewardStage=null,storageError=false,autoTimer=0,touchStart=null;

const stageTasks=id=>TASKS.filter(t=>t.stage===id);
function header(){return statusHeader()}
const taskDone=id=>state.done[id]===true;
const totalDone=()=>TASKS.filter(t=>taskDone(t.id)).length;
const totalXp=()=>totalDone()*100;
const stageProgress=id=>({done:stageTasks(id).filter(t=>taskDone(t.id)).length,total:stageTasks(id).length});
const stageIndex=id=>STAGES.findIndex(s=>s.id===id);
const stageInfo=id=>STAGES[stageIndex(id)];
function isStageUnlocked(id){const idx=stageIndex(id);if(idx<0)return false;return STAGES.slice(0,idx).every(s=>stageProgress(s.id).done===stageProgress(s.id).total)}
function currentStageId(){return STAGES.find(s=>isStageUnlocked(s.id)&&stageProgress(s.id).done<stageProgress(s.id).total)?.id||STAGES[STAGES.length-1].id}
function nextLevelNumber(){return Math.min(STAGES.length,stageIndex(currentStageId())+1)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageError=false}catch{storageError=true}}
function clearAuto(){if(autoTimer){clearTimeout(autoTimer);autoTimer=0}}
function go(v){clearAuto();if(v!=='reward')rewardStage=null;view=v;activeTaskId=null;activeSelection=null;if(v!=='task')run=v==='reward'?run:null;render();if(v==='map'){const el=document.querySelector('[data-tier="'+currentStageId()+'"]');if(el)el.scrollIntoView({block:'center',behavior:'instant'});else window.scrollTo(0,0)}else window.scrollTo(0,0)}

function availableRoutes(stageId){
  const tasks=stageTasks(stageId);
  
  if(stageId==='screen' || stageId==='deep'){
    const sections=[];
    const struct=TOPIC_STRUCTURE[stageId];
    const topicItems=struct.topics.map(label=>({key:`topic:${label}`,label,count:tasks.filter(t=>t.topic===label).length,ids:tasks.filter(t=>t.topic===label).map(t=>t.id)}));
    if(topicItems.length)sections.push({title:'По темам',items:topicItems});
    const bundles=[];
    const withGo=tasks.some(t=>t.isGo)?tasks.map(t=>t.id):[];
    const withoutGo=tasks.filter(t=>!t.isGo).map(t=>t.id);
    bundles.push({key:'bundle:go',label:'Всё с Go',count:withGo.length,ids:withGo});
    bundles.push({key:'bundle:nogo',label:'Всё без Go',count:withoutGo.length,ids:withoutGo});
    if(bundles.length)sections.push({title:'Быстрые подборки',items:bundles});
    return sections;
  }
  return [{title:'Доступные задания',items:[{key:'bundle:all',label:'Все задания',count:tasks.length,ids:tasks.map(t=>t.id)}]}];
}
function flatRoutes(stageId){return availableRoutes(stageId).flatMap(section=>section.items)}
function routeTaskIds(stageId,routeKey){const flat=flatRoutes(stageId);if(!flat.length)return[];return (flat.find(x=>x.key===routeKey)||flat.find(x=>x.count)||flat[0]).ids.slice()}
function selectStage(stageId){selectedStage=stageId;const routes=flatRoutes(stageId).filter(r=>r.count>0);selectedRoute=routes.find(r=>r.key==='bundle:go'||r.key==='bundle:nogo')?.key||routes[0]?.key||''}
function openStage(stageId){if(!isStageUnlocked(stageId)||!stageTasks(stageId).length)return;rewardStage=null;selectStage(stageId);run=null;activeTaskId=null;activeSelection=null;view='stage';render();window.scrollTo(0,0)}

function reviewTaskIds(){return TASKS.filter(t=>state.wrong[t.id]||Number(state.due[t.id]||Infinity)<=Date.now()||taskDone(t.id)).map(t=>t.id)}
function openRun(ids,startId=null,source='stage'){
  clearAuto();
  if(!ids.length)return;
  let idx=0;
  if(startId&&ids.includes(startId))idx=ids.indexOf(startId); else {
    const firstUnsolved=ids.findIndex(id=>!taskDone(id));
    idx=firstUnsolved>=0?firstUnsolved:0;
  }
  run={ids,idx,source,stageId:taskById[ids[idx]].stage,routeKey:selectedRoute,memo:{},stageAtStart:selectedStage};
  openRunIndex(idx);
}
function openRunIndex(idx){clearAuto();if(!run)return;run.idx=Math.max(0,Math.min(idx,run.ids.length-1));activeTaskId=run.ids[run.idx];activeSelection=run.memo[activeTaskId]??null;view='task';render();window.scrollTo(0,0)}
function beginSelectedStage(startId){openRun(routeTaskIds(selectedStage,selectedRoute),startId,'stage')}
function beginReview(startId){const ids=reviewTaskIds();if(!ids.length)return;openRun(ids,startId,'review')}

function markAnswer(task,answerIndex){
  const correct=answerIndex===task.a; const id=task.id; const stageId=task.stage; const solvedBefore=taskDone(id); const stageBefore=stageProgress(stageId).done;
  if(correct){state.done[id]=true; delete state.wrong[id]; const step=run?.source==='review'&&solvedBefore?Math.min(5,(state.step[id]??0)+1):0; state.step[id]=step; state.due[id]=Date.now()+[1,3,7,14,30,60][step]*86400000; if(run?.source==='stage'&&stageBefore<stageProgress(stageId).total&&stageProgress(stageId).done===stageProgress(stageId).total)rewardStage=stageId}
  else{state.wrong[id]=true; state.step[id]=0; state.due[id]=Date.now()+86400000}
  save();
  try{tg?.HapticFeedback?.notificationOccurred(correct?'success':'error')}catch{}
}
function answer(i){if(!activeTaskId||activeSelection!==null)return; const task=taskById[activeTaskId]; if(!task||i<0||i>=task.opts.length)return; activeSelection=i; if(run)run.memo[activeTaskId]=i; markAnswer(task,i); render(); autoTimer=setTimeout(()=>advanceRun(1),650)}
function advanceRun(dir){clearAuto(); if(!run)return; if(dir<0){if(view!=='task')openRunIndex(run.idx);else if(run.idx>0)openRunIndex(run.idx-1);return;} if(run.idx<run.ids.length-1){openRunIndex(run.idx+1); return;} const source=run.source,stageId=run.stageId; activeTaskId=null; activeSelection=null; if(source==='stage'&&rewardStage===stageId){view='reward'; render(); window.scrollTo(0,0); return;} if(source==='review'){view='review'; render(); window.scrollTo(0,0); return;} view='stage';render();window.scrollTo(0,0)}

function routeLabel(key){if(key.startsWith('topic:'))return key.slice(6); if(key==='bundle:go')return 'Всё с Go'; if(key==='bundle:nogo')return 'Всё без Go'; return 'Все задания'}
function stageStars(id){const {done,total}=stageProgress(id); return `<span class="stars">${'★'.repeat(done)}${'☆'.repeat(Math.max(0,total-done))}</span>`}
function statusHeader(){
  const lvl=nextLevelNumber(); const heroStage=stageInfo(currentStageId());
  return `<header class="top"><div class="hero-badge">${esc(heroStage.icon)}</div><div class="status"><small>Путь героя</small><b>Этап ${lvl} из ${STAGES.length}</b><div class="meter"><i style="width:${Math.min(100,totalDone()/TASKS.length*100)}%"></i></div></div><span class="pill">★ ${totalDone()}/${TASKS.length}</span><span class="pill">${totalXp()} опыта</span></header>`
}
const topicIcon={'БД':'▤','SQL':'▥','Linux / ОС':'›_','Сети':'⌘','Алгоритмы':'◇','Go':'Go','Общая теория':'▣','Go internals':'⚙','Конкурентность':'⇄','Live Coding':'‹/›','Kafka':'⋮','Всё с Go':'Go','Всё без Go':'◈'};
function treeRoute(stage,item){const empty=!item.count,locked=!isStageUnlocked(stage.id),solved=item.ids.filter(taskDone).length;return `<button class="tree-branch ${empty?'empty':locked?'branch-locked':solved===item.count?'branch-done':'branch-ready'}" data-act="tree-route" data-stage="${stage.id}" data-key="${esc(item.key)}" ${empty||locked?'disabled':''}><span class="branch-symbol" aria-hidden="true">${esc(topicIcon[item.label]||'◇')}</span><span class="branch-name">${esc(item.label)}<small>${empty?'Скоро':locked?'🔒 '+item.count+' зад.':solved+'/'+item.count+' ★'}</small></span></button>`}
function treeBoughs(stage){const routes=availableRoutes(stage.id);const topics=routes.find(r=>r.title==='По темам')?.items||[],bundles=routes.find(r=>r.title==='Быстрые подборки')?.items||[];if(!topics.length)return '';const mid=Math.ceil(topics.length/2);return `<div class="tree-boughs"><div class="branch-column">${topics.slice(0,mid).map(t=>treeRoute(stage,t)).join('')}</div><div class="branch-spine" aria-hidden="true"><i></i><i></i><i></i></div><div class="branch-column right-bough">${topics.slice(mid).map(t=>treeRoute(stage,t)).join('')}</div></div><div class="bundle-boughs">${bundles.map(t=>treeRoute(stage,t)).join('')}</div>`}
function treeHero(){return `<svg viewBox="0 0 64 77" width="64" height="77" aria-hidden="true"><ellipse cx="33" cy="69" rx="25" ry="6" fill="#ffd65b" opacity=".8"/><ellipse cx="33" cy="69" rx="19" ry="3" fill="#fff2a1"/><g class="tree-hero-body" transform="translate(34 65)"><path d="M-7-31Q-26-33-30-20Q-21-26-8-20Z" fill="#c94d3b" stroke="#733b2e" stroke-width="2"/><rect x="-15" y="-30" width="14" height="23" rx="6" fill="#ad7a45" stroke="#62412d" stroke-width="2"/><path d="M-9-11L-12 0-3 3 3-9M4-10L10-3 10 3 3 3" fill="#765139" stroke="#49372b" stroke-width="2"/><path d="M-9-29Q2-33 10-23L8-10-8-10Z" fill="#507f9e" stroke="#314f64" stroke-width="2"/><path d="M2-23L10-18 15-21" stroke="#e9b77f" stroke-width="6" stroke-linecap="round"/><path d="M-9-27Q1-24 9-27L8-31-8-31Z" fill="#e16549" stroke="#98463b"/><circle cx="1" cy="-40" r="13" fill="#f0c99a" stroke="#7c5340" stroke-width="2"/><path d="M-12-40Q-15-53-2-55L4-59 8-53 16-53 12-47 18-42 9-41 5-46 1-41-5-44-10-37Z" fill="#5b3b2b" stroke="#382e2b" stroke-width="2" stroke-linejoin="round"/><ellipse cx="8" cy="-38" rx="2" ry="2.8" fill="#392e2a"/><path d="M8-32q3 1 5-2" stroke="#985b48" fill="none" stroke-linecap="round"/></g></svg>`}
function treeLandscape(){
 const rnd=(n)=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
 const leafColors=['#204c40','#306a4c','#4f8855','#79a363','#a4bc76'];
 const bloomColors=['#624f7e','#956a9e','#b880b2','#d49fc6','#ecc3d7'];
 const groves=[[8,30,87,65,44,1],[96,5,85,54,44,1],[270,5,103,63,53,1],[355,78,60,90,35,1],[7,215,38,120,28,0],[354,315,38,115,31,0],[11,494,55,96,34,0],[352,585,43,122,31,0],[12,800,48,120,34,0],[353,920,42,130,34,0],[7,1150,53,125,35,0],[352,1250,55,125,34,0],[41,1390,75,60,34,0],[322,1395,78,52,34,0]];
 let leaves='';for(let g=0;g<groves.length;g++){const [cx,cy,rx,ry,n,pink]=groves[g];for(let j=0;j<n;j++){const k=g*80+j;const ang=rnd(k+9)*Math.PI*2,rad=Math.sqrt(rnd(k+1));const x=cx+Math.cos(ang)*rx*rad,y=cy+Math.sin(ang)*ry*rad;const w=7+rnd(k+22)*13,h=w*(.6+rnd(k+31)*.4),color=(pink?bloomColors:leafColors)[Math.min(4,Math.floor(rnd(k+15)*5))];leaves+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${w.toFixed(1)}" ry="${h.toFixed(1)}" fill="${color}" transform="rotate(${Math.round(rnd(k+40)*150-75)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}}
 const boughs=['M174 248 C138 220 107 225 48 178','M184 338 C233 303 287 320 341 247','M169 529 C123 478 76 510 5 433','M190 613 C240 553 285 603 360 515','M163 814 C117 751 51 794 0 713','M191 875 C240 814 294 856 359 775','M163 1095 C119 1050 51 1084 7 1018','M184 1172 C245 1112 295 1185 360 1098'];
 const sparks=Array.from({length:42},(_,i)=>`<circle cx="${Math.round(rnd(i+600)*360)}" cy="${Math.round(rnd(i+680)*1400)}" r="${(1+rnd(i+730)*1.3).toFixed(1)}" fill="#ffdf8d" opacity="${(.28+rnd(i+800)*.45).toFixed(2)}"/>`).join('');
 const lanterns=[[25,190],[337,395],[19,710],[342,1020],[57,1320]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0-23V-9M-6-10L0-16 6-10" stroke="#50382c" stroke-width="2" fill="none"/><ellipse cy="4" rx="18" ry="21" fill="url(#treeLamp)"/><path d="M-7-8H7L5 11H-5Z" fill="#ffcc72" stroke="#78502c" stroke-width="2"/><path d="M-8-9H8M-6 12H6M0-7V10" stroke="#7f4e2a" stroke-width="2"/></g>`).join('');
 return `<svg class="tree-landscape" viewBox="0 0 360 1400" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="treeSky" x2="0" y2="1"><stop stop-color="#9bcdd3"/><stop offset=".48" stop-color="#4e9091"/><stop offset="1" stop-color="#183f3b"/></linearGradient><linearGradient id="treeBark"><stop stop-color="#392f2a"/><stop offset=".24" stop-color="#765039"/><stop offset=".48" stop-color="#bd8452"/><stop offset=".7" stop-color="#8d5d3c"/><stop offset="1" stop-color="#42352b"/></linearGradient><linearGradient id="treeWater" x2="0" y2="1"><stop stop-color="#b5e8e1"/><stop offset=".65" stop-color="#65bfc5"/><stop offset="1" stop-color="#5dbbc0" stop-opacity=".2"/></linearGradient><radialGradient id="treeLamp"><stop stop-color="#ffe5a0" stop-opacity=".88"/><stop offset="1" stop-color="#ffd478" stop-opacity="0"/></radialGradient></defs><rect width="360" height="1400" fill="url(#treeSky)"/><g fill="#d5e5ce" opacity=".55"><path d="M0 130Q39 70 84 127T169 139L210 179H0ZM190 180Q247 117 301 161T360 143V240H190Z"/><path d="M0 630Q57 558 132 617T240 655V700H0Z"/></g><g fill="#427b79" opacity=".8"><path d="M0 455L22 369 45 352 67 246 100 345 126 470 0 610Z"/><path d="M360 176L320 237 297 254 276 367 252 432 360 527Z"/><path d="M0 977L44 798 83 757 116 880 130 1010 0 1150Z"/><path d="M360 640L327 692 299 732 273 897 360 1015Z"/></g><g fill="url(#treeWater)" opacity=".8"><path d="M28 427Q40 424 52 427L47 674 34 714Z"/><path d="M315 316L332 312 331 551 316 593Z"/><path d="M21 984L39 981 33 1265 19 1314Z"/><path d="M320 845L340 841 335 1117 320 1150Z"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${boughs.map(d=>`<path d="${d}" stroke="#40392c" stroke-width="36"/><path d="${d}" stroke="url(#treeBark)" stroke-width="29"/><path d="${d}" stroke="#d5a064" stroke-width="3" opacity=".6" transform="translate(0 -5)"/>`).join('')}</g><path d="M151 0Q133 141 153 261T141 462Q124 567 143 714T123 959Q139 1122 102 1258Q74 1350 16 1400H343Q266 1340 236 1260Q215 1152 222 1044T214 822Q232 697 213 560T207 344Q196 171 207 0Z" fill="url(#treeBark)" stroke="#513c2d" stroke-width="4"/><g fill="none" stroke-linecap="round"><path d="M158 0Q140 140 166 293T158 585Q143 750 161 886T146 1157Q126 1330 91 1400" stroke="#e1ab6c" stroke-width="6" opacity=".7"/><path d="M190 0Q175 200 191 358T186 710Q204 854 180 1047T207 1300L247 1400" stroke="#4c352a" stroke-width="8" opacity=".65"/><path d="M167 1300Q154 1364 124 1400M210 1255Q231 1333 301 1400M136 1250Q116 1357 48 1400" stroke="#d5a36d" stroke-width="5" opacity=".62"/></g>${leaves}${lanterns}${sparks}</svg>`
}

function roadmapHTML(compact=false){
  if(compact)return `<section class="tree-teaser"><span>✦</span><div><b>Дерево развития</b><small>4 этапа · ${totalDone()} из ${TASKS.length} заданий</small></div><button class="gold" data-act="map">На карту ›</button></section>`;
  return `<section class="world-tree">${treeLandscape()}<div class="tree-lightpath" aria-hidden="true"></div><div class="tree-finish ${totalDone()===TASKS.length?'won':''}"><span class="crystal">✦</span><b>ФИНИШ</b><small>${totalDone()===TASKS.length?'Путь пройден!':'Вершина дерева'}</small></div>${STAGES.slice().reverse().map(stage=>{const pr=stageProgress(stage.id),open=isStageUnlocked(stage.id)&&pr.total>0,current=currentStageId()===stage.id&&totalDone()<TASKS.length;return `<section class="tree-tier ${open?'tier-open':'tier-locked'}" data-tier="${stage.id}"><div class="tree-platform" aria-hidden="true"></div>${current?`<div class="tree-hero">${treeHero()}</div>`:''}<button class="tree-stage ${current?'here':''} ${pr.total&&pr.done===pr.total?'completed':''}" data-act="open-stage" data-stage="${stage.id}" ${open?'':'disabled'}><span class="stage-seal">${open?esc(stage.icon):'🔒'}</span><span><b>${stage.order}. ${esc(stage.title)}</b><small>${pr.total?pr.done+'/'+pr.total+' · '+(open?(pr.done===pr.total?'Пройдено':'Доступно'):'Закрыто'):'Скоро'}</small></span></button>${treeBoughs(stage)}</section>`}).join('')}<div class="tree-start"><button class="gold" data-act="start-path">▶ ${totalDone()?'Продолжить путь':'СТАРТ'}</button><small>Корни знаний</small></div></section>`
}
function scene(i=0,progress=0,celebrate=false,wide=false){const points=[[73,207],[169,151],[291,81]],p=points[Math.min(2,progress)],prev=points[Math.max(0,progress-1)],zone=['Лес знакомства','Долина знаний','Врата кода','Цитадель систем'][i];const foliage=(x,y,s,k)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 36L-4-23 5-23 9 36Z" fill="#74513a"/><path d="M1 14L-18-8M2 6L20-17" stroke="#74513a" stroke-width="5" stroke-linecap="round"/><path d="M-32-14Q-41-34-17-42Q-11-62 7-51Q30-54 34-32Q52-16 30-7Q13 7-5-7Q-24 6-32-14Z" fill="${['#2d6851','#34795a','#457c4c'][k%3]}" stroke="#254c40" stroke-width="1.3"/><path d="M-28-29Q-10-49 4-36Q17-47 29-34Q35-22 16-21Q0-8-12-22Q-27-15-28-29Z" fill="${['#73a965','#83b96c','#9bbd69'][k%3]}" opacity=".8"/><path d="M-19-38l7-7m20 1 5 7m9 10 5 4" stroke="#c2d78a" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>`;const trees=[[5,72,.72],[44,85,.64],[156,92,.49],[181,86,.49],[236,78,.52],[17,120,1.15],[50,102,.83],[94,105,.65],[129,91,.58],[210,88,.62],[250,111,.8],[326,125,1.05],[352,109,1.32],[27,190,1.34],[350,216,1.3],[15,247,1.08]].map((a,k)=>foliage(...a,k)).join('');const plants=Array.from({length:44},(_,j)=>{let x=(j*47+11)%360,y=172+(j*29)%84;return `<g transform="translate(${x} ${y})"><path d="M0 5Q-10-5-13-2Q-8 8 0 5Q7-6 13-4Q10 7 0 5Z" fill="${j%2?'#5c9d63':'#7ab472'}"/><circle cx="${j%2?-6:6}" cy="-4" r="${j%3===0?2.8:1.6}" fill="${j%3===0?'#edb75f':'#bfa3df'}"/></g>`}).join('');const gate=['✦','◇','‹/›','◆'][i];return `<div class="scene zone${i} ${celebrate?'celebrate':''}" aria-label="${esc(zone)}: ${progress} из 2 заданий"><svg class="landscape" viewBox="0 ${!wide&&view==='task'?[126,76,6][Math.min(2,progress)]:0} 360 ${!wide&&view==='task'?134:260}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Лесная тропа, герой и три контрольные точки"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${i===3?'#e6a970':'#72c6e5'}"/><stop offset="1" stop-color="#d9e8ba"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stop-color="#83aa66"/><stop offset="1" stop-color="#345f47"/></linearGradient><linearGradient id="water" x2="1" y2="1"><stop stop-color="#c0f1ec"/><stop offset=".5" stop-color="#53c5ce"/><stop offset="1" stop-color="#296f9a"/></linearGradient><radialGradient id="sun"><stop stop-color="#fff5b4"/><stop offset="1" stop-color="#ffe0a2" stop-opacity=".2"/></radialGradient><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="360" height="260" fill="url(#sky)"/><circle cx="278" cy="43" r="37" fill="url(#sun)"/><path d="M0 103 42 48 69 76 112 31 152 77 191 40 242 95 289 42 360 94V152H0Z" fill="#7796a4" opacity=".8"/><path d="M0 112 72 83 126 116 186 70 241 110 301 78 360 111V183H0Z" fill="#547d80"/><path d="M112 31l-15 17 10-3 5 6 7-6 11 8Z M191 40l-13 18 13-6 11 8Z" fill="#d5e5e0" opacity=".85"/><g transform="translate(270 43)"><path d="M-33 42h71l-9-24h-8V1H6v21h-13V10h-13v16h-13Z" fill="#596d83" stroke="#425765"/><path d="M-22 10l8-14 8 14M4 1l9-15 9 15M20 18l7-12 8 12" fill="#aa6953" stroke="#784e49"/><path d="M13-14v-9l13 3-13 4" fill="#e9b05e"/><path d="M-15 29h5v9h-5m25-16h5v9h-5" fill="#ffe3a2"/></g><path d="M0 127Q70 100 135 130Q180 91 230 117Q300 92 360 129V260H0Z" fill="url(#land)"/><path d="M315 99Q263 113 285 139L261 178Q288 196 240 225L224 260H360V213Q306 197 327 171Q295 150 328 130Z" fill="#435e63"/><path d="M313 100Q281 115 301 140L277 178Q310 198 263 224L252 260H290Q331 222 323 199Q307 182 335 157L326 129Z" fill="url(#water)"/><path class="water-line" d="M315 108Q289 121 311 141L294 178Q318 198 280 230L269 254" fill="none" stroke="#e1ffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="12 20" opacity=".8"/><path d="M0 235Q43 228 73 207Q111 190 135 173Q159 158 169 151Q200 143 202 123Q207 101 245 105Q283 107 291 81" fill="none" stroke="#43674b" stroke-width="24" stroke-linecap="round"/><path d="M0 235Q43 228 73 207Q111 190 135 173Q159 158 169 151Q200 143 202 123Q207 101 245 105Q283 107 291 81" fill="none" stroke="#c6a674" stroke-width="15" stroke-linecap="round"/><path class="trail" d="M0 235Q43 228 73 207Q111 190 135 173Q159 158 169 151Q200 143 202 123Q207 101 245 105Q283 107 291 81" fill="none" stroke="#fff0ad" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 9" opacity=".9"/>${trees}${plants}<g opacity=".8" fill="#fff2bd"><circle cx="31" cy="145" r="1.7"/><circle cx="120" cy="124" r="2"/><circle cx="229" cy="161" r="1.7"/><circle cx="311" cy="125" r="1.6"/></g><g transform="translate(49 190)"><path d="M0 22V-22Q5-33 18-25" stroke="#67462c" stroke-width="4" fill="none"/><path d="M11-22h13l-2 17h-9Z" fill="#ffd47b" stroke="#725130" stroke-width="2"/><path d="M9-23h17l-9-5Z" fill="#785331"/></g><g transform="translate(290 65)"><path d="M-22 25V-8A22 22 0 0 1 22-8V25H10V-6A10 10 0 0 0-10-6V25Z" fill="#9caa9c" stroke="#546b65" stroke-width="2"/><path d="M-10 25V-6A10 10 0 0 1 10-6V25Z" fill="#ffc56c" opacity=".72"/><text y="11" text-anchor="middle" font-size="14" fill="#fff7c0" font-weight="bold">${gate}</text><path d="M-22 8h12m20 0h12M-20-10l10 4m20 0 10-4M-5-28l2 12" stroke="#5d776d" stroke-width="2"/></g>${points.map(([x,y],j)=>`<g transform="translate(${x} ${y})"><ellipse rx="18" ry="8" fill="#263e35" opacity=".45"/><ellipse cy="-2" rx="15" ry="6" fill="${j<=progress?'#f9d880':'#84948a'}" stroke="${j<=progress?'#fff5b7':'#4d6c61'}" stroke-width="2" ${j===progress?'filter="url(#glow)"':''}/>${j>0?`<text x="0" y="2" text-anchor="middle" font-size="10" font-weight="bold" fill="#304038">${j<=progress?'✓':j}</text>`:''}</g>`).join('')}<g transform="translate(${p[0]} ${p[1]-7})"><g class="hero-walk ${celebrate&&progress>0?'moving':''}" style="--dx:${prev[0]-p[0]}px;--dy:${prev[1]-p[1]}px"><g class="hero-bob"><ellipse cy="5" rx="12" ry="3" fill="#304139" opacity=".4"/><path d="M-7-22Q-23-23-27-34L-11-30-3-25Z" fill="#d65b47" stroke="#844335" stroke-width="1.3"/><rect x="-12" y="-26" width="11" height="19" rx="5" fill="#ae7849" stroke="#5e4433" stroke-width="1.4"/><path d="M-7-11L-9-2-2 2 3-8M4-10L10-3 9 3 2 2" fill="#684c39" stroke="#48382f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-8-27Q2-31 10-21L8-10-8-10Z" fill="#557d9d" stroke="#314f64" stroke-width="1.4"/><path d="M1-23L10-18 15-21" stroke="#e5b47c" stroke-width="5" stroke-linecap="round"/><path d="M-8-26Q1-24 9-27L8-30-8-30Z" fill="#de684c" stroke="#98463b"/><circle cx="1" cy="-37" r="12" fill="#edc398" stroke="#7c5340" stroke-width="1.3"/><path d="M-11-37Q-15-50-2-51L4-55 7-50 15-50 12-45 17-40 8-39 5-44 1-39-5-42-9-34Z" fill="#553c32" stroke="#382e2b" stroke-width="1.3" stroke-linejoin="round"/><ellipse cx="8" cy="-36" rx="1.7" ry="2.4" fill="#392e2a"/><path d="M8-30q3 1 5-2" stroke="#985b48" fill="none" stroke-linecap="round"/></g></g></g>${celebrate?Array.from({length:9},(_,j)=>`<path class="spark" style="animation-delay:${j*.08}s" d="M${p[0]+(j%3-1)*25} ${p[1]-65-Math.floor(j/3)*8}l3 5 5 3-5 3-3 5-3-5-5-3 5-3Z" fill="#fff2a1"/>`).join(''):''}</svg><div class="scene-caption">${esc(zone)} <span>${progress}/2</span></div></div>`}

function introHero(){
  const id=homeStage||currentStageId(), info=stageInfo(id), idx=stageIndex(id), available=isStageUnlocked(id), progress=stageProgress(id);
  return `<section class="splash" aria-label="Distributed Quest — главный экран">
    <h1 class="visually-hidden">Distributed Quest</h1><p class="visually-hidden">Подготовка к Go-собеседованиям</p>
    <div class="splash-picture"><img class="splash-art" src="assets/home-art.webp" width="840" height="935" alt="Сказочный лес, герой в красном шарфе, замок и водопад" fetchpriority="high"></div>
    <div class="splash-controls">
      <button class="splash-play" data-act="start-path" ${available?'':'disabled'}><svg class="splash-laurel left" viewBox="0 0 30 48" aria-hidden="true"><path d="M22 44Q6 35 9 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M9 17Q0 12 4 3Q13 7 9 17M10 24Q1 23 0 14Q10 14 10 24M13 32Q3 35 1 24Q12 23 13 32M19 39Q8 44 5 35Q16 32 19 39M9 20Q16 11 19 16Q20 24 9 27M13 30Q21 23 24 28Q23 37 15 37" fill="currentColor"/></svg><svg class="splash-laurel right" viewBox="0 0 30 48" aria-hidden="true"><path d="M22 44Q6 35 9 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M9 17Q0 12 4 3Q13 7 9 17M10 24Q1 23 0 14Q10 14 10 24M13 32Q3 35 1 24Q12 23 13 32M19 39Q8 44 5 35Q16 32 19 39M9 20Q16 11 19 16Q20 24 9 27M13 30Q21 23 24 28Q23 37 15 37" fill="currentColor"/></svg><span aria-hidden="true">${available?'▶':'🔒'}</span><b>${available?'Играть':'Этап закрыт'}</b></button>
      <div class="splash-selector" role="group" aria-label="Выбор этапа">
        <button data-act="home-prev" aria-label="Предыдущий этап" ${idx===0?'disabled':''}>‹</button>
        <button class="splash-stage" data-act="map" aria-label="Карта пути: ${esc(info.title)}"><span aria-hidden="true">${available?esc(info.icon):'🔒'}</span><span>Этап ${idx+1} · ${esc(info.title)}</span></button>
        <button data-act="home-next" aria-label="Следующий этап" ${idx===STAGES.length-1?'disabled':''}>›</button>
      </div>
      <p class="splash-detail">${progress.done}/${progress.total} заданий · ${available?'★ '+totalDone()+' · '+totalXp()+' опыта':'Откроется после предыдущего этапа'}</p>
    </div>
  </section>`;
}
function stageView(){
  const info=stageInfo(selectedStage), routes=availableRoutes(selectedStage), taskIds=routeTaskIds(selectedStage,selectedRoute), tasks=taskIds.map(id=>taskById[id]);
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>Этап ${info.order} / ${STAGES.length}</small></div><section class="stage-shell"><div class="stage-hero"><div class="stage-icon">${esc(info.icon)}</div><div><small>${esc(info.subtitle)}</small><h1>${esc(info.title)}</h1><p>${esc(info.intro)}</p></div></div>${scene(stageIndex(selectedStage),stageProgress(selectedStage).done)}<div class="stage-progress"><span>Заданий: ${stageProgress(selectedStage).total}</span>${stageStars(selectedStage)}</div>${routes.map(section=>`<div class="route-section"><h2>${esc(section.title)}</h2><div class="route-grid">${section.items.map(item=>`<button class="route-chip ${selectedRoute===item.key?'active':''} ${!item.count?'empty':''}" data-act="route" data-key="${esc(item.key)}" ${item.count?'':'disabled'}><b>${esc(item.label)}</b><small>${item.count?item.count+' задан'+(item.count===1?'ие':item.count<5?'ия':'ий'):'Скоро · 0 заданий'}</small></button>`).join('')}</div></div>`).join('')}<div class="stage-actions"><button class="gold" data-act="play-route" ${tasks.length?'':'disabled'}>Играть подборку</button></div></section><section class="quest-list"><h2>Задания текущей подборки</h2>${tasks.map((t,idx)=>`<button class="task-row quest-card" data-act="play-task" data-id="${t.id}"><span class="mark">${taskDone(t.id)?'✓':idx+1}</span><span><b>${esc(t.title)}</b><small>${esc(t.topic)} · ${taskDone(t.id)?'Пройдено':'Готово к прохождению'}</small></span><span>›</span></button>`).join('')}</section>`
}
function questionScreen(){
  const task=taskById[activeTaskId]; const answered=activeSelection!==null; const correct=answered&&activeSelection===task.a; const total=run?.ids.length||1; const pos=(run?.idx||0)+1;
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>${esc(stageInfo(task.stage).title)} · Вопрос ${pos} из ${total}</small></div><section class="question-shell"><div class="swipe-hint">Свайп вправо — к предыдущему заданию</div><div class="question-head"><span class="topic-pill">${esc(task.topic)}</span><strong>${esc(stageInfo(task.stage).title)}</strong></div><div class="quest-progress">${(run?.ids||[task.id]).map((id,i)=>`<i class="${taskDone(id)?'solved':''} ${i===(run?.idx||0)?'current':''}"></i>`).join('')}</div>${scene(stageIndex(task.stage),stageProgress(task.stage).done,answered&&correct)}<article class="question-card parchment"><h1>${esc(task.title)}</h1><p class="question-text">${esc(task.q)}</p>${task.code?`<pre>${esc(task.code)}</pre>`:''}<div class="answers">${task.opts.map((opt,i)=>`<button class="option ${answered?(i===task.a?'right':i===activeSelection?'wrong':''):''}" data-act="answer" data-i="${i}" ${answered?'disabled':''}>${esc(opt)}</button>`).join('')}</div>${answered?`<div class="feedback ${correct?'ok':'bad'}"><b>${correct?'Верно!':'Неверно, но идём дальше'}</b><p>${esc(task.why)}</p><small>${correct?'Через мгновение откроется следующий вопрос.':'Задание отправлено в повторение и тоже перелистнётся автоматически.'}</small></div><div class="inline-nav"><button class="secondary" data-act="prev-task" ${run&&run.idx>0?'':'disabled'}>‹ Предыдущее</button><button class="secondary" data-act="retry-answer">Заново</button><button class="gold" data-act="next-task">${run&&run.idx<(run.ids.length-1)?'Следующее ›':rewardStage===task.stage?'К награде ›':'К этапу ›'}</button></div>`:`<div class="inline-nav"><button class="secondary" data-act="prev-task" ${run&&run.idx>0?'':'disabled'}>‹ Предыдущее</button><span class="choice-hint">Выбери ответ</span></div>`}</article></section>`
}
function rewardScreen(){
  const info=stageInfo(rewardStage), idx=stageIndex(rewardStage); const nextStage=STAGES[idx+1];
  return `<h1 class="ribbon">Этап завершён</h1>${scene(idx,2,true,true)}<section class="reward-shell"><div class="treasure-art" aria-hidden="true"><svg viewBox="0 0 100 76" width="100" height="76" aria-hidden="true"><path d="M14 30L23 10 76 10 86 30Z" fill="#d5a74e" stroke="#825b2c" stroke-width="3"/><path d="M24 11L31 5H71L77 11Z" fill="#f8d77f"/><path d="M22 30L31 13H40L33 30M65 13H73L80 30" fill="#ffdf8d"/><rect x="12" y="30" width="76" height="39" rx="8" fill="#ba793a" stroke="#815029" stroke-width="3"/><path d="M12 42H88M12 59H88M23 30V69M77 30V69" stroke="#edc570" stroke-width="6"/><rect x="42" y="37" width="16" height="20" rx="4" fill="#ffe19b" stroke="#9f7232" stroke-width="2"/><circle cx="50" cy="44" r="3" fill="#825b2c"/><path d="M50 46v5" stroke="#825b2c" stroke-width="3"/><path d="M5 22l3 5 5 2-5 2-3 5-2-5-3-2 3-2ZM94 7l2 5 4 2-4 2-2 5-2-5-5-2 5-2Z" fill="#f9ce70"/></svg></div><div class="reward-top"><div class="reward-hero">${esc(info.icon)}</div><div><small>${esc(info.subtitle)}</small><h2>${esc(info.title)}</h2><p>Все задания этапа решены.</p></div></div><div class="reward-grid"><div><span>Награда</span><strong>200 опыта</strong></div><div><span>Звёзды</span><strong>★★</strong></div><div><span>Статус</span><strong>${nextStage?'Открыт следующий этап':'Маршрут завершён'}</strong></div></div><div class="summary-chips"><span>автосохранение включено</span><span>ошибки попали в повторение</span></div>${run?'<button class="secondary" data-act="prev-task">‹ Последнее задание</button>':''}<button class="gold" data-act="after-reward">${nextStage?'Открыть следующий этап':'К карте мира'}</button></section>`
}
function reviewScreen(){
  const list=reviewTaskIds().map(id=>taskById[id]);
  return `<h1 class="ribbon">Повторение</h1><section class="parchment"><p>Сюда попадают ошибочные задания, а также пройденные карточки по интервальному повторению.</p><div class="summary-chips"><span>1 → 3 → 7 → 14 → 30 → 60 дней</span><span>опыт не дублируется</span></div></section>${list.length?list.map(t=>`<button class="task-row quest-card" data-act="review-task" data-id="${t.id}"><span class="mark">${state.wrong[t.id]?'↻':'✓'}</span><span><b>${esc(t.title)}</b><small>${esc(stageInfo(t.stage).title)} · ${state.wrong[t.id]?'Нужно повторить':Number(state.due[t.id])<=Date.now()?'Пора повторить':'Можно повторить заранее'}</small></span><span>›</span></button>`).join(''):'<div class="parchment">Пока нет заданий для повторения.</div>'}`
}
function profileScreen(){
  return `<h1 class="ribbon">Профиль героя</h1><section class="parchment profile-box"><div class="profile-grid"><div><span>Опыт</span><strong>${totalXp()} опыта</strong></div><div><span>Звёзды</span><strong>${totalDone()}</strong></div><div><span>Прогресс</span><strong>${totalDone()}/${TASKS.length}</strong></div></div><p>Прогресс сохраняется на этом устройстве.</p><div class="cta-row"><button class="secondary" data-act="reset">Сбросить прогресс</button></div><div id="extra-slot"></div></section>`
}

function render(){
  const root=$('#app'); document.body.classList.toggle('splash-mode',view==='home'); let html=view==='home'?'':statusHeader();
  if(view==='home')html+=introHero();
  else if(view==='map')html+=`<h1 class="ribbon">Карта пути</h1><section class="parchment"><p><b>От корней к вершине</b><br>Серые ветки — будущие темы. Цветные — задания; замок обозначает ещё не открытый этап.</p></section>`+roadmapHTML(false);
  else if(view==='stage')html+=stageView();
  else if(view==='task'&&activeTaskId)html+=questionScreen();
  else if(view==='reward'&&rewardStage)html+=rewardScreen();
  else if(view==='review')html+=reviewScreen();
  else if(view==='profile')html+=profileScreen();
  else if(view==='private')html+='<section class="parchment"><p>Открываем расширенный режим…</p></section>';
  root.innerHTML=html+(storageError?'<p class="warn" role="alert">Хранилище браузера недоступно: прогресс может не сохраниться.</p>':'');
  document.querySelectorAll('#nav button').forEach(b=>{const act=b.dataset.act; b.classList.toggle('active', act===view || (act==='map'&&['stage','task','reward'].includes(view)))});
  document.dispatchEvent(new CustomEvent('dq:render',{detail:{view}}));
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]'); if(!b||b.disabled)return; const act=b.dataset.act;
  if(['home','map','review','profile'].includes(act)){if(act==='home')homeStage=null;go(act); return;}
  if(act==='home-prev'||act==='home-next'){const index=stageIndex(homeStage||currentStageId())+(act==='home-next'?1:-1);if(index>=0&&index<STAGES.length){homeStage=STAGES[index].id;render();}return;}
  if(act==='start-path'){openStage(homeStage||currentStageId()); return;}
  if(act==='open-stage'){openStage(b.dataset.stage); return;}
  if(act==='route'){if(!flatRoutes(selectedStage).some(r=>r.key===b.dataset.key&&r.count))return;selectedRoute=b.dataset.key;render();return;}
  if(act==='tree-route'){const id=b.dataset.stage;if(!isStageUnlocked(id)||!flatRoutes(id).some(r=>r.key===b.dataset.key&&r.count))return;openStage(id);selectedRoute=b.dataset.key;render();return;}
  if(act==='play-route'){beginSelectedStage(); return;}
  if(act==='play-task'){beginSelectedStage(b.dataset.id); return;}
  if(act==='review-task'){beginReview(b.dataset.id); return;}
  if(act==='answer'){answer(Number(b.dataset.i)); return;}
  if(act==='prev-task'){advanceRun(-1); return;}
  if(act==='next-task'){advanceRun(1); return;}
  if(act==='retry-answer'&&run&&activeTaskId){clearAuto();delete run.memo[activeTaskId];activeSelection=null;render();return;}
  if(act==='after-reward'){const nextStage=STAGES[stageIndex(rewardStage)+1]; rewardStage=null;if(nextStage&&isStageUnlocked(nextStage.id)&&stageTasks(nextStage.id).length)openStage(nextStage.id);else go('map');return;}
  if(act==='reset'&&confirm('Сбросить весь публичный прогресс?')){state={done:{},wrong:{},due:{},step:{}}; rewardStage=null; homeStage=null; save(); go('home'); return;}
});

const touchRoot=$('#app');
touchRoot.addEventListener('touchstart',e=>{touchStart=null;if(!['task','reward','stage'].includes(view)||!run||e.touches.length!==1)return;const t=e.touches[0];touchStart={x:t.clientX,y:t.clientY,id:t.identifier,task:activeTaskId,view};},{passive:true});
touchRoot.addEventListener('touchcancel',()=>{touchStart=null},{passive:true});
touchRoot.addEventListener('touchend',e=>{const start=touchStart;touchStart=null;if(!start||view!==start.view||activeTaskId!==start.task||e.touches.length||!run||(view==='task'&&run.idx===0))return;const t=Array.from(e.changedTouches).find(x=>x.identifier===start.id);if(!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(dx>65&&Math.abs(dy)<50&&dx>1.6*Math.abs(dy)){if(e.cancelable)e.preventDefault();advanceRun(-1)}},{passive:false});
document.addEventListener('keydown',e=>{if(view!=='task')return; if(e.key==='ArrowLeft')advanceRun(-1); if(e.key==='ArrowRight'&&activeSelection!==null)advanceRun(1)});

render();
