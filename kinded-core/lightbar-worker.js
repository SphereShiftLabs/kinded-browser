'use strict';
// Synchronous user-gesture path: invoke native sidePanel.open before awaiting anything.
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type!=='kinded-lightbar-open')return;
 let allowedPage=false;try{const u=new URL(s.url||'');allowedPage=(['http:','https:'].includes(u.protocol))||(u.protocol==='chrome-extension:'&&u.hostname===chrome.runtime.id&&['/newtab.html','/onboard.html','/orbit.html','/live.html'].includes(u.pathname))}catch{}
 if(s.id!==chrome.runtime.id||!s.tab||!Number.isInteger(s.tab.windowId)||s.tab.incognito||s.frameId!==0||!allowedPage){reply({ok:false,error:'Unsupported page'});return}
 try{chrome.sidePanel.open({windowId:s.tab.windowId}).then(()=>reply({ok:true}),e=>reply({ok:false,error:e.message}));return true}catch(e){reply({ok:false,error:e.message})}
});

chrome.commands.onCommand.addListener((command,tab)=>{if(command==='open-lightbar'&&tab&&!tab.incognito&&Number.isInteger(tab.windowId))chrome.sidePanel.open({windowId:tab.windowId}).catch(()=>{});});
