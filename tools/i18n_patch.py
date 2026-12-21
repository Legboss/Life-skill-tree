import re
p='/home/claude/repo/site/index.html'
s=open(p).read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(a[:70],c)
    s=s.replace(a,b)
# ---------- HTML ----------
r('<header class="wrap">\n  <h1>Древо навыков жизни</h1>\n</header>',
  '<header class="wrap top">\n  <h1 data-i="title">Древо навыков жизни</h1>\n  <label class="langsel"><span data-i="lang">Язык</span> <select id="langSel"></select></label>\n</header>')
r('Мои навыки <span id="skillsCount"></span> ▾','<span data-i="mySkills">Мои навыки</span> <span id="skillsCount"></span> ▾')
r('<input id="skillsQ" type="search" placeholder="Найти навык" aria-label="Найти навык">','<input id="skillsQ" type="search" placeholder="Найти навык" aria-label="Найти навык" data-ia="placeholder:findSkill,aria-label:findSkill">')
r('<div class="presets">Быстро отметить (повторный клик снимает): <button data-p="s9">9 классов</button><button data-p="s11">11 классов</button><button data-p="tech">Техникум: электромеханик</button></div>',
  '<div class="presets"><span data-i="quickMark">Быстро отметить (повторный клик снимает):</span> <button data-p="s9" data-i="p9">9 классов</button><button data-p="s11" data-i="p11">11 классов</button><button data-p="tech" data-i="ptech">Техникум: электромеханик</button></div>')
r('<button id="skillsClear">Сбросить все навыки</button><button id="skillsDone">Готово</button>','<button id="skillsClear" data-i="clearSkills">Сбросить все навыки</button><button id="skillsDone" data-i="done">Готово</button>')
r('<label for="countryBtn">Страна:</label>','<label for="countryBtn" data-i="country">Страна:</label>')
r('<label for="region" id="regionL" hidden>Регион:</label>','<label for="region" id="regionL" hidden data-i="region">Регион:</label>')
r('<label for="goalBtn">Цель:</label>','<label for="goalBtn" data-i="goal">Цель:</label>')
r('<button id="undo" title="Убрать цель: ничего не будет подсвечено">Сброс профессии</button>','<button id="undo" title="Убрать цель: ничего не будет подсвечено" data-i="resetGoal" data-ia="title:resetGoalT">Сброс профессии</button>')
r('<button id="reset" title="Снять все зелёные отметки изученных навыков">Снять все отметки</button>','<button id="reset" title="Снять все зелёные отметки изученных навыков" data-i="clearAll" data-ia="title:clearAllT">Снять все отметки</button>')
r('<span class="views" role="group" aria-label="Вид"><button id="tTree" aria-pressed="true">Древо</button><button id="tSphere" aria-pressed="false">Сфера</button></span>',
  '<span class="views" role="group" aria-label="Вид" data-ia="aria-label:view"><button id="tTree" aria-pressed="true" data-i="tree">Древо</button><button id="tSphere" aria-pressed="false" data-i="sphere">Сфера</button></span>')
for k,t in [('lgGot','Изучено'),('lgOpen','Можно изучать'),('lgPath','Путь к цели'),('lgClosed','Закрыто')]:
    r('</i>'+t+'</span>','</i><span data-i="'+k+'">'+t+'</span></span>')
r('Размер текста <input id="txtS"','<span data-i="txt">Размер текста</span> <input id="txtS" data-ia="aria-label:txtT"')
r('Текст пути к цели <input id="ptxtS"','<span data-i="ptxt">Текст пути к цели</span> <input id="ptxtS" data-ia="aria-label:ptxtT"')
r('Скорость вращения <input id="spin"','<span data-i="spin">Скорость вращения</span> <input id="spin" data-ia="aria-label:spinT"')
r('Видимость остального <input id="fade"','<span data-i="fade">Видимость остального</span> <input id="fade" data-ia="aria-label:fadeT"')
r('<canvas id="treeC" aria-label=','<canvas id="treeC" data-ia="aria-label:treeAria" aria-label=')
r('<button id="zIn" aria-label="Приблизить">','<button id="zIn" aria-label="Приблизить" data-ia="aria-label:zIn,title:zIn">')
r('<button id="zOut" aria-label="Отдалить">','<button id="zOut" aria-label="Отдалить" data-ia="aria-label:zOut,title:zOut">')
s=re.sub(r'<button id="zFit">([^<]*)</button>',r'<button id="zFit" data-i="zFit">\1</button>',s,count=1)
r('<p class="hint">Навыки, связи и зарплаты примерные.','<p class="hint" data-i="footHint">Навыки, связи и зарплаты примерные.')
r('<h2>Куда ты ближе всего</h2><p class="hint">','<h2 data-i="closest">Куда ты ближе всего</h2><p class="hint" data-i="closestHint">')
s=re.sub(r'<label for="sortBy">([^<]*)</label>',r'<label for="sortBy" data-i="sort">\1</label>',s,count=1)
for v,k in [('near','sNear'),('nearpay','sNearPay'),('pay','sPay'),('fast','sFast'),('abc','sAbc')]:
    s,c=re.subn(r'<option value="'+v+r'">',f'<option value="{v}" data-i="{k}">',s,count=1);assert c==1,v
r('<h2 id="planH">План к цели</h2>','<h2 id="planH" data-i="plan">План к цели</h2>')
r('.legend{','header.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.langsel{display:flex;align-items:center;gap:8px;color:var(--mute);font-size:14px}.langsel select{min-height:40px}\n.legend{')
# ---------- JS: language setup ----------
SETUP=r'''const DATA=window.SKILL_DATA;
const LANGS={ru:'Русский',uk:'Українська',en:'English',zh:'中文',ja:'日本語',ko:'한국어'},LOC={ru:'ru-RU',uk:'uk-UA',en:'en-US',zh:'zh-CN',ja:'ja-JP',ko:'ko-KR'};
const LANG=(()=>{try{const v=JSON.parse(localStorage.getItem('lifeTree')||'null')?.lang;if(LANGS[v])return v}catch(e){}const n=(navigator.language||'en').slice(0,2).toLowerCase();return LANGS[n]?n:(n==='be'||n==='kk'?'ru':'en')})();
const UI=DATA.i18n?.ui||{},TR=LANG==='ru'?null:DATA.i18n?.langs?.[LANG];
const T=(k,v)=>{let x=UI[k]?.[LANG]??UI[k]?.ru??k;if(v)x=x.replace(/\{(\w+)\}/g,(_,y)=>v[y]??'');return x};
if(TR){DATA.skills.forEach(x=>{const t=TR.skills?.[x.id];if(t){if(t[0])x.name=t[0];if(t[1])x.learn=t[1]}});DATA.professions.forEach(x=>{const t=TR.professions?.[x.id];if(t)x.name=t});
 DATA.levels.forEach((l,i)=>{if(TR.levels?.[i])l.name=TR.levels[i]});DATA.countries.forEach(c=>{const t=TR.countries?.[c.code];if(t){if(t.name)c.name=t.name;(c.regions||[]).forEach(r=>{if(t.regions?.[r.code])r.name=t.regions[r.code]})}})}
document.documentElement.lang=LANG;document.title=T('title');
document.querySelectorAll('[data-i]').forEach(e=>e.textContent=T(e.dataset.i));
document.querySelectorAll('[data-ia]').forEach(e=>e.dataset.ia.split(',').forEach(p=>{const[a,k]=p.split(':');e.setAttribute(a,T(k))}));
{const ls=document.getElementById('langSel');ls.innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');ls.value=LANG;
 ls.addEventListener('change',()=>{try{const o=JSON.parse(localStorage.getItem('lifeTree')||'{}')||{};o.lang=ls.value;localStorage.setItem('lifeTree',JSON.stringify(o))}catch(e){}location.reload()})}'''
r("const DATA=window.SKILL_DATA;",SETUP)
r("new Intl.NumberFormat('ru-RU')","new Intl.NumberFormat(LOC[LANG])")
r("a.name.localeCompare(b.name,'ru')","a.name.localeCompare(b.name,LANG)")
r("localeCompare(b.k,'ru')","localeCompare(b.k,LANG)")
# ---------- JS: strings ----------
r("st.all?'Свернуть':'Показать все ('+profs.length+')'","st.all?T('collapse'):T('showAll',{n:profs.length})")
r("${C[st.country]?esc(pay(p.id))+' в мес. · ':''}учиться ${esc(yFmt(yearsTo(p.id,true)))}","${C[st.country]?esc(pay(p.id))+' '+esc(T('perMonth'))+' · ':''}${esc(T('study',{y:yFmt(yearsTo(p.id,true))}))}")
r("'Учиться ещё: '+yFmt(yearsTo(g.id,true))+' · весь путь после 9 классов: '+(yearsTo(g.id,false)>0?yFmt(yearsTo(g.id,false)):'можно сразу')","T('studyLeft',{a:yFmt(yearsTo(g.id,true)),b:yearsTo(g.id,false)>0?yFmt(yearsTo(g.id,false)):T('rightAway')})")
r("document.getElementById('planH').textContent='План к цели'","document.getElementById('planH').textContent=T('plan')")
s,c=re.subn(r"'<p class=\"hint\">Цель не выбрана[^']*</p>'","'<p class=\"hint\">'+esc(T('noGoal'))+'</p>'",s);assert c==1
r("'План: '+g.name","T('planOf',{name:g.name})")
r("C[st.country]?'Средняя зарплата: '+pay(g.id)+' в месяц, '+C[st.country].name+(C[st.country].reg?.[st.region]?', '+C[st.country].reg[st.region].name:''):'Выбери страну, чтобы увидеть зарплату'",
  "C[st.country]?T('avgPay',{pay:pay(g.id),place:C[st.country].name+(C[st.country].reg?.[st.region]?', '+C[st.country].reg[st.region].name:'')}):T('pickCountry')")
r("'<p class=\"done\">Профессия получена!</p>'","'<p class=\"done\">'+esc(T('gotProf'))+'</p>'")
r("' <em>можно начинать сейчас</em>'","' <em>'+esc(T('canStart'))+'</em>'")
r("Шагов осталось: ${steps.length}","${esc(T('stepsLeft',{n:steps.length}))}")
r("'<p class=\"done\">Всё готово, можно брать профессию!</p>'","'<p class=\"done\">'+esc(T('allReady'))+'</p>'")
r("C[st.country]?'Зарплаты: средняя по '+(C[st.country].reg?.[st.region]?'региону':'стране')+' ('+C[st.country].src+'), умноженная на примерный коэффициент профессии. Это грубая оценка, брутто, до налогов.':'Зарплаты появятся, когда выберешь страну.'",
  "C[st.country]?T('src',{by:T(C[st.country].reg?.[st.region]?'byRegion':'byCountry'),src:C[st.country].src}):T('srcNone')")
r("'<option value=\"\">В среднем по стране</option>'","'<option value=\"\">'+esc(T('regionAvg'))+'</option>'")
r("'<option value=\"\">Не выбрано</option>'","'<option value=\"\">'+esc(T('notSel'))+'</option>'",2)
r("'Не выбрано'","T('notSel')")
r("'<p class=\"hint\">Ничего не найдено</p>'","'<p class=\"hint\">'+esc(T('nothing'))+'</p>'",2)
r('placeholder="Название или направление: врач, IT, армия"','placeholder="${esc(T(\'searchPh\'))}"')
r("msg('Отмеченных навыков нет, снимать нечего')","msg(T('noMarks'))")
r("msg('Отмечено навыков: '+(st.got.length-before))","msg(T('marked',{n:st.got.length-before}))")
r("msg('Профессия и так не выбрана')","msg(T('goalAlready'))")
r("msg('Профессия сброшена, цель: не выбрано')","msg(T('goalReset'))")
r("msg('Снято отметок: '+(before-st.got.length))","msg(T('unmarked',{n:before-st.got.length}))")
r("msg('Сняты отметки: '+n+'. Отметки можно поставить заново')","msg(T('cleared',{n}))")
r("msg(off?'Цель снята':'Цель: '+M[g].name+'. Повторный клик снимет её')","msg(off?T('goalOff'):T('goalSet',{name:M[g].name}))")
r("'нужна страна для зарплаты'","T('needCountry')",2)
r("spinI.value+'×':'стоп'","spinI.value+'×':T('stop')")
s,c=re.subn(r"'Крути мышкой или пальцем[^']*'","T('sphereHint')",s);assert c==1
# years
s,c=re.subn(r"function yFmt\(y\)\{.*?\n","""function yFmt(y){if(y<=0)return T('yReady');if(y<1)return T('yLess');const v=Math.round(y*2)/2,t=new Intl.NumberFormat(LOC[LANG]).format(v),i=Number.isInteger(v),m10=v%10,m100=v%100;
 const w={ru:!i?'года':m10===1&&m100!==11?'год':[2,3,4].includes(m10)&&![12,13,14].includes(m100)?'года':'лет',uk:!i?'року':m10===1&&m100!==11?'рік':[2,3,4].includes(m10)&&![12,13,14].includes(m100)?'роки':'років',en:v===1?'year':'years'}[LANG];
 return LANG==='zh'?'约 '+t+' 年':LANG==='ja'?'約'+t+'年':LANG==='ko'?'약 '+t+'년':'≈ '+t+' '+w}
""",s,count=1,flags=re.S);assert c==1
# search keywords per language
r("const t=[...a].map(x=>(KWR[x]||'')+' '+M[x].name).join(' ').toLowerCase();","const t=[...a].map(x=>(KWR[x]||'')+' '+(UI['kw_'+x]?Object.values(UI['kw_'+x]).join(' '):'')+' '+M[x].name).join(' ').toLowerCase();")
open(p,'w').write(s);print('ok')
