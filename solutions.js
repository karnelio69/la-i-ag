const worked=[
 "Модуль и аргумент\nПишем z = x + jy, где j² = −1. Модуль ρ = √(x² + y²) даёт длину радиус-вектора, аргумент φ задаёт его угол с положительной действительной полуосью.\n#1) Возводим в шестую степень\nДля 1 + j√3 получаем ρ = √(1 + 3) = 2. Обе координаты положительны, поэтому по cos φ = 1/2 и sin φ = √3/2 выбираем φ = π/3.\nПо формуле Муавра при умножении модулей аргументы складываются. Для шести одинаковых множителей имеем\n=(2 (cos(π/3) + j sin(π/3)))⁶ = 2⁶ (cos(6π/3) + j sin(6π/3)) = 64 (cos(2π) + j sin(2π)) = 64.\n#2) Извлекаем корни пятой степени\nЧисло −1 + j лежит во второй четверти. Его модуль √2, аргумент 3π/4. Пусть ω = R(cos θ + j sin θ). Из ω⁵ = −1 + j получаем\n=R⁵ = √2,   5θ = 3π/4 + 2πk.\n=R = 2<sup>1/10</sup>,   θ = 3π/20 + 2πk/5.\nПри k = 0, 1, 2, 3, 4 углы равны 3π/20, 11π/20, 19π/20, 27π/20 и 35π/20. \n=ω<sub>0</sub> = 2<sup>1/10</sup>(cos(3π/20) + j sin(3π/20))\n=ω<sub>1</sub> = 2<sup>1/10</sup>(cos(11π/20) + j sin(11π/20))\n=ω<sub>2</sub> = 2<sup>1/10</sup>(cos(19π/20) + j sin(19π/20))\n=ω<sub>3</sub> = 2<sup>1/10</sup>(cos(27π/20) + j sin(27π/20))\n=ω<sub>4</sub> = 2<sup>1/10</sup>(cos(35π/20) + j sin(35π/20))\nСледующий угол отличается от первого на полный оборот. Все пять корней имеют один модуль.\n#3) Извлекаем квадратный корень\nПусть (a + jb)² = 8 − 6j. Приравниваем действительные и мнимые части. Получаем систему.\n=a² − b² = 8, 2ab = −6 ⇒ b = −3/a.\n=a⁴ − 8a² − 9 = 0 ⇒ (a² − 9)(a² + 1) = 0.\nТак как a — действительное число, a² = 9. Получаем пары (3, −1) и (−3, 1).\n!1) 64.   2) 2<sup>1/10</sup> (cos(3π/20 + 2πk/5) + j sin(3π/20 + 2πk/5)), k = 0,…,4.   3) ±(3 − j).",
 "Вычисляем дискриминант\nДля z² + bz + c = 0 используем D = b² − 4c. Здесь b = 1 − 2j, c = −2j. При раскрытии скобок учитываем j² = −1.\n=D = (1 − 2j)² + 8j = 1 − 4j − 4 + 8j = −3 + 4j.\n#Находим квадратный корень из D\nПусть (u + jv)² = D. Тогда u² − v² = −3, 2uv = 4, откуда v = 2/u.\n=u⁴ + 3u² − 4 = 0 ⇒ (u² − 1)(u² + 4) = 0.\nПри действительном u получаем u² = 1 и v² = 4. Знаки совпадают, так что можно взять 1 + 2j. Второй знак уже учтён в формуле корней.\n#Подставляем в формулу\n=z₁ = (−1 + 2j + 1 + 2j)/2 = 2j.\n=z₂ = (−1 + 2j − 1 − 2j)/2 = −1.\nПроверим разложением на множители. Произведение (z − 2j)(z + 1) даёт исходную левую часть.\n#Записываем три формы и строим точки\nДля 2j длина радиус-вектора равна 2, угол π/2. Для −1 длина равна 1, угол π. Применяем формулу Эйлера e<sup>jφ</sup> = cos φ + j sin φ.\n=z₁ = 2j = 2(cos(π/2) + j sin(π/2)) = 2e<sup>jπ/2</sup>.\n=z₂ = −1 = cos π + j sin π = e<sup>jπ</sup>.\n%roots\n!z₁ = 2j, z₂ = −1. На плоскости (Re z, Im z) корням соответствуют точки (0, 2) и (−1, 0).",
 "1) Переводим модуль в расстояние\nПусть z = x + jy. Тогда |z − z₀| — расстояние от (x, y) до точки z₀. В первом условии z₀ = 3j. Обе стороны неотрицательны, поэтому возводим их в квадрат.\n=|z − 3j| ≥ 3   ⇔   x² + (y − 3)² ≥ 9.\nСтроим окружность с центром (0, 3) и радиусом 3. Центр не подходит, а начало координат лежит на границе. Закрашиваем внешнюю область и включаем окружность.\n=z − 3j = x + j(y − 3),   |z − 3j| = √(x² + (y − 3)²).\n%circle\n#2) Выражаем мнимую часть\nRe z = x и Im z = y. Значит, x + y = 1, откуда y = 1 − x. При x = 0 получаем (0, 1), при y = 0 получаем (1, 0). Проводим через эти точки прямую в обе стороны.\n%line\n#3) Ищем равноудалённые точки\nРасстояния до (0, 2) и (0, −2) равны. Геометрически это серединный перпендикуляр к отрезку, соединяющему точки. Проверим вычислением.\n=x² + (y − 2)² = x² + (y + 2)².\n=−4y = 4y   ⇒   y = 0.\n%axis\n!1) Внешность круга вместе с окружностью. 2) Прямая y = 1 − x. 3) Вся действительная ось.",
 "q(x) = 3x⁴ + 7x³ + 14x² + 9x + 5. Остаток и f(2) равны нулю.",
 "f(x) = (x + 2)⁴(x − 1). Кратность корня −2 равна 4.",
 "Оба способа дают (AB)⁻¹ = [1 0 13/27,−6 1 −3,0 0 1/27]",
 "а) X = [−3 2 3,2 −7 −10,2 −4 −6]   б) X = [−8 20 3,1 0 0,0 1 0]   в) X = [−1 0,2 −1]",
 "r(A) = 3.",
 "Подходит любое действительное λ, кроме 12.",
 "а) Векторы независимы. б) Многочлены зависимы, f₃ = 3f₁ − 2f₂.",
 "а) Ранги 2 и 2, решений бесконечно много. б) Ранги 2 и 3, решений нет.",
 "ФСР = { (−1/2, −1/2, 1/2, 1, 0)ᵀ, (7/8, 5/8, −5/8, 0, 1)ᵀ }. Общее решение X = C₁X₁ + C₂X₂.",
 "a = (1, 1/2, −1/2).",
 "Скалярное произведение равно −1. Отрицательный знак означает, что угол между n и m тупой.",
 "Проекция равна −2√2 − 41/2.",
 "S = 3·sin 150°/2 = 3·(1/2)/2 = 3/4.",
 "h<sub>D</sub> = 36/√24 = 18/√6 = 3√6.",
 "Искомая плоскость задаётся уравнением 2x + 3y + 4z − 3 = 0.",
 "φ = arccos(11/26) ≈ 64,97°.",
 "Каноническое уравнение (x − 1)/68 = y/70 = (z − 7)/(−67).",
 "Центр C = (−2, 1, 0). Прямая (x + 2)/2 = (y − 1)/(−1) = z/3."
]
let visibleSolution=0
function mathText(s){
 return s.replace(/\[([^\]]+)\]/g,(_,v)=>'<span class="mat">'+v.split(',').map(r=>'<span>'+r.split(' ').map(c=>c==='|'?'<i></i>':'<em>'+c+'</em>').join('')+'</span>').join('')+'</span>')
}
function drawGraph(type){
 if(type==='surface')return '<figure><div id="surface">'+surface(32)+'</div><figcaption>Синим показан гиперболоид, зелёным — плоскость, красным — искомая прямая.</figcaption><label>Поворот <input type="range" min="-180" max="180" value="32" oninput="$(\'surface\').innerHTML=surface(+this.value)"></label></figure>'
 let circle=type==='circle',cx=170,cy=circle?186:116,u=circle?24:38
 let point=(x,y,t)=>'<circle cx="'+(cx+u*x)+'" cy="'+(cy-u*y)+'" r="4" fill="#204edb"/><text x="'+(cx+u*x+8)+'" y="'+(cy-u*y-6)+'">'+t+'</text>'
 let line=(x,y,a,b,color='#8292ad',w=1)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+color+'" stroke-width="'+w+'"/>'
 let bg=circle?'<path fill="#dbe8ff" fill-rule="evenodd" d="M0 0H340V228H0Z M98 114a72 72 0 1 0 144 0a72 72 0 1 0 -144 0Z"/>':''
 let axes=line(8,cy,331,cy)+line(cx,8,cx,220)+'<text x="298" y="'+(cy+19)+'">Re</text><text x="142" y="19">Im</text><text x="155" y="'+(cy+17)+'">0</text>'
 let blue='#2459df'
 let g={roots:line(cx,cy,132,cy,blue,3)+line(cx,cy,cx,40,blue,3)+point(-1,0,'')+'<text x="101" y="106">−1</text>'+point(0,2,'2j'),circle:'<circle cx="170" cy="114" r="72" stroke="#285be4" stroke-width="2.5" fill="none"/>'+line(cx,114,242,114,blue,2)+point(0,3,'3j')+'<text x="201" y="133">3</text>',line:line(92,0,320,228,blue,3)+point(0,1,'j')+point(1,0,'1'),axis:line(8,cy,331,cy,blue,3)+point(0,2,'2j')+point(0,-2,'−2j')+'<text x="239" y="104">y = 0</text>'}
 return '<figure><svg viewBox="0 0 340 228" role="img" aria-label="'+({roots:'Корни на осях',circle:'Закрашена внешность окружности',line:'Прямая через единицу и j',axis:'Действительная ось'})[type]+'">'+bg+axes+g[type]+'</svg></figure>'
}
function surface(angle){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 function project([x,y,z]){return [265+44*(x*c-y*s),185+44*((x*s+y*c)*.37-z*.929)]}
 let paths=''
 function path(points,color,width=1,fill='none',opacity=1){paths+='<path d="M'+points.map(p=>project(p).map(v=>v.toFixed(2)).join(' ')).join('L')+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" opacity="'+opacity+'"/>'}
 function dot(p,t,color){let [x,y]=project(p);paths+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+color+'"/><text x="'+(x+9)+'" y="'+(y-5)+'" style="font-size:20px;paint-order:stroke;stroke:white;stroke-width:4">'+t+'</text>'}
 let seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),p=(u,z)=>[Math.sqrt(8+4*z*z)*Math.cos(u),Math.sqrt(2+z*z)*Math.sin(u),z]
 for(let i=0;i<24;i++)path(seq(42,k=>p(i*Math.PI/12,4*k-2)),'#739cf0',1,'none',.68)
 for(let i=-4;i<=4;i++)path(seq(100,k=>p(2*Math.PI*k,i/2)),i%4?'#99b3ea':'#3365dc',i%4?1:2)
 let L=t=>[2*t,-t,3*t],h=L(3/7),f=(u,v)=>[h[0]+u-6*v,h[1]+2*u+3*v,h[2]+5*v]
 path([f(-1,-.28),f(-1,.28),f(1,.28),f(1,-.28),f(-1,-.28)],'#138579',1.8,'#75d9bb',.59)
 path([L(-1),L(1.13)],'#d23842',3)
 dot(L(0),'C','#193c91');dot(h,'H','#d23842')
 return '<svg viewBox="0 0 530 370" role="img" aria-label="Гиперболоид и прямая CH, перпендикулярная плоскости">'+paths+'</svg>'
}
function courseLinks(n){
 if(typeof tasks==='undefined')return ''
 const refs=tasks[n-1].links
 return '<aside class="courseNote"><b>Метод и источники</b><p>'+(n===17?'Лекция 9, ч. 1, с. 7 — основной расчёт. Практика 9, с. 7 — проверка через объём.':n===7?'Пункты а и б повторяют алгоритм со слайда 7 лекции 5. В пункте в дважды применяем правило со слайда 6.':n===5?'На слайде 3 практики 3 показано повторное деление. В задаче № 5 экзаменационного листа дан тот же многочлен.': [2,3,6,7,9,10,13,14,15,16,18,19,20,21].includes(n)?'Решение составлено по формулам и приёмам с указанных страниц. На них приведены отдельные шаги. Полный разбор составлен для условия задачи.':'Решение по образцу из материалов курса.')+'</p>'+refs.map(l=>'<button type="button" class="blue" onclick="read('+l.id+','+parseInt(l.p)+')">'+docs[l.id][0]+' · с. '+l.p+' · '+l.desc+'</button>').join('')+'</aside>'
}
function steps(n){
 if(n>=4)return courseLinks(n)+drill.sample(n).map(([h,t,e],i)=>'<h3><span>'+(i+1)+'</span>'+h+'</h3><p>'+t+'</p>'+(e?'<div class="eq">'+e+'</div>':'')).join('')+(n===21?drawGraph('surface'):'')+'<div class="answer"><b>Ответ</b>'+mathText(worked[n-1])+'</div>'

 let i=0
 return courseLinks(n)+worked[n-1].split('\n').map((line,k)=>{
 let t=mathText(line.slice(1))
 if(k===0||line.startsWith('#'))return '<h3><span>'+(++i)+'</span>'+(k?t:line)+'</h3>'
 if(line.startsWith('='))return '<div class="eq">'+t+'</div>'
 if(line.startsWith('!'))return '<div class="answer"><b>Ответ</b>'+t+'</div>'
 if(line.startsWith('%'))return drawGraph(t)
 return '<p>'+mathText(line)+'</p>'
 }).join('')+'<button class="action" onclick="switchSolution('+n+',true)">Скрыть решение</button>'
}
function solutionButton(n){
 let on=visibleSolution===n
 return '<button class="solve" id="solve'+n+'" aria-expanded="'+on+'" aria-controls="steps'+n+'" onclick="switchSolution('+n+')">'+icon('book')+'<span>'+(on?'Скрыть':'Показать')+' решение</span>'+icon('down')+'</button><section class="steps" id="steps'+n+'" '+(on?'':'hidden')+'>'+(on?steps(n):'')+'</section>'
}
function switchSolution(n,back=false){
 let b=$('solve'+n),el=$('steps'+n),on=el.hidden
 visibleSolution=on?n:0
 b.setAttribute('aria-expanded',on)
 b.querySelector('span').textContent=(on?'Скрыть':'Показать')+' решение'
 el.innerHTML=on?steps(n):''
 el.hidden=!on
 if(on||back)b.scrollIntoView({block:'start'})
 if(back)b.focus({preventScroll:true})
}
function courseSurface({C,N,p,r,s,k,d}){
 const norm=a=>Math.hypot(...a),unit=a=>a.map(x=>x/norm(a)),L=unit(N)
 const U=unit([N[1],-N[0],0]),V=unit([N[0]*N[2],N[1]*N[2],-(N[0]**2)-N[1]**2])
 const t=-(N.reduce((a,x,i)=>a+x*C[i],0)+d)/norm(N)
 const R=Math.max(Math.sqrt((k+s)/Math.min(p,r)),Math.abs(t)+1,2)
 const map=([x,y,z])=>[260+180*(.8*x-.6*y)/R,190+150*(.4*(.6*x+.8*y)-.91*z)/R]
 const along=t=>L.map(x=>x*t),plane=(a,b)=>along(t).map((x,i)=>x+R*.32*(a*U[i]+b*V[i]))
 let out='<svg viewBox="0 0 520 380" role="img" aria-label="Сечения гиперболоида и перпендикуляр">'
 function line(A,color,width,fill='none'){out+='<polyline stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'" points="'+A.map(x=>map(x).join(',')).join(' ')+'"/>'}
 const pt=(z,u)=>[Math.sqrt((k+s*z*z)/p)*Math.cos(u),Math.sqrt((k+s*z*z)/r)*Math.sin(u),z]
 for(let j=0;j<16;j++)line(Array.from({length:25},(_,i)=>pt(i/12-1,j*Math.PI/8)),'#9bb2f1',1)
 for(let z of [-1,-.5,0,.5,1])line(Array.from({length:81},(_,i)=>pt(z,i*Math.PI/40)),'#3865c9',z===0?2:1)
 line([[0,0,-1.25],[0,0,1.25]],'#4e6078',1)
 line([plane(1,1),plane(-1,1),plane(-1,-1),plane(1,-1),plane(1,1)],'#148372',2,'#44b99f66')
 line([along(-R),along(R)],'#d23842',3)
 const [x,y]=map(along(t))
 return out+'<circle cx="260" cy="190" r="4"/><text x="264" y="185">C</text><circle cx="'+x+'" cy="'+y+'" r="3" fill="#d23842"/></svg>'
}
