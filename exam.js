const exam=(()=>{
const key='laag.exam.v1', labels=['Теория','Задача 1','Задача 2','Задача 3']
const rubric=[
'Три формы записи|Модуль и обе части|Аргумент и случай нуля',
'Арифметика в разных формах|Формула Муавра|Вывод корней и их расположение',
'Смысл модуля разности|Окружность с центром z₀|Примеры областей',
'Кольцо и операции|Теорема о делении с остатком|Алгоритм деления',
'Основная теорема алгебры|Теорема Безу|Следствие о корне',
'Определение кратности|Критерий по производным|Обоснование критерия',
'Порядок коэффициентов|Правило вычислений|Частное и остаток',
'Определение и виды|Сложение, скаляр и транспонирование|Размеры и правило произведения',
'Определение через перестановки|Свойства строк и доказательства|Разложение и определитель произведения',
'Три элементарных преобразования|Ранг через миноры|Ведущие элементы',
'Условие существования|Доказательство через дополнения|Два способа обращения',
'Сторона умножения|Решение через обратную|Гаусс и транспонирование',
'Условия теоремы|Замена столбца и формула|Доказательство',
'Расширенная матрица|Прямой ход и совместность|Обратный ход',
'Операции и замкнутость|Аксиомы|Примеры пространств',
'Определения зависимости и независимости|Критерий зависимости|Базис и единственность координат',
'Размерность ядра|ФСР и фундаментальная матрица|Общее решение неоднородной системы',
'Вектор и длина|Сложение и вычитание|Умножение на число',
'Ортонормированный базис|Координаты и орт|Направляющие косинусы',
'Определение и свойства с обоснованием|Длина, угол и ортогональность|Вывод двух проекций',
'Определение и свойства|Координатная формула|Доказательства критерия и площадей',
'Определение и определитель|Свойства и компланарность|Вывод объёмов и высот',
'Вывод уравнений плоскости|Расстояние через проекцию|Угол и взаимное положение',
'Вывод четырёх форм|Расстояние и угол двумя способами|Взаимное положение',
'Вывод форм прямой|Критерии взаимного положения|Обоснование углов и расстояний',
'Общее уравнение|Классификация по знаку|Вырожденные случаи',
'Фокальное определение|Вывод и эксцентриситет|Построение эллипса',
'Фокальное определение|Вывод и эксцентриситет|Ветви и асимптоты',
'Фокус и директриса|Вывод и эксцентриситет|Построение параболы',
'Метод сечений|Конус, параболоиды и эллипсоид|Оба гиперболоида',
'Направляющая и образующие|Примеры уравнений|Построение цилиндра']
let state=null,items=[],timer=null,minutes=90,stored=true
const running=()=>!!state&&!state.end
const Q=()=>questions[state.q]
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const time=ms=>{let s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/60),s%60].map(i=>String(i).padStart(2,'0')).join(':')}
let deck=null,theoryDeck=null
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function newDeck(round){
 const bags=tasks.map(({n})=>shuffle(practiceBank[n].map((_,i)=>[n,i+1])))
 const tickets=[]
 while(bags[0].length){
  const row=shuffle(bags.map(b=>b.pop()))
  while(row.length)tickets.push(row.splice(0,3))
 }
 return {round,used:0,tickets:shuffle(tickets)}
}
function shuffleTheory(round,previous){
 const order=shuffle(questions.map((_,i)=>i))
 if(order.length>1&&order[0]===previous){
  const k=1+Math.floor(Math.random()*(order.length-1))
  ;[order[0],order[k]]=[order[k],order[0]]
 }
 return {round,used:0,order}
}
function restoreTheory(saved,attempt){
 const count=questions.length
 if(saved&&Array.isArray(saved.order)&&saved.order.length===count&&
    new Set(saved.order).size===count&&saved.order.every(i=>Number.isInteger(i)&&i>=0&&i<count)&&
    Number.isInteger(saved.round)&&saved.round>0&&Number.isInteger(saved.used)&&saved.used>=0&&saved.used<=count&&
    (!attempt||saved.order[saved.used-(attempt.end?1:0)]===attempt.q))return saved
 if(!Number.isInteger(attempt?.q)||!questions[attempt.q])return null
 // Older versions only retained the current or most recently submitted ticket.
 const order=[attempt.q,...shuffle(questions.map((_,i)=>i).filter(i=>i!==attempt.q))]
 return {round:1,used:attempt.end?1:0,order}
}
function theoryProgress(){
 const used=theoryDeck?.used||0,total=questions.length
 return '<div class="examProgress"><b>Теория · Цикл '+(theoryDeck?.round||1)+'</b><progress aria-label="Пройдено вопросов по теории" max="'+total+'" value="'+used+'"></progress><small>Пройдено '+used+' из '+total+' вопросов. '+(used===total?'В следующем билете начнётся новый цикл теории.':'Осталось '+(total-used)+'.')+'</small></div>'
}
function progress(){
 const done=deck?.used||0,total=deck?.tickets.length||210
 return theoryProgress()+'<div class="examProgress"><b>Практика · Цикл '+(deck?.round||1)+' · Сдано билетов '+done+' из '+total+'</b><progress aria-label="Пройдено примеров" max="'+(3*total)+'" value="'+(3*done)+'"></progress><small>Пройдено '+(3*done)+' из '+(3*total)+' примеров. '+(done===total?'Все примеры пройдены. Следующий билет начнёт новый цикл.':'Осталось '+(3*(total-done))+'.')+'</small></div>'
}
let lastRecord=null
const save=()=>{try{
 const raw=localStorage.getItem(key)
 if(raw!==lastRecord&&raw!==null){stored=false;return}
 const updated=JSON.stringify({deck,theoryDeck,attempt:state})
 localStorage.setItem(key,updated);lastRecord=updated;stored=true
}catch{stored=false}}
const generate=()=>state.ids.map((n,i)=>state.examples?practiceBank[n][state.examples[i]-1]:drill.seeded(n,state.seeds[i]))
function restore(){
try{
 lastRecord=localStorage.getItem(key)
 const record=JSON.parse(lastRecord)
 if(record&&'attempt' in record){
  deck=record.deck
  state=record.attempt
 }else {state=record;deck=null}
 theoryDeck=restoreTheory(record?.theoryDeck,state)
 if(state){
 if(!questions[state.q]||!Number.isInteger(state.q)||state.ids.length!==3||!state.ids.every(n=>Number.isInteger(n)&&n>=1&&n<=21)||!Number.isFinite(state.limit)||!Number.isInteger(state.tab)||state.tab<0||state.tab>3)throw 1
 items=generate()
 if(!items.every((g,i)=>g.fields.every((f,j)=>Array.isArray(state.val[i][j])&&state.val[i][j].length===f.a.length)))throw 1
 minutes=state.minutes
 }
 }catch{state=null}
}
function archive(){
 if(state?.end)journal.record(state,grade(),deck?.round,deck?.used)
}
restore()
archive()
function start(){
 if(running())return
 let m=Number($('examMinutes').value)
 if(!Number.isInteger(m)||m<1||m>360){$('examError').textContent='Введи целое число от 1 до 360 минут.';return}
 minutes=m
 if(stored)restore()
 if(state){show();return}
 if(!deck||deck.used===deck.tickets.length)deck=newDeck((deck?.round||0)+1)
 const ticket=deck.tickets[deck.used],ids=ticket.map(x=>x[0]),examples=ticket.map(x=>x[1])
 if(!theoryDeck||theoryDeck.used===questions.length){
  theoryDeck=shuffleTheory((theoryDeck?.round||0)+1,theoryDeck?.order.at(-1))
 }
 let now=Date.now()
 state={ids,examples,q:theoryDeck.order[theoryDeck.used],tab:0,minutes:m,begin:now,limit:now+m*60000,text:'',marks:[false,false,false],rated:false}
 items=generate();state.val=items.map(g=>g.fields.map(f=>f.a.map(()=>'')))
 save();show()
}
function setup(){
 $('list').innerHTML=`<article class="examIntro"><h3>Один билет, четыре задания</h3><p>В билете один вопрос по теории и три задачи разных типов. Вопросы идут в случайном порядке без повторов в течение 31 билета, задачи — в течение 210 билетов.</p>${progress()}<p>После сдачи учитываются вопрос и все три задачи, даже если ты пропустил их или ошибся. Прогресс экзамена хранится в этом браузере отдельно от тренировок.</p><p>Запиши ответ по теории или подготовь устный ответ. Решай на бумаге, в поля внеси результаты. Формулы и разборы откроются после сдачи.</p><p>Каждая полностью решённая задача даёт 1 балл. За теорию можно получить ещё 1 балл по итогам самопроверки. Это учебная шкала.</p><label>Время, мин<input type="number" min="1" max="360" step="1" id="examMinutes" value="${Number(minutes)}"></label><small>Когда время истечёт, билет сдастся автоматически. Таймер продолжает идти и при закрытой вкладке.</small><p class="retry" id="examError"></p><button class="solve" onclick="exam.start()">${icon('clock')}Начать экзамен</button></article>`
}
function complete(k){return k===0?!!state.text.trim():state.val[k-1].every(row=>row.every(x=>x.trim()))}
function tick(){
 if(!running())return
 if(Date.now()>=state.limit){finish(true);return}
 let t=$('examTime')
 if(t){t.textContent=time(state.limit-Date.now());t.classList.toggle('urgent',state.limit-Date.now()<=300000)}
}
function warn(){
 if(!running())return
 $('examNote').textContent='Учебные материалы откроются после сдачи билета. До этого можно переходить между четырьмя заданиями.'
 $('examNote').scrollIntoView({block:'center'})
}
function update(){
 labels.forEach((s,i)=>{$('exTab'+i).textContent=(complete(i)?'✓ ':'')+s})
 $('examNote').textContent=stored?'Заполнено '+labels.filter((_,i)=>complete(i)).length+' из 4 · Ответы сохраняются в этом браузере':'Автосохранение недоступно. Не закрывай вкладку.'
}
function edit(fn){
 if(!running())return
 if(Date.now()>=state.limit)return finish(true)
 fn();save();update()
}
function show(){render();$('heading').scrollIntoView({block:'start'})}
function select(k){if(!running())return;state.tab=k;save();show()}
function request(){
 if(!running())return
 const missing=labels.filter((_,i)=>!complete(i))
 $('confirmation').innerHTML='<p>'+(missing.length?'Не заполнены полностью — '+missing.join(', ')+'. ':'Все поля заполнены. ')+'После сдачи изменить ответы уже нельзя.</p><div class="exRow"><button class="action" onclick="exam.cancel()">Продолжить</button><button class="solve" onclick="exam.finish()">Сдать и проверить</button></div>'
 $('confirmation').hidden=false
 $('confirmation').scrollIntoView({block:'center'})
}
function cancel(){$('confirmation').hidden=true}
function finish(auto=false){
 if(!running())return
 clearInterval(timer);timer=null
 state.end=Math.min(Date.now(),state.limit);state.expired=auto||state.end>=state.limit
 theoryDeck.used++
 if(state.examples)deck.used++
 save();archive();show()
}
const taskTitle=(g,i)=>'<small>Задача '+(i+1)+' · Тип № '+g.n+(state.examples?' · Пример № '+state.examples[i]:'')+'</small><h3>'+tasks[g.n-1].title+'</h3>'+g.q.map(x=>'<div class="eq">'+x+'</div>').join('')
function active(){
 let k=state.tab,g=items[k-1]
 let part=k===0?`<small>Теория · Вопрос ${Q().code}</small><h3>${Q().title}</h3><p>${escapeText(Q().prompt)}</p><label for="examText">Твой ответ или план устного ответа</label><textarea id="examText" rows="9" placeholder="Запиши определения, формулы и ход доказательства…"></textarea>`:
 taskTitle(g,k-1)+'<h3>Твой ответ</h3><small>По одному числу в поле. Можно вводить 3/4, √2, 1,25. Округляй до 3–4 знаков после запятой. Чертежи выполняй на бумаге.</small>'+g.fields.map(drill.fieldHTML).join('')
 $('list').innerHTML=`<section class="trainer exam"><div class="exSticky"><div class="exRow"><span>Осталось <b id="examTime"></b></span><button class="action" onclick="exam.request()">Сдать билет</button></div><div class="exTabs">${labels.map((s,i)=>'<button aria-pressed="'+(k===i)+'" id="exTab'+i+'" onclick="exam.select('+i+')">'+s+'</button>').join('')}</div></div><p id="examNote"></p><div id="confirmation" hidden></div><article>${part}<div class="exRow exBottom">${k?'<button class="action" onclick="exam.select('+(k-1)+')">Назад</button>':''}<button class="solve" onclick="${k===3?'exam.request()':'exam.select('+(k+1)+')'}">${k===3?'Сдать билет':'Дальше'}</button></div></article></section>`
 if(!k){
 let el=$('examText');el.value=state.text;el.oninput=()=>edit(()=>state.text=el.value)
 }else state.val[k-1].forEach((row,i)=>row.forEach((v,j)=>{let el=$('ans'+i+'_'+j);el.value=v;el.oninput=()=>edit(()=>row[j]=el.value)}))
 update()
 if(!timer)timer=setInterval(tick,500)
 tick()
}
function grade(){return items.map((g,i)=>g.fields.map((f,j)=>drill.check(f,state.val[i][j].map(drill.parse))))}
function score(){
 const count=grade().filter(row=>row.every(Boolean)).length
 $('examScore').textContent=state.rated?'Итого '+(count+Number(state.marks.every(Boolean)))+' из 4':'Практика · '+count+' из 3'
 $('selfScore').textContent=state.rated?(state.marks.every(Boolean)?'Теория зачтена · 1 из 1':'Теория не зачтена · 0 из 1'):'Оцени ответ после сравнения с образцом. Для балла отметь все три пункта.'
}
function mark(i,v){state.marks[i]=v;state.rated=false;save();archive();score()}
function rate(){state.rated=true;save();archive();score()}
function results(){
 archive()
 const grades=grade()
 const theoryHTML=Q().body.split('\n').map(l=>l.startsWith('#')?'<h4>'+l.slice(1)+'</h4>':l.startsWith('=')?'<div class="eq">'+l.slice(1)+'</div>':'<p>'+l.replaceAll(' < ',' &lt; ')+'</p>').join('')
 const practical=items.map((g,i)=>'<article>'+taskTitle(g,i)+'<h4 class="'+(grades[i].every(Boolean)?'pass':'retry')+'">Верных блоков ответа '+grades[i].filter(Boolean).length+' из '+g.fields.length+'</h4>'+g.fields.map((f,j)=>{
 let a=state.val[i][j],good=grades[i][j],text=f.opts.length?(a[0]===''?'—':escapeText(f.opts[Number(a[0])]||'—')):a.map((s,h)=>(h>0?(h%f.k===0?'<br>':' · '):'')+(s.trim()?escapeText(s):'—')).join('')
 return '<p><b>'+f.label+'</b><br><span class="'+(good?'pass':'retry')+'">'+(good?'✓ Верно':a.some(s=>!s.trim())?'Ответ неполный':'Ошибка')+'</span><br>'+text+'</p>'
 }).join('')+'<details><summary>Ответ и пошаговое решение</summary><div class="steps">'+drill.solution(g)+'</div></details>'+relatedFormulas(g.n)+(grades[i].every(Boolean)?'':'<button class="action jAgain" onclick="exam.redo('+i+')">Решить заново</button>')+'</article>').join('')
 $('list').innerHTML=`<section class="trainer exam"><article><div class="exRow"><h3 id="examScore"></h3><button class="blue" onclick="go(12)">История экзаменов</button><button class="blue" onclick="go(13)">Статистика</button>${journal.notice()}<button class="action" onclick="exam.again()">Новый билет</button></div><small>${state.expired?'Время истекло. Билет сдан автоматически.':'Билет сдан.'} Затрачено ${time(state.end-state.begin)} из ${Number(state.minutes)} мин.</small>${progress()}<p>Проверены числовые ответы и выбранные варианты. Построения и ход решения сверь с разбором.</p></article><article><small>Теория · Вопрос ${Q().code}</small><h3>${Q().title}</h3><p>${escapeText(Q().prompt)}</p><h4>Твой ответ</h4><p class="exText">${escapeText(state.text)||'Письменного ответа нет. Если отвечал устно, сравни свой ответ с образцом.'}</p><details open><summary>Образец ответа</summary>${theoryHTML}</details><div class="thRefs">${Q().refs.map(([i,p])=>'<button class="blue" onclick="read('+i+','+p+')">'+docs[i][0]+' · с. '+p+'</button>').join('')}</div><h4>Что было в твоём ответе?</h4>${rubric[state.q].split('|').map((x,i)=>'<label class="exCheck"><input type="checkbox" '+(state.marks[i]?'checked':'')+' onchange="exam.mark('+i+',this.checked)">'+x+'</label>').join('')}<p role="status" id="selfScore"></p><button class="action" onclick="exam.rate()">Учесть самооценку</button></article>${practical}<button class="solve" onclick="exam.again()">Новый билет</button></section>`
 score()
}
function again(){if(running())return;state=null;items=[];save();show()}
function display(){
 if(!running()&&stored)restore()
 $('heading').innerHTML='<h2>'+(state?.end?'Результаты экзамена':'Пробный экзамен')+'</h2>'
 if(!state)setup()
 else if(state.end)results()
 else active()
}
return {rubric,redo(j){journal.fromResult(state,j)},render:display,start,select,request,cancel,finish,mark,rate,again,warn,running,tick,grade}
})()
