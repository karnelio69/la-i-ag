const stats=(()=>{
 let limit=0,offset=0,sortBy=0,summary
 const percent=(a,b)=>b?Math.round(a*100/b)+'%':'—'
 const decimal=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:2})
 const mean=(rows,get)=>rows.reduce((s,x)=>s+get(x),0)/rows.length
 const date=s=>new Date(s.begin).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit'})
 function analyze(entries){
  const types=tasks.map(t=>({...t,total:0,wrong:0,skip:0,fixed:0,unresolved:[],fields:new Map()}))
  const theoryMap=new Map()
  const rows=entries.map(({e,i})=>{
   const s=e.s
   let points=0
   e.grade.forEach((g,j)=>{
    const t=types[s.ids[j]-1]
    t.total++
    if(g.every(Boolean)){points++;return}
    const blank=s.val[j].flat().every(v=>!v.trim())
    if(blank)t.skip++
    else{
     t.wrong++
     if(g.length>1){
      const f=journal.task(s,j).fields
      g.forEach((ok,k)=>{if(!ok)t.fields.set(f[k].label,(t.fields.get(f[k].label)||0)+1)})
     }
    }
    if(e.fixed[j])t.fixed++
    else t.unresolved.push([i,j])
   })
   const theoryPoint=s.rated?Number(s.marks.every(Boolean)):null
   if(s.rated){
    let item=theoryMap.get(s.q)||{q:s.q,total:0,miss:0,criteria:[0,0,0]}
    item.total++
    if(!theoryPoint)item.miss++
    s.marks.forEach((m,k)=>{if(!m)item.criteria[k]++})
    theoryMap.set(s.q,item)
   }
   return {i,s,points,theoryPoint,overall:s.rated?points+theoryPoint:null}
  })
  const rated=rows.filter(x=>x.overall!==null)
  const seen=types.filter(t=>t.total)
  const total=k=>seen.reduce((a,t)=>a+t[k],0)
  return {rows,rated,seen,wrong:total('wrong'),skip:total('skip'),fixed:total('fixed'),theory:[...theoryMap.values()].filter(t=>t.miss).sort((a,b)=>b.miss-a.miss||a.q-b.q)}
 }
 const toggle=(event,active,text)=>'<button aria-pressed="'+active+'" onclick="stats.'+event+'">'+text+'</button>'
 function period(n){limit=n;offset=0;display()}
 function page(by){offset=Math.max(0,offset+by);$('stChart').innerHTML=chart(summary.rows)}
 function sort(n){sortBy=n;$('stTypes').innerHTML=typesTable(summary.seen)}
 function ticket(i){go(12);journal.open(i)}
 function redo(i,j){go(12);journal.practice(i,j)}
 function study(q){go(10);$('query').value=questions[q].code;render()}
 function chart(rows){
  const end=rows.length-offset,start=Math.max(0,end-10)
  const buttons=rows.slice(start,end).map(x=>{
   let text='Экзамен '+(x.i+1)+', '+date(x.s)+'. Практика '+x.points+' из 3. '+(x.overall===null?'Теория не оценена':'Итого '+x.overall+' из 4')
   return `<button class="stBar" onclick="stats.ticket(${x.i})" title="${text}" aria-label="${text}"><b>${x.overall===null?x.points+'/3':x.overall+'/4'}</b><span class="stStack"><i class="stTheory" style="height:${x.theoryPoint?25:0}%"></i><i style="height:${25*x.points}%"></i></span><small>№${x.i+1}<br>${date(x.s)}</small></button>`
  }).join('')
  let diff='Для сравнения нужны два экзамена.'
  if(rows.length>=2){
   const k=Math.min(5,Math.floor(rows.length/2))
   let recent=mean(rows.slice(-k),x=>x.points),past=mean(rows.slice(-k*2,-k),x=>x.points)
   diff=(k===1?'Последние два экзамена':('Две последние группы по '+k+' экз.'))+' · Практика '+decimal(past)+' → '+decimal(recent)+' из 3. '+(Math.abs(recent-past)<1e-8?'Без изменений.':(recent>past?'Рост':'Снижение')+' на '+decimal(Math.abs(recent-past))+'.')
  }
  return `<div class="exRow"><h3>Динамика баллов</h3>${rows.length>10?'<div class="stNav"><button class="action" onclick="stats.page(10)" '+(start===0?'disabled':'')+'>Раньше</button><button class="action" onclick="stats.page(-10)" '+(!offset?'disabled':'')+'>Позже</button></div>':''}</div>
  <div class="stKey"><span>Практика</span><span>Теория</span></div><div class="stPlot"><div class="stBars">${buttons}</div></div>
  <small>Нажми на столбец, чтобы открыть билет. Балл из 3 означает, что теория ещё не оценена.</small><p class="stDiff">${diff}</p>`
 }
 function typesTable(seen){
  const order=[...seen].sort((a,b)=>sortBy?b.wrong/b.total-a.wrong/a.total||b.total-a.total:b.wrong-a.wrong||b.skip-a.skip||a.n-b.n)
  return `<div class="exRow"><h3>Ошибки по типам задач</h3><div class="ffilter">${toggle('sort(0)',!sortBy,'По числу')}${toggle('sort(1)',!!sortBy,'По доле')}</div></div>
  <p><small>Одна задача с ошибками считается один раз. Доля ошибок рассчитана от всех появлений типа. Полностью пустые ответы учтены отдельно как пропуски.</small></p>
  <div class="stTable"><table><thead><tr><th>Тип задачи</th><th>Всего</th><th>Ошибки</th><th>Доля</th><th>Пропуски</th><th>Исправлено</th></tr></thead><tbody>${order.map(t=>`<tr><td><button class="blue" onclick="openExample(${t.n})">№ ${t.n} · ${t.title}</button></td><td data-name="Всего">${t.total}</td><td data-name="Ошибки" class="${t.wrong?'retry':''}">${t.wrong}</td><td data-name="Доля ошибок">${percent(t.wrong,t.total)}</td><td data-name="Пропуски">${t.skip}</td><td data-name="Исправлено">${t.fixed}</td></tr>`).join('')}</tbody></table></div><small>Показаны только встречавшиеся типы. Номер открывает типовую задачу с лекциями.</small>`
 }
 function sections(seen){
 const rows=topics.slice(1).map((topic,i)=>{
  const group=seen.filter(t=>t.t===i+1)
  const sum=k=>group.reduce((v,t)=>v+t[k],0)
  const total=sum('total'),wrong=sum('wrong'),skip=sum('skip'),correct=total-wrong-skip
  return {topic,total,correct,wrong,skip}
 }).filter(r=>r.total).sort((a,b)=>a.correct/a.total-b.correct/b.total||b.total-a.total)
 return '<h3>Практика по разделам</h3><small>Доля верных решений при сдаче, от меньшей к большей.</small>'+rows.map(r=>`<div class="stSubject"><div class="exRow"><b>${r.topic}</b><span>${r.correct} из ${r.total} · ${percent(r.correct,r.total)}</span></div><div class="stTrack"><i style="width:${100*r.correct/r.total}%"></i></div><small>Ошибки — ${r.wrong} · Пропуски — ${r.skip}</small></div>`).join('')
 }
 function advice(d){
  const sorted=[...d.seen].filter(t=>t.wrong+t.skip).sort((a,b)=>b.unresolved.length-a.unresolved.length||b.wrong-a.wrong||b.skip-a.skip)
  const taskRow=t=>{
   const field=[...t.fields].sort((a,b)=>b[1]-a[1])[0],last=t.unresolved.at(-1)
   return `<div class="stAdvice"><small>${topics[t.t]}</small><h4>№ ${t.n} · ${t.title}</h4>
   <div>Ошибки — ${t.wrong}, пропуски — ${t.skip}. ${last?'Осталось исправить '+t.unresolved.length+'.':'Все ошибки и пропуски исправлены.'}</div>
   ${field?'<small>Проверь этот пункт · '+field[0]+'</small>':''}
   <div class="stNav">${last?'<button class="action" onclick="stats.redo('+last.join(',')+')">Решить заново</button>':''}<button class="blue" onclick="read(${t.links[0].id},${parseInt(t.links[0].p)})">${docs[t.links[0].id][0]} · с. ${t.links[0].p}</button><button class="blue" onclick="drill.start(${t.n})">Тренировка</button></div></div>`
  }
  const theoryRow=t=>{
   const q=questions[t.q],criteria=exam.rubric[t.q].split('|').filter((_,k)=>t.criteria[k])
   return `<div class="stAdvice"><button class="blue" onclick="stats.study(${t.q})">${q.code} · ${q.title}</button><small>Не зачтено ${t.miss} из ${t.total}</small><div>${criteria.join(' · ')}</div></div>`
  }
  function preview(a,fn){return a.slice(0,3).map(fn).join('')+(a.length>3?'<details><summary>Показать остальные ('+(a.length-3)+')</summary>'+a.slice(3).map(fn).join('')+'</details>':'')}
  return '<h3>Что повторить</h3><h4>Практика</h4>'+(sorted.length?'<small>Сначала темы, по которым осталось больше всего задач для повторения.</small>'+preview(sorted,taskRow):'<p>Все практические задачи решены верно.</p>')+
  '<h4>Теория</h4><small>С учётом самооценки · '+d.rated.length+' из '+d.rows.length+' билетов</small>'+(d.theory.length?preview(d.theory,theoryRow):'<p>'+(d.rated.length?'Все оценённые вопросы зачтены.':'Пока нет самооценок по теории.')+'</p>')
 }
 function display(){
  const entries=journal.records(),data=limit?entries.slice(-limit):entries
  $('heading').innerHTML='<h2>Статистика экзаменов</h2><button class="action" onclick="go(14)">Умная тренировка</button>'
  if(!data.length){
   $('list').innerHTML=journal.notice()+'<article class="examIntro"><h3>Пока нет сданных билетов</h3><p>После первого экзамена здесь появятся баллы, частота ошибок и темы для повторения. Со второго экзамена можно сравнивать результаты.</p><button class="solve" onclick="go(11)">Пройти пробный экзамен</button></article>'
   return
  }
  if(offset>=data.length)offset=0
  const d=summary=analyze(data),n=data.length
  const tile=(title,value,sub)=>'<article><small>'+title+'</small><b>'+value+'</b><small>'+sub+'</small></article>'
  $('list').innerHTML=journal.notice()+'<div class="ffilter jtabs">'+[0,10,30].map(x=>toggle('period('+x+')',limit===x,x?'Последние '+x:'Всё время')).join('')+'</div><div class="stTiles">'+
  tile('Сдано билетов',n,'Задач в билетах · '+3*n)+
  tile('Средний балл',d.rated.length?decimal(mean(d.rated,x=>x.overall))+' / 4':'—','С самооценкой · '+d.rated.length)+
  tile('Практика',percent(n*3-d.wrong-d.skip,3*n),'Верно с первой сдачи')+
  tile('Осталось исправить',d.wrong+d.skip-d.fixed,'Исправлено · '+d.fixed)+'</div>'+
  '<article class="stBox" id="stChart">'+chart(d.rows)+'</article><article class="stBox">'+sections(d.seen)+'</article><article class="stBox">'+advice(d)+'</article><article class="stBox" id="stTypes">'+typesTable(d.seen)+'</article><p><small>Статистика строится по сохранённой истории этого браузера. Повторные решения не меняют первоначальные баллы.</small></p>'
 }
 return {render:display,period,page,sort,ticket,redo,study,analyze}
})()
