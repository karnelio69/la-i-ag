const $=s=>document.getElementById(s)
const icons={smart:'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',chart:'M3 3V21H22 M8 16V10 M13 16V5 M18 16V8',past:'M3 4V10H9M3 10A9 9 0 1 1 5 18M12 7V12L16 15',clock:'M12 7V12L16 14 M12 2A10 10 0 1 1 11.99 2Z',theory:'M2 8L12 3 22 8 12 13Z M6 10V16Q12 21 18 16V10M22 8V16',play:'M5 3V21L20 12Z',fx:'M3 19Q7 22 9 12L10 7Q11 2 15 4M5 10H14M14 13L21 20M14 20L21 13',logo:'M12 1 22 6.5V17L12 23 2 17V6.5Z M2 6.5 12 12 22 6.5M12 12V23M2 17 12 1 22 17Z',all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',book:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',mark:'M5 4Q5 2 7 2H17Q19 2 19 4V22L12 17 5 22Z',down:'M6 9L12 15 18 9',check:'M3 12L9 18 21 5',file:'M5 2H14L20 8V22H5ZM14 2V8H20M9 12H16M9 16H16',filter:'M3 7H9M13 7H21M9 4V10M3 17H14M18 17H21M14 14V20',1:'M3 12H21M12 3V21M12 12L18 5M15 5H18V8',2:'M3 18H7L11 6H21M14 12L20 18M14 18L20 12',3:'M7 3H3V21H7M17 3H21V21H17M8 9H9M15 9H16M8 15H9M15 15H16',4:'M4 20L20 4M11 4H20V13M4 5V20H19',5:'M3 19L13 3L22 19ZM13 3L10 19M3 19L17 11'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
for(let a of [0,1])for(let i=-16;i<=16;i++){let d='';for(let j=-32;j<=32;j++){let x=a?i/16:j/32,y=a?j/32:i/16;d+=(d?'L':'M')+(88*x-58*y)+','+(16*x+19*y+51*(x*x-y*y))}$('mesh').innerHTML+='<path d="'+d+'"/>'}
let mode=0,expanded=1,remaining=false,done=[],saved=[],id,page
try{[done,saved]=JSON.parse(localStorage.laagStudy||'[[],[]]')}catch{}
function toggle(key,n){let arr=key==='saved'?saved:done;arr.includes(n)?arr.splice(arr.indexOf(n),1):arr.push(n);try{localStorage.laagStudy=JSON.stringify([done,saved])}catch{}render()}
function go(m){if(mode===11&&exam.running()&&m!==11){$('side').classList.remove('visible');exam.warn();return}if(m===12)journal.reset();if(m===10)theory.reset();formulaTopic=0;visibleSolution=0;mode=m;expanded=0;remaining=false;$('query').value='';$('side').classList.remove('visible');render();window.scrollTo(0,0)}
const nav=(m,k,name,count='')=>'<button class="'+(mode===m?'active':'')+'" onclick="go('+m+')">'+icon(k)+name+'<small>'+count+'</small></button>'
function render(){
$('side').innerHTML='<button id="logo" onclick="go(0)">'+icon('logo')+'ЛАиАГ</button>'+nav(0,'all',topics[0],21)+nav(10,'theory','Теория',questions.length)+nav(11,'clock','Пробный экзамен')+nav(12,'past','История экзаменов')+nav(13,'chart','Статистика')+nav(14,'smart','Умная тренировка')+nav(9,'play','Тренировка',630)+nav(8,'fx','Формулы',formulas.length)+nav(6,'book','Библиотека',20)+nav(7,'mark','Закладки',saved.length)+'<h4>Разделы</h4>'+topics.slice(1).map((t,i)=>nav(i+1,i+1,t,tasks.filter(x=>x.t===i+1).length)).join('')+'<h4>Материалы</h4><button onclick="read(24,1)">'+icon('file')+'Лист с заданиями</button><div id="progress"><b>Мой прогресс<span>'+Math.round(done.length/21*100)+'%</span></b><div id="bar"><div style="width:'+done.length/21*100+'%"></div></div><small>Изучено '+done.length+' из 21</small></div>'
if(document.body)document.body.classList.toggle('training',mode===9||mode===11||mode===12||mode===13||mode===14)
if(mode===14)return smart.render()
if(mode===13)return stats.render()
if(mode===12)return journal.render()
if(mode===11)return exam.render()
if(mode===9)return drill.renderTraining()
let q=$('query').value.toLowerCase().trim().replace(/^(задача\s*)?№?\s*/,'')
$('query').placeholder=mode===8?'Номер задачи или формула, например Гаусс':'Поиск по номеру, теме или лекции'
if(mode===10)return theory.render()
if(mode===8)return formulaIndex(q)
let lib=mode===6
let filtered=tasks.filter(x=>(!mode||lib||x.t===mode||mode===7&&saved.includes(x.n))&&(!remaining||!done.includes(x.n))&&(/^\d+$/.test(q)?x.n===+q:[x.title,x.hint,topics[x.t],...x.links.map(l=>docs[l.id].join(' ')+' '+l.desc)].join(' ').toLowerCase().includes(q)))
let ids=[14,11,13,16,17,18,19,20,21,22,23,7,8,9,10,4,0,1,2,3].filter(i=>!q||docs[i].join(' ').toLowerCase().includes(q)||filtered.some(x=>x.links.some(l=>l.id===i)))
$('heading').innerHTML='<h2>'+(topics[mode]|| (lib?'Библиотека':'Закладки'))+'</h2><small>'+(lib?ids.length:filtered.length)+'</small>'+(lib?'':'<button id="filter" class="'+(remaining?'active':'')+'" onclick="remaining=!remaining;render()">'+icon(remaining?'check':'filter')+'Не изучено</button>')
$('list').innerHTML=(lib?ids.map(i=>'<article><button class="library" onclick="read('+i+',1)">'+icon('book')+'<b>'+docs[i][0]+'</b> '+docs[i][1]+'<small>'+pages[i].length+' стр.</small></button></article>').join(''):filtered.map(card).join(''))||'<p>'+(mode===7&&!saved.length?'Нажми на значок закладки в карточке, чтобы сохранить задачу.':'Нет подходящих материалов. Попробуй изменить поиск или фильтр.')+'</p><button class="blue" onclick="go(0)">Все задачи</button>'
}
function card({n,t,title,hint,links}){
let open=expanded===n,b=saved.includes(n),ok=done.includes(n)
return `<article id="task${n}" class="${open?'open':''}"><div class="row"><button class="summary" aria-expanded="${open}" onclick="expand(${n})"><span class="num ${ok?'done':''}">${ok?'✓':''}${String(n).padStart(2,'0')}</span><span>${title}<small>${topics[t]} · ${docs[links[0].id][0]}</small></span></button><button class="icon ${b?'active':''}" aria-label="Закладка для задачи ${n}" aria-pressed="${b}" onclick="toggle('saved',${n})">${icon('mark')}</button><button class="icon down" aria-label="Условие задачи ${n}" onclick="expand(${n})">${icon('down')}</button></div>${open?`<div class="body"><strong>Условие</strong><img src="pages/q${n}.png" alt="Задание ${n}. ${title}">${n===12?'<img src="pages/q22.png" alt="Система уравнений">':''}<strong>Что изучить</strong>${links.map(l=>`<button class="source" onclick="read(${l.id},${parseInt(l.p)})">${icon('book')}${docs[l.id][0]}<span>${l.desc}</span><b>с. ${l.p.replace('-','–')}</b></button>`).join('')}${relatedFormulas(n)}<details><summary>С чего начать</summary>${hint}</details>${solutionButton(n)}<button class="practiceLink" onclick="drill.start(${n})">${icon('play')}Тренироваться по № ${n}</button><div class="end"><button class="action ${ok?'done':''}" onclick="toggle('done',${n})">${icon('check')}${ok?'Изучено':'Отметить изученной'}</button><button class="blue" onclick="read(24,${n<12?1:2})">Весь лист</button></div></div>`:''}</article>`
}
function expand(n){visibleSolution=0;expanded=expanded===n?0:n;render();let el=$('task'+n);if(expanded&&el.getBoundingClientRect().top<0)el.scrollIntoView()}
function read(i,p){if(exam.running()){side.classList.remove('visible');exam.warn();return}id=i;page=p;let arr=pages[i],j=arr.indexOf(p);$('side').classList.remove('visible');$('caption').textContent=docs[i].join(' · ');$('counter').textContent='с. '+p+' / '+arr.at(-1);$('prev').disabled=!j;$('next').disabled=j===arr.length-1;$('slide').className='';$('slide').src='pages/'+i+'-'+p+'.jpg';$('viewport').scrollTo(0,0);if(!$('reader').open)$('reader').showModal()}
$('prev').onclick=()=>read(id,pages[id][pages[id].indexOf(page)-1])
$('next').onclick=()=>read(id,pages[id][pages[id].indexOf(page)+1])
$('zoom').onclick=()=>$('slide').classList.toggle('zoom')
$('closeBtn').onclick=()=>$('reader').close()
$('mobile').onclick=()=>$('side').classList.add('visible')
document.addEventListener('click',e=>{if(!e.target.closest('aside,#mobile'))$('side').classList.remove('visible')})
document.onkeydown=e=>{if($('reader').open){if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click()}else if(mode!==9&&mode!==11&&mode!==12&&mode!==13&&mode!==14&&e.key==='/'&&e.target!==$('query')){e.preventDefault();$('query').focus()}else if(e.key==='Escape')$('side').classList.remove('visible')}
$('query').oninput=()=>{visibleSolution=0;expanded=0;render()}
if(exam.running())mode=11
render()

