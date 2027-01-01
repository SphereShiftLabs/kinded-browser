'use strict';
// Reconcile actual browser rule state with the serialized adult preferences.
(()=>{
 const dnr=chrome.declarativeNetRequest;
 const all=()=>chrome.runtime.getManifest().declarative_net_request.rule_resources.map(x=>x.id);
 function expected(p){return all().filter(id=>id==='easylist'||id==='easyprivacy'?p.tools.adblock:id.startsWith('threat_')?p.tools.scamGuard:id==='safe_search'?p.clean.porn:id.startsWith('clean_')?p.clean[id.slice(6)]:false)}
 async function health(p){const want=expected(p),have=await dnr.getEnabledRulesets();return {healthy:want.every(x=>have.includes(x))&&have.every(x=>want.includes(x)),expected:want,enabled:have,missing:want.filter(x=>!have.includes(x)),unexpected:have.filter(x=>!want.includes(x)),availableStaticRules:await dnr.getAvailableStaticRuleCount()}}
 async function repair(p){const h=await health(p);if(!h.healthy)await dnr.updateEnabledRulesets({enableRulesetIds:h.missing,disableRulesetIds:h.unexpected});await dnr.setExtensionActionOptions({displayActionCountAsBadgeText:!!p.tools.adblock});return health(p)}
 globalThis.KindedProtection={health,repair};
 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-protection')return;if(!KindedPrefs.authorized(s)){reply({ok:false,error:'Unauthorized protection surface'});return}if(!['health','repair'].includes(m.op)){reply({ok:false,error:'Unknown operation'});return}KindedPrefs.protection(m.op).then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true});
 // Startup repairs only the declared settings; it never clears a PIN or changes categories.
 const start=()=>KindedPrefs.protection('repair').catch(e=>console.error('Protection recovery:',e.message));
 chrome.runtime.onStartup.addListener(start);chrome.runtime.onInstalled.addListener(start);
})();
