'use strict';
const $=s=>document.querySelector(s);
const storage=chrome.storage.local;
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
async function render(){
 const {kindedStats:s={},cleanupTasks:tasks=[]}=await storage.get(['kindedStats','cleanupTasks']);
 const sites=Object.entries(s.sites||{}).sort((a,b)=>b[1]-a[1]);
 let week=0;
 for(let i=0;i<7;i++)week+=s.days?.[new Date(Date.now()-86400000*i).toISOString().slice(0,10)]||0;
 $('#week').textContent=week.toLocaleString();
 $('#total').textContent=(s.total||0).toLocaleString();
 $('#sites').textContent=sites.length.toLocaleString();
 $('ol').replaceChildren();
 for(const [site,n] of sites.slice(0,6)){
  const row=node('li',site);row.append(node('b',n.toLocaleString()));$('ol').append(row);
 }
 if(!sites.length)$('ol').append(node('li','Sites appear here when Kinded softens a phrase as you browse.'));
 const done=tasks.filter(t=>t.done).length;
 $('#progress').textContent=tasks.length?(tasks.length-done)+' open · '+done+' completed':'Add a task, like reviewing a phrase on a site you visit.';
 $('#tasks').replaceChildren();
 for(const task of tasks){
  const row=node('li',''),label=node('label',''),box=document.createElement('input'),remove=node('button','Remove');
  box.type='checkbox';box.checked=task.done;
  box.onchange=()=>update(list=>list.map(t=>t.id===task.id?{...t,done:box.checked}:t));
  remove.setAttribute('aria-label','Remove '+task.title);
  remove.onclick=()=>update(list=>list.filter(t=>t.id!==task.id));
  label.append(box,node('span',task.title));row.append(label,remove);$('#tasks').append(row);
 }
 document.body.dataset.ready='true';
}
async function update(fn){
 try{
  await navigator.locks.request('cleanupTasks',async()=>{
   const {cleanupTasks=[]}=await storage.get('cleanupTasks');
   await storage.set({cleanupTasks:fn(cleanupTasks)});
  });
  $('#error').textContent='';return true;
 }catch{ $('#error').textContent='Could not save this change. Please try again.';await render();return false }
}
$('form').onsubmit=async e=>{
 e.preventDefault();const input=$('form input'),title=input.value.trim();
 if(title&&await update(list=>[{id:crypto.randomUUID(),title,done:false},...list]))input.value='';
};
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&(changes.cleanupTasks||changes.kindedStats))render()});
render();
