'use strict';
// Managed policy is authoritative; local preferences cannot authorize weakening it.
(()=>{
 const ID_HTTP=1800001,ID_HTTPS=1800002,ID_WS=1800003,IDS=[ID_HTTP,ID_HTTPS,ID_WS],LATCH='kindedManagedKidLatchV1';
 const TYPES=['main_frame','sub_frame','stylesheet','script','image','font','object','xmlhttprequest','ping','csp_report','media','websocket','webtransport','webbundle','other'];
 const validHost=h=>typeof h==='string'&&h.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(h)&&!/\.(?:local|localhost|test|invalid|example)$/.test(h)&&!/(^|\.)xn--/.test(h);
 function parse(raw){
  if(raw?.KidModeEnabled!==1)return {active:false,valid:true,hosts:[]};
  try{const hosts=JSON.parse(raw.KidAllowedHostsJson);if(!Array.isArray(hosts)||hosts.length<1||hosts.length>100||hosts.some(h=>!validHost(h))||new Set(hosts).size!==hosts.length)throw Error('Invalid list');return {active:true,valid:true,hosts:hosts.slice().sort()}}
  catch{return {active:true,valid:false,hosts:[]}}
 }
 async function read(){
  const local=await chrome.storage.local.get(LATCH);
  try{const raw=await chrome.storage.managed.get(['KidModeEnabled','KidAllowedHostsJson']);
   const v=parse(raw);
   if(v.active){if(local[LATCH]!==true)await chrome.storage.local.set({[LATCH]:true});return v}
   // A removed/corrupt managed setting is not permission to weaken a previously managed profile.
   if(local[LATCH]===true)return {active:true,valid:false,hosts:[],reason:'Managed policy missing; ask a parent'};
   return v
  }catch{return {active:true,valid:false,hosts:[],reason:'Managed policy unreadable'}}
 }
 function rules(state){
  if(!state.active)return [];
  const block={type:'block'};
  return [
   {id:ID_HTTP,priority:300,action:block,condition:{urlFilter:'|http://',resourceTypes:TYPES}},
   {id:ID_HTTPS,priority:300,action:block,condition:{urlFilter:'|https://',resourceTypes:TYPES,...(state.valid&&state.hosts.length?{excludedRequestDomains:state.hosts}:{})}},
   {id:ID_WS,priority:300,action:block,condition:{regexFilter:'^wss?://',resourceTypes:TYPES}}
  ]
 }
 let tail=Promise.resolve();
 const reconcile=()=>{const p=tail.then(async()=>{const state=await read(),want=rules(state),dnr=chrome.declarativeNetRequest;
  const existing=(await dnr.getDynamicRules()).filter(r=>IDS.includes(r.id));
  if(JSON.stringify(existing.slice().sort((a,b)=>a.id-b.id))!==JSON.stringify(want.slice().sort((a,b)=>a.id-b.id)))await dnr.updateDynamicRules({removeRuleIds:existing.map(r=>r.id),addRules:want});
  if(state.active&&globalThis.KindedPrefs)await KindedPrefs.protection('repair');return state
 });tail=p.catch(()=>{});return p};
 const refresh=()=>reconcile().catch(e=>console.error('Managed protection recovery failed:',e.message));
 chrome.runtime.onInstalled.addListener(refresh);chrome.runtime.onStartup.addListener(refresh);
 chrome.storage.onChanged.addListener((c,a)=>{if(a==='managed')refresh();if(a==='local'&&c[LATCH])refresh()});
 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-kid')return;if(!globalThis.KindedPrefs?.authorized(s)||m.op!=='status'){reply({ok:false,error:'Unauthorized or unsupported parent-control operation'});return}
  read().then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true
 });
 globalThis.KindedKid={read,parse,rules,reconcile};
})();
