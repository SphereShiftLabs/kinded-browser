'use strict';
// Content scripts need display settings, never the underlying storage area.
(() => {
  const ready = chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' })
    .then(()=>true,()=>false);
  const common = ['kinded','kindedList','kindedManagedKidLatchV1','prefs'];
  const reddit = ['kinderBeta','kinderMine'];
  const notices = new Set([...common,...reddit,'markSettings','viewSettings','kindedOnlyOff','socialToken','myMarks']);
  const pick = (o,keys) => Object.fromEntries(keys.filter(k=>Object.hasOwn(o || {},k)).map(k=>[k,o[k]]));
  const web = s => s.id === chrome.runtime.id && Number.isInteger(s.tab?.id) && !s.tab.incognito && /^https?:\/\//.test(s.url || '');
  async function read(m,s) {
    if(!await ready || !web(s)) return null;
    const url = new URL(s.url);
    const allowed = new Set(common);
    if(s.frameId===0 && url.protocol==='https:' && /^(?:www\.|old\.|new\.)?reddit\.com$/.test(url.hostname)) {
      for(const key of reddit)allowed.add(key);
    }
    if(url.origin==='https://sphereshiftlabs.com' && url.pathname==='/' && url.searchParams.get('embed')==='1') {
      allowed.add('kindedOrbitHidden');
      if(typeof m.hidden==='boolean'){
        await chrome.storage.local.set({kindedOrbitHidden:m.hidden}); return {};
      }
    }
    if(!Array.isArray(m.keys) || m.keys.length>allowed.size || !m.keys.every(k=>allowed.has(k))) return null;
    const out = await chrome.storage.local.get(m.keys);
    if(out.prefs) out.prefs={tools:pick(out.prefs.tools,['adblock','scamGuard','quiet','brake','brakeMinutes','coolOff'])};
    if(out.kinded) out.kinded=pick(out.kinded,['on','peek']);
    return out;
  }
  chrome.runtime.onMessage.addListener((m,s,reply)=>{
    if(m?.type!=='kinded-page-data')return;
    read(m,s).then(reply,()=>reply(null)); return true;
  });
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area!=='local')return;
    // Broadcast key names only. No token, key, account or browsing history.
    const keys=Object.keys(changes).filter(k=>notices.has(k));
    if(!keys.length)return;
    chrome.tabs.query({url:['http://*/*','https://*/*']}).then(tabs=>{
      for(const t of tabs)if(!t.incognito && t.id!=null)
        chrome.tabs.sendMessage(t.id,{type:'kinded-page-changed',keys}).catch(()=>{});
    }).catch(()=>{});
  });
})();
