'use strict';
// Serialized, narrowly scoped preference broker. Existing Kinded engine keeps its protected storage key.
(()=>{
 const allowed=new Set(['sidecar.html','newtab.html','popup.html','options.html']);
 const ids=new Set(['search','engines','youtube','dashboard','live','mine','bookmarks','tour','workspaces','whereWasI','sleepTabs','kinded','peek','heat','quiet','brake','weight','sayKinder','makeKinder','coolOff','clean','adblock','scamGuard','kidWalls','vpn','kindCard','reader','translate','space','messages','rooms']);
 let serial=Promise.resolve();const run=fn=>{const p=serial.then(fn);serial=p.catch(()=>{});return p};
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const cats=['porn','gambling','alcohol','tobacco','drugs'];
 const cleanView=p=>Object.fromEntries(cats.map(k=>[k,p?.clean?.[k]!==false]));
 const only=(o,keys)=>obj(o)&&Object.keys(o).every(k=>keys.includes(k));
 function validate(p){
  if(!only(p,['on','peek','lightbar','tools']))throw Error('Unsupported preference patch');
  for(const k of ['on','peek'])if(own(p,k)&&typeof p[k]!=='boolean')throw Error('Invalid switch');
  if(own(p,'tools')&&(!only(p.tools,['sleepTabs','quiet','brake','brakeMinutes','coolOff','adblock','scamGuard'])||Object.entries(p.tools).some(([k,v])=>k==='brakeMinutes'?(!Number.isInteger(v)||v<1||v>120):typeof v!=='boolean')))throw Error('Invalid tools patch');
  if(own(p,'lightbar')){const l=p.lightbar;if(!only(l,['open','defaults'])||(own(l,'open')&&typeof l.open!=='boolean'))throw Error('Invalid Lightbar patch');
   if(own(l,'defaults')&&(!obj(l.defaults)||Object.keys(l.defaults).some(k=>!ids.has(k)||typeof l.defaults[k]!=='boolean')))throw Error('Invalid default item')}
  return p
 }
 function view(d){const p=obj(d.prefs)?d.prefs:{},k=obj(d.kinded)?d.kinded:{};const defaults={};for(const id of ids)if(typeof p.lightbar?.defaults?.[id]==='boolean')defaults[id]=p.lightbar.defaults[id];return {on:k.on!==false,peek:k.peek===true,tools:{sleepTabs:p.tools?.sleepTabs!==false,quiet:p.tools?.quiet===true,coolOff:p.tools?.coolOff!==false,adblock:p.tools?.adblock!==false,scamGuard:p.tools?.scamGuard!==false,brake:p.tools?.brake===true,brakeMinutes:Number.isInteger(p.tools?.brakeMinutes)&&p.tools.brakeMinutes>=1&&p.tools.brakeMinutes<=120?p.tools.brakeMinutes:20},clean:cleanView(p),lightbar:{open:p.lightbar?.open===true,defaults}}}
 async function managedView(v){const k=await KindedKid.read();if(!k.active)return v;return {...v,kid:k,tools:{...v.tools,adblock:true,scamGuard:true},clean:Object.fromEntries(cats.map(c=>[c,true]))}}
 async function get(){return managedView(view(await chrome.storage.local.get(['prefs','kinded'])))}
 async function update(patch,toggle){
  const d=await chrome.storage.local.get(['prefs','kinded']),old=view(d),p=validate(patch||{});
  const kid=await KindedKid.read();if(kid.active&&(p.tools?.adblock===false||p.tools?.scamGuard===false))throw Error('Administrator-managed protection cannot be disabled here');
  if(toggle){if(!['on','peek'].includes(toggle))throw Error('Unknown switch');p[toggle]=!old[toggle]}
  const next={...old,...p,tools:{...old.tools,...p.tools},lightbar:{...old.lightbar,...p.lightbar,defaults:{...old.lightbar.defaults,...p.lightbar?.defaults}}};
  const prefs={...(obj(d.prefs)?d.prefs:{}),on:next.on,peek:next.peek,tools:{...d.prefs?.tools,...next.tools},lightbar:{...d.prefs?.lightbar,...next.lightbar}};
  const kinded={...(obj(d.kinded)?d.kinded:{}),on:next.on,peek:next.peek};
  const changes={prefs};if(!obj(d.kinded)||d.kinded.on!==kinded.on||d.kinded.peek!==kinded.peek)changes.kinded=kinded;
  if(!kid.active&&old.tools.adblock!==next.tools.adblock&&globalThis.KindedShield)await KindedShield.setAds(next.tools.adblock);if(!kid.active&&old.tools.scamGuard!==next.tools.scamGuard&&globalThis.KindedThreat)await KindedThreat.setThreats(next.tools.scamGuard);await chrome.storage.local.set(changes);return managedView(next)
 }
 const patch=p=>run(()=>update(p)),toggle=k=>run(()=>update({},k));
 function authorized(s){if(s.id!==chrome.runtime.id||s.tab?.incognito)return false;try{const u=new URL(s.url);return u.protocol==='chrome-extension:'&&u.hostname===chrome.runtime.id&&allowed.has(u.pathname.slice(1))}catch{return false}}
 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-prefs')return;if(!authorized(s)){reply({ok:false,error:'Unauthorized preference surface'});return}
  let call;switch(m.op){case 'read':call=run(get);break;case 'patch':call=patch(m.patch);break;case 'toggle':call=toggle(m.key);break;default:reply({ok:false,error:'Unknown preference operation'});return}
  call.then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true
 });
 // A legacy direct writer (including migration/testing) remains compatible. Never rewrite core data on a mirror-only update.
 chrome.storage.onChanged.addListener((c,a)=>{if(a!=='local'||!c.kinded)return;run(async()=>{const d=await chrome.storage.local.get(['prefs','kinded']),v=view(d);if(d.prefs?.on!==v.on||d.prefs?.peek!==v.peek)await chrome.storage.local.set({prefs:{...d.prefs,on:v.on,peek:v.peek}})}).catch(()=>{})});
 chrome.runtime.onInstalled.addListener(details=>{
  if(details.reason!=='install'){patch({}).catch(()=>{});return}
  chrome.storage.local.get('kindedLightbarSetupInitialized').then(d=>{
   if(d.kindedLightbarSetupInitialized)return patch({});
   return chrome.storage.local.set({kindedLightbarSetupInitialized:true}).then(()=>patch({lightbar:{open:true}}));
  }).catch(()=>{});
 });
 chrome.runtime.onStartup.addListener(()=>patch({}).catch(()=>{}));
 globalThis.KindedPrefs={protection:op=>run(async()=>KindedProtection[op](await get())),patch,toggle,get:()=>run(get),validate,authorized,setClean:(cat,on)=>run(async()=>{if((await KindedKid.read()).active)throw Error('Administrator-managed Clean web cannot be changed here');if(!cats.includes(cat)||typeof on!=='boolean')throw Error('Invalid category');const d=await chrome.storage.local.get('prefs'),old=cleanView(d.prefs),next={...old,[cat]:on};await KindedClean.setRules(next);await chrome.storage.local.set({prefs:{...d.prefs,clean:next}});return next})};
})();
