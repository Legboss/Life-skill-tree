// Сбор зарплат по стране с помощью локальной ИИ-модели.
//
//   node tools/update-salaries.mjs UA            собрать предложение для Украины
//   node tools/update-salaries.mjs --apply data/salary-proposals/UA-2026-12-21.json
//                                                перенести проверенное предложение в data/countries.json
//
// Модель: любой сервер с OpenAI-совместимым API на вашем компьютере (Ollama, LM Studio, llama.cpp).
//   LLM_URL   по умолчанию http://localhost:11434/v1/chat/completions (Ollama)
//   LLM_MODEL по умолчанию qwen2.5:14b
//
// Как это работает: скрипт скачивает страницы из data/salary-sources.json, отдаёт их текст модели
// и просит вытащить цифры вместе с точной цитатой. Цифра попадает в предложение, только если её
// цитата действительно есть на странице. Сразу в базу ничего не пишется: сначала файл-предложение,
// вы его смотрите глазами, потом --apply.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const root=new URL('..',import.meta.url),rd=f=>JSON.parse(readFileSync(new URL(f,root),'utf8'));
const LLM_URL=process.env.LLM_URL||'http://localhost:11434/v1/chat/completions',LLM_MODEL=process.env.LLM_MODEL||'qwen2.5:14b';
const args=process.argv.slice(2);

if(args[0]==='--apply'){
  const prop=JSON.parse(readFileSync(args[1],'utf8')),countries=rd('data/countries.json'),c=countries.find(x=>x.code===prop.country);
  if(!c){console.error('Нет страны '+prop.country+' в data/countries.json');process.exit(1)}
  if(prop.avgMonthly){c.avgMonthly=prop.avgMonthly.value;c.source=prop.avgMonthly.source}
  c.salaries={...(c.salaries||{}),...Object.fromEntries(Object.entries(prop.salaries||{}).map(([k,v])=>[k,v.value]))};
  writeFileSync(new URL('data/countries.json',root),JSON.stringify(countries,null,2)+'\n');
  console.log(`Готово: ${prop.country}, обновлено зарплат: ${Object.keys(prop.salaries||{}).length}. Запустите node tools/build.mjs`);process.exit(0);
}

const code=(args[0]||'').toUpperCase(),sources=rd('data/salary-sources.json')[code];
if(!sources?.length){console.error('Укажите страну, для которой есть источники в data/salary-sources.json, например: node tools/update-salaries.mjs UA');process.exit(1)}
const country=rd('data/countries.json').find(x=>x.code===code),profs=rd('data/professions.json');
const strip=h=>h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const norm=t=>t.toLowerCase().replace(/\s+/g,' ').replace(/[\u00a0\u202f]/g,' ');

async function ask(text,url){
  const prompt=`Ниже текст страницы ${url}. Найди в нём среднюю месячную зарплату по стране (брутто, в ${country.currency}) и, если есть, зарплаты по профессиям из списка.
Верни ТОЛЬКО JSON вида {"avgMonthly":{"value":число,"quote":"точная цитата со страницы"},"salaries":{"ID_профессии":{"value":число,"quote":"точная цитата"}}}.
Правила: бери только числа, которые прямо написаны в тексте; quote копируй дословно, 5–25 слов; годовые суммы дели на 12; если чего-то нет, просто не включай. Ничего не выдумывай.
Профессии: ${profs.map(p=>p.id+'='+p.name).join('; ')}

ТЕКСТ:
${text.slice(0,15000)}`;
  const r=await fetch(LLM_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({model:LLM_MODEL,temperature:0,messages:[{role:'user',content:prompt}]})});
  if(!r.ok)throw new Error('Модель ответила '+r.status+'. Запущен ли Ollama / LM Studio? LLM_URL='+LLM_URL);
  const j=await r.json(),out=j.choices?.[0]?.message?.content||'';const m=out.match(/\{[\s\S]*\}/);return m?JSON.parse(m[0]):{};
}

const result={country:code,collected:new Date().toISOString().slice(0,10),model:LLM_MODEL,avgMonthly:null,salaries:{},rejected:[]};
for(const url of sources){
  process.stdout.write('Читаю '+url+' ... ');
  let text;try{text=strip(await (await fetch(url)).text())}catch(e){console.log('не открылась: '+e.message);continue}
  let ans;try{ans=await ask(text,url)}catch(e){console.log(e.message);process.exit(1)}
  const page=norm(text),ok=q=>q&&page.includes(norm(q));
  const take=(key,v,put)=>{if(!(v?.value>0))return;if(ok(v.quote))put({value:Math.round(v.value),source:url,quote:v.quote});else result.rejected.push({key,url,...v,why:'цитаты нет на странице'})};
  take('avgMonthly',ans.avgMonthly,x=>{if(!result.avgMonthly)result.avgMonthly=x});
  for(const[id,v]of Object.entries(ans.salaries||{})){if(!profs.some(p=>p.id===id)){result.rejected.push({key:id,url,why:'неизвестная профессия'});continue}take(id,v,x=>{result.salaries[id]??=x})}
  console.log('ок');
}
mkdirSync(new URL('data/salary-proposals/',root),{recursive:true});
const f=`data/salary-proposals/${code}-${result.collected}.json`;writeFileSync(new URL(f,root),JSON.stringify(result,null,2)+'\n');
console.log(`\nПредложение: ${f}\nСредняя: ${result.avgMonthly?result.avgMonthly.value+' '+country.currency:'не найдена'}, профессий с цифрами: ${Object.keys(result.salaries).length}, отброшено: ${result.rejected.length}.\nПроверьте файл и примените: node tools/update-salaries.mjs --apply ${f}`);
