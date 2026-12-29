const journal=(()=>{
 const key='laag.journal.1',memory=new Map()
 let ids=[],selected=-1,problem=-1,filter=0,page=0,warning=false,origin=-1
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const stamp=s=>new Date(s.begin).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
 const duration=s=>{let t=Math.max(0,Math.ceil((s.end-s.begin)/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 const keyFor=s=>[s.begin,s.q,...s.ids,...(s.examples||s.seeds)].join('-')
 function sync(){
  try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))ids=[...new Set([...a,...ids])]}catch{warning=true}
 }
 sync()
 function read(id){
  try{const value=localStorage.getItem(key+'.'+id);if(value&&!warning)return JSON.parse(value)}catch{warning=true}
  return memory.get(id)
 }
 function write(id,entry){
  memory.set(id,entry)
  const fresh=!ids.includes(id)
  if(fresh)ids.push(id)
  try{
   localStorage.setItem(key+'.'+id,JSON.stringify(entry))
   if(fresh||warning)localStorage.setItem(key,JSON.stringify(ids))
  }catch{warning=true}
 }
 function record(s,grade,round,ticket){
  if(!s?.end)return
  sync()
  const id=keyFor(s),old=read(id)
  if(old&&old.s.rated===s.rated&&String(old.s.marks)===String(s.marks))return
  const snapshot=JSON.parse(JSON.stringify(s))
  write(id,{s:snapshot,grade:old?.grade||grade,round,ticket,fixed:old?.fixed||[false,false,false]})
 }
 const task=(s,i)=>s.examples?practiceBank[s.ids[i]][s.examples[i]-1]:drill.seeded(s.ids[i],s.seeds[i])
 const pass=(e,i)=>e.grade[i].every(Boolean)
 const pending=(e,i)=>!pass(e,i)&&!e.fixed[i]
 const count=e=>e.grade.filter(a=>a.every(Boolean)).length
 const title=(s,i)=>'Тип № '+s.ids[i]+(s.examples?' · Пример '+s.examples[i]:'')
 const points=e=>e.s.rated?(count(e)+Number(e.s.marks.every(Boolean)))+' из 4':'Практика · '+count(e)+' из 3'
 const label=(e,i)=>e.ticket?'Билет '+e.ticket+' · Цикл '+e.round:'Экзамен '+(i+1)
 const note=()=>warning?'<p class="retry">Не удалось сохранить историю в браузере. Новые записи могут исчезнуть после закрытия вкладки.</p>':''
 function reset(){selected=problem=origin=-1;filter=page=0;sync()}
 function jump(){render();$('heading').scrollIntoView({block:'start'})}
 function list(f=filter,p=0){filter=f;page=p;selected=problem=origin=-1;jump()}
 function open(i){selected=i;problem=origin=-1;jump()}
 function practice(i,j){origin=selected;selected=i;problem=j;jump()}
 function back(){selected=origin;problem=origin=-1;jump()}
 function heading(t){$('heading').innerHTML='<h2>'+t+'</h2>'}
 function entries(){
  heading('История экзаменов')
  const rows=[],errors=[]
  for(let i=ids.length-1;i>=0;i--){
   let e=read(ids[i]);if(!e)continue
   rows.push({e,i})
   e.grade.forEach((g,j)=>{if(pending(e,j))errors.push({e,i,j})})
  }
  if(!rows.length){
   $('list').innerHTML=note()+'<article class="examIntro"><h3>Здесь появятся сданные билеты</h3><p>После сдачи можно будет посмотреть ответы, разобрать ошибки и повторить задачи с теми же числами.</p><button class="solve" onclick="go(11)">Пробный экзамен</button></article>'
   return
  }
  let data=filter?errors:rows
  const pages=Math.max(1,Math.ceil(data.length/10));page=Math.min(page,pages-1)
  let html='<div class="ffilter jtabs"><button aria-pressed="'+(!filter)+'" onclick="journal.list(0)">Все билеты · '+rows.length+'</button><button aria-pressed="'+!!filter+'" onclick="journal.list(1)">Нужно решить · '+errors.length+'</button></div>'
  if(!data.length)html+='<article class="examIntro">Нет задач, которые осталось исправить.</article>'
  for(let {e,i,j} of data.slice(page*10,page*10+10)){
   const s=e.s,q=questions[s.q],todo=e.grade.filter((_,k)=>pending(e,k)).length
   html+=`<article class="jCard"><div class="exRow"><b>${label(e,i)}</b><small>${stamp(s)} · ${duration(s)} мин:с</small></div>`
   if(filter){
    html+=`<h3>${tasks[s.ids[j]-1].title}</h3><small>${title(s,j)} · ${s.val[j].flat().every(v=>!v.trim())?'Пропущено':'Есть ошибки'}</small><div class="exRow"><button class="blue" onclick="journal.open(${i})">Весь билет</button><button class="action" onclick="journal.practice(${i},${j})">Решить заново</button></div>`
   }else{
    html+=`<h3>${points(e)}</h3><p>Теория ${q.code} · ${q.title}${s.rated?'':' · Без самооценки'}</p><div class="jTags">${s.ids.map((n,k)=>'<span class="'+(pass(e,k)||e.fixed[k]?'pass':'retry')+'">№ '+n+' · '+(pass(e,k)?'верно':e.fixed[k]?'исправлено':'повторить')+'</span>').join('')}</div><div class="exRow"><button class="blue" onclick="journal.open(${i})">Разбор билета</button>${todo?'<button class="action" onclick="journal.practice('+i+','+e.grade.findIndex((_,k)=>pending(e,k))+')">Работа над ошибками · '+todo+'</button>':''}</div>`
   }
   html+='</article>'
  }
  if(pages>1)html+='<div class="exRow"><button class="action" '+(page?'':'disabled')+' onclick="journal.list('+filter+','+(page-1)+')">Назад</button><small>'+(page+1)+' / '+pages+'</small><button class="action" '+(page+1<pages?'':'disabled')+' onclick="journal.list('+filter+','+(page+1)+')">Дальше</button></div>'
  $('list').innerHTML=note()+html+'<p><small>История хранится в этом браузере. Повторные решения не меняют экзаменационный балл.</small></p>'
 }
 function review(e){
  const s=e.s,q=questions[s.q]
  heading(label(e,selected))
  let html='<button class="blue jBack" onclick="journal.list('+filter+','+page+')">К списку</button><section class="trainer exam">'
  html+=`<article><h3>${points(e)}</h3><small>${stamp(s)} · ${duration(s)} мин:с · ${s.expired?'Время истекло':'Сдан вручную'}</small><p>Практика · ${count(e)} из 3. Теория · ${!s.rated?'без самооценки':s.marks.every(Boolean)?'зачтена':'не зачтена'}.</p><details><summary>Теория ${q.code} · ${q.title}</summary><p>${esc(q.prompt)}</p><h4>Твой ответ</h4><p class="exText">${esc(s.text)||'Письменного ответа нет'}</p>${s.rated?exam.rubric[s.q].split('|').map((x,i)=>'<p class="'+(s.marks[i]?'pass':'retry')+'">'+(s.marks[i]?'✓ ':'○ ')+x+'</p>').join(''):''}<h4>Образец ответа</h4>${q.body.split('\n').map(l=>l.startsWith('#')?'<h4>'+l.slice(1)+'</h4>':l.startsWith('=')?'<div class="eq">'+l.slice(1)+'</div>':'<p>'+l.replaceAll(' < ',' &lt; ')+'</p>').join('')}</details></article>`
  s.ids.forEach((n,j)=>{
   const g=task(s,j)
   html+=`<article><small>Задача ${j+1} · ${title(s,j)}</small><h3>${tasks[n-1].title}</h3>${g.q.map(x=>'<div class="eq">'+x+'</div>').join('')}`
   g.fields.forEach((f,h)=>{
    const row=s.val[j][h],good=e.grade[j][h]
    const val=a=>f.opts.length?(a[0]===''?'—':esc(f.opts[+a[0]])):a.map((x,k)=>(k?k%f.k?' · ':'<br>':'')+(x===''?'—':esc(x))).join('')
    html+='<p><b>'+f.label+'</b><br><span class="'+(good?'pass':'retry')+'">'+(good?'Верно':row.some(v=>!v.trim())?'Ответ неполный':'Ошибка')+'</span></p><small>Твой ответ</small><div class="exText">'+val(row)+'</div>'
    if(!good)html+='<small>Вариант правильного ответа</small><div class="eq">'+val(f.a.map(x=>+x.toFixed(7)))+'</div>'
   })
   html+='<details><summary>Пошаговое решение</summary><div class="steps">'+drill.solution(g)+'</div></details>'+(e.fixed[j]?'<p class="pass">✓ Исправлено после экзамена</p>':'')+'<button class="action jAgain" onclick="journal.practice('+selected+','+j+')">Решить заново</button></article>'
  })
  $('list').innerHTML=note()+html+'</section>'
 }
 function repeat(e){
  const i=problem,g=task(e.s,i)
  heading('Повторное решение')
  $('list').innerHTML=note()+`<button class="blue jBack" onclick="journal.back()">Назад</button><section class="trainer"><article><small>${label(e,selected)} · ${title(e.s,i)}</small><h3>${tasks[g.n-1].title}</h3>${g.q.map(x=>'<div class="eq">'+x+'</div>').join('')}<small>Реши задачу с теми же числами. Исходный ответ и балл сохранятся.</small><form id="redoForm">${g.fields.map(drill.fieldHTML).join('')}<div role="status" id="redoMsg"></div><button class="solve" type="submit">Проверить ответ</button></form><div id="redoLinks" class="exRow"></div><details><summary>Пошаговое решение</summary><div class="steps">'+drill.solution(g)+'</div></details>${relatedFormulas(g.n)}</article></section>`
  const form=$('redoForm')
  form.oninput=()=>{g.fields.forEach((_,j)=>$('result'+j).textContent='');$('redoMsg').textContent=''}
  form.onsubmit=event=>{
   event.preventDefault()
   let correct=true
   g.fields.forEach((f,j)=>{
    const a=f.a.map((_,k)=>$('ans'+j+'_'+k).value)
    const valid=drill.check(f,a.map(drill.parse))
    correct=correct&&valid
    let out=$('result'+j);out.className='verdict '+(valid?'pass':'retry');out.textContent=valid?'✓ Верно':a.some(v=>!v.trim())?'Заполни все поля':'Проверь этот ответ'
   })
   if(correct&&!pass(e,i)){
    let updated=read(ids[selected])||e
    updated.fixed[i]=true;write(ids[selected],updated);e.fixed[i]=true
   }
   $('redoMsg').textContent=correct?'Всё верно! '+(warning?'Отметка может не сохраниться.':'Исходный результат не изменён.'):'Исправь отмеченные ответы и попробуй снова.'
   const next=e.grade.findIndex((_,j)=>pending(e,j)&&j!==i)
   $('redoLinks').innerHTML='<button class="blue" onclick="journal.open('+selected+')">К билету</button>'+(correct&&next>=0?'<button class="action" onclick="journal.more('+next+')">Следующая ошибка</button>':'')
  }
 }
 function more(j){problem=j;jump()}
 function display(){
  const e=selected<0?null:read(ids[selected])
  if(!e)entries()
  else if(problem<0)review(e)
  else repeat(e)
 }
 function records(){
  sync()
  return ids.map((id,i)=>({i,e:read(id)})).filter(x=>x.e?.s?.end).sort((a,b)=>a.e.s.end-b.e.s.end)
 }
 return {records,task,reset,render:display,record,list,open,practice,back,more,notice:note,fromResult(s,j){const i=ids.indexOf(keyFor(s));go(12);if(i>=0)practice(i,j)}}
})()
