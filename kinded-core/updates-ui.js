'use strict';
(async()=>{
  const settings=document.querySelector('#kinded');
  const note=document.createElement('section'),heading=document.createElement('h2'),status=document.createElement('p');
  note.id='updates'; status.setAttribute('role','status');
  heading.textContent='Kinded '+chrome.runtime.getManifest().version+' for Windows';
  const check=document.createElement('button'),link=document.createElement('a');
  check.textContent='Check for updates';check.className='secondary';
  link.textContent='Review the Windows release';
  const releases='https://github.com/SphereShiftLabs/kinded-browser/releases';
  link.target='_blank';link.rel='noopener noreferrer';
  note.append(heading,status,link);
  if(settings){note.append(check);settings.before(note);}
  else document.querySelector('#settings')?.before(note);
  function paint(r){
    const available=r?.status==='available'&&r.expires>Date.now();
    note.hidden=!settings&&!available;
    link.hidden=!available;
    link.href=available ? releases+'/tag/v'+encodeURIComponent(r.version) : releases;
    status.textContent=available?'Kinded '+r.version+' is available with Chromium '+r.chromium+'. Close Kinded before installing.' :
      r?.status==='test'?'Local test build. Automatic update checks are off. Install new builds manually.':
      r?.status==='current'&&r.expires>Date.now()?'Up to date as of '+new Date(r.at).toLocaleString()+'.':
      'Kinded could not verify the latest release. Try again later.';
    check.hidden=r?.status==='test';
    note.querySelector('small')?.remove();
    if(available&&settings){const hash=document.createElement('small');hash.style.cssText='display:block;overflow-wrap:anywhere;margin:8px 0';hash.textContent='Installer SHA-256  '+r.sha256;note.append(hash);}
  }
  check.onclick=async()=>{
    check.disabled=true;status.textContent='Checking for a signed release…';
    try{paint(await chrome.runtime.sendMessage({type:'kinded-release-check'}));}catch{paint(null);}finally{check.disabled=false;}
  };
  chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c.kindedRelease)paint(c.kindedRelease.newValue);});
  paint((await chrome.storage.local.get('kindedRelease')).kindedRelease);
})();
