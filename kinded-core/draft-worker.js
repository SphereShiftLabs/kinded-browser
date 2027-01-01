'use strict';
globalThis.KindedDraft={async open(page,text,windowId){
 if(!['helper.html','submit.html'].includes(page))throw Error('Unsupported draft page');
 const key='kinded-draft-'+crypto.randomUUID(),max=page==='helper.html'?1200:400;
 const all=await chrome.storage.session.get(null),expired=Object.keys(all).filter(k=>k.startsWith('kinded-draft-')&&Date.now()-(all[k]?.at||0)>600000);if(expired.length)await chrome.storage.session.remove(expired);
 await chrome.storage.session.set({[key]:{page,text:String(text||'').slice(0,max),at:Date.now()}});
 const url=chrome.runtime.getURL(page)+'?draft='+encodeURIComponent(key);
 try{if(Number.isInteger(windowId)&&windowId>=0)await chrome.tabs.create({windowId,url});else await chrome.windows.create({url,type:'popup',width:520,height:640})}catch(e){await chrome.storage.session.remove(key);throw e}
}};