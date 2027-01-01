'use strict';
globalThis.KindedDraft={async read(legacy,max){
 const p=new URLSearchParams(location.search),key=p.get('draft');if(!key)return String(p.get(legacy)||'').slice(0,max);
 if(!/^kinded-draft-[0-9a-f-]{36}$/.test(key))return '';
 const d=(await chrome.storage.session.get(key))[key];await chrome.storage.session.remove(key);
 if(d?.page!==location.pathname.slice(1)||Date.now()-d.at>600000)return '';return String(d.text||'').slice(0,max)
}};