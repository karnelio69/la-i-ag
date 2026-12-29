Object.assign(docs,{1:['Лекция 11','Прямая на плоскости'],2:['Лекция 12','Кривые второго порядка'],25:['Вопросы к экзамену','Теория · 1 семестр']})
for(const [id,count] of [[1,11],[2,29],[25,2]])pages[id]=Array.from({length:count},(_,i)=>i+1)
const theory=(()=>{
const names=['Все разделы','Комплексные числа и многочлены','Матрицы и СЛУ','Векторная алгебра','Аналитическая геометрия']
let section=0,unread=false,random='',previous='',known=new Set()
try{known=new Set(JSON.parse(localStorage.laagTheory||'[]').filter(k=>questions.some(x=>x.code===k)))}catch{}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
function reset(){section=0;random='';unread=false}
function filters(i){section=i;random='';render()}
function clear(){reset();$('query').value='';render()}
function pending(){unread=!unread;random='';render()}
function matches(){
 const q=norm($('query').value).replace(/^(вопрос\s*)?№?\s*/,'').replace(/\.$/,'')
 return questions.filter(x=>(!section||section===x.section)&&(!unread||!known.has(x.code))&&
 (/^\d+(\.\d+)?$/.test(q)?x.code===q||x.code.split('.')[1]===q:norm([x.title,x.prompt,x.body,names[x.section],...x.refs.map(([i])=>docs[i].join(' '))].join(' ')).includes(q)))
}
function shuffle(){
 let pool=matches()
 if(pool.length>1)pool=pool.filter(x=>x.code!==previous)
 if(!pool.length)return
 random=previous=pool[Math.floor(Math.random()*pool.length)].code
 render();$('theoryBar').scrollIntoView({block:'start'})
}
function mark(code,b){
 if(known.has(code))known.delete(code);else known.add(code)
 try{localStorage.laagTheory=JSON.stringify([...known])}catch{}
 if(unread){if(random&&matches().length)shuffle();else{random='';render()}return}
 b.classList.toggle('done',known.has(code));b.textContent=known.has(code)?'✓ Знаю':'Отметить «Знаю»'
 $('theoryCount').textContent='Знаю '+known.size+' из '+questions.length
}
function card(x){
 const key=x.code,done=known.has(key)
 let body=x.body.split('\n').map(s=>s.startsWith('#')?'<h4>'+s.slice(1)+'</h4>':s.startsWith('=')?'<div class="eq">'+s.slice(1)+'</div>':'<p>'+s.replaceAll(' < ',' &lt; ')+'</p>').join('')
 const refs=x.refs.map(([i,p])=>'<button class="blue" onclick="read('+i+','+p+')">'+icon('book')+docs[i][0]+' · с. '+p+'</button>').join('')
 const nums=x.nums.map(n=>'<button title="'+tasks[n-1].title+'" onclick="openExample('+n+')">№ '+n+'</button>').join('')
 return `<article class="theoryCard"><header class="thTitle"><span class="num">${key}</span><div><small>${names[x.section]}</small><h3>${x.title}</h3></div></header><p class="thPrompt">${esc(x.prompt)}</p>
 <details class="thAnswer"><summary><span>Показать ответ</span><span>Скрыть ответ</span>${icon('down')}</summary><div>${body}</div></details>
 <div class="thRefs">${refs}</div><div class="thFooter">${nums?'<div class="fnums"><small>Задачи</small>'+nums+'</div>':''}<button class="action ${done?'done':''}" onclick="theory.mark('${key}',this)">${done?'✓ Знаю':'Отметить «Знаю»'}</button></div></article>`
}
function renderTheory(){
 $('query').placeholder='Поиск по теме или номеру вопроса, например 2.6'
 const found=matches()
 if(!found.some(x=>x.code===random))random=''
 $('heading').innerHTML='<h2>Теория</h2><small id="theoryCount">Знаю '+known.size+' из '+questions.length+'</small><button class="blue thDoc" onclick="read(25,1)">'+icon('file')+'Вопросы из PDF</button>'
 const chips=names.map((t,i)=>'<button aria-pressed="'+(section===i)+'" onclick="theory.filters('+i+')">'+(i?i+'. ':'')+t+'</button>').join('')
 const bar='<div id="theoryBar"><button class="action" onclick="theory.shuffle()" '+(found.length?'':'disabled')+'>'+(random?'Следующий вопрос':'Случайный вопрос')+'</button>'+(random?'<button class="blue" onclick="theory.filters('+section+')">К списку</button>':'<small>Найдено '+found.length+'</small>')+'<button class="action '+(unread?'done':'')+'" aria-pressed="'+unread+'" onclick="theory.pending()">'+(unread?'✓ ':'')+'Осталось повторить</button></div>'
 $('list').innerHTML='<div class="ffilter">'+chips+'</div>'+bar+(found.length?found.filter(x=>!random||x.code===random).map(card).join(''):'<p>В этой подборке нет вопросов.</p><button class="blue" onclick="theory.clear()">Показать все вопросы</button>')
}
return {render:renderTheory,filters,reset,clear,shuffle,mark,pending,matches}
})()
