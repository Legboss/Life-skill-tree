// Перевіряє дані в теці data/ і збирає site/data.js
// Запуск: node tools/build.mjs        (лише перевірка: node tools/build.mjs --check)
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const root=new URL('..',import.meta.url);
const read=f=>JSON.parse(readFileSync(new URL('data/'+f,root),'utf8'));
const levels=read('levels.json'),skills=read('skills.json'),professions=read('professions.json'),countries=read('countries.json');

const i18nDir=new URL('data/i18n/',root),ui=read('i18n/ui.json'),langs={};
for(const f of readdirSync(i18nDir))if(/^[a-z]{2}\.json$/.test(f)&&f!=='ui.json')langs[f.slice(0,2)]=read('i18n/'+f);
const errors=[],warns=[],ids=new Map(),MAXL=levels.length-1,ID=/^[A-Za-z][A-Za-z0-9_]*$/;
const err=(where,msg)=>errors.push(`✗ ${where}: ${msg}`),warn=(where,msg)=>warns.push(`! ${where}: ${msg}`);
for(const[kind,list]of[['навичка',skills],['професія',professions]])for(const x of list){
  const w=`${kind} "${x.id}"`;
  if(!x.id||!ID.test(x.id))err(w,'id має бути латиницею без пробілів, наприклад "stageFencing"');
  if(ids.has(x.id))err(w,'такий id уже є');ids.set(x.id,{kind,x});
  if(!x.name)err(w,'немає поля name (назва)');
  if(!Array.isArray(x.requires))err(w,'requires має бути списком id, наприклад ["acting"]');
}
for(const s of skills){const w=`навичка "${s.id}"`;
  if(!Number.isInteger(s.level)||s.level<0||s.level>MAXL)err(w,`level має бути числом від 0 до ${MAXL} (див. data/levels.json)`);
  if(!s.learn)err(w,'немає поля learn: коротко, що саме вчити');
  if(s.years!==undefined&&!(typeof s.years==='number'&&s.years>=0))err(w,'years має бути числом років');}
for(const p of professions){const w=`професія "${p.id}"`;
  if(!p.id.startsWith('P_'))err(w,'id професії починається з P_, наприклад "P_actor"');
  if(!(typeof p.payFactor==='number'&&p.payFactor>0))err(w,'payFactor: число, у скільки разів зарплата вища за середню по країні (1 = середня)');
  if(p.anyOf!==undefined){if(!Array.isArray(p.anyOf)||p.anyOf.length<2)err(w,'anyOf має бути списком щонайменше з двох id: достатньо одного з них');else for(const r of p.anyOf)if(!ids.has(r))err(w,`в anyOf є "${r}", але такої навички чи професії немає`);else if(r===p.id)err(w,'anyOf не може містити саму професію')}
  if(p.expYears!==undefined&&!(typeof p.expYears==='number'&&p.expYears>=0))err(w,'expYears має бути числом років');
  if(p.sector!==undefined&&!['it','medicine','security','business','service','transport','creative','law','engineering','build','science','agro','education'].includes(p.sector))err(w,'sector: одна з it, medicine, security, business, service, transport, creative, law, engineering, build, science, agro, education');
  if(p.payLike&&ids.get(p.payLike)?.kind!=='професія')err(w,`payLike посилається на невідому професію "${p.payLike}"`);}
for(const[id,{kind,x}]of ids)for(const r of x.requires||[]){const t=ids.get(r);
  if(!t){err(`${kind} "${id}"`,`у requires є "${r}", але такої навички чи професії немає`);continue}
  if(kind==='навичка'&&t.kind==='професія')err(`навичка "${id}"`,`навичка не може вимагати професію "${r}"`);
  if(kind==='навичка'&&t.kind==='навичка'&&t.x.level>x.level)err(`навичка "${id}"`,`рівень ${x.level} нижчий, ніж у потрібного "${r}" (${t.x.level}); шлях має йти від центру назовні`);}
// цикли
const state={};const dfs=(id,path)=>{if(state[id]===2)return;if(state[id]===1){err('цикл',[...path,id].join(' → '));return}state[id]=1;for(const r of [...(ids.get(id)?.x.requires||[]),...(ids.get(id)?.x.anyOf||[])])if(ids.has(r))dfs(r,[...path,id]);state[id]=2};
for(const id of ids.keys())dfs(id,[]);
// зайві зв'язки (попередження)
const anc={};const A=id=>anc[id]??=(()=>{const s=new Set();for(const r of ids.get(id)?.x.requires||[])if(ids.has(r)){s.add(r);A(r).forEach(v=>s.add(v))}return s})();
if(!errors.length)for(const[id,{x}]of ids)for(const r of x.requires)if(x.requires.some(o=>o!==r&&A(o).has(r)))warn(id,`зв'язок із "${r}" зайвий: він і так випливає з інших вимог`);
const used=new Set([...ids.values()].flatMap(({x})=>[...x.requires,...(x.anyOf||[])]));
for(const s of skills)if(!used.has(s.id))warn(`навичка "${s.id}"`,'нікуди не веде');
for(const c of countries){const w=`країна "${c.code}"`;if(!c.name||!c.currency||!(c.avgMonthly>0)||!(c.perEuro>0))err(w,'потрібні name, currency, avgMonthly і perEuro');
  for(const k of Object.keys(c.payFactors||{}))if(ids.get(k)?.kind!=='професія')err(w,`payFactors: невідома професія "${k}"`);
  for(const[k,v]of Object.entries(c.salaries||{})){if(ids.get(k)?.kind!=='професія')err(w,`salaries: невідома професія "${k}"`);if(!(v>0))err(w,`salaries.${k}: потрібна зарплата числом на місяць`)}}
for(const[l,t]of Object.entries(langs)){const miss=[...skills.filter(x=>!t.skills?.[x.id]).map(x=>x.id),...professions.filter(x=>!t.professions?.[x.id]).map(x=>x.id)];if(miss.length)warn(`переклад ${l}`,`немає перекладу для ${miss.length}: ${miss.slice(0,8).join(', ')}${miss.length>8?'…':''}`);
 for(const id of [...Object.keys(t.skills||{}),...Object.keys(t.professions||{})])if(!ids.has(id))err(`переклад ${l}`,`зайвий id "${id}", такої навички чи професії немає`)}
warns.forEach(m=>console.log(m));errors.forEach(m=>console.error(m));
console.log(`\nНавичок: ${skills.length}, професій: ${professions.length}, країн: ${countries.length}. Помилок: ${errors.length}, попереджень: ${warns.length}.`);
if(errors.length)process.exit(1);
if(!process.argv.includes('--check')){writeFileSync(new URL('site/data.js',root),'// Зібрано з data/*.json командою node tools/build.mjs. Не редагуйте вручну.\nwindow.SKILL_DATA='+JSON.stringify({levels,skills,professions,countries,i18n:{ui,langs}})+';\n');console.log('Готово: site/data.js');}
