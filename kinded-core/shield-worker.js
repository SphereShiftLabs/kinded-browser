'use strict';
(()=>{
 const dnr=chrome.declarativeNetRequest,ids=['easylist','easyprivacy'];
 async function setAds(on){await dnr.updateEnabledRulesets({enableRulesetIds:on?ids:[],disableRulesetIds:on?[]:ids});await dnr.setExtensionActionOptions({displayActionCountAsBadgeText:!!on});return on}
 async function reconcile(){const p=await KindedPrefs.get();await setAds(p.tools.adblock)}

 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-shield')return;if(!KindedPrefs.authorized(s)){reply({ok:false,error:'Unauthorized Shield surface'});return}if(m.op!=='status'){reply({ok:false,error:'Unknown operation'});return}
 (async()=>{const win=await chrome.windows.get(m.windowId);if(win.incognito||win.type!=='normal')throw Error('Normal window required');const [tab]=await chrome.tabs.query({windowId:win.id,active:true});const enabled=await dnr.getEnabledRulesets();let recent=null;if(tab)try{const r=await dnr.getMatchedRules({tabId:tab.id});const counts={};for(const id of ids){const rules=await fetch(chrome.runtime.getURL('shield-data/'+id+'.json')).then(r=>r.json());counts[id]=new Set(rules.filter(x=>x.action.type==='block').map(x=>x.id))}recent=r.rulesMatchedInfo.filter(x=>counts[x.rule.rulesetId]?.has(x.rule.ruleId)).length}catch{}return {enabled:enabled.filter(id=>ids.includes(id)),recent}})().then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true});
 globalThis.KindedShield={setAds,reconcile};
})();
