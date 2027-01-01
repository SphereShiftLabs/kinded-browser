'use strict';
(()=>{
 const p=document.getElementById('kid-policy-status'),list=document.getElementById('kid-approved-hosts');
 async function draw(){try{const r=await chrome.runtime.sendMessage({type:'kinded-kid',op:'status'});if(!r?.ok)throw Error(r?.error);const s=r.value;p.textContent=s.active?(s.valid?'Administrator-managed policy detected.':'Managed policy missing or invalid; protection is restricted.'):'No managed Kid Mode policy detected. This adult preview is not approved for child use.';list.replaceChildren(...s.hosts.map(h=>{const li=document.createElement('li');li.textContent=h;return li}))}catch{p.textContent='Cannot verify managed policy. Ask a parent before browsing.'}}
 draw();chrome.storage.onChanged.addListener((c,a)=>{if(a==='managed')draw()});
})();
