const drill=(()=>{
let random=Math.random
function seeded(n,seed){
 let state=seed>>>0
 random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 try{return generate(n)}finally{random=Math.random}
}
const R=(l=1,h=5)=>l+Math.floor(random()*(h-l+1)),pick=a=>a[R(0,a.length-1)],nz=(m=3)=>pick([-1,1])*R(1,m),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),vec=(n=3)=>arr(n,()=>nz()),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sq=a=>dot(a,a),add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),scale=(a,k)=>a.map(x=>x*k),cross=(a,b)=>arr(3,i=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]),tr=A=>A[0].map((_,i)=>A.map(r=>r[i])),mul=(A,B)=>A.map(r=>tr(B).map(c=>dot(r,c))),eye=n=>arr(n,i=>arr(n,j=>+(i===j))),join=(A,B)=>A.map((r,i)=>r.concat(B[i])),abs=Math.abs
const num=x=>String(+x.toFixed(7)),v=a=>'('+a.map(num).join(', ')+')',sg=x=>x<0?' − '+abs(x):' + '+x,shift=(t,a)=>a?'('+t+sg(-a)+')':t
function frac(x){for(let i=1;i<=200;i++)if(abs(x*i-Math.round(x*i))<1e-8)return Math.round(x*i)+(i===1?'':'/'+i);return num(x)}
const mat=A=>mathText('['+A.map(r=>r.map(frac).join(' ')).join(',')+']')
function linear(a,vars=['x','y','z','']){
 let s=''
 a.forEach((x,i)=>{if(x)s+=(s?sg(Math.sign(x)).slice(0,-1):x<0?'−':'')+(abs(x)===1&&vars[i]?'':abs(x))+vars[i]})
 return s||'0'
}
const poly=a=>linear(a,a.map((_,i)=>['','x','x²','x³','x⁴','x⁵'][a.length-1-i]))
function gauss(A,m=A[0].length,record=false){
 let a=A.map(r=>r.slice()),k=0,log=[]
 for(let j=0;j<m&&k<a.length;j++){
  let h=a.findIndex((r,i)=>i>=k&&abs(r[j])>1e-8)
  if(h<0)continue
  let ops=[]
  if(h!==k){[a[k],a[h]]=[a[h],a[k]];ops.push('R'+(k+1)+' ↔ R'+(h+1))}
  let t=a[k][j]
  if(abs(t-1)>1e-8)ops.push('R'+(k+1)+' ← R'+(k+1)+' / ('+frac(t)+')')
  a[k]=scale(a[k],1/t)
  a.forEach((r,i)=>{if(i!==k&&abs(r[j])>1e-8){ops.push('R'+(i+1)+' ← R'+(i+1)+(r[j]>0?' − ':' + ')+frac(abs(r[j]))+'R'+(k+1));a[i]=add(r,a[k],-r[j])}})
  if(record&&ops.length)log.push(ops.join(', ')+'<div class="eq">'+mat(a)+'</div>')
  k++
 }
 return {a,rank:k,log}
}
function invert(A){return gauss(join(A,eye(A.length)),A.length).a.map(r=>r.slice(A.length))}
function unit(n){let A=eye(n);for(let i=0;i<2*n;i++){let k=R(0,n-1),j=(k+R(1,n-1))%n;A[k]=add(A[k],A[j],nz(1))}return A}
function horner(a,t){let b=[];a.forEach((x,i)=>b.push(x+(i?b[i-1]*t:0)));return b}

// Общая запись для экзаменационного листа и вариантов.
function course(n,args,step){
 const sub=i=>String(i).replace(/[0-9]/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x])
 const V=a=>'{'+a.map(frac).join(' ; ')+'}',br='<br>',F=x=>x<0?'('+frac(x)+')':frac(x)
 const prod=(a,b)=>a.map((x,i)=>F(x)+'·'+F(b[i])).join(' + ')
 const norm=a=>'√('+a.map(x=>F(x)+'²').join(' + ')+') = √'+sq(a)
 const times=(A,B)=>A.map((row,i)=>tr(B).map((col,j)=>'c<sub>'+(i+1)+(j+1)+'</sub> = '+prod(row,col)+' = '+frac(dot(row,col))).join(br)).join(br)
 function matrix(A,k){
  return mathText('['+A.map(r=>r.map((x,j)=>(j===k?'| ':'')+(typeof x==='string'?x:frac(x))).join(' ')).join(',')+']')
 }
 const det=A=>'<span class="detCourse">'+matrix(A)+'</span>'
 function reduce(M,k,back=true){
  let A=M.map(r=>r.slice()),piv=[],show=()=>matrix(A,k),trace='<small>Прямой ход · Rᵢ обозначает строку i</small>'+br+show()
  function log(list){if(list.length)trace+=br+'<small>'+list.join(' ,  ')+'</small>'+br+'∼ '+show()}
  for(let j=0;j<k;j++){
   let i=piv.length,h=A.findIndex((r,l)=>l>=i&&abs(r[j])>1e-8)
   if(h<0)continue
   if(h!==i){[A[h],A[i]]=[A[i],A[h]];log(['R'+(i+1)+' ↔ R'+(h+1)])}
   piv.push(j)
   eliminate(i,j,i+1,A.length)
  }
  function eliminate(i,j,l,u){
   let ops=[]
   for(let z=l;z<u;z++){
    let t=A[z][j]/A[i][j]
    if(abs(t)<1e-8)continue
    A[z]=add(A[z],A[i],-t)
    ops.push('R'+(z+1)+' ← R'+(z+1)+(t<0?' + ':' − ')+frac(abs(t))+'·R'+(i+1))
   }
   log(ops)
  }
  if(back&&piv.some((j,i)=>abs(A[i][j]-1)>1e-8||A.slice(0,i).some(row=>abs(row[j])>1e-8))){
   trace+=br+'<small>Обратный ход</small>'
   for(let i=piv.length-1;i>=0;i--){
    let j=piv[i],t=A[i][j]
    if(abs(t-1)>1e-8){A[i]=scale(A[i],1/t);log(['R'+(i+1)+' ← R'+(i+1)+' / '+F(t)])}
    eliminate(i,j,0,i)
   }
  }
  return {A,piv,trace,rank:piv.length,right:A.map(r=>r.slice(k))}
 }
 function inverse(A,l){
  let g=reduce(join(A,eye(A.length)),A.length)
  step('Обращаем '+l,'Метод элементарных преобразований. Выполняем операции над всей строкой, включая правый блок. Получаем ('+l+' | E) ∼ (E | '+l+'⁻¹).',g.trace+br+l+'⁻¹ = '+mat(g.right))
  return g.right
 }
 function vector(a,b,name){
  let c=cross(a,b)
  step(name,'Раскрываем определитель по первой строке со знаками +, −, +. Во втором слагаемом меняем порядок вычитания, чтобы учесть минус.',det([['i⃗','j⃗','k⃗'],a,b])+' = '+['i⃗','j⃗','k⃗'].map((l,i)=>l+'·('+F(a[(i+1)%3])+'·'+F(b[(i+2)%3])+' − '+F(a[(i+2)%3])+'·'+F(b[(i+1)%3])+')').join(' + ')+' = '+V(c))
  return c
 }
 const canon=(P,L)=>L.map((t,i)=>shift('xyz'[i],P[i])+'/'+F(t)).join(' = ')
 const trig=t=>'(cos('+t+') + j sin('+t+'))'
 function root(x,y,u,w){
  step((n===1?'в) ':'')+'Квадратный корень в алгебраической форме','Пусть ω = a + jb. Раскрываем квадрат и приравниваем действительные и мнимые части.','(a + jb)² = a² − b² + 2jab'+br+'a² − b² = '+x+',   2ab = '+y)
  step('Решаем систему','Подставляем b² = a² − ('+x+') в a²b² = '+(y*y/4)+'. Обозначим T = a². Отрицательный T невозможен. Знак b берём из ab = '+y/2+'.','T²'+(x?sg(-x)+'T':'')+' − '+y*y/4+' = 0'+br+'(T − '+u*u+')(T + '+w*w+') = 0'+br+'T₁ = '+u*u+', T₂ = '+(-w*w)+br+'a = ±'+abs(u)+',  b = '+y/2+'/a'+br+'ω₁,₂ = ±('+linear([u,w],['','j'])+')')
 }
 switch(n){
 case 1:{
 let [a,b,p,c,d,m,u,w,z]=args,phi=d>0?'π − arctg('+d+'/'+c+')':'−π + arctg('+(-d)+'/'+c+')',t=b<0?'−π/4':'π/4',R=(c*c+d*d)+'<sup>1/'+(2*m)+'</sup>'
 step('а) Тригонометрическая форма','Определяем четверть по знакам x и y. Умножаем аргумент на показатель степени по формуле Муавра.','ρ = √('+a*a+' + '+a*a+') = '+a+'√2, φ = '+t+br+'z = '+a+'√2'+trig(t)+br+'z<sup>'+p+'</sup> = ('+a+'√2)<sup>'+p+'</sup>'+trig(p+'·('+t+')')+' = '+linear(z,['','j']))
 step('б) Извлекаем корни','У числа под корнем x отрицателен. Выбираем главное значение аргумента по положению точки в '+(d>0?'II':'III')+' четверти. Из ωᵐ = z получаем |ω|ᵐ = ρ и mθ = φ + 2πk.','m = '+m+', ρ = √'+(c*c+d*d)+', φ = '+phi+br+'θₖ = (φ + 2πk)/'+m+', |ω| = '+R+' ≈ '+num((c*c+d*d)**(1/(2*m))))
 step('Записываем все значения','Берём '+('k от 0 до '+(m-1))+'. Через '+m+' шагов значения повторяются. В поля вводим градусы. Если угол отрицателен, можно прибавить 360°.',arr(m,i=>{let t='(φ + '+2*i+'π)/'+m;return 'ω<sub>'+i+'</sub> = '+R+trig(t)+', θ ≈ '+num((Math.atan2(d,-c)*180/Math.PI+360*i)/m)+'°'}).join(br))
 root(u*u-w*w,2*u*w,u,w);break}
 case 2:{
 let [a,b]=args
 step('Дискриминант','В уравнении z² + Bz + C = 0 вычисляем D = B² − 4C, учитывая j² = −1.','D = ('+linear([-a,-b],['','j'])+')² − 4·('+a*b+'j) = '+linear([a*a-b*b,-2*a*b],['','j']))
 root(a*a-b*b,-2*a*b,a,-b)
 step('Оба знака корня','Подставим одно из найденных значений ω в формулу z₁,₂ = (−B ± ω)/2.','z₁ = (('+linear([a,b],['','j'])+') + ('+linear([a,-b],['','j'])+'))/2 = '+a+br+'z₂ = (('+linear([a,b],['','j'])+') − ('+linear([a,-b],['','j'])+'))/2 = '+b+'j')
 step('Три формы и построение','Наносим точки '+v([a,0])+' и '+v([0,b])+'. Используем формулу Эйлера.',[a,b].map((x,i)=>{let t=i?(b>0?'π/2':'−π/2'):(a>0?'0':'π');return x+(i?'j':'')+' = '+abs(x)+trig(t)+' = '+abs(x)+'e<sup>j('+t+')</sup>'}).join(br));break}
 case 3:{
 let [x,y,r,k,b,a,c,inner]=args
 step('а) Переходим к координатам','Пишем z = x + jy. Модуль разности равен расстоянию между точками. Обе части неотрицательны, возводим их в квадрат.',shift('x',x)+'² + '+shift('y',y)+'² '+(inner?'≤':'≥')+' '+r*r)
 step('Выбираем область','Центр '+v([x,y])+', радиус '+r+'. В центре слева ноль, поэтому закрашиваем '+(inner?'внутренность':'внешность')+' вместе с границей.')
 step('б) Строим прямую','Подставляем Re z = x и Im z = y. Для построения берём x = 0 и x = 1.',k+'x + y = '+b+' ⇒ y = '+linear([-k,b],['x',''])+br+v([0,b])+', '+v([1,b-k]))
 step('в) Равенство расстояний','Квадраты модулей равны. Сокращаем x² и y². Получаем серединный перпендикуляр к отрезку на мнимой оси.','x² + '+shift('y',a)+'² = x² + '+shift('y',c)+'²'+br+2*(c-a)+'y = '+(c*c-a*a)+' ⇒ y = '+frac((a+c)/2));break}
 case 4:case 5:{
 let [A,t]=args,r=0,i=0,table=[['x₀',...A]]
 step('Схема Горнера','Пишем коэффициенты от старшей степени до свободного члена, включая нули. Сносим первый коэффициент. Далее умножаем предыдущее число на '+t+' и прибавляем следующий коэффициент.','x₀ = '+t+', f(x) = '+poly(A))
 do{
 let row=horner(A,t),q=row.slice(0,-1);r=row.at(-1)
 table.push([t,...row]);step('Деление '+(++i)+' на '+shift('x',t),'Последнее число под чертой отделяем от коэффициентов частного.','<span class="hornerCourse">'+matrix([A,row],A.length-1)+'</span>'+br+row.slice(1).map((x,j)=>F(row[j])+'·'+F(t)+sg(A[j+1])+' = '+x).join(br)+br+'q<sub>'+i+'</sub>(x) = '+poly(q)+', r = '+r)
 if(n===4){step('Теорема Безу','Подставляем x₀ в тождество деления. Произведение с делителем обращается в ноль.','f(x) = '+shift('x',t)+'('+poly(q)+')'+sg(r)+br+'f('+t+') = '+r);break}
 if(!r)A=q
 }while(!r&&A.length>1)
 if(n===5)step('Сводная схема Горнера','Каждый раз переносим в следующую строку только коэффициенты частного. Нули справа соответствуют точным делениям. Последняя строка даёт ненулевой остаток.', '<table class="courseHorner">'+table.map((row,j)=>'<tr>'+row.map((x,h)=>'<td'+(j&&h===row.length-1?' class="courseRest"':'')+'>'+x+'</td>').join('')+'</tr>').join('')+'</table>')
 if(n===5)step('Кратность корня','До первого ненулевого остатка получилось '+(i-1)+' точных делений. Оставшийся множитель в x₀ не равен нулю.','f(x) = '+shift('x',t)+'<sup>'+(i-1)+'</sup>('+poly(A)+'), m = '+(i-1))
 break}


 case 6:{
 let [A,B]=args,C=mul(A,B)
 step('I. Находим произведение C = AB','Каждый элемент cᵢⱼ получаем умножением строки i на столбец j.',times(A,B)+br+'C = '+mat(C))
 let X=inverse(C,'C')
 step('II. Обращаем множители','По свойству обратной матрицы порядок множителей меняется.','(AB)⁻¹ = B⁻¹A⁻¹')
 let U=inverse(A,'A'),W=inverse(B,'B')
 step('Сопоставляем результаты','Теперь cᵢⱼ обозначают элементы второго произведения.',times(W,U)+br+'B⁻¹A⁻¹ = '+mat(W)+' · '+mat(U)+' = '+mat(X));break}
 case 7:{
 let [i,A,B,C]=args
 if(i<2){
 let g=reduce(join(i?tr(A):A,i?tr(C):C),A.length)
 step(i?'б) XA = B':'а) AX = B',i?'Транспонируем обе части. Порядок множителей меняется. Приводим (Aᵀ | Bᵀ) к (E | Xᵀ).':'Приводим (A | B) к (E | X) элементарными преобразованиями строк.',(i?'(XA)ᵀ = Bᵀ ⇒ AᵀXᵀ = Bᵀ'+br:'')+g.trace)
 let X=i?tr(g.right):g.right
 step('Записываем X и проверяем',i?'В правом блоке получили Xᵀ. Транспонируем его ещё раз.':'Читаем правый блок после обратного хода.','X = '+mat(X)+br+(i?'XA':'AX')+' = '+mat(i?mul(X,A):mul(A,X))+' = B')
 }else{
 step('в) AXB = C','Умножаем слева на A⁻¹ и справа на B⁻¹. Сохраняем порядок.','A⁻¹AXB = A⁻¹C ⇒ XB = A⁻¹C ⇒ X = A⁻¹CB⁻¹')
 let U=inverse(A,'A'),W=inverse(B,'B'),Y=mul(U,C),X=mul(Y,W)
 step('Выполняем умножения','Сначала вычисляем левое произведение, затем умножаем справа.','A⁻¹C = '+mat(U)+' · '+mat(C)+' = '+mat(Y)+br+'X = '+mat(Y)+' · '+mat(W)+' = '+mat(X)+br+'AXB = '+mat(mul(mul(A,X),B))+' = C')
 }break}
 case 8:{
 let [M]=args,g=reduce(M,3,false)
 step('Элементарные преобразования строк','Переходим к ступенчатой матрице. Элементы под ведущим элементом каждого столбца обращаем в ноль. Ранг при этом сохраняется.',g.trace)
 step('Строчный ранг','Число ненулевых строк ступенчатой матрицы равно рангу. Ведущие столбцы имеют номера '+g.piv.map(x=>x+1).join(', ')+'.','r(A) = '+g.rank);break}
 case 9:{
 let [a,b,c,rhs]=args,M=tr([a,b,[c[0],c[1],0],rhs])
 function symbolic(A){let m=A.map(r=>r.map(frac));m[2][2]='λ'+(abs(A[2][2])>1e-8?(A[2][2]>0?' + ':' − ')+frac(abs(A[2][2])):'');return matrix(m,3)}
 step('Составляем расширенную матрицу','Ищем α₁a₁ + α₂a₂ + α₃a₃ = b. Координаты векторов записываем столбцами.',M.map((r,j)=>linear(r.slice(0,2),['α₁','α₂'])+(j===2?' + λα₃':sg(r[2])+'α₃')+' = '+r[3]).join(br)+br+'(A | b) = '+symbolic(M))
 let A=M.map(r=>r.slice())
 for(let j=0;j<2;j++){
 let ops=[]
 for(let i=j+1;i<3;i++){let t=A[i][j]/A[j][j];A[i]=add(A[i],A[j],-t);ops.push('R'+(i+1)+' ← R'+(i+1)+' − '+F(t)+'·R'+(j+1))}
 step('Исключаем α'+sub(j+1),'Преобразуем и столбец свободных членов. R обозначает строку, индекс задаёт её номер.',ops.join(', ')+br+'∼ '+symbolic(A))
 }
 let l=-A[2][2],h=A[2][3]
 step('Сравниваем ранги по теореме Кронекера — Капелли','До разбора случаев делить на выражение с λ нельзя.',shift('λ',Math.round(l))+'α₃ = '+frac(h)+br+'λ = '+frac(l)+' ⇒ 0 = '+frac(h)+' ≠ 0, r(A) = 2, r(A | b) = 3'+br+'λ ≠ '+frac(l)+' ⇒ r(A) = r(A | b) = 3')
 step('Условие существования комбинации','Вектор выражается через данные векторы тогда и только тогда, когда система совместна.','λ ∈ ℝ, λ ≠ '+frac(l));break}
 case 10:{
 let [A]=args,k=A.length,g=reduce(A,k),free=arr(k,i=>i).find(i=>!g.piv.includes(i))
 step(k===4?'а) Линейная комбинация векторов':'б) Линейная комбинация многочленов',k===4?'Приравниваем каждую координату суммы к нулю. Нулевой столбец правых частей не выписываем.':'Приравниваем к нулю коэффициенты при 1, x, x². В каждом столбце записываем коэффициенты одного многочлена.',arr(k,i=>'α'+sub(i+1)+(k===4?'a':'f')+sub(i+1)).join(' + ')+' = 0'+br+g.trace)
 if(free===undefined)step('Только нулевое решение','Все коэффициенты равны нулю. По определению система линейно независима.','r(A) = '+k+', α = '+V(arr(k,()=>0)))
 else{
 let x=arr(k,()=>0);x[free]=1;g.piv.forEach((j,i)=>x[j]=-g.A[i][free])
 step('Нетривиальное решение','Положим α'+sub(free+1)+' = 1. Получили ненулевой набор коэффициентов, значит система линейно зависима.','r(A) = '+g.rank+', α = '+V(x)+br+arr(k,i=>F(x[i])+'·'+(k===4?'a':'f')+sub(i+1)).join(' + ')+' = 0')
 }break}
 case 11:{
 let [i,M]=args,g=reduce(M,4,false),h=g.A.slice(g.rank).find(r=>abs(r[4])>1e-8)
 step((i?'б':'а')+') Прямой ход метода Гаусса','Первые четыре столбца образуют A. За чертой записан столбец свободных членов B. Исключаем неизвестные сверху вниз.',g.trace)
 step('Теорема Кронекера — Капелли',h?'Есть противоречивая строка. Ранги различны, система несовместна.':'Ранги равны и меньше числа неизвестных. Система совместна и имеет бесконечно много решений.','r(A) = '+g.rank+', r(A | B) = '+(g.rank+Number(!!h))+br+(h?'0 = '+frac(h[4])+' ≠ 0':'Свободных неизвестных 4 − '+g.rank+' = '+(4-g.rank)))
 break}
 case 12:{
 let [M]=args,g=reduce(M,5),X=[3,4].map(j=>g.A.slice(0,3).map(r=>-r[j]).concat(j===3?[1,0]:[0,1]))
 step('Решаем ОСЛУ','Столбец нулей сохраняется при всех преобразованиях, поэтому выписываем только A.',g.trace)
 step('Базисные и свободные неизвестные','r(A) = 3 < 5. Система имеет ненулевые решения. Базисные неизвестные x₁, x₂, x₃ выражаем через свободные x₄, x₅.',arr(3,i=>'x'+sub(i+1)+' = '+F(X[0][i])+'·x₄ + '+F(X[1][i])+'·x₅').join(br))
 step('Составляем ФСР','Подставляем (x₄, x₅) = (1, 0), затем (0, 1). В таблице каждая строка задаёт одно решение. Последние две координаты гарантируют независимость.',matrix([['x₁','x₂','x₃','x₄','x₅'],...X],3))
 step('Структура общего решения','Число элементов ФСР равно n − r = 2. Полученные решения записываем столбцами. C₁, C₂ ∈ ℝ.','X = C₁'+mat(tr([X[0]]))+' + C₂'+mat(tr([X[1]])))
 break}


 case 13:{
 let [b,c]=args,t=c/sq(b)
 step('Условие коллинеарности','Вектор b ненулевой, поэтому a = λb. Подставляем в скалярное произведение и выносим множитель.','a·b = (λb)·b = λ|b|² = '+c)
 step('Вычисляем скалярный квадрат','В ортонормированном базисе складываем квадраты координат.','|b|² = '+prod(b,b)+' = '+sq(b)+br+'λ = '+c+'/'+sq(b)+' = '+frac(t))
 step('Находим координаты','Умножаем каждую координату b на λ и проверяем условие.','a = '+frac(t)+'·'+V(b)+' = '+V(scale(b,t))+br+'a·b = '+prod(scale(b,t),b)+' = '+c);break}
 case 14:{
 let [a2,b2,c,p,r]=args,d=(c-a2-b2)/2
 step('Раскрываем скалярный квадрат','Используем переместительность и распределительность скалярного произведения.','|a + b|² = a² + 2a·b + b²'+br+c+' = '+a2+' + 2a·b + '+b2+' ⇒ a·b = '+d)
 step('Перемножаем линейные комбинации','Раскрываем обе скобки и объединяем слагаемые с a·b и b·a.','n·m = a² + ('+r+')a·b + ('+p+')b·a + ('+p*r+')b²'+br+'= '+a2+' + '+F(p+r)+'·'+F(d)+' + '+F(p*r)+'·'+b2+' = '+(a2+(p+r)*d+p*r*b2));break}
 case 15:{
 let [a,b,alpha,beta,sign]=args,c=vector(a,b,'Находим c = a × b'),y=beta===60?1:-1,z=sign>0?'':'−',e=[alpha===45?'√2/2':'1/2',y+'/2',z+(alpha===45?'1/2':'√2/2')],r=alpha===45?c[0]:sign*c[2],s=y*c[1]+(alpha===45?sign*c[2]:c[0])
 step('Находим орт оси','Сумма квадратов направляющих косинусов равна единице. Угол γ '+(sign>0?'острый, поэтому cos γ > 0.':'тупой, поэтому cos γ < 0.'),'cos α = '+e[0]+', cos β = '+e[1]+br+'cos² γ = 1 − '+(alpha===45?'1/2':'1/4')+' − 1/4 = '+(alpha===45?'1/4':'1/2')+br+'e = {'+e.join(' ; ')+'}')
 step('Скалярная проекция','Длина орта равна 1. Знак проекции сохраняем.','прₑ c = c·e = '+c.map((x,i)=>F(x)+'·('+e[i]+')').join(' + ')+br+'= ('+r+'√2'+sg(s)+')/2 ≈ '+num((r*Math.SQRT2+s)/2));break}
 case 16:{
 let [a,b,p,r,t]=args,k=p*r-1,sin=({30:'1/2',45:'√2/2',60:'√3/2',90:'1',120:'√3/2',135:'√2/2',150:'1/2'})[t]
 step('Раскрываем векторное произведение','Сохраняем порядок сомножителей. a × a = b × b = 0, а b × a = −(a × b).','c × d = '+p+'(a × a) + ('+p*r+')(a × b) + b × a + ('+r+')(b × b)'+br+'= ('+p*r+' − 1)(a × b) = '+k+'(a × b)')
 step('Вычисляем длину','Длина векторного произведения равна площади параллелограмма. Множитель выносим по модулю.','|c × d| = '+abs(k)+'·'+a+'·'+b+'·sin '+t+'° = '+abs(k)*a*b+'·'+sin)
 step('Площадь треугольника','Диагональ делит параллелограмм на два равновеликих треугольника.','S△ = ½|c × d| = '+frac(abs(k)*a*b/2)+'·('+sin+') ≈ '+num(abs(k)*a*b*Math.sin(t*Math.PI/180)/2));break}
 case 17:{
 let [A,u,w,d]=args,N=cross(u,w),h=dot(d,N)
 step('Выбираем общее начало A','По образцу лекции 9 берём первым ребро, из конца которого проводится высота. Для каждого ребра вычитаем координаты начала из координат конца.',[d,u,w].map((x,i)=>['AD','AB','AC'][i]+' = '+V(add(A,x))+' − '+V(A)+' = '+V(x)).join(br))
 step('Вычисляем смешанное произведение','Разложим определитель по первой строке. Ненулевое значение означает, что векторы некомпланарны.','(AD, AB, AC) = '+det([d,u,w])+' = '+prod(d,N)+' = '+h+br+'V = |'+h+'|/6 = '+frac(abs(h)/6))
 vector(u,w,'Вычисляем AB × AC для основания')
 step('Высота тетраэдра','Высота совпадает с высотой параллелепипеда на тех же рёбрах. В знаменателе стоит длина векторного произведения рёбер основания.','|AB × AC| = '+norm(N)+br+'h<sub>D</sub> = |(AD, AB, AC)| / |AB × AC| = '+abs(h)+'/√'+sq(N)+' ≈ '+num(abs(h)/Math.sqrt(sq(N))))
 step('Проверка по практике 9, с. 7','На практике используют площадь треугольника ABC и объём тетраэдра. Получаем ту же длину высоты.','S<sub>осн</sub> = ½|AB × AC| = √'+sq(N)+'/2'+br+'h = 3V / S<sub>осн</sub> = 3·('+frac(abs(h)/6)+') / (√'+sq(N)+'/2) = '+abs(h)+'/√'+sq(N))
 break}
 case 18:{
 let [A,a,b]=args
 step('Выписываем нормали','Искомая нормаль n должна быть перпендикулярна обеим нормалям. Берём коэффициенты при x, y, z.','n₁ = '+V(a)+', n₂ = '+V(b)+br+'n·n₁ = n·n₂ = 0')
 let N=vector(a,b,'Выбираем n = n₁ × n₂')
 step('Плоскость через заданную точку','Радиус-вектор AM перпендикулярен n. Подставляем координаты точки A в уравнение n·AM = 0.',linear(N,A.map((x,i)=>shift('xyz'[i],x)))+' = 0'+br+linear([...N,-dot(N,A)])+' = 0');break}
 case 19:{
 let [a,b,c,d]=args
 step('Прямые заданы пересечениями плоскостей','Направляющий вектор каждой прямой перпендикулярен обеим нормалям её плоскостей.','n₁ = '+V(a)+', n₂ = '+V(b)+br+'n₃ = '+V(c)+', n₄ = '+V(d))
 let u=vector(a,b,'l₁ = n₁ × n₂'),w=vector(c,d,'l₂ = n₃ × n₄'),h=dot(u,w)
 step('Скалярное произведение и длины','Складываем произведения одноимённых координат.','l₁·l₂ = '+prod(u,w)+' = '+h+br+'|l₁| = '+norm(u)+br+'|l₂| = '+norm(w))
 step('Меньший угол между прямыми','Направление каждой прямой можно заменить противоположным, поэтому в числителе берём модуль.','cos φ = |l₁·l₂| / (|l₁|·|l₂|) = '+abs(h)+'/√('+sq(u)+'·'+sq(w)+')'+br+'φ = arccos('+abs(h)+'/√'+sq(u)*sq(w)+') ≈ '+num(Math.acos(Math.min(1,abs(h)/Math.sqrt(sq(u)*sq(w))))*180/Math.PI)+'°');break}
 case 20:{
 let [P,N,u,B,d]=args,s=dot(N,u),t=dot(N,add(P,B,-1)),Y=add(scale(add(B,P,-1),s),u,t)
 step('Параметрические уравнения','Обозначим точку пересечения прямых через Q. Записываем каноническое уравнение и приравниваем каждую дробь к t.',canon(B,u)+' = t'+br+arr(3,i=>'xyz'[i]+' = '+linear([B[i],u[i]],['','t'])).join(', '))
 step('Условие параллельности','Направление PQ перпендикулярно нормали n. Точка P вне плоскости, поскольку подстановка даёт '+(dot(P,N)+d)+' ≠ 0.','PQ = '+V(add(B,P,-1))+' + t·'+V(u)+br+'n = '+V(N)+br+'PQ·n = '+linear([s,-t],['t',''])+' = 0 ⇒ t = '+frac(t/s))
 step('Прямая через две точки','Умножаем PQ на '+s+', чтобы получить целые координаты направляющего вектора l.','Q = '+V(add(B,u,t/s))+br+'PQ = '+V(scale(Y,1/s))+', l = '+V(Y)+br+(Y.every(Boolean)?canon(P,Y):'M = '+V(P)+' + τ·'+V(Y)));break}
 case 21:{
 let [C,N,p,r,s,k]=args,[a,b,c]=C,T=C.map((x,i)=>shift('xyz'[i],x)+'²')
 step('Выделяем полные квадраты','Группируем слагаемые по переменным. Для каждой группы прибавляем и вычитаем одну и ту же константу.',[p,r,-s].map((m,i)=>linear([m,-2*C[i]*m],['xyz'[i]+'²','xyz'[i]])+' = '+m+'·'+T[i]+sg(-m*C[i]*C[i])).join(br)+br+linear([p,r,-s],T)+' = '+k)
 step('Каноническое уравнение','Делим на '+k+'. Два положительных квадрата и один отрицательный дают однополостный гиперболоид с осью, параллельной Oz.',T[0]+'/('+frac(k/p)+') + '+T[1]+'/('+frac(k/r)+') − '+T[2]+'/('+frac(k/s)+') = 1'+br+'C = '+v(C))
 step('Метод сечений','Введём координаты X, Y, Z с началом в C и прежними направлениями осей. Строим поясной эллипс при Z = 0, две гиперболы в вертикальных плоскостях и эллипсы при Z = ±1.','Z = 0 ⇒ '+p+'X² + '+r+'Y² = '+k+br+'X = 0 ⇒ '+r+'Y² − '+s+'Z² = '+k+br+'Y = 0 ⇒ '+p+'X² − '+s+'Z² = '+k+br+'Z = ±1 ⇒ '+p+'X² + '+r+'Y² = '+(k+s))
 step('Прямая через центр','В исходных координатах берём нормаль плоскости в качестве направляющего вектора. Соединяем C с точкой '+v(add(C,N))+'.','l = n = '+V(N)+br+canon(C,N)+br+arr(3,i=>'xyz'[i]+' = '+linear([C[i],N[i]],['','t'])).join(', '));break}
 }
}

function sample(n){
 const input={
 4:[ [3,1,0,-19,-13,-10],2 ],5:[[1,7,16,8,-16,-16],-2],
 6:[[[1,0,-1],[2,1,1],[0,0,3]],[[1,0,-4],[4,1,2],[0,0,9]]],
 7:[[0,[[-1,-1,1],[-2,1,-3],[-1,0,-1]],null,[[3,1,1],[2,1,2],[1,2,3]]],[1,[[3,2,0],[1,1,3],[2,-1,-20]],null,[[2,1,0],[3,2,0],[1,1,3]]],[2,[[1,2],[3,4]],[[5,6],[7,8]],[[1,2],[-3,-2]]]],
 8:[[[0,-4,1],[2,3,-7],[2,-1,-6],[3,4,-1]]],
 9:[[3,2,5],[2,4,7],[5,6,12],[1,3,5]],
 10:[[[[4,2,6,4],[-5,-2,-3,-1],[2,1,3,5],[6,3,1,0]]],[[[1,-1,5],[1,1,1],[0,2,-4]]]],
 11:[[0,[[2,3,1,2,3],[4,6,3,4,5],[6,9,5,6,7],[8,12,7,8,9]]],[1,[[3,-5,2,4,2],[7,-4,1,3,5],[5,7,-4,-6,3],[15,-2,-1,1,10]]]],
 12:[[[1,-2,1,-1,1],[2,1,-1,2,-3],[3,-2,-1,1,-2],[2,-3,3,-2,2]]],
 13:[[2,1,-1],3],14:[4,3,9,2,-1],15:[[3,-4,12],[-4,-1,4],45,60,-1],16:[1,1,2,2,150],
 17:[[1,-1,2],[1,2,0],[0,2,2],[5,-2,6]],18:[[-1,-1,2],[1,-2,1],[1,2,-2]],
 19:[[1,-1,1],[2,1,-2],[1,1,1],[2,3,-1]],20:[[1,0,7],[3,-1,2],[4,2,1],[1,3,0],-15],
 21:[[-2,1,0],[2,-1,3],1,4,4,8]}
 let steps=[]
 for(let a of ([7,10,11].includes(n)?input[n]:[input[n]]))course(n,a,(...row)=>steps.push(row))
 return steps
}


function generate(n){
 let q=[],fields=[],steps=[],geometry
 function field(label,x,k=1,kind='',opts=[]){fields.push({label,a:[x].flat(2),k,kind,opts})}
 const choice=(name,value,opts)=>field(name,value,1,'choice',opts)
 const step=(title,text,eq='')=>steps.push([title,text,eq])
 const direction=(label,x)=>field(label,x,x.length,'dir')
 const complex=(x,y)=>linear([x,y],['','j'])
 const plane=(a,d)=>linear([...a,d])+' = 0'
 const deg=x=>x*180/Math.PI
 switch(n){
 case 1:{
 let a=R(1,3),b=pick([1,-1]),p=pick([3,4,5,6]),c=R(1,4),d=nz(4),m=pick([3,4,5]),u=R(2,5),w=nz(3),r=Math.hypot(c,d)**(1/m),ang=(deg(Math.atan2(d,-c))+360)%360/m
 let z=arr(p,()=>0).reduce(([x,y])=>[a*(x-b*y),a*(b*x+y)],[1,0])
 q.push('а) Вычисли ('+complex(a,a*b)+')<sup>'+p+'</sup>.','б) Найди все корни уравнения w<sup>'+m+'</sup> = '+complex(-c,d)+'.','в) Найди оба квадратных корня из '+complex(u*u-w*w,2*u*w)+'.')
 field('а) Действительная и мнимая части',z,2)
 field('б) Общий модуль корней',r)
 field('б) Все аргументы в градусах, в любом порядке',arr(m,i=>ang+i*360/m),m,'angles')
 field('в) Две строки по паре Re, Im',[[u,w],[-u,-w]],2,'roots')
 course(n,[a,b,p,c,d,m,u,w,z],step)
 break}
 case 2:{
 let a=nz(5),b=nz(5),x=complex(-a,-b),y=complex(0,a*b)
 q.push('Реши z² + ('+x+')z + ('+y+') = 0. Представь оба корня в трёх формах и отметь их на комплексной плоскости.')
 field('Корни по строкам. Столбцы — Re, Im, модуль, угол в градусах',[[a,0,abs(a),a>0?0:180],[0,b,abs(b),b>0?90:270]],4,'polar')
 course(n,[a,b],step)
 break}
 case 3:{
 let x=nz(),y=nz(),r=R(2,5),k=nz(),b=nz(6),a=R(1,4),c=R(1,4)+a,inner=R(0,1)
 q.push('Построй множества для z = x + jy.','а) |z − ('+complex(x,y)+')| '+(inner?'≤':'≥')+' '+r,'б) '+linear([k,1],['Re z','Im z'])+' = '+b,'в) |z − '+a+'j| = |z − '+c+'j|')
 field('а) Центр x, y и радиус',[x,y,r],3)
 choice('а) Какая область вместе с границей?',inner,['Снаружи','Внутри'])
 field('б) Коэффициенты m, b прямой y = mx + b',[-k,b],2)
 field('в) Ордината горизонтальной прямой',(a+c)/2)
 course(n,[x,y,r,k,b,a,c,inner],step)
 break}
 case 4:case 5:{
 let t=nz(),a=vec(6),m=R(2,4)
 if(n===5){a=vec(6-m);while(!horner(a,t).at(-1))a=vec(6-m)
 for(let i=0;i<m;i++)a=add([...a,0],[0,...a],-t)}
 q.push('f(x) = '+poly(a),n===4?'Раздели f на '+shift('x',t)+' и найди f('+t+').':'Определи кратность корня x₀ = '+t+'.')
 course(n,[a,t],step)
 for(let i=1;i<=(n===4?1:m+1);i++){
 let row=horner(a,t),rest=row.pop()
 if(n===4){field('Коэффициенты частного от x⁴ до 1',row,5);field('Значение f('+t+')',rest)}
 a=row
 }
 if(n===5){field('Кратность',m)}
 break}
 case 6:{
 let A=unit(3),B=unit(3);A[2]=scale(A[2],R(2,4));B[2]=scale(B[2],R(2,4))
 let C=mul(A,B),X=invert(C)
 q.push('Найди (AB)⁻¹ двумя способами.','A = '+mat(A)+' &nbsp; B = '+mat(B))
 field('Обратная матрица по строкам',X,3)
 course(n,[A,B],step)
 let G=gauss(join(C,eye(3)),3,true)
 break}
 case 7:{
 for(let i=0;i<3;i++){
 let k=i===2?2:3,A=unit(k),B=unit(k),X=arr(k,()=>arr(k,()=>R(-3,3))),C=i===0?mul(A,X):i===1?mul(X,A):mul(mul(A,X),B),letter='абв'[i]+') '
 q.push(letter+(i!==1?mat(A)+' · ':'')+'X'+(i?' · '+mat(i===1?A:B):'')+' = '+mat(C))
 field(letter+'Матрица X',X,k)
 let invSteps=gauss(join(A,eye(k)),k,true)
 course(n,[i,A,B,C],step)
 if(i===2)step('Обращаем правый множитель B','Для матрицы второго порядка меняем местами элементы главной диагонали, меняем знаки остальных и делим на определитель.','det B = '+(B[0][0]*B[1][1]-B[0][1]*B[1][0])+'<br>B⁻¹ = '+mat(invert(B)))
 }
 break}

 case 8:{
 let A=unit(3);if(R(0,1))A[2]=add(A[0],A[1],nz())
 A.push(add(A[1],A[2],nz()))
 let g=gauss(A,3,true)
 q.push('Найди ранг матрицы '+mat(A))
 field('Ранг',g.rank)
 course(n,[A],step)
 break}
 case 9:{
 let a,b;do{a=vec();b=vec()}while(!cross(a,b)[2])
 let k=nz(),l=nz(),c=add(scale(a,k),b,l),rhs=vec()
 while(!dot(cross(a,b),rhs))rhs=vec()
 let D=cross(a,b)[2],h=dot(cross(a,b),rhs)
 q.push('При каких λ вектор b = '+v(rhs)+' линейно выражается через a₁ = '+v(a)+', a₂ = '+v(b)+', a₃ = ('+c[0]+', '+c[1]+', λ)?')
 field('Исключённое значение λ (все остальные подходят)',c[2])
 course(n,[a,b,c,rhs],step)
 break}
 case 10:{
 for(let size of [4,3]){
 let cols=unit(size),dep=R(0,1)
 if(dep)cols[size-1]=add(cols[0],cols[1],nz())
 let A=tr(cols),g=gauss(A,size,true),l=size===4?'а) ':'б) '
 q.push(l+'Проверь линейную зависимость. '+cols.map((r,j)=>(size===4?'a':'f')+(j+1)+' = '+(size===4?v(r):poly(r.slice().reverse()))).join(' &nbsp; '))
 choice(l+'Система элементов',dep,['Независима','Зависима'])
 course(n,[A],step)
 }
 break}
 case 11:{
 let flip=R(0,1)
 for(let i=0;i<2;i++){
 let A=unit(4),bad=i===flip
 A[3]=add(A[0],A[1],nz())
 if(R(0,1))A[2]=add(A[0],A[1],nz())
 let x=vec(4),M=A.map((r,j)=>r.concat(dot(r,x)+(bad&&j===3?nz():0))),g=gauss(M,4,true),l=i?'б) ':'а) '
 q.push(l+'Исследуй совместность. Последний столбец — правая часть системы.',mat(M))
 choice(l+'Система',+bad,['Совместна','Несовместна'])
 course(n,[i,M],step)
 }
 break}
 case 12:{
 let u=vec(),w=vec(),B=join(eye(3),u.map((x,i)=>[-x,-w[i]])),A=mul(unit(3),B)
 A.push(add(A[0],A[1],nz()))
 let g=gauss(A,5,true),X=[u.concat(1,0),w.concat(0,1)]
 q.push('Реши однородную систему Ax = 0 с пятью неизвестными и найди ФСР.','A = '+mat(A))
 field('Любой базис решений, по одному вектору в строке',X,5,'basis')
 fields[0].A=A
 course(n,[A],step)
 break}
 case 13:{
 let b=vec(),c=nz(8),t=c/sq(b),a=scale(b,t)
 q.push('Найди a, коллинеарный b = '+v(b)+', если (a, b) = '+c+'.')
 field('Координаты a',a,3)
 course(n,[b,c],step)
 break}
 case 14:{
 let a=R(2,5),b=R(2,5),d=R(1-a*b,a*b-1),c=a*a+b*b+2*d,p=nz(),r=nz(),ans=a*a+(p+r)*d+p*r*b*b
 q.push('Найди (n, m), если n = '+linear([1,p],['a','b'])+', m = '+linear([1,r],['a','b'])+', ∥a∥ = '+a+', ∥b∥ = '+b+', ∥a + b∥ = √'+c+'.')
 field('Скалярное произведение',ans)
 course(n,[a*a,b*b,c,p,r],step)
 break}
 case 15:{
 let a=vec(),b=vec();while(!sq(cross(a,b)))b=vec()
 let c=cross(a,b),alpha=pick([45,60]),beta=pick([60,120]),sign=pick([-1,1]),x=Math.cos(alpha*Math.PI/180),y=beta===60?.5:-.5,z=sign*Math.sqrt(1-x*x-y*y),e=[x,y,z]
 q.push('Найди проекцию a × b на ось. Даны a = '+v(a)+', b = '+v(b)+'. Углы с Ox и Oy равны '+alpha+'° и '+beta+'°, угол с Oz '+(sign>0?'острый':'тупой')+'.')
 field('Скалярная проекция со знаком',dot(c,e))
 course(n,[a,b,alpha,beta,sign],step)
 break}
 case 16:{
 let a=R(1,4),b=R(1,4),p=nz(),r=nz(),t=pick([30,45,60,90,120,135,150]);while(p*r===1)r=nz()
 let k=p*r-1,S=abs(k)*a*b*Math.sin(t*Math.PI/180)/2
 q.push('Найди площадь треугольника на векторах c = '+linear([p,1],['a','b'])+' и d = '+linear([1,r],['a','b'])+'. Даны ∥a∥ = '+a+', ∥b∥ = '+b+', угол между a и b равен '+t+'°.')
 field('Площадь',S)
 course(n,[a,b,p,r,t],step)
 break}

 case 17:{
 let A=vec(),u=vec(),w=vec(),d=vec()
 while(!sq(cross(u,w)))w=vec()
 let N=cross(u,w)
 while(!dot(N,d))d=vec()
 q.push('Найди длину высоты тетраэдра из D на ABC.','A = '+v(A)+', B = '+v(add(A,u))+', C = '+v(add(A,w))+', D = '+v(add(A,d)))
 field('Высота',abs(dot(N,d))/Math.sqrt(sq(N)))
 course(n,[A,u,w,d],step)
 break}
 case 18:{
 let A=vec(),a=vec(),b=vec();while(!sq(cross(a,b)))b=vec()
 let N=cross(a,b),D=-dot(A,N)
 q.push('Проведи через точку '+v(A)+' плоскость, перпендикулярную двум данным плоскостям.',plane(a,nz(5)),plane(b,nz(5)))
 direction('Коэффициенты A, B, C, D в Ax + By + Cz + D = 0',N.concat(D))
 course(n,[A,a,b],step)
 break}
 case 19:{
 let a=vec(),b=vec(),c=vec(),d=vec()
 while(!sq(cross(a,b)))b=vec()
 while(!sq(cross(c,d)))d=vec()
 let u=cross(a,b),w=cross(c,d),co=abs(dot(u,w))/Math.sqrt(sq(u)*sq(w)),ang=deg(Math.acos(Math.min(co,1)))
 q.push('Найди меньший угол между прямыми, каждая задана двумя плоскостями.','Первая прямая<br>'+plane(a,nz(5))+'<br>'+plane(b,nz(5)),'Вторая прямая<br>'+plane(c,nz(5))+'<br>'+plane(d,nz(5)))
 field('Угол в градусах',ang)
 course(n,[a,b,c,d],step)
 break}
 case 20:{
 let P=vec(),N=vec(),u=vec(),B=vec(),d=nz(5)
 while(!dot(N,u))u=vec()
 while(dot(P,N)+d===0)d=nz(5)
 let s=dot(N,u),t=dot(N,add(P,B,-1)),Y=add(scale(add(B,P,-1),s),u,t)
 while(!sq(Y)){B=vec();t=dot(N,add(P,B,-1));Y=add(scale(add(B,P,-1),s),u,t)}
 q.push('Через P = '+v(P)+' проведи прямую параллельно плоскости '+plane(N,d)+' так, чтобы она пересекала заданную прямую.','Заданная прямая Q(t) = '+v(B)+' + t·'+v(u))
 direction('Направляющий вектор искомой прямой через P',Y)
 course(n,[P,N,u,B,d],step)
 break}
 case 21:{
 let a=nz(),b=nz(),c=nz(2),N=vec(),d=nz(5),p=R(1,4),r=R(1,4),s=R(1,4),k=R(2,9),C=[a,b,c]
 q.push('Найди центр поверхности. Через него проведи прямую, перпендикулярную указанной плоскости. Выполни построение.',linear([p,r,-s,-2*a*p,-2*b*r,2*c*s,p*a*a+r*b*b-s*c*c-k],['x²','y²','z²','x','y','z',''])+' = 0',plane(N,d))
 field('Центр поверхности',C,3)
 direction('Направляющий вектор прямой',N)
 course(n,[C,N,p,r,s,k],step)
 geometry={C,N,p,r,s,k,d}
 break}
 }
 return {n,q,fields,steps,geometry}
}

function parse(raw){
 let s=String(raw).toLowerCase().trim().replace(/−/g,'-').replace(/,/g,'.').replace(/°$/,'').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/[·×]/g,'*').replace(/\s+/g,'')
 if(!s||s.length>95)return NaN
 let i=0
 function atom(){
 if(s[i]==='-'){i++;return -pow()}
 if(s[i]==='+'){i++;return pow()}
 if(s[i]==='('){i++;let x=sum();if(s[i++]!==')')throw 1;return x}
 if(s.startsWith('sqrt',i)){i+=4;return Math.sqrt(atom())}
 if(s.startsWith('pi',i)){i+=2;return Math.PI}
 let m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/)
 if(!m)throw 1
 i+=m[0].length;return +m[0]
 }
 function pow(){let x=atom();if(s[i]==='^'){i++;return x**pow()}return x}
 function product(){let x=pow();while(i<s.length){let c=s[i];if(c==='*'||c==='/'){i++;let y=pow();if(c==='/'&&y===0)throw 1;x=c==='*'?x*y:x/y}else if(['(','s','p'].includes(c))x*=pow();else break}return x}
 function sum(){let x=product();while(s[i]==='+'||s[i]==='-'){let c=s[i++];x+=(c==='+'?1:-1)*product()}return x}
 try{let x=sum();return i===s.length&&Number.isFinite(x)?x:NaN}catch{return NaN}
}
const close=(x,y)=>abs(x-y)<0.00051,angleOK=(x,y)=>close((x-y)-360*Math.round((x-y)/360),0)
function check(f,a){
 if(a.length!==f.a.length||!a.every(Number.isFinite))return false
 let b=f.a
 if(f.kind==='dir'){
 let m=Math.max(...a.map(abs)),k=Math.max(...b.map(abs))
 if(!m)return false
 let j=b.findIndex(x=>abs(x)===k),sign=Math.sign(a[j]*b[j])
 return !!sign&&a.every((x,i)=>close(x/m,sign*b[i]/k))
 }
 if(f.kind==='basis'){
 let norm=x=>scale(x,1/Math.max(...x.map(abs)))
 let u=norm(a.slice(0,5)),w=norm(a.slice(5))
 return [...u,...w].every(Number.isFinite)&&f.A.every(r=>close(dot(r,u),0)&&close(dot(r,w),0))&&u.some((x,i)=>w.some((y,j)=>abs(x*y-u[j]*w[i])>1e-8))
 }
 if(['roots','polar','angles'].includes(f.kind)){
 let k=f.kind==='angles'?1:f.k,rows=arr(b.length/k,i=>b.slice(i*k,(i+1)*k))
 for(let i=0;i<a.length;i+=k){
 let j=rows.findIndex(r=>r.every((y,h)=>(k===1||h===3?angleOK:close)(a[i+h],y)))
 if(j<0)return false
 rows.splice(j,1)
 }
 return true
 }
 return b.every((y,i)=>close(a[i],y))
}
let current=1,cache={},savedExamples={},finished=new Set(),positions={}
try{
 finished=new Set(JSON.parse(localStorage.getItem('laag.bank.done')||'[]').filter(x=>/^(?:[1-9]|1[0-9]|2[01])-(?:[1-9]|[12][0-9]|30)$/.test(x)))
 positions=JSON.parse(localStorage.getItem('laag.bank.pos')||'{}')||{}
}catch{}
function loadExample(n,no){
 let id=n+'-'+no
 if(!savedExamples[id]){
 let base=practiceBank[n][no-1]
 savedExamples[id]={...base,no,values:base.fields.map(f=>f.a.map(()=>''))}
 }
 positions[n]=no
 try{localStorage.setItem('laag.bank.pos',JSON.stringify(positions))}catch{}
 return cache[n]=savedExamples[id]
}
function selectExample(no){
 loadExample(current,+no)
 render();$('trainingTop').scrollIntoView({block:'start'})
}
function fresh(n){
 let g=generate(n),prev=cache[n]
 while((prev&&prev.q.join()===g.q.join())||practiceBank[n].some(x=>x.q.join()===g.q.join()))g=generate(n)
 g.no=0;g.values=g.fields.map(f=>f.a.map(()=>''));cache[n]=g;return g
}
function start(n){current=+n;go(9)}
function bankPicker(){
 let no=cache[current].no
 let numbers=practiceBank[current].map((_,i)=>i+1),solved=i=>finished.has(current+'-'+i)
 return '<div class="bankHead"><b>Примеры по задаче № '+current+'</b><small>Решено '+numbers.filter(solved).length+' из 30 · Всего '+finished.size+' из 630</small></div><div class="bankGrid">'+numbers.map(i=>'<button type="button" aria-label="Пример '+i+(solved(i)?', решён':'')+'" aria-pressed="'+(i===no)+'" class="'+(solved(i)?'passed':'')+'" onclick="drill.selectExample('+i+')">'+(solved(i)?'✓ ':'')+i+'</button>').join('')+'</div>'
}
function extra(){fresh(current);render();$('trainingTop').scrollIntoView({block:'start'})}
function nextButton(g){return g.no?'<button class="action" onclick="drill.next()">'+(g.no===30?'К первому примеру':'Следующий пример')+'</button>':'<button class="action" onclick="drill.extra()">Ещё случайный вариант</button>'}
function fieldHTML(f,i){
 let grid=f.kind==='choice'?'<select id="ans'+i+'_0" aria-label="'+f.label+'"><option value="">Выбери ответ</option>'+f.opts.map((o,j)=>'<option value="'+j+'">'+o+'</option>').join('')+'</select>':'<div class="ansgrid" style="--cols:'+f.k+'">'+f.a.map((_,j)=>'<input autocomplete="off" type="text" maxlength="95" id="ans'+i+'_'+j+'" aria-label="'+f.label+', поле '+(j+1)+'" placeholder="…">').join('')+'</div>'
 return '<fieldset><legend>'+f.label+'</legend>'+grid+'<div class="verdict" id="result'+i+'"></div></fieldset>'
}
function verify(){
 let g=cache[current],ok=0
 g.fields.forEach((f,i)=>{
 let x=g.values[i].map(parse),empty=g.values[i].some(s=>!s.trim()),valid=x.every(Number.isFinite),yes=check(f,x)
 let out=$('result'+i);out.className='verdict '+(yes?'pass':'retry')
 out.textContent=yes?'✓ Верно':empty?'Заполни все поля.':!valid?'Проверь запись числа. Например, 1/2 или √3.':'Пока неверно. Проверь вычисления и порядок координат.'
 ok+=Number(yes)
 })
 if(ok===g.fields.length&&g.no){
 finished.add(current+'-'+g.no)
 try{localStorage.setItem('laag.bank.done',JSON.stringify([...finished]))}catch{}
 $('bankPicker').innerHTML=bankPicker()
 }
 let msg=$('trainingResult')
 msg.textContent=ok===g.fields.length?'Всё верно! Можно перейти к следующему варианту.':'Верных ответов '+ok+' из '+g.fields.length+'. Исправь отмеченные поля и проверь ещё раз.'
 msg.className=ok===g.fields.length?'pass':'retry'
}
function sketch(g){
 if(g.n===21&&g.geometry)return '<figure>'+courseSurface(g.geometry) +'<figcaption>Сечения и ось поверхности в координатах с началом в C. Красная прямая проходит через C перпендикулярно зелёной плоскости.</figcaption></figure>'
 if(g.n!==2&&g.n!==3)return ''
 function planeSVG(size,content,title){
 const k=110/size
 const xy=(x,y)=>[132+x*k,132-y*k]
 const line=(a,b)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#285be4" stroke-width="2.4"/>'
 const point=(x,y)=>'<circle cx="'+xy(x,y)[0]+'" cy="'+xy(x,y)[1]+'" r="3.7" fill="#163a89"/>'
 let graph=content(xy,line,point,k)
 return '<figure><svg viewBox="0 0 264 264" role="img" aria-label="'+title+'"><path stroke="#8495ae" stroke-width="1" d="M5 132H259M132 5V259"/><text x="235" y="126">Re</text><text x="105" y="20">Im</text>'+graph+'</svg><figcaption>'+title+'</figcaption></figure>'
 }
 if(g.n===2){
 let [a,,,,,b]=g.fields[0].a
 return planeSVG(Math.max(abs(a),abs(b)),(xy,line,point)=>line(xy(0,0),xy(a,0))+line(xy(0,0),xy(0,b))+point(a,0)+point(0,b),'Корни '+v([a,0])+' и '+v([0,b]))
 }
 let [x,y,r]=g.fields[0].a,inside=g.fields[1].a[0], [m,b]=g.fields[2].a,h=g.fields[3].a[0]
 return planeSVG(Math.max(abs(x),abs(y))+r,(xy,line,point,k)=>{
 let [u,w]=xy(x,y),d=k*r
 return '<path fill="#3164ef" fill-opacity=".16" fill-rule="evenodd" d="'+(inside?'':'M0 0H264V264H0Z')+' M'+(u-d)+' '+w+'a'+d+' '+d+' 0 1 0 '+2*d+' 0a'+d+' '+d+' 0 1 0 '+(-2*d)+' 0Z"/><circle cx="'+u+'" cy="'+w+'" r="'+d+'" stroke="#285be4" stroke-width="2" fill="none"/>'+point(x,y)
 },'а) Центр '+v([x,y])+', радиус '+r)+planeSVG(Math.max(abs(b),abs(b/m)),(xy,line,point)=>line(xy(-12,b-12*m),xy(12,b+12*m))+point(0,b)+point(-b/m,0),'б) Прямая через точки '+v([0,b])+' и '+v([-b/m,0]))+planeSVG(h+2,(xy,line,point)=>line(xy(-20,h),xy(20,h))+point(0,h),'в) Горизонтальная прямая y = '+h)
}
function solution(g){return courseLinks(g.n)+g.steps.map(([h,t,e],i)=>'<h3><span>'+(i+1)+'</span>'+h+'</h3><p>'+t+'</p>'+(e?'<div class="eq">'+e+'</div>':'')).join('')+sketch(g)+'<div class="answer"><b>Ответ</b>'+g.fields.map(f=>'<p>'+f.label+'<br><strong>'+(f.opts.length?f.opts[f.a[0]]:f.a.length===1?num(f.a[0]):mat(arr(f.a.length/f.k,i=>f.a.slice(i*f.k,(i+1)*f.k))))+'</strong></p>').join('')+'</div>'}
function reveal(){
 let panel=$('explain'),g=cache[current]
 panel.hidden=!panel.hidden
 $('reveal').textContent=panel.hidden?'Показать решение':'Скрыть решение'
 $('reveal').setAttribute('aria-expanded',!panel.hidden)
 panel.innerHTML=panel.hidden?'':solution(g)
 $('reveal').scrollIntoView({block:'start'})
}
function next(){let no=cache[current]?.no;if(no)selectExample(no%30+1);else extra()}
function renderTraining(){
 let pos=positions[current];let g=cache[current]||loadExample(current,Number.isInteger(pos)&&pos>=1&&pos<=30?pos:1)
 $('heading').innerHTML='<h2 id="trainingTop">Тренировка</h2><small>'+(g.no?'Пример '+g.no+' из 30':'Случайный вариант')+'</small>'
 $('list').innerHTML='<section class="trainer"><div class="trainbar"><select id="trainNumber" aria-label="Тип задачи" onchange="drill.start(this.value)">'+tasks.map(x=>'<option value="'+x.n+'" '+(current===x.n?'selected':'')+'>№ '+x.n+' · '+x.title+'</option>').join('')+'</select><button class="action" onclick="drill.extra()">Случайный вариант</button></div><div id="bankPicker">'+bankPicker()+'</div><article><h3>'+tasks[current-1].title+'</h3>'+g.q.map(x=>'<div class="eq">'+x+'</div>').join('')+relatedFormulas(current)+'<h3>Твой ответ</h3><small>Вводи по одному числу в поле. Подойдут дроби, например 3/4, корни √2 или sqrt(2), а также числа с запятой или точкой. Округляй до 3–4 знаков после запятой.'+([2,3,21].includes(current)?' Рисунок выполни на бумаге. Проверяются числовые параметры.':'')+([18,20,21].includes(current)?' Подходят любые пропорциональные ненулевые коэффициенты.':'')+'</small><form id="trainForm">'+g.fields.map(fieldHTML).join('')+'<div role="status" id="trainingResult"></div><div class="trainbuttons"><button class="solve" type="submit">Проверить ответ</button><button type="button" class="action" id="reveal" aria-expanded="false" onclick="drill.reveal()">Показать решение</button></div></form><section id="explain" class="steps" hidden></section></article><div class="bankFoot">'+nextButton(g)+'<button class="blue" onclick="openExample('+current+')">Типовая задача № '+current+' и лекции</button></div></section>'
 g.values.forEach((row,i)=>row.forEach((v,j)=>{let el=$('ans'+i+'_'+j);el.value=v;el.oninput=()=>{row[j]=el.value;$('result'+i).textContent='';$('trainingResult').textContent=''}}))
 $('trainForm').onsubmit=e=>{e.preventDefault();verify()}
}
return {sample,extra,selectExample,seeded,solution,fieldHTML,start,next,reveal,renderTraining,generate,parse,check}
})()
