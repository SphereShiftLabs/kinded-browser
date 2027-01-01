// Navigate ordinary tabs to Welcome. A manifest NTP override embeds Chromium’s customization footer.
importScripts('worker.js');
// A replaced service worker may register after Chromium has already dispatched startup.
ensureOpening().catch(console.warn);
function routeDefaultTab(t){
 if(!t.incognito&&t.id&&['chrome://newtab/','chrome://new-tab-page/'].includes(t.pendingUrl||t.url)){
  chrome.tabs.get(t.id).then(tab=>{
   if(['chrome://newtab/','chrome://new-tab-page/'].includes(tab.pendingUrl||tab.url))return chrome.tabs.update(t.id,{url:welcomeUrl});
  }).catch(()=>{});
 }
}
chrome.tabs.onCreated.addListener(routeDefaultTab);
chrome.tabs.onUpdated.addListener((id,change,tab)=>{if(change.url)routeDefaultTab(tab)});

