const smart=(()=>{
 const key='laag.smart.v1'
 let state={mode:0,turn:0,log:{},recent:[],right:0,total:0},card=null,stored=true
 try{
  const prev=JSON.parse(localStorage.getItem(key))
  if(prev&&prev.log&&Array.isArray(prev.recent)&&[0,1,2].includes(prev.mode))state=prev
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));stored=true}catch{stored=false}}
 const idFor=(theory,i)=>(theory?'q':'t')+i
 const pick=pool=>pool[Math.floor(Math.random()*pool.length)]
 function profiles(entries,isTheory,log=state.log){
  const pool=(isTheory?questions:tasks).map((_,i)=>({id:idFor(isTheory,i),i,isTheory,wrong:0,skip:0,fixed:0,attempts:0,events:[],missed:[],criteria:[0,0,0]}))
  for(const {e} of entries){
   const s=e.s
   if(isTheory){
    if(!s.rated)continue
    let x=pool[s.q],ok=s.marks.every(Boolean)
    x.attempts++
    if(!ok){x.wrong++;s.marks.forEach((v,k)=>{if(!v)x.criteria[k]++})}
    x.events.push([s.end,ok?0:1])
   }else{
    s.ids.forEach((n,j)=>{
     let x=pool[n-1],ok=e.grade[j].every(Boolean),blank=!ok&&s.val[j].flat().every(v=>!v.trim())
     x.attempts++
     if(!ok){
      if(blank)x.skip++;else x.wrong++
      if(e.fixed[j])x.fixed++
      else if(s.examples)x.missed.push(s.examples[j])
     }
     x.events.push([s.end,ok?0:(blank ? 0.42:1)*(e.fixed[j] ? 0.35:1)])
    })
   }
  }
  for(const x of pool){
   const hist=log[x.id]||[]
   x.training=hist.length
   x.last=hist.at(-1)
   x.events.push(...hist)
   x.events.sort((a,b)=>a[0]-b[0])
   let mass=0,base=0
   for(const [,err] of x.events){mass=mass*.76+err;base=base*.76+1}
   x.risk=mass/(base+1)
   x.weight=.24+(x.events.length===0 ? 0.85:0)+10*x.risk+Math.min(3,mass)
   x.weak=x.risk>=.12
  }
  return pool
 }
 function choose(pool,recent=state.recent){
  const available=pool.filter(x=>x.id!==recent.at(-1))
  const weak=available.filter(x=>x.weak)
  const options=weak.length&&Math.random()<.65?weak:available
  const weights=options.map(x=>x.weight*(recent.slice(-3).includes(x.id) ? 0.55:1))
  let draw=Math.random()*weights.reduce((a,b)=>a+b,0)
  return options.find((x,i)=>(draw-=weights[i])<0)||options.at(-1)
 }
 function reason(x,exact){
  let lines=[]
  if(exact)lines.push('Этот пример не был решён на экзамене.')
  if(x.attempts)lines.push(x.isTheory?'На экзаменах не зачтено '+x.wrong+' из '+x.attempts+' ответов.':'На экзаменах этот тип встречался '+x.attempts+' раз. Ошибок — '+x.wrong+', пропусков — '+x.skip+', исправлено — '+x.fixed+'.')
  if(x.last)lines.push(x.last[1]===0?'Последний раз ты ответил верно. Проверим, что запомнилось.':x.last[1]===.3?'В прошлый раз получилось после исправления. Попробуй без подсказки.':'В прошлой тренировке были трудности. Повторим тему.')
  if(!lines.length)lines.push('По этой теме пока нет оценённых ответов. Попробуй, чтобы уточнить подбор.')
  return lines.join(' ')
 }
 function deal(){
  const isTheory=state.mode===2||state.mode===0&&state.turn%4===0
  const x=choose(profiles(journal.records(),isTheory))
  const history=state.log[x.id]||[]
  const used=history.slice(-6).map(a=>a[2])
  const missed=x.missed.filter(no=>!used.includes(no))
  const exact=missed.length>0&&(!history.length||Math.random()<.55)
  const no=isTheory?0:exact?pick(missed):pick(practiceBank[x.i+1].map((_,i)=>i+1).filter(n=>!used.includes(n)))
  card={x,no,reason:reason(x,exact),values:isTheory?[]:practiceBank[x.i+1][no-1].fields.map(f=>f.a.map(()=>'')),marks:[false,false,false],text:'',shown:false,status:null,verdict:[]}
  state.recent=[...state.recent,x.id].slice(-4)
  if(state.mode===0)state.turn=(state.turn+1)%4
  save()
 }
 function remember(err){
  if(card.status===null){
   const id=card.x.id
   const hist=state.log[id]||[]
   state.log[id]=[...hist,[Date.now(),err,card.no]].slice(-16)
   state.total++
   if(err===0)state.right++
   card.status=err
  }else if(card.status===1&&err===0&&!card.shown&&!card.x.isTheory){
   state.log[card.x.id].at(-1)[1]=.3
   card.status=.3
  }else return
  save();summary()
 }
 function summary(){
  $('smartCount').textContent='Верно с первой попытки · '+state.right+' из '+state.total
  $('smartStorage').textContent=stored?'':'Прогресс доступен только в текущей вкладке.'
 }
 function next(){deal();display();$('heading').scrollIntoView({block:'start'})}
 function change(m){if(state.mode===m)return;state.mode=m;state.turn=0;next()}
 function exercise(){return practiceBank[card.x.i+1][card.no-1]}
 function verify(){
  const g=exercise()
  let valid=true,correct=true
  card.verdict=g.fields.map((f,i)=>{
   let a=card.values[i].map(drill.parse),ok=drill.check(f,a)
   if(!a.every(Number.isFinite))valid=false
   if(!ok)correct=false
   return ok?'✓ Верно':!a.every(Number.isFinite)?'Заполни все поля и проверь запись.':'Проверь этот ответ.'
  })
  if(valid&&!card.shown)remember(correct?0:1)
  card.feedback=!valid?'Неполный ответ не засчитан.':correct?(card.shown?'Верно после разбора.':card.status===.3?'Исправлено. Позже повторим этот тип.':'Всё верно!'):'Есть ошибки. Попробуй ещё раз или открой разбор.'
  feedback()
 }
 function feedback(){
  card.verdict.forEach((v,i)=>{const a=$('result'+i);a.textContent=v;a.className='verdict '+(v.startsWith('✓')?'pass':'retry')})
  $('smartMsg').textContent=card.feedback||''
 }
 function reveal(){
  if(!card.x.isTheory&&card.status===null)card.feedback='Разбор открыт до проверки. Эта задача не повлияет на подбор.'
  card.shown=true
  display()
  $('smartAnswer').scrollIntoView({block:'start'})
 }
 function rate(){
  if(!card.shown||card.status!==null)return
  remember(card.marks.every(Boolean)?0:1)
  display()
  $('smartScore').scrollIntoView({block:'center'})
 }
 function theoryCard(x){
  const q=questions[x.i]
  let html=`<small>Теория · Вопрос ${q.code}</small><h3>${q.title}</h3><p>${q.prompt.replaceAll('<','&lt;')}</p><label for="smartText">Ответь вслух или запиши свой ответ</label><textarea rows="5" id="smartText" ${card.shown?'readonly':''}></textarea>`
  if(!card.shown)return html+'<button class="solve" onclick="smart.reveal()">Сверить с образцом</button>'
  const body=q.body.split('\n').map(l=>l.startsWith('#')?'<h4>'+l.slice(1)+'</h4>':l.startsWith('=')?'<div class="eq">'+l.slice(1)+'</div>':'<p>'+l.replaceAll(' < ',' &lt; ')+'</p>').join('')
  const marks=exam.rubric[x.i].split('|').map((m,i)=>`<label class="exCheck"><input id="smartMark${i}" type="checkbox" ${card.status===null?'':'disabled'} ${card.marks[i]?'checked':''} onchange="smart.mark(${i},this.checked)">${m}${x.criteria[i]?' · раньше пропущено '+x.criteria[i]+' раз':''}</label>`).join('')
  return html+'<section id="smartAnswer"><h4>Образец ответа</h4>'+body+'<div class="thRefs">'+q.refs.map(([i,p])=>'<button class="blue" onclick="read('+i+','+p+')">'+docs[i][0]+' · с. '+p+'</button>').join('')+'</div><h4>Отметь, что было в твоём ответе</h4>'+marks+(card.status===null?'<button class="solve" onclick="smart.rate()">Учесть самооценку</button>':'<p id="smartScore" class="exText">'+(card.status===0?'Все пункты учтены. Вопрос будет встречаться реже.':'Вопрос стоит повторить. Он будет попадаться чаще.')+'</p>')+'</section>'
 }
 function practiceCard(x){
  const g=exercise()
  return `<small>Задача № ${g.n} · Пример ${card.no}</small><h3>${tasks[x.i].title}</h3>${g.q.map(t=>'<div class="eq">'+t+'</div>').join('')}${relatedFormulas(g.n)}<h4>Твой ответ</h4><small>По одному числу в поле. Допустимы 3/4, √2, 1,25. Округляй до 3–4 знаков после запятой.</small><form id="smartForm">${g.fields.map(drill.fieldHTML).join('')}<div role="status" id="smartMsg"></div><div class="trainbuttons"><button class="solve" type="submit">Проверить ответ</button>${card.shown?'':'<button class="action" type="button" onclick="smart.reveal()">Показать решение</button>'}</div></form>${card.shown?'<section id="smartAnswer" class="steps">'+drill.solution(g)+'</section>':''}`
 }
 function display(){
  if(!card)deal()
  const x=card.x
  $('heading').innerHTML='<h2>Умная тренировка</h2><small id="smartCount"></small>'
  $('list').innerHTML='<section class="trainer exam smart"><div class="ffilter">'+['Вместе','Задачи','Теория'].map((m,i)=>'<button aria-pressed="'+(i===state.mode)+'" onclick="smart.change('+i+')">'+m+'</button>').join('')+'</div><p id="smartStorage" class="retry"></p><article><div class="smartWhy"><b>Почему это задание</b><div>'+card.reason+'</div></div>'+(x.isTheory?theoryCard(x):practiceCard(x))+'<div class="exRow exBottom"><button class="blue" onclick="go(13)">Статистика экзаменов</button><button class="action" onclick="smart.next()">'+(card.status===null?'Пропустить':'Следующее задание')+'</button></div></article><details><summary>Как работает подбор</summary><p>В режиме «Вместе» на один вопрос приходятся три задачи. Учитываются экзамены и ответы в этой тренировке. Частые и недавние ошибки увеличивают вероятность повтора, пропуски на экзамене влияют слабее. Верные ответы и исправления снижают приоритет. Новые темы тоже появляются.</p><p>Теория засчитывается при отметке всех трёх пунктов. Без самооценки вопрос не влияет на подбор. Пропуск в тренировке не считается ошибкой. Баллы и порядок билетов пробного экзамена не меняются.</p></details></section>'
  summary()
  if(x.isTheory){
   const el=$('smartText');el.value=card.text;el.oninput=()=>card.text=el.value
  }else{
   card.values.forEach((row,i)=>row.forEach((v,j)=>{let el=$('ans'+i+'_'+j);el.value=v;el.oninput=()=>{row[j]=el.value;card.verdict[i]='';card.feedback='';$('result'+i).textContent='';$('smartMsg').textContent=''}}))
   $('smartForm').onsubmit=e=>{e.preventDefault();verify()}
   feedback()
  }
 }
 return {render:display,next,change,reveal,rate,mark(i,v){card.marks[i]=v},profiles,choose}
})()
