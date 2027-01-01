'use strict';
const $=id=>document.getElementById(id);
const intro=$('first-vision');
function openIntro(){if(!intro.open)intro.showModal();}
async function finishIntro(){
  try { await chrome.storage.local.set({kindedIntroSeen:1}); $('intro-error').hidden=true; if(intro.open)intro.close(); return true; }
  catch { $('intro-error').textContent='Could not save your preference. Please try again.'; $('intro-error').hidden=false; return false; }
}
$('dismiss').addEventListener('click',finishIntro);
$('continue').addEventListener('click',finishIntro);
$('enter-max').addEventListener('click',async()=>{
  if(await finishIntro())chrome.tabs.create({url:'https://sphereshiftlabs.com/kinded/founders/'});
});
$('vision-button').addEventListener('click',openIntro);
$('search-form').addEventListener('submit',event=>{
  event.preventDefault();
  const input=$('search').value.trim();
  if(!input)return;
  let target;
  if(/^https?:\/\//i.test(input))target=input;
  else if(/^(localhost|[\w.-]+\.[a-z\d-]{2,})(:\d+)?([/?#]|$)/i.test(input))target='https://'+input;
  else target='https://sphereshiftlabs.com/start/?q='+encodeURIComponent(input);
  location.assign(target);
});
$('settings').addEventListener('click',event=>{event.preventDefault();chrome.runtime.openOptionsPage();});
$('extensions').addEventListener('click',event=>{event.preventDefault();chrome.tabs.create({url:'chrome://extensions'});});
chrome.storage.local.get('kindedIntroSeen').then(data=>{
  // The first-run solar tour replaces the automatic mission dialog.
}).catch(()=>openIntro());

const swapToggle=$('swaps-toggle');
async function refreshSwapToggle(){
  const d=await chrome.storage.local.get('kinded');
  const on=d.kinded?.on!==false;
  swapToggle.setAttribute('aria-pressed',String(on));
  swapToggle.textContent='Community swaps: '+(on?'On':'Paused');
}
swapToggle.addEventListener('click',async()=>{
  swapToggle.disabled=true;
  try{
    const r=await chrome.runtime.sendMessage({type:'kinded-prefs',op:'toggle',key:'on'});if(!r?.ok)throw Error(r?.error||'Could not save Kinded state.');
    await refreshSwapToggle();
  }catch(e){document.getElementById('home-status').textContent=e.message;}finally{swapToggle.disabled=false;}
});
$('lightbar-options').addEventListener('click',()=>chrome.runtime.openOptionsPage());
$('lightbar-extensions').addEventListener('click',()=>chrome.tabs.create({url:'chrome://extensions'}));
refreshSwapToggle().catch(e=>console.warn('Unable to read Kinded toggle:',e));

$('import-browser').addEventListener('click',()=>chrome.tabs.create({url:chrome.runtime.getURL('import.html')}));

async function journeyUrl(){return chrome.runtime.getURL('onboard.html?replay=1')}
$('start-journey').addEventListener('click',async()=>{try{const lightbar=await chrome.runtime.sendMessage({type:'kinded-lightbar-open'}).catch(()=>null);if(!lightbar?.ok){$('intro-error').hidden=false;$('intro-error').textContent='The tour will open. To show the Lightbar, use its toolbar button or press Alt+Shift+L.'}await chrome.tabs.create({url:await journeyUrl()})}catch{$('intro-error').hidden=false;$('intro-error').textContent='Could not open the tour. Please retry.'}});
$('journey-replay').addEventListener('click',async e=>{e.preventDefault();try{location.assign(await journeyUrl())}catch{location.assign(chrome.runtime.getURL('onboard.html?replay=1'))}});

chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c.kinded)refreshSwapToggle().catch(()=>{});});
