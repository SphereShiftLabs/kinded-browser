'use strict';
const $=id=>document.getElementById(id),node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let engine,settings={enabled:false,decisions:{}},selected=new Set();
const common=rule=>!rule.abstain&&rule.tier==='expletive'&&(rule.id.startsWith('r4-safe-')||!['fucking','fuckin','fucken','fuckn','damn','damned','goddamn','goddam','goddamned','lmfao','wtf','ffs','omfg'].includes(rule.expression));
function render(){
 const query=$('search').value.trim().toLowerCase();$('rules').replaceChildren();
 for(const rule of engine.catalog.rules.filter(r=>!r.abstain&&(!query||(r.expression+' '+r.replacement).includes(query)))){
  const article=node('article'),label=node('label'),check=node('input');check.type='checkbox';check.checked=selected.has(rule.id);check.dataset.ruleId=rule.id;
  check.addEventListener('change',()=>{check.checked?selected.add(rule.id):selected.delete(rule.id);summary();});
  label.append(check,document.createTextNode(' '+rule.expression+' → '+rule.replacement));article.append(label,node('p',rule.rationale),node('p',rule.risk));
  const detail=node('details');detail.append(node('summary','Scope and examples'));for(const ex of rule.examples.slice(0,2))detail.append(node('p',ex.text+' → '+ex.candidate));
  for(const text of rule.exclusions)detail.append(node('small',text));article.append(detail);$('rules').append(article);
 }summary();
}
function summary(){$('count').textContent=selected.size+' substitutions selected';$('activate').disabled=!selected.size;}
async function save(enabled){
 const decisions={};for(const r of engine.catalog.rules)if(selected.has(r.id)&&!r.abstain)decisions[r.id]={status:'approved',fingerprint:r.fingerprint};
 settings={enabled,decisions,catalogFingerprint:engine.catalogFingerprint,at:new Date().toISOString()};await chrome.storage.local.set({kinderBeta:settings});
 $('status').textContent=enabled?'Kinded legacy rules are on for supported Reddit comments. Refresh that tab once.':'Kinded legacy rules are paused. Your selections are kept.';
}
let mineBusy=false;
const mineList=async()=>(await chrome.storage.local.get(KinderMine.KEY))[KinderMine.KEY]||[];
async function mineSave(list){mineBusy=true;await chrome.storage.local.set({[KinderMine.KEY]:list});mineBusy=false;}
async function renderMine(){
 const list=await mineList(),box=$('mine-list');box.replaceChildren();
 if(!list.length){box.append(node('p','Nothing added yet.'));return;}
 const built=await KinderMine.engine(KinderBetaCatalog,list);
 list.forEach((entry,i)=>{
  const article=node('article'),usable=KinderMine.clean(entry.phrase),input=node('input'),label=node('label'),check=node('input'),remove=node('button','Remove'),note=node('small');
  article.dataset.minePhrase=entry.phrase;article.append(node('strong',entry.phrase));
  input.type='text';input.placeholder='Kinded wording (1 to 4 plain words)';input.value=entry.replacement||'';input.maxLength=60;
  check.type='checkbox';check.checked=!!entry.use;label.append(check,document.createTextNode(' Use on my screen'));remove.className='secondary';
  const rule=KinderMine.rule(entry);
  note.textContent=!usable?'This older rule engine only uses phrases of 1 to 4 plain words. This one is kept for sharing later.':entry.use&&!rule?'Type a kinder wording of 1 to 4 plain words, different from the phrase.':rule&&!built.usedIds.includes(rule.id)?'The old rule engine could not use this one. It is kept in your list.':rule?'In use on supported Reddit layouts while the old rules are on.':'';
  const update=async()=>{const now=await mineList(),at=now.findIndex(e=>e.phrase===entry.phrase);if(at<0)return;now[at]={...now[at],replacement:input.value.trim(),use:check.checked};await mineSave(now);renderMine();};
  input.addEventListener('change',update);check.addEventListener('change',update);check.disabled=!usable;
  remove.addEventListener('click',async()=>{await mineSave((await mineList()).filter(e=>e.phrase!==entry.phrase));renderMine();});
  article.append(document.createTextNode(' → '),input,label,remove,note);box.append(article);
 });
}
(async()=>{
 engine=await KinderTrial.createEngine(KinderBetaCatalog);const data=await chrome.storage.local.get('kinderBeta');settings=data.kinderBeta||settings;
 for(const r of engine.catalog.rules)if(settings.decisions?.[r.id]?.fingerprint===r.fingerprint)selected.add(r.id);
 render();$('status').textContent=settings.enabled?'Kinded legacy rules are on.':'Choose your legacy Reddit rules, then turn them on.';
 $('search').addEventListener('input',render);
 $('common').addEventListener('click',()=>{selected=new Set(engine.catalog.rules.filter(common).map(r=>r.id));render();});
 $('clear').addEventListener('click',()=>{selected.clear();render();});
 $('activate').addEventListener('click',()=>save(true));$('pause').addEventListener('click',()=>save(false));
 await renderMine();chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c[KinderMine.KEY]&&!mineBusy)renderMine();});
 $('mine-export').addEventListener('click',async()=>{const list=await mineList(),a=node('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({kinderPhrases:list.map(({phrase,replacement})=>({phrase,replacement}))},null,1)],{type:'application/json'}));a.download='kinded-my-phrases.json';a.click();});
 document.documentElement.dataset.ready='true';
})().catch(e=>{$('status').textContent='Kinded legacy rules could not start. '+e.message;});
