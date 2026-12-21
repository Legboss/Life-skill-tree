// Проверяет данные в папке data/ и собирает site/data.js
// Запуск: node tools/build.mjs        (только проверка: node tools/build.mjs --check)
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const root=new URL('..',import.meta.url);
const read=f=>JSON.parse(readFileSync(new URL('data/'+f,root),'utf8'));
const levels=read('levels.json'),skills=read('skills.json'),professions=read('professions.json'),countries=read('countries.json');

const i18nDir=new URL('data/i18n/',root),ui=read('i18n/ui.json'),langs={};
for(const f of readdirSync(i18nDir))if(/^[a-z]{2}\.json$/.test(f)&&f!=='ui.json')langs[f.slice(0,2)]=read('i18n/'+f);
const errors=[],warns=[],ids=new Map(),MAXL=levels.length-1,ID=/^[A-Za-z][A-Za-z0-9_]*$/;
const err=(where,msg)=>errors.push(`✗ ${where}: ${msg}`),warn=(where,msg)=>warns.push(`! ${where}: ${msg}`);
for(const[kind,list]of[['навык',skills],['профессия',professions]])for(const x of list){
  const w=`${kind} "${x.id}"`;
  if(!x.id||!ID.test(x.id))err(w,'id должен быть латиницей без пробелов, например "stageFencing"');
  if(ids.has(x.id))err(w,'такой id уже есть');ids.set(x.id,{kind,x});
  if(!x.name)err(w,'нет поля name (название)');
  if(!Array.isArray(x.requires))err(w,'requires должен быть списком id, например ["acting"]');
}
for(const s of skills){const w=`навык "${s.id}"`;
  if(!Number.isInteger(s.level)||s.level<0||s.level>MAXL)err(w,`level должен быть числом от 0 до ${MAXL} (см. data/levels.json)`);
  if(!s.learn)err(w,'нет поля learn: коротко, что именно учить');
  if(s.years!==undefined&&!(typeof s.years==='number'&&s.years>=0))err(w,'years должен быть числом лет');}
for(const p of professions){const w=`профессия "${p.id}"`;
  if(!p.id.startsWith('P_'))err(w,'id профессии начинается с P_, например "P_actor"');
  if(!(typeof p.payFactor==='number'&&p.payFactor>0))err(w,'payFactor: число, во сколько раз зарплата выше средней по стране (1 = средняя)');
  if(p.payLike&&ids.get(p.payLike)?.kind!=='профессия')err(w,`payLike ссылается на неизвестную профессию "${p.payLike}"`);}
for(const[id,{kind,x}]of ids)for(const r of x.requires||[]){const t=ids.get(r);
  if(!t){err(`${kind} "${id}"`,`в requires есть "${r}", но такого навыка или профессии нет`);continue}
  if(kind==='навык'&&t.kind==='профессия')err(`навык "${id}"`,`навык не может требовать профессию "${r}"`);
  if(kind==='навык'&&t.kind==='навык'&&t.x.level>x.level)err(`навык "${id}"`,`уровень ${x.level} ниже, чем у требуемого "${r}" (${t.x.level}); путь должен идти от центра наружу`);}
// циклы
const state={};const dfs=(id,path)=>{if(state[id]===2)return;if(state[id]===1){err('цикл',[...path,id].join(' → '));return}state[id]=1;for(const r of ids.get(id)?.x.requires||[])if(ids.has(r))dfs(r,[...path,id]);state[id]=2};
for(const id of ids.keys())dfs(id,[]);
// лишние связи (предупреждение)
const anc={};const A=id=>anc[id]??=(()=>{const s=new Set();for(const r of ids.get(id)?.x.requires||[])if(ids.has(r)){s.add(r);A(r).forEach(v=>s.add(v))}return s})();
if(!errors.length)for(const[id,{x}]of ids)for(const r of x.requires)if(x.requires.some(o=>o!==r&&A(o).has(r)))warn(id,`связь с "${r}" лишняя: она и так следует из других требований`);
const used=new Set([...ids.values()].flatMap(({x})=>x.requires));
for(const s of skills)if(!used.has(s.id))warn(`навык "${s.id}"`,'ни к чему не ведёт');
for(const c of countries){const w=`страна "${c.code}"`;if(!c.name||!c.currency||!(c.avgMonthly>0)||!(c.perEuro>0))err(w,'нужны name, currency, avgMonthly и perEuro');
  for(const k of Object.keys(c.payFactors||{}))if(ids.get(k)?.kind!=='профессия')err(w,`payFactors: неизвестная профессия "${k}"`);
  for(const[k,v]of Object.entries(c.salaries||{})){if(ids.get(k)?.kind!=='профессия')err(w,`salaries: неизвестная профессия "${k}"`);if(!(v>0))err(w,`salaries.${k}: нужна зарплата числом в месяц`)}}
for(const[l,t]of Object.entries(langs)){const miss=[...skills.filter(x=>!t.skills?.[x.id]).map(x=>x.id),...professions.filter(x=>!t.professions?.[x.id]).map(x=>x.id)];if(miss.length)warn(`перевод ${l}`,`нет перевода для ${miss.length}: ${miss.slice(0,8).join(', ')}${miss.length>8?'…':''}`);
 for(const id of [...Object.keys(t.skills||{}),...Object.keys(t.professions||{})])if(!ids.has(id))err(`перевод ${l}`,`лишний id "${id}", такого навыка или профессии нет`)}
warns.forEach(m=>console.log(m));errors.forEach(m=>console.error(m));
console.log(`\nНавыков: ${skills.length}, профессий: ${professions.length}, стран: ${countries.length}. Ошибок: ${errors.length}, предупреждений: ${warns.length}.`);
if(errors.length)process.exit(1);
if(!process.argv.includes('--check')){writeFileSync(new URL('site/data.js',root),'// Собрано из data/*.json командой node tools/build.mjs. Не редактируйте вручную.\nwindow.SKILL_DATA='+JSON.stringify({levels,skills,professions,countries,i18n:{ui,langs}})+';\n');console.log('Готово: site/data.js');}
