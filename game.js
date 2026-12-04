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
  return `<header class="top"><div class="hero-badge"><img src="assets/hero-portrait.webp" alt="" width="200" height="200"></div><div class="status"><small>Путь героя</small><b>Этап ${lvl} из ${STAGES.length}</b><div class="meter"><i style="width:${Math.min(100,totalDone()/TASKS.length*100)}%"></i></div></div><span class="pill">★ ${totalDone()}/${TASKS.length}</span><span class="pill">${totalXp()} опыта</span></header>`
}
const topicIcon={'БД':'▤','SQL':'▥','Linux / ОС':'›_','Сети':'⌘','Алгоритмы':'◇','Go':'Go','Общая теория':'▣','Go internals':'⚙','Конкурентность':'⇄','Live Coding':'‹/›','Kafka':'⋮','Всё с Go':'Go','Всё без Go':'◈'};
function treeRoute(stage,item){const empty=!item.count,locked=!isStageUnlocked(stage.id),solved=item.ids.filter(taskDone).length;return `<button class="tree-branch ${empty?'empty':locked?'branch-locked':solved===item.count?'branch-done':'branch-ready'}" data-act="tree-route" data-stage="${stage.id}" data-key="${esc(item.key)}" ${empty||locked?'disabled':''}><span class="branch-symbol" aria-hidden="true">${esc(topicIcon[item.label]||'◇')}</span><span class="branch-name">${esc(item.label)}<small>${empty?'Скоро':locked?'🔒 '+item.count+' зад.':solved+'/'+item.count+' ★'}</small></span></button>`}
function treeBoughs(stage){const routes=availableRoutes(stage.id);const topics=routes.find(r=>r.title==='По темам')?.items||[],bundles=routes.find(r=>r.title==='Быстрые подборки')?.items||[];if(!topics.length)return '';const mid=Math.ceil(topics.length/2);return `<div class="tree-boughs"><div class="branch-column">${topics.slice(0,mid).map(t=>treeRoute(stage,t)).join('')}</div><div class="branch-spine" aria-hidden="true"><i></i><i></i><i></i></div><div class="branch-column right-bough">${topics.slice(mid).map(t=>treeRoute(stage,t)).join('')}</div></div><div class="bundle-boughs">${bundles.map(t=>treeRoute(stage,t)).join('')}</div>`}
function treeHero(){return `<span class="painted-hero-marker" aria-hidden="true"><img src="assets/hero.webp" alt="" width="254" height="250"></span>`}
function roadmapHTML(compact=false){
  if(compact)return `<section class="tree-teaser"><span>✦</span><div><b>Дерево развития</b><small>4 этапа · ${totalDone()} из ${TASKS.length} заданий</small></div><button class="gold" data-act="map">На карту ›</button></section>`;
  return `<section class="world-tree"><img class="tree-painting" src="assets/world-tree.webp" alt="" aria-hidden="true" decoding="async"><div class="tree-lightpath" aria-hidden="true"></div><div class="tree-finish ${totalDone()===TASKS.length?'won':''}"><span class="crystal" aria-hidden="true">✦</span><b>ФИНИШ</b><small>${totalDone()===TASKS.length?'Путь пройден!':'Вершина дерева'}</small></div>${STAGES.slice().reverse().map(stage=>{const pr=stageProgress(stage.id),open=isStageUnlocked(stage.id)&&pr.total>0,current=currentStageId()===stage.id&&totalDone()<TASKS.length;return `<section class="tree-tier ${open?'tier-open':'tier-locked'}" data-tier="${stage.id}"><div class="tree-platform" aria-hidden="true"></div>${current?`<div class="tree-hero">${treeHero()}</div>`:''}<button class="tree-stage ${current?'here':''} ${pr.total&&pr.done===pr.total?'completed':''}" data-act="open-stage" data-stage="${stage.id}" ${open?'':'disabled'}><span class="stage-seal">${open?esc(stage.icon):'🔒'}</span><span><b>${stage.order}. ${esc(stage.title)}</b><small>${pr.total?pr.done+'/'+pr.total+' · '+(open?(pr.done===pr.total?'Пройдено':'Доступно'):'Закрыто'):'Скоро'}</small></span></button>${treeBoughs(stage)}</section>`}).join('')}<div class="tree-start"><button class="gold" data-act="start-path">▶ ${totalDone()?'Продолжить путь':'СТАРТ'}</button><small>Корни знаний</small></div></section>`
}
function scene(i=0,progress=0,celebrate=false,wide=false){
  const zones=['Лес знакомства','Долина знаний','Врата кода','Цитадель систем'];
  return `<div class="painted-scene zone-${i} ${wide?'wide':''} ${celebrate?'celebrate':''}" role="img" aria-label="${esc(zones[i])}: ${progress} из 2 заданий"><img class="scene-world" src="assets/forest-clearing.webp" alt="" decoding="async"><span class="scene-glow" aria-hidden="true"></span><div class="scene-trail" aria-hidden="true">${[0,1,2].map(n=>`<i class="${n<=progress?'lit':''}"></i>`).join('')}</div><img class="scene-hero" src="assets/hero.webp" alt="" style="--position:${Math.min(2,progress)};--previous:${Math.max(0,Math.min(2,progress)-1)}" decoding="async"><span class="scene-zone">${esc(zones[i])}</span></div>`
}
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
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>Этап ${info.order} / ${STAGES.length}</small></div><section class="stage-shell"><div class="stage-hero"><div class="stage-icon">${esc(info.icon)}</div><div><small>${esc(info.subtitle)}</small><h1>${esc(info.title)}</h1><p>${esc(info.intro)}</p></div></div>${scene(stageIndex(selectedStage),stageProgress(selectedStage).done)}<div class="stage-progress"><span>Заданий: ${stageProgress(selectedStage).total}</span>${stageStars(selectedStage)}</div><div class="stage-actions"><button class="gold" data-act="play-route" ${tasks.length?'':'disabled'}>Играть подборку ›</button><small>Выбрано: ${esc(routeLabel(selectedRoute))} · ${tasks.length} задан.</small></div>${routes.map(section=>`<div class="route-section"><h2>${esc(section.title)}</h2><div class="route-grid">${section.items.map(item=>`<button class="route-chip ${selectedRoute===item.key?'active':''} ${!item.count?'empty':''}" data-act="route" data-key="${esc(item.key)}" ${item.count?'':'disabled'}><span class="route-emblem" aria-hidden="true">${esc(topicIcon[item.label]||'✦')}</span><span class="route-copy"><b>${esc(item.label)}</b><small>${item.count?item.count+' задан'+(item.count===1?'ие':item.count<5?'ия':'ий'):'Скоро · 0 заданий'}</small></span></button>`).join('')}</div></div>`).join('')}</section><section class="quest-list"><h2>Задания текущей подборки</h2>${tasks.map((t,idx)=>`<button class="task-row quest-card" data-act="play-task" data-id="${t.id}"><span class="mark">${taskDone(t.id)?'✓':idx+1}</span><span><b>${esc(t.title)}</b><small>${esc(t.topic)} · ${taskDone(t.id)?'Пройдено':'Готово к прохождению'}</small></span><span>›</span></button>`).join('')}</section>`
}
function questionScreen(){
  const task=taskById[activeTaskId]; const answered=activeSelection!==null; const correct=answered&&activeSelection===task.a; const total=run?.ids.length||1; const pos=(run?.idx||0)+1;
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>${esc(stageInfo(task.stage).title)} · Вопрос ${pos} из ${total}</small></div><section class="question-shell"><div class="swipe-hint">Свайп вправо — к предыдущему заданию</div><div class="question-head"><span class="topic-pill">${esc(task.topic)}</span><strong>${esc(stageInfo(task.stage).title)}</strong></div><div class="quest-progress">${(run?.ids||[task.id]).map((id,i)=>`<i class="${taskDone(id)?'solved':''} ${i===(run?.idx||0)?'current':''}"></i>`).join('')}</div><article class="question-card parchment"><h1>${esc(task.title)}</h1><p class="question-text">${esc(task.q)}</p>${task.code?`<pre>${esc(task.code)}</pre>`:''}<div class="answers">${task.opts.map((opt,i)=>`<button class="option ${answered?(i===task.a?'right':i===activeSelection?'wrong':''):''}" data-act="answer" data-i="${i}" ${answered?'disabled':''}><span class="answer-letter" aria-hidden="true">${['А','Б','В','Г'][i]}</span><span>${esc(opt)}</span></button>`).join('')}</div>${answered?`<div class="feedback ${correct?'ok':'bad'}"><b>${correct?'Верно!':'Неверно, но идём дальше'}</b><p>${esc(task.why)}</p><small>${correct?'Через мгновение откроется следующий вопрос.':'Задание отправлено в повторение и тоже перелистнётся автоматически.'}</small></div><div class="inline-nav"><button class="secondary" data-act="prev-task" ${run&&run.idx>0?'':'disabled'}>‹ Предыдущее</button><button class="secondary" data-act="retry-answer">Заново</button><button class="gold" data-act="next-task">${run&&run.idx<(run.ids.length-1)?'Следующее ›':rewardStage===task.stage?'К награде ›':'К этапу ›'}</button></div>`:`<div class="inline-nav"><button class="secondary" data-act="prev-task" ${run&&run.idx>0?'':'disabled'}>‹ Предыдущее</button><span class="choice-hint">Выбери ответ</span></div>`}</article>${scene(stageIndex(task.stage),stageProgress(task.stage).done,answered&&correct)}</section>`
}
function rewardScreen(){
  const info=stageInfo(rewardStage), idx=stageIndex(rewardStage), nextStage=STAGES[idx+1];
  return `<section class="victory-screen"><h1 class="ribbon victory-title">Этап завершён!</h1><div class="victory-art"><img src="assets/victory.webp" alt="Герой радуется рядом с сундуком с сокровищами" width="560" height="288"><span class="victory-rays" aria-hidden="true"></span></div><section class="reward-shell"><h2>${esc(info.title)}</h2><p>Все задания этапа решены.</p><div class="reward-grid"><div><span class="reward-medal xp-medal">XP</span><strong>200 опыта</strong><small>За этап</small></div><div><span class="reward-medal star-medal">★</span><strong>2 звезды</strong><small>За задания</small></div></div><div class="unlock-note"><b>${nextStage?'Следующий этап открыт':'Маршрут завершён'}</b><span>${nextStage?esc(nextStage.title):'Все восемь заданий пройдены!'}</span></div><button class="gold" data-act="after-reward">${nextStage?'Продолжить путь ›':'К карте мира ›'}</button>${run?'<button class="secondary" data-act="prev-task">‹ Последнее задание</button>':''}</section></section>`
}
function reviewScreen(){
  const list=reviewTaskIds().map(id=>taskById[id]), weak=list.filter(t=>state.wrong[t.id]).length, due=list.filter(t=>Number(state.due[t.id]||Infinity)<=Date.now()).length;
  return `<h1 class="ribbon">Повторение</h1><section class="journal-banner"><div><small>Дневник приключений</small><h2>Закрепи знания</h2><p>Ошибки — часть пути.</p></div><img src="assets/hero.webp" alt=""></section><div class="journal-stats"><div><b>${weak}</b><span>Ошибок</span></div><div><b>${due}</b><span>Пора повторить</span></div><div><b>${list.length}</b><span>В дневнике</span></div></div><section class="parchment review-note"><b>Интервальное повторение</b><p>1 → 3 → 7 → 14 → 30 → 60 дней. Повторный ответ не начисляет опыт заново.</p></section>${list.length?list.map(t=>`<button class="task-row quest-card" data-act="review-task" data-id="${t.id}"><span class="mark ${state.wrong[t.id]?'needs-review':''}">${state.wrong[t.id]?'↻':'✓'}</span><span><b>${esc(t.title)}</b><small>${esc(stageInfo(t.stage).title)} · ${state.wrong[t.id]?'Нужно повторить':Number(state.due[t.id])<=Date.now()?'Пора повторить':'Можно повторить заранее'}</small></span><span>›</span></button>`).join(''):'<div class="parchment empty-journal"><b>Дневник пока пуст</b><p>Пройди первое задание, чтобы начать собирать знания.</p><button class="gold" data-act="map">На карту ›</button></div>'}`
}
function profileScreen(){
  return `<h1 class="ribbon">Профиль героя</h1><section class="hero-profile"><img src="assets/hero-portrait.webp" alt="Портрет героя" width="200" height="200"><div><small>Путешественник</small><h2>Этап ${nextLevelNumber()} из ${STAGES.length}</h2><span>${totalXp()} опыта · ${totalDone()} звёзд</span><div class="meter"><i style="width:${totalDone()/TASKS.length*100}%"></i></div></div></section><div class="journal-stats"><div><b>${totalXp()}</b><span>Опыт</span></div><div><b>${totalDone()}</b><span>Звёзды</span></div><div><b>${totalDone()}/${TASKS.length}</b><span>Задания</span></div></div><section class="skills-panel"><h2>Путь героя</h2>${STAGES.map(stage=>{const pr=stageProgress(stage.id);return `<div class="skill-row"><span>${esc(stage.title)}</span><b>${pr.done}/${pr.total}</b><div class="meter"><i style="width:${pr.total?pr.done/pr.total*100:0}%"></i></div></div>`}).join('')}</section><section class="parchment profile-box"><p>Прогресс сохраняется на этом устройстве.</p><button class="secondary" data-act="reset">Сбросить прогресс</button><div id="extra-slot"></div></section>`
}
function render(){
  const root=$('#app'); document.body.classList.toggle('splash-mode',view==='home'); document.body.dataset.screen=view; let html=view==='home'?'':statusHeader();
  if(view==='home')html+=introHero();
  else if(view==='map')html+=`<h1 class="ribbon map-title">Дерево развития</h1><div class="map-legend"><span><i class="legend-ready"></i> Доступно</span><span><i class="legend-empty"></i> Скоро</span><span>🔒 Закрыто</span></div><button class="map-current back" data-act="map-current">↓ К герою</button>`+roadmapHTML(false);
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
  if(act==='map-current'){const target=$('.tree-stage.here')||$('.tree-start');target?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}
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
