'use strict';
(()=>{
 const $=id=>document.getElementById(id),dlg=$('welcome'),key='kindedJourneyV1',draftKey='kindedJourneyDraftV1';
 const versionLabel=document.getElementById("kinded-version");
 if(versionLabel)versionLabel.textContent="Version "+chrome.runtime.getManifest().version;
 const replay=new URLSearchParams(location.search).get('replay')==='1';
 const err=$('journey-error');let ready=false,busy=false,completed=false;
 function error(s){err.hidden=false;err.textContent=s}
 function clear(){err.hidden=true;err.textContent=''}
 if(!dlg.open)dlg.showModal();
 $('welcome-lightbar').addEventListener('click',async()=>{
  try{const r=await chrome.runtime.sendMessage({type:'kinded-lightbar-open'});if(!r?.ok)throw Error(r?.error||'Unavailable');$('welcome-lightbar').textContent='Lightbar open'}
  catch{error('Use Alt+Shift+L or the Kinded toolbar button to open the Lightbar.')}
 });
 const canvas=$('ob-world');
 function graphics(){const failed=canvas.dataset.engine==='none';$('graphics-status').hidden=!failed;canvas.hidden=failed}
 const observer=new MutationObserver(graphics);observer.observe(canvas,{attributes:true,attributeFilter:['data-engine']});graphics();
 const timeout=setTimeout(()=>{if(!canvas.dataset.engine){canvas.dataset.engine='none';graphics()}},12000);
 addEventListener('pagehide',()=>{clearTimeout(timeout);observer.disconnect()},{once:true});
 dlg.addEventListener('cancel',e=>{e.preventDefault();$('journey-exit').focus()});
 async function persistDraft(){
  if(!ready||replay||completed)return true;
  try{await chrome.storage.local.set({[draftKey]:{schema:1,...window.KindedJourney.snapshot()}});return true}
  catch{error('Your tour progress could not be saved. You can retry or continue.');return false}
 }
 dlg.addEventListener('kinded:journey-stage',persistDraft);
 $('welcome-name').addEventListener('change',persistDraft);
 async function load(){
  try{
   const data=await chrome.storage.local.get([key,draftKey]);completed=data[key]?.completed===true;
   if(!replay&&!completed&&data[draftKey]?.schema===1)window.KindedJourney.restore(data[draftKey]);
  }catch{error('Saved progress could not be loaded. The tour can still be completed.')}
  finally{ready=true}
 }
 load();
 $('retry-graphics').addEventListener('click',async()=>{if(await persistDraft())location.reload()});
 $('journey-exit').addEventListener('click',async()=>{
  if(!await persistDraft())return;
  try{await chrome.storage.local.set({kindedIntroSeen:1});location.replace(chrome.runtime.getURL('newtab.html'))}
  catch{error('Could not save your choice. Please retry Exit tour.')}
 });
 $('welcome-form').addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;clear();
  const age=$('age').value;
  if(!['under18','adult'].includes(age)){error('Choose your age group to continue.');return}
  if(age==='under18'){error('This preview is not approved for under-18 browsing. Please close this tour and ask a parent or guardian.');return}
  if(dlg.dataset.stage!=='go'){error('Complete the remaining stages before finishing.');return}
  busy=true;const b=dlg.querySelector('.ob-go');b.disabled=true;
  try{
   const existing=(await chrome.storage.local.get(key))[key];
   if(!existing?.completed){await chrome.storage.local.set({[key]:{schema:1,completed:true,age:'adult',name:$('welcome-name').value.trim().slice(0,40)},kindedIntroSeen:1});completed=true;await chrome.storage.local.remove(draftKey)}
   else await chrome.storage.local.set({kindedIntroSeen:1});
   location.replace(chrome.runtime.getURL('newtab.html'));
  }catch{error('Your preferences could not be saved. Please try again.');b.disabled=false;busy=false}
 });
})();
