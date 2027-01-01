'use strict';
// This module handles signed release notices only. No remote code runs here.
(function(g) {
  const valid = v => typeof v === 'string' && /^\d{1,5}(\.\d{1,5}){2,3}$/.test(v);
  function compare(a,b) {
    const x=a.split('.').map(Number), y=b.split('.').map(Number);
    for(let i=0;i<4;++i) if((x[i]||0)!==(y[i]||0)) return (x[i]||0)-(y[i]||0);
    return 0;
  }
  async function verify(envelope,pin,current,engine,now=Date.now()) {
    const {notice,signature}=envelope;
    if(typeof notice!=='string'||notice.length>1024||typeof signature!=='string'||signature.length>1024)throw Error('Invalid notice');
    const key=await crypto.subtle.importKey('jwk',pin,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(key.algorithm.modulusLength<2048 || !(await crypto.subtle.verify(key.algorithm.name,key,
      Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),new TextEncoder().encode(notice))))throw Error('Signature failed');
    const r=JSON.parse(notice);
    if(r.product!=='Kinded-Windows-x64'||!valid(r.version)||!valid(r.chromium)||!valid(current)||!valid(engine)||
      !Number.isSafeInteger(r.expires)||r.expires<=now||!/^[0-9a-f]{64}$/.test(r.sha256)||
      compare(r.chromium,engine)<0||compare(r.version,current)<0)throw Error('Expired or incompatible release');
    return {version:r.version,chromium:r.chromium,sha256:r.sha256,expires:r.expires,available:compare(r.version,current)>0};
  }
  if(typeof module!=='undefined'){module.exports={verify};return;}
  const name='kinded-release-check', feed='https://github.com/DrJoeTruax/kinded-browser-downloads/releases/latest/download/Kinded-Windows.json';
  let active;
  async function check(){
    const state={at:Date.now(),status:'unavailable'};
    try{
      const pin=await (await fetch(chrome.runtime.getURL('release-key.json'))).json();
      if(!pin)state.status='test';
      else {
        const response=await fetch(feed,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
        if(!response.ok || !response.url.startsWith('https://'))throw Error('No feed');
        const raw=await response.text();if(raw.length>4096)throw Error('Notice too large');
        const engine=(await chrome.runtime.getPlatformInfo()).os==='win'?
          (await navigator.userAgentData.getHighEntropyValues(['fullVersionList'])).fullVersionList.find(b=>b.brand==='Chromium')?.version:null;
        const release=await verify(JSON.parse(raw),pin,chrome.runtime.getManifest().version,engine);
        Object.assign(state,release,{status:release.available?'available':'current'});
      }
    }catch{}
    await chrome.storage.local.set({kindedRelease:state});
    return state;
  }
  const run=()=> active ||= check().finally(()=>{active=null;});
  async function start(){
    chrome.alarms.create(name,{periodInMinutes:1440});
    const {kindedRelease:r}=await chrome.storage.local.get('kindedRelease');
    if(!r||Date.now()-r.at>86400000)await run();
  }
  chrome.alarms.onAlarm.addListener(a=>{if(a.name===name)run();});
  chrome.runtime.onInstalled.addListener(()=>{chrome.alarms.create(name,{periodInMinutes:1440});run();});
  chrome.runtime.onStartup.addListener(start);
  chrome.runtime.onMessage.addListener((m,s,reply)=>{
    if(m?.type!=='kinded-release-check'||s.id!==chrome.runtime.id||s.url?.split('#')[0]!==chrome.runtime.getURL('options.html'))return;
    run().then(reply,()=>reply(null));return true;
  });
})(globalThis);
