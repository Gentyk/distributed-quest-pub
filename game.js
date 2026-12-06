'use strict';
const STAGES=[
  {id:'hr',order:1,title:'HR-скрининг',subtitle:'Стартовый рубеж',icon:'🎙️',intro:'Технический вводный разговор: диагностика, профилирование и объяснение решений.'},
  {id:'screen',order:2,title:'Скрининг и алгоритмы',subtitle:'Тропы базовых знаний',icon:'🧠',intro:'Короткие технические вопросы и базовые алгоритмы.'},
  {id:'deep',order:3,title:'Глубокий скрининг и Live Coding',subtitle:'Мост к боевым задачам',icon:'⚙️',intro:'Go internals, конкурентность и более глубокий технический разговор.'},
  {id:'arch',order:4,title:'Архитектура',subtitle:'Финальная цитадель',icon:'🏰',intro:'Системное мышление, надёжность и архитектурные компромиссы.'}
];

const PUBLIC_TASKS=[
  {
    "id": "PUB2-01",
    "stage": "hr",
    "topic": "HR",
    "isGo": false,
    "title": "Зависшие запросы: первый ход",
    "q": "При нагрузке 200 запросов/с p99 вырос с 100 мс до 8 с, CPU почти не изменился, RSS растёт. Какой план лучше всего проверит гипотезу накопления ожидающих запросов?",
    "opts": [
      "Сравнить CPU-профили, найти самую дорогую функцию и оптимизировать её, затем проверить RSS.",
      "Сравнить in-flight, стеки ожидающих задач, ожидание пула и задержки зависимостей; проверить heap/RSS и ограничить нагрузку.",
      "Увеличить пул соединений и таймауты до стабилизации, затем снять heap-профиль.",
      "Снизить GOGC, сравнить количество сборок мусора и оценить влияние на p99."
    ],
    "a": 1,
    "why": "Низкий CPU не исключает ожидания I/O или блокировок. Сопоставление in-flight, очередей, стеков, зависимостей и памяти проверяет причинную гипотезу; увеличение пула или GC-настройки без диагностики могут ухудшить ситуацию. При инциденте сначала стабилизируем SLO. p99 сам по себе не даёт среднего времени для закона Литтла.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-02",
    "stage": "hr",
    "topic": "HR",
    "isGo": true,
    "title": "Профилирование без ложных выводов",
    "q": "Сервис удерживает всё больше памяти после завершения запросов, а накопленный alloc_space велик. Как отличить удержание объектов от интенсивных временных аллокаций?",
    "opts": [
      "Сравнить heap inuse_space при сопоставимой нагрузке и после GC, сопоставить RSS и стеки выделения.",
      "Сравнить только alloc_space между двумя снимками и считать любой рост утечкой.",
      "Снять CPU-профиль и считать функции с большим cum временем владельцами живых объектов.",
      "Сравнить VSZ и число GC; постоянный VSZ означает отсутствие удерживаемых объектов."
    ],
    "a": 0,
    "why": "inuse_space оценивает живые выделения, alloc_space — накопленные. Рост alloc_space естественен при работе. RSS может содержать память, не описанную heap-профилем. Сопоставляй снимки при одинаковых условиях и проверяй удержание после завершения запросов.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-03",
    "stage": "screen",
    "topic": "БД",
    "isGo": false,
    "title": "Два чтения одной строки",
    "q": "PostgreSQL, READ COMMITTED. Транзакция T1 прочитала balance=100. T2 изменила balance на 70 и зафиксировалась. T1 выполняет новый обычный SELECT той же строки, не меняя её сама. Что увидит T1?",
    "opts": [
      "100: снимок закреплён на первом SELECT до конца транзакции.",
      "100 либо 70: выбор видимости определяется планом запроса.",
      "70: новый оператор получает новый снимок зафиксированных данных.",
      "Ошибка сериализации: изменение строки между чтениями запрещено."
    ],
    "a": 2,
    "why": "READ COMMITTED в PostgreSQL использует снимок на оператор. Повторный SELECT после commit T2 увидит 70; это неповторяемое чтение. REPEATABLE READ сохраняет снимок для обычных чтений; SERIALIZABLE дополнительно контролирует зависимости.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-04",
    "stage": "screen",
    "topic": "Алгоритмы",
    "isGo": false,
    "title": "Сохранить порядок равных ключей",
    "q": "Записи уже отсортированы по времени поступления. Нужно отсортировать их по приоритету, оставив порядок поступления внутри каждого одинакового приоритета. Какое условие достаточно?",
    "opts": [
      "Сортировка на месте по приоритету, независимо от стабильности.",
      "Нестабильная сортировка по приоритету, затем сортировка всего массива по времени.",
      "Любая сортировка по времени, затем любая сортировка по приоритету.",
      "Устойчивая сортировка по приоритету либо явный вторичный ключ порядка поступления."
    ],
    "a": 3,
    "why": "Устойчивая сортировка сохраняет относительный порядок элементов с равным ключом. Альтернатива — явно включить исходный порядок как вторичный ключ; при равных временах понадобится исходный индекс. In-place и устойчивость — независимые свойства.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-05",
    "stage": "deep",
    "topic": "Go internals",
    "isGo": true,
    "title": "Что вычисляется при defer",
    "q": "Что напечатает программа Go? Учитывай порядок регистрации defer и момент вычисления аргументов.",
    "opts": [
      "7, затем 7",
      "7, затем 3",
      "3, затем 7",
      "3, затем 3"
    ],
    "a": 1,
    "why": "defer fmt.Println(x) сохраняет аргумент 3 в момент регистрации. Замыкание читает x при выполнении, когда x=7. Отложенные вызовы идут в обратном порядке регистрации (LIFO).",
    "code": "func main() {\n    x := 3\n    defer fmt.Println(x)\n    defer func() { fmt.Println(x) }()\n    x = 7\n}",
    "mode": "quiz"
  },
  {
    "id": "PUB2-06",
    "stage": "deep",
    "topic": "Kafka",
    "isGo": false,
    "title": "Повторная доставка после сбоя",
    "q": "Consumer Kafka записал результат обработки в PostgreSQL и упал до фиксации offset. После рестарта он прочитал то же сообщение. Как сохранить бизнес-эффект ровно один раз при at-least-once?",
    "opts": [
      "Фиксировать offset до записи в PostgreSQL, чтобы повторов не было.",
      "Включить idempotent producer на отправителе и оставить обработчик без изменений.",
      "Включить транзакции Kafka только на стороне consumer; запись в PostgreSQL станет частью этой транзакции.",
      "Хранить идентификатор обработанного события вместе с бизнес-изменением в одной транзакции БД, фиксировать offset после commit."
    ],
    "a": 3,
    "why": "Падение между commit БД и offset приводит к повторной доставке. Дедупликация в одной транзакции с бизнес-эффектом позволяет безопасно повторить обработку. Kafka-транзакция сама по себе не включает внешнюю PostgreSQL.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-07",
    "stage": "arch",
    "topic": "Архитектура",
    "isGo": false,
    "title": "Конкурентное резервирование лимита",
    "q": "Доступный лимит клиента 100. Два независимых запроса одновременно хотят зарезервировать по 80. Как гарантировать, что суммарное резервирование не превысит лимит в PostgreSQL?",
    "opts": [
      "Прочитать остаток отдельным SELECT и выполнить UPDATE после проверки в приложении.",
      "Атомарно обновить остаток с условием достаточности и создать запись резерва в той же транзакции; проверить число обновлённых строк.",
      "Обернуть чтение и запись в READ COMMITTED, используя прочитанное значение как новое состояние.",
      "Хранить остаток в кеше с TTL, обновляя БД асинхронно после ответа."
    ],
    "a": 1,
    "why": "Условный UPDATE на одной строке сериализует конкурирующие изменения и перепроверяет условие в READ COMMITTED. Если строка не обновлена, средств недостаточно. Запись резерва должна быть атомарной с обновлением. Для повторных запросов нужен уникальный ключ идемпотентности; для денежных величин — точный тип.",
    "code": "",
    "mode": "quiz"
  },
  {
    "id": "PUB2-08",
    "stage": "arch",
    "topic": "Архитектура",
    "isGo": false,
    "title": "Импорт новой версии справочника",
    "q": "Каждую ночь загружается CSV с новой версией лимитов. API не должен видеть частично загруженный набор. Как построить импорт?",
    "opts": [
      "Валидировать и загружать в staging, после проверки атомарно переключить опубликованную версию; обеспечить повторяемость импорта.",
      "Обновлять основную таблицу пачками с commit после каждой пачки, API читает последние строки.",
      "Удалить прежний набор и постепенно вставлять новый, прикрыв API кешем на время импорта.",
      "Запускать параллельные upsert по каждому клиенту без общего признака версии."
    ],
    "a": 0,
    "why": "Staging отделяет незавершённую загрузку от доступных API данных. Проверки формата, уникальности и полноты выполняются до атомарной публикации. Версия и идентификатор импорта помогают повторить загрузку после сбоя; учитывать конкуренцию с бизнес-операциями и правила обновления лимитов.",
    "code": "",
    "mode": "quiz"
  }
];
const TASKS=PUBLIC_TASKS.slice();
let interviewMode=false;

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

const taskById=Object.assign(Object.create(null),Object.fromEntries(TASKS.map(t=>[t.id,t])));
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
function setInterviewCampaign(cards=null){
  clearAuto();interviewMode=Array.isArray(cards);const tasks=interviewMode?cards.filter(c=>c.scored).map(c=>({...c, q:c.quiz?.q||'', opts:c.quiz?.opts||[],a:c.quiz?.a??-1,why:c.quiz?.why||'',code:c.quiz?.code||''})):PUBLIC_TASKS;
  TASKS.splice(0,TASKS.length,...tasks);for(const id of Object.keys(taskById))delete taskById[id];for(const t of TASKS)taskById[t.id]=t;
  homeStage=null;selectedStage=currentStageId();selectedRoute='';rewardStage=null;run=null;go('home');
}
function sourceBlocks(bs){return (bs||[]).map(([kind,t])=>kind==='code'?`<pre>${esc(t)}</pre>`:kind==='heading'?`<h3>${esc(t)}</h3>`:kind==='image'&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(t)?`<img class="source-image" src="${esc(t)}" alt="Иллюстрация из исходного задания" loading="lazy">`:`<p class="long-text">${esc(t)}</p>`).join('')}
function originalFormat(task){return !!task?.question?.length&&(run?.format!=='quiz'||task.mode!=='quiz')}
function sourceDetails(t){return t.source?`<details class="source-details"><summary>Источник и замечания</summary><p>${esc(t.id)} · ${esc(t.company)} · ${esc(t.source)}</p><p>${esc(t.answerSource||t.status)}</p>${sourceBlocks(t.notes)}</details>`:''}
function campaignNote(){return interviewMode?'<section class="parchment campaign-note"><b>Личная база собеседований</b><p>Все этапы доступны для целевой тренировки. Опыт и звёзды начисляются за освоенные задания, а не за открытие этапа.</p></section>':''}

const totalDone=()=>TASKS.filter(t=>taskDone(t.id)).length;
const totalXp=()=>totalDone()*100;
const stageProgress=id=>({done:stageTasks(id).filter(t=>taskDone(t.id)).length,total:stageTasks(id).length});
const stageIndex=id=>STAGES.findIndex(s=>s.id===id);
const stageInfo=id=>STAGES[stageIndex(id)];
function isStageUnlocked(id){const idx=stageIndex(id);if(idx<0)return false;if(interviewMode)return true;return STAGES.slice(0,idx).every(s=>stageProgress(s.id).done===stageProgress(s.id).total)}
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
    const withGo=interviewMode?tasks.map(t=>t.id):tasks.some(t=>t.isGo)?tasks.map(t=>t.id):[];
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
function openRun(ids,startId=null,source='stage',format='original'){
  clearAuto();
  if(!ids.length)return;
  let idx=0;
  if(startId&&ids.includes(startId))idx=ids.indexOf(startId); else {
    const firstUnsolved=ids.findIndex(id=>!taskDone(id));
    idx=firstUnsolved>=0?firstUnsolved:0;
  }
  run={ids,idx,source,format,stageId:taskById[ids[idx]].stage,routeKey:selectedRoute,memo:{},revealed:{},stageAtStart:selectedStage};
  openRunIndex(idx);
}
function openRunIndex(idx){clearAuto();if(!run)return;run.idx=Math.max(0,Math.min(idx,run.ids.length-1));activeTaskId=run.ids[run.idx];activeSelection=run.memo[activeTaskId]??null;view='task';render();window.scrollTo(0,0)}
function beginSelectedStage(startId){openRun(routeTaskIds(selectedStage,selectedRoute),startId,'stage')}
function beginReview(startId){const ids=reviewTaskIds();if(!ids.length)return;openRun(ids,startId,'review')}

function markAnswer(task,answerIndex){
  const correct=originalFormat(task)?answerIndex===3:answerIndex===task.a; const id=task.id; const stageId=task.stage; const solvedBefore=taskDone(id); const stageBefore=stageProgress(stageId).done;
  if(correct){state.done[id]=true; delete state.wrong[id]; const step=run?.source==='review'&&solvedBefore?Math.min(5,(state.step[id]??0)+1):0; state.step[id]=step; state.due[id]=Date.now()+[1,3,7,14,30,60][step]*86400000; if(run?.source==='stage'&&stageBefore<stageProgress(stageId).total&&stageProgress(stageId).done===stageProgress(stageId).total)rewardStage=stageId}
  else{state.wrong[id]=true; state.step[id]=0; state.due[id]=Date.now()+86400000}
  save();
  try{tg?.HapticFeedback?.notificationOccurred(correct?'success':'error')}catch{}
}
function answer(i){if(!activeTaskId||activeSelection!==null||!run)return;const task=taskById[activeTaskId];if(!task||!Number.isInteger(i))return;if(originalFormat(task)){if(!run.revealed[task.id]||![1,2,3].includes(i))return;}else if(i<0||i>=task.opts.length)return;activeSelection=i;run.memo[activeTaskId]=i;markAnswer(task,i);render();autoTimer=setTimeout(()=>advanceRun(1),650)}
function advanceRun(dir){clearAuto(); if(!run)return; if(dir<0){if(view!=='task')openRunIndex(run.idx);else if(run.idx>0)openRunIndex(run.idx-1);return;} if(run.idx<run.ids.length-1){openRunIndex(run.idx+1); return;} const source=run.source,stageId=run.stageId; activeTaskId=null; activeSelection=null; if(source==='stage'&&rewardStage===stageId){view='reward'; render(); window.scrollTo(0,0); return;} if(source==='review'){view='review'; render(); window.scrollTo(0,0); return;} view='stage';render();window.scrollTo(0,0)}

function routeLabel(key){if(key.startsWith('topic:'))return key.slice(6); if(key==='bundle:go')return 'Всё с Go'; if(key==='bundle:nogo')return 'Всё без Go'; return 'Все задания'}
function stageStars(id){const {done,total}=stageProgress(id);return `<span class="stars">${total>5?'★ '+done+'/'+total:'★'.repeat(done)+'☆'.repeat(Math.max(0,total-done))}</span>`}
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
  const zones=['Лес знакомства','Долина знаний','Врата кода','Цитадель систем'];const total=stageProgress(STAGES[i].id).total;const actual=progress;progress=total?Math.floor(Math.min(1,actual/total)*2):0;
  return `<div class="painted-scene zone-${i} ${wide?'wide':''} ${celebrate?'celebrate':''}" role="img" aria-label="${esc(zones[i])}: ${actual} из ${total} заданий"><img class="scene-world" src="assets/forest-clearing.webp" alt="" decoding="async"><span class="scene-glow" aria-hidden="true"></span><div class="scene-trail" aria-hidden="true">${[0,1,2].map(n=>`<i class="${n<=progress?'lit':''}"></i>`).join('')}</div><img class="scene-hero" src="assets/hero.webp" alt="" style="--position:${Math.min(2,progress)};--previous:${Math.max(0,Math.min(2,progress)-1)}" decoding="async"><span class="scene-zone">${esc(zones[i])}</span></div>`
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
      <p class="splash-detail">${interviewMode?'Личная база · ':''}${progress.done}/${progress.total} заданий · ${available?'★ '+totalDone()+' · '+totalXp()+' опыта':'Откроется после предыдущего этапа'}</p>
    </div>
  </section>`;
}
function stageView(){
  const info=stageInfo(selectedStage), routes=availableRoutes(selectedStage), taskIds=routeTaskIds(selectedStage,selectedRoute), tasks=taskIds.map(id=>taskById[id]), quizzes=tasks.filter(t=>t.mode==='quiz').length;
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>Этап ${info.order} / ${STAGES.length}</small></div><section class="stage-shell"><div class="stage-hero"><div class="stage-icon">${esc(info.icon)}</div><div><small>${esc(info.subtitle)}</small><h1>${esc(info.title)}</h1><p>${esc(info.intro)}</p></div></div>${scene(stageIndex(selectedStage),stageProgress(selectedStage).done)}<div class="stage-progress"><span>Заданий: ${stageProgress(selectedStage).total}</span>${stageStars(selectedStage)}</div><div class="stage-actions">${interviewMode?'<button class="secondary" data-act="study-stage">Материалы и билеты этапа</button>':''}<button class="gold" data-act="play-route" ${tasks.length?'':'disabled'}>${interviewMode?'Оригинальные вопросы ›':'Играть подборку ›'}</button>${interviewMode&&quizzes?`<button class="secondary" data-act="play-tests">Игровые тесты · ${quizzes} ›</button>`:''}<small>Выбрано: ${esc(routeLabel(selectedRoute))} · ${tasks.length} задан.</small></div>${routes.map(section=>`<div class="route-section"><h2>${esc(section.title)}</h2><div class="route-grid">${section.items.map(item=>`<button class="route-chip ${selectedRoute===item.key?'active':''} ${!item.count?'empty':''}" data-act="route" data-key="${esc(item.key)}" ${item.count?'':'disabled'}><span class="route-emblem" aria-hidden="true">${esc(topicIcon[item.label]||'✦')}</span><span class="route-copy"><b>${esc(item.label)}</b><small>${item.count?item.count+' задан'+(item.count===1?'ие':item.count<5?'ия':'ий'):'Скоро · 0 заданий'}</small></span></button>`).join('')}</div></div>`).join('')}</section><section class="quest-list"><h2>Задания текущей подборки</h2>${tasks.map((t,idx)=>`<button class="task-row quest-card" data-act="play-task" data-id="${t.id}"><span class="mark">${taskDone(t.id)?'✓':idx+1}</span><span><b>${esc(t.title)}</b><small>${esc(t.topic)}${t.company?' · '+esc(t.company):''} · ${taskDone(t.id)?'Пройдено':interviewMode?(t.mode==='quiz'?'Оригинал + тест':'Оригинальный вопрос'):'Испытание'}</small></span><span>›</span></button>`).join('')}</section>`
}
function questionScreen(){
  const task=taskById[activeTaskId], answered=activeSelection!==null, open=originalFormat(task), correct=answered&&(open?activeSelection===3:activeSelection===task.a), total=run?.ids.length||1,pos=(run?.idx||0)+1,revealed=answered||!!run?.revealed?.[task.id];
  const progress=total>10?`<div class="meter question-meter"><i style="width:${100*pos/total}%"></i></div>`:`<div class="quest-progress">${(run?.ids||[task.id]).map((id,i)=>`<i class="${taskDone(id)?'solved':''} ${i===(run?.idx||0)?'current':''}"></i>`).join('')}</div>`;
  const prev=`<button class="secondary" data-act="prev-task" ${run&&run.idx>0?'':'disabled'}>‹ Предыдущее</button>`;
  const nav=open&&!answered?`<div class="inline-nav">${prev}<button class="gold" data-act="next-task">${pos<total?'Далее ›':'К этапу ›'}</button></div>`:answered?`<div class="inline-nav">${prev}<button class="secondary" data-act="retry-answer">Заново</button><button class="gold" data-act="next-task">${pos<total?'Следующее ›':rewardStage===task.stage?'К награде ›':'К этапу ›'}</button></div>`:`<div class="inline-nav">${prev}<button class="secondary" data-act="skip-question">Пропустить ›</button></div>`;
  const original=task.question?.length?sourceBlocks(task.question):'';
  const solution=task.answer?.length?`<details class="full-solution" ${open&&revealed?'open':''}><summary>Подробный ответ, код и замечания</summary>${sourceBlocks(task.answer)}${open?sourceDetails(task):''}</details>`:'';
  let content;
  if(open){content=`<div class="original-question">${original}</div>${task.answerSource?.includes('Новый ответ')?'<p class="new-answer-label">Новый ответ · учебный разбор</p>':''}${!revealed?`<button class="gold reveal-answer" data-act="reveal-answer">Показать ответ ↓</button><p class="self-assess-note">Ничего вводить не нужно. Можно сразу перейти дальше.</p>`:`${solution||'<p>Ответ отсутствует в источнике.</p>'}<p class="self-assess-note">По желанию оцени знание. Если просто читаешь, нажми «Далее» — без оценки и опыта.</p>${!answered?`<div class="self-rate"><button data-act="answer" data-i="1">Не знал</button><button data-act="answer" data-i="2">Частично</button><button class="gold" data-act="answer" data-i="3">Знаю</button></div>`:''}`}`;
  }else{content=`<p class="question-text">${esc(task.q)}</p>${task.code?`<pre>${esc(task.code)}</pre>`:''}${original?`<details class="source-details"><summary>Оригинальное условие собеседования</summary>${original}</details>`:''}<div class="answers">${task.opts.map((opt,i)=>`<button class="option ${answered?(i===task.a?'right':i===activeSelection?'wrong':''):''}" data-act="answer" data-i="${i}" ${answered?'disabled':''}><span class="answer-letter" aria-hidden="true">${['А','Б','В','Г'][i]}</span><span>${esc(opt)}</span></button>`).join('')}</div>${answered?`<div class="feedback ${correct?'ok':'bad'}"><b>${correct?'Верно!':'Разберём ошибку'}</b><p>${esc(task.why)}</p></div>${solution}`:''}`;}
  return `<div class="row crumbs"><button class="back" data-act="map">‹ К карте</button><small>${esc(stageInfo(task.stage).title)} · ${pos}/${total}</small></div><section class="question-shell"><div class="swipe-hint">Свайп вправо — к предыдущему заданию</div><div class="question-head"><span class="topic-pill">${esc(task.topic)}</span><strong>${open?'Оригинальный вопрос':'Испытание'}</strong></div>${progress}<article class="question-card parchment"><h1>${esc(task.title)}</h1>${task.company?`<p class="question-source">${esc(task.company)} · ${esc(task.id)}</p>`:''}${open?'':sourceDetails(task)}${content}${answered&&open?`<div class="feedback ${correct?'ok':'bad'}"><b>${correct?'Задание освоено!':activeSelection===2?'Закрепим детали':'Отправлено на повторение'}</b></div>`:''}${nav}</article>${scene(stageIndex(task.stage),stageProgress(task.stage).done,answered&&correct)}</section>`;
}
function rewardScreen(){
  const info=stageInfo(rewardStage), idx=stageIndex(rewardStage), nextStage=STAGES[idx+1], count=stageProgress(rewardStage).total;
  return `<section class="victory-screen"><h1 class="ribbon victory-title">Этап завершён!</h1><div class="victory-art"><img src="assets/victory.webp" alt="Герой радуется рядом с сундуком с сокровищами" width="560" height="288"><span class="victory-rays" aria-hidden="true"></span></div><section class="reward-shell"><h2>${esc(info.title)}</h2><p>Все задания этапа решены.</p><div class="reward-grid"><div><span class="reward-medal xp-medal">XP</span><strong>${count*100} опыта</strong><small>За этап</small></div><div><span class="reward-medal star-medal">★</span><strong>${count} ★</strong><small>За задания</small></div></div><div class="unlock-note"><b>${interviewMode?'Этап освоен':nextStage?'Следующий этап открыт':'Маршрут завершён'}</b><span>${nextStage?esc(nextStage.title):'Этап освоен. Проверь прогресс остальных этапов.'}</span></div><button class="gold" data-act="after-reward">${nextStage?'Продолжить путь ›':'К карте мира ›'}</button>${run?'<button class="secondary" data-act="prev-task">‹ Последнее задание</button>':''}</section></section>`
}
function reviewScreen(){
  const list=reviewTaskIds().map(id=>taskById[id]), weak=list.filter(t=>state.wrong[t.id]).length, due=list.filter(t=>Number(state.due[t.id]||Infinity)<=Date.now()).length;
  return `<h1 class="ribbon">Повторение</h1><section class="journal-banner"><div><small>Дневник приключений</small><h2>Закрепи знания</h2><p>Ошибки — часть пути.</p></div><img src="assets/hero.webp" alt=""></section><div class="journal-stats"><div><b>${weak}</b><span>Ошибок</span></div><div><b>${due}</b><span>Пора повторить</span></div><div><b>${list.length}</b><span>В дневнике</span></div></div><section class="parchment review-note"><b>Интервальное повторение</b><p>1 → 3 → 7 → 14 → 30 → 60 дней. Повторный ответ не начисляет опыт заново.</p></section>${list.length?list.map(t=>`<button class="task-row quest-card" data-act="review-task" data-id="${t.id}"><span class="mark ${state.wrong[t.id]?'needs-review':''}">${state.wrong[t.id]?'↻':'✓'}</span><span><b>${esc(t.title)}</b><small>${esc(stageInfo(t.stage).title)} · ${state.wrong[t.id]?'Нужно повторить':Number(state.due[t.id])<=Date.now()?'Пора повторить':'Можно повторить заранее'}</small></span><span>›</span></button>`).join(''):'<div class="parchment empty-journal"><b>Дневник пока пуст</b><p>Пройди первое задание, чтобы начать собирать знания.</p><button class="gold" data-act="map">На карту ›</button></div>'}`
}
function profileScreen(){
  return `<h1 class="ribbon">Профиль героя</h1><section class="hero-profile"><img src="assets/hero-portrait.webp" alt="Портрет героя" width="200" height="200"><div><small>Путешественник</small><h2>Этап ${nextLevelNumber()} из ${STAGES.length}</h2><span>${totalXp()} опыта · ${totalDone()} звёзд</span><div class="meter"><i style="width:${totalDone()/TASKS.length*100}%"></i></div></div></section><div class="journal-stats"><div><b>${totalXp()}</b><span>Опыт</span></div><div><b>${totalDone()}</b><span>Звёзды</span></div><div><b>${totalDone()}/${TASKS.length}</b><span>Задания</span></div></div><section class="skills-panel"><h2>Путь героя</h2>${STAGES.map(stage=>{const pr=stageProgress(stage.id);return `<div class="skill-row"><span>${esc(stage.title)}</span><b>${pr.done}/${pr.total}</b><div class="meter"><i style="width:${pr.total?pr.done/pr.total*100:0}%"></i></div></div>`}).join('')}</section><section class="parchment profile-box"><p>Прогресс сохраняется на этом устройстве. ${interviewMode?'Активна личная база.':'Активна публичная тренировка. Чтобы открыть оригинальные задачи, импортируй новую личную базу в расширенном режиме.'}</p><button class="secondary" data-act="reset">Сбросить прогресс текущего режима</button><div id="extra-slot"></div></section>`
}
function render(){
  const root=$('#app'); document.body.classList.toggle('splash-mode',view==='home'); document.body.dataset.screen=view; let html=view==='home'?'':statusHeader();
  if(view==='home')html+=introHero();
  else if(view==='map')html+=`<h1 class="ribbon map-title">Дерево развития</h1><div class="map-legend"><span><i class="legend-ready"></i> Доступно</span><span><i class="legend-empty"></i> Скоро</span><span>🔒 Закрыто</span></div><button class="map-current back" data-act="map-current">↓ К герою</button>`+campaignNote()+roadmapHTML(false);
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
  if(act==='play-tests'&&interviewMode){openRun(routeTaskIds(selectedStage,selectedRoute).filter(id=>taskById[id]?.mode==='quiz'),null,'stage','quiz');return;}
  if(act==='play-task'){beginSelectedStage(b.dataset.id); return;}
  if(act==='review-task'){beginReview(b.dataset.id); return;}
  if(act==='answer'){answer(Number(b.dataset.i)); return;}
  if(act==='reveal-answer'&&run&&activeTaskId&&originalFormat(taskById[activeTaskId])&&activeSelection===null){run.revealed[activeTaskId]=true;render();return;}
  if(act==='skip-question'&&run&&activeTaskId&&activeSelection===null){state.wrong[activeTaskId]=true;state.step[activeTaskId]=0;state.due[activeTaskId]=Date.now()+86400000;save();advanceRun(1);return;}
  if(act==='prev-task'){advanceRun(-1); return;}
  if(act==='next-task'){advanceRun(1); return;}
  if(act==='retry-answer'&&run&&activeTaskId){clearAuto();delete run.memo[activeTaskId];delete run.revealed[activeTaskId];activeSelection=null;render();return;}
  if(act==='after-reward'){const nextStage=STAGES[stageIndex(rewardStage)+1]; rewardStage=null;if(nextStage&&isStageUnlocked(nextStage.id)&&stageTasks(nextStage.id).length)openStage(nextStage.id);else go('map');return;}
  if(act==='reset'&&confirm('Сбросить прогресс текущей кампании?')){for(const t of TASKS)for(const k of ['done','wrong','due','step'])delete state[k][t.id]; rewardStage=null; homeStage=null; save(); go('home'); return;}
});

const touchRoot=$('#app');
touchRoot.addEventListener('touchstart',e=>{touchStart=null;if(!['task','reward','stage'].includes(view)||!run||e.touches.length!==1||e.target.closest('textarea,input,pre,select'))return;const t=e.touches[0];touchStart={x:t.clientX,y:t.clientY,id:t.identifier,task:activeTaskId,view};},{passive:true});
touchRoot.addEventListener('touchcancel',()=>{touchStart=null},{passive:true});
touchRoot.addEventListener('touchend',e=>{const start=touchStart;touchStart=null;if(!start||view!==start.view||activeTaskId!==start.task||e.touches.length||!run||(view==='task'&&run.idx===0))return;const t=Array.from(e.changedTouches).find(x=>x.identifier===start.id);if(!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(dx>65&&Math.abs(dy)<50&&dx>1.6*Math.abs(dy)){if(e.cancelable)e.preventDefault();advanceRun(-1)}},{passive:false});
document.addEventListener('keydown',e=>{if(view!=='task'||e.target.closest('textarea,input,select'))return; if(e.key==='ArrowLeft')advanceRun(-1); if(e.key==='ArrowRight'&&(activeSelection!==null||originalFormat(taskById[activeTaskId])))advanceRun(1)});

render();
