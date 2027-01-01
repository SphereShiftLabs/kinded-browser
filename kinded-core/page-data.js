'use strict';
// Multiple manifest entries can match the same frame.
(() => {
  if(globalThis.KindedPageData)return;
  const callbacks=new Set();
  const get=async key=>{
    const keys=Array.isArray(key)?key:[key];
    const data=await chrome.runtime.sendMessage({type:'kinded-page-data',keys});
    if(!data)throw Error('Page settings unavailable');
    return data;
  };
  globalThis.KindedPageData={get,onChange:f=>callbacks.add(f),
    hideOrbit:hidden=>chrome.runtime.sendMessage({type:'kinded-page-data',hidden})};
  chrome.storage.onChanged.addListener((c,a)=>{
    if(a==='managed')for(const f of callbacks)f(c,a);
  });
  let queue=Promise.resolve();
  chrome.runtime.onMessage.addListener((m,s)=>{
    if(m?.type!=='kinded-page-changed' || s.id!==chrome.runtime.id || s.tab || !Array.isArray(m.keys))return;
    queue=queue.then(async()=>{
      const reload=m.keys.filter(k=>['kinded','prefs','kindedList'].includes(k));
      const data=reload.length?await get(reload):{};
      const changes=Object.fromEntries(m.keys.map(k=>[k,{newValue:data[k]}]));
      for(const f of callbacks)f(changes,'local');
    }).catch(()=>{});
  });
})();
