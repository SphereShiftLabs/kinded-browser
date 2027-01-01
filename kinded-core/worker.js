'use strict';
if (typeof importScripts === 'function') importScripts('page-data-worker.js', 'backup-crypto.js', 'kinded.js', 'mine.js', 'kid-worker.js', 'lightbar-settings.js', 'lightbar-worker.js', 'spaces-worker.js', 'draft-worker.js', 'list-validation.js', 'page-tools-worker.js', 'shield-worker.js', 'shield-data/clean-categories.js', 'clean-worker.js', 'threat-worker.js', 'protection-worker.js', 'mark-core.js', 'mark-worker.js', 'social-worker.js', 'updates.js'); // Chrome; Firefox loads them from the manifest
const SUBMIT = 'kinded-submit', HELPER = 'kinded-helper';

// The shared list: downloaded when the browser starts and about once a minute after that.
async function sync() {
  try {
    const r = await fetch(`${await Kinded.api()}?a=list`, {cache: 'no-cache', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000)});
    if (!r.ok) return;
    const list = validateList(await r.json());
    const d = await chrome.storage.local.get('kindedList');
    if (d.kindedList?.updated === list.updated && JSON.stringify(d.kindedList?.swaps)===JSON.stringify(list.swaps)) return;
    await chrome.storage.local.set({kindedList:list});
  } catch { /* offline: keep the last list */ }
}
// Weight lifted: counted on this device only.
let pending = {n: 0, sites: {}};
let saving = null;
async function saveLifted() {
  const add = pending; pending = {n: 0, sites: {}};
  const day = new Date().toISOString().slice(0, 10);
  const d = await chrome.storage.local.get(['kindedStats', 'kindedDays']);
  const s = d.kindedStats || {total: 0, days: {}, sites: {}};
  s.total += add.n; s.days[day] = (s.days[day] || 0) + add.n;
  for (const [k, v] of Object.entries(add.sites)) s.sites[k] = (s.sites[k] || 0) + v;
  const days = new Set(d.kindedDays || []); days.add(day);
  await chrome.storage.local.set({kindedStats: s, kindedDays: [...days].slice(-400)});
}
chrome.runtime.onMessage.addListener((msg,sender) => {
  if(sender.id!==chrome.runtime.id||sender.tab?.incognito)return;
  if (msg?.type === 'kinded-sync-now') {
    if(sender.url?.split('?')[0]===chrome.runtime.getURL('submit.html'))setTimeout(sync,250000);
    return;
  }
  if (msg?.type !== 'kinded-lifted' || !sender.tab || sender.frameId!==0 || !/^https?:\/\//.test(sender.url) || !Number.isSafeInteger(msg.n)) return;
  const n=Math.max(0,Math.min(1000,msg.n));
  const site = new URL(sender.url).hostname.slice(0,80);
  if(!n || !site || Object.hasOwn(Object.prototype,site))return;
  pending.n += n;
  pending.sites[site] = (pending.sites[site] || 0) + n;
  clearTimeout(saving); saving = setTimeout(saveLifted, 1500);
});
function popupWindow(page, params) {
  chrome.windows.create({url: chrome.runtime.getURL(page) + '?' + new URLSearchParams(params), type: 'popup', width: 520, height: 640});
}
function menus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({id: SUBMIT, title: 'Make this kinder for everyone (Kinded)', contexts: ['selection']});
    chrome.contextMenus.create({id: HELPER, title: 'Say it kinder (Kinded)', contexts: ['editable']});
  });
}
chrome.runtime.onInstalled.addListener(async (details) => {
  menus(); await Kinded.uid();
  chrome.alarms.create('kinded-sync', {periodInMinutes: 4});
  if(['install','update'].includes(details.reason))await ensureOpening();
  await sync();
});
chrome.runtime.onStartup.addListener(() => { ensureOpening().catch(console.warn); menus(); chrome.alarms.create('kinded-sync', {periodInMinutes: 4}); sync(); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === 'kinded-sync') sync(); });
chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === SUBMIT) KindedDraft.open('submit.html',String(info.selectionText||'')).catch(()=>{});
  if (info.menuItemId === HELPER) KindedDraft.open('helper.html',String(info.selectionText||'')).catch(()=>{});
});
globalThis.kindedSync = sync;
chrome.runtime.onMessage.addListener((m,s)=>{
 if(m?.type!=='solar-finished'||s.id!==chrome.runtime.id||s.frameId!==0||!s.tab||s.tab.incognito)return;
 const u=new URL(s.url);
 if(u.origin==='https://sphereshiftlabs.com'&&u.pathname==='/orbits/'&&u.searchParams.get('kinded')==='welcome')
   chrome.tabs.update(s.tab.id,{url:chrome.runtime.getURL('orbit.html')});
});

// Serialize competing welcome tabs. A restored tab must not replay the launch clip.
let openingQueue=Promise.resolve();
function openingTask(fn){
 const next=openingQueue.then(fn);openingQueue=next.catch(console.warn);return next;
}
const welcomeUrl=chrome.runtime.getURL('orbit.html');
function ensureOpening(){return openingTask(async()=>{
 if((await chrome.storage.session.get('openingShown')).openingShown)return;
 const tabs=await chrome.tabs.query({windowType:'normal'});
 if(tabs.some(t=>[t.pendingUrl,t.url].includes(welcomeUrl)))return;
 const old=tabs.find(t=>['onboard.html','welcome.html'].some(f=>(t.pendingUrl||t.url)===chrome.runtime.getURL(f)));
 if(old){await chrome.tabs.update(old.id,{url:welcomeUrl});return;}
 const fresh=tabs.find(t=>t.active&&['chrome://newtab/','chrome://new-tab-page/','about:blank'].includes(t.pendingUrl||t.url));
 if(fresh)await chrome.tabs.update(fresh.id,{url:welcomeUrl});
 else if(!tabs.some(t=>t.active&&/^https?:/.test(t.pendingUrl||t.url||'')))await chrome.tabs.create({url:welcomeUrl});
});}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type!=='kinded-opening'||s.id!==chrome.runtime.id||s.url!==welcomeUrl||s.frameId!==0||s.tab?.incognito)return;
 openingTask(async()=>{
  if((await chrome.storage.session.get('openingShown')).openingShown)return {play:false};
  const d=await chrome.storage.local.get(['solarStarted','kindedJourneyV1','kindedIntroSeen']);
  const first=!d.solarStarted&&!d.kindedJourneyV1?.completed&&!d.kindedIntroSeen;
  await chrome.storage.session.set({openingShown:true});
  if(first)await chrome.storage.local.set({solarStarted:true,kindedIntroSeen:1});
  return {play:true,first};
 }).then(reply,()=>reply({play:false}));return true;
});
