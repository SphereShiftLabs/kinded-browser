'use strict';
(()=>{
 if(window.top!==window||document.getElementById('kinded-lightbar-launcher'))return;
 const mount=()=>{
  if(!document.documentElement||document.getElementById('kinded-lightbar-launcher'))return;
  const host=document.createElement('div');host.id='kinded-lightbar-launcher';
  host.style.setProperty('all','initial','important');host.style.setProperty('position','fixed','important');host.style.setProperty('right','14px','important');host.style.setProperty('bottom','14px','important');host.style.setProperty('z-index','2147483646','important');
  const root=host.attachShadow({mode:'closed'}),b=document.createElement('button');b.type='button';b.textContent='✦';b.title='Open Kinded Lightbar';b.setAttribute('aria-label','Open Kinded Lightbar');
  const st=document.createElement('style');st.textContent='button{width:42px;height:42px;border-radius:50%;border:1px solid #d6b77b;background:#192131;color:#ffd58a;font:24px Georgia,serif;cursor:pointer;box-shadow:0 4px 16px #0005}button:focus-visible{outline:3px solid #ffd58a;outline-offset:3px}';
  b.addEventListener('click',async e=>{if(!e.isTrusted)return;try{const r=await chrome.runtime.sendMessage({type:'kinded-lightbar-open'});if(!r?.ok)throw Error(r?.error||'Unavailable');b.title='Open Kinded Lightbar'}catch{b.title='Use the Kinded toolbar icon to open Lightbar';b.setAttribute('aria-label',b.title)}});
  root.append(st,b);document.documentElement.append(host);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
