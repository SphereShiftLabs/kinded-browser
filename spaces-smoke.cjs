'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('../node_modules/playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms)),ext=path.join(__dirname,'kinded-core');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-spaces-'));let c,server;
(async()=>{try{
 server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<title>J137 '+req.url+'</title><h1>Local workspace fixture</h1>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
 await c.route('https://sphereshiftlabs.com/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"items":[],"swaps":[]}'}));
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});
 const base='chrome-extension://'+new URL(w.url()).host+'/';
 const a=await c.newPage();await a.goto(origin+'/alpha');const b=await c.newPage();await b.goto(origin+'/beta');
 const p=await c.newPage();await p.goto(base+'sidecar.html');await p.locator('body[data-ready=true]').waitFor();
 const win=await p.evaluate(async()=>(await chrome.windows.getCurrent()).id);
 const rpc=(op,data={})=>p.evaluate(async args=>{const r=await chrome.runtime.sendMessage(args);if(!r.ok)throw Error(r.error);return r.value},{type:'kinded-spaces',op,windowId:win,...data});
 // Customize the non-default Go/Spaces controls before invoking them.
 await p.locator('#customize').click();await p.locator('#customize[aria-expanded=true]').waitFor();
 for(const id of ['engines','dashboard','bookmarks','whereWasI','sleepTabs']){await p.locator('[data-id='+id+']').click();await p.locator('[data-id='+id+'][aria-pressed=true]').waitFor()}
 await p.locator('#customize').click();await p.locator('#customize[aria-expanded=false]').waitFor();
 await p.locator('[data-id=engines]').click();assert.equal(await p.locator('#detail button').count(),6);assert.deepEqual(await p.locator('#detail button').allTextContents(),['Google','Bing','DuckDuckGo','Brave Search','YouTube','Wikipedia']);
 await p.locator('[data-id=workspaces]').click();await p.getByLabel('Workspace name').fill('Alpha fixture');await p.getByRole('button',{name:'Save or update current workspace'}).click();await p.getByText('Alpha fixture (current)',{exact:true}).waitFor();
 let ls=await rpc('list');assert.equal(ls.length,1);assert.equal(ls[0].count,2);const first=ls[0].id;
 const native=await w.evaluate(async id=>({groups:await chrome.tabGroups.query({windowId:id}),tabs:await chrome.tabs.query({windowId:id})}),win);
 assert(native.groups.some(g=>g.title==='Alpha fixture'));assert(native.tabs.filter(t=>t.url?.includes(origin)).every(t=>t.groupId>=0));
 const other=await w.evaluate(async url=>chrome.windows.create({url,focused:true,type:'normal'}),origin+'/gamma');
 const q=await c.waitForEvent('page',{predicate:p=>p.url().includes('/gamma'),timeout:4000}).catch(()=>c.pages().find(p=>p.url().includes('/gamma')));assert(q);await q.waitForLoadState();
 const second=await p.evaluate(async id=>(await chrome.runtime.sendMessage({type:'kinded-spaces',op:'save',windowId:id,name:'Gamma fixture'})),other.id);assert(second.ok);
 assert.equal((await rpc('list')).length,2);
 const reopened=await rpc('switch',{id:second.value.id});assert.equal(reopened.windowId,other.id);assert.equal(reopened.reused,true);assert(!(await a.isClosed()));
 await w.evaluate(id=>chrome.windows.remove(id),other.id);await wait(250);
 const restored=await rpc('switch',{id:second.value.id});assert.equal(restored.reused,false);assert.notEqual(restored.windowId,other.id);{let has=false;for(let i=0;i<30&&!has;i++){has=(await w.evaluate(id=>chrome.tabs.query({windowId:id}),restored.windowId)).some(t=>(t.url||t.pendingUrl)?.includes('/gamma'));if(!has)await wait(100)}assert(has,'Restored window has the gamma tab')}
 await rpc('delete',{id:second.value.id});assert.equal((await rpc('list')).length,1);assert(await w.evaluate(id=>chrome.windows.get(id).then(()=>true),restored.windowId));
 console.log('WORKSPACES PASS: actual native groups, save, focus, restore closed window, delete without closing tabs');
 // Recently closed browser-native sessions.
 const closed=await c.newPage();await closed.goto(origin+'/recent');await closed.close();await wait(300);
 await p.locator('[data-id=whereWasI]').click();await p.getByRole('button',{name:'J137 /recent'}).waitFor();await p.getByRole('button',{name:'J137 /recent'}).click();let restoredRecent=false;for(let i=0;i<40;i++){restoredRecent=await w.evaluate(async u=>(await chrome.tabs.query({})).some(t=>t.url===u||t.pendingUrl===u),origin+'/recent');if(restoredRecent)break;await wait(250)}assert(restoredRecent,'Native session restored');
 console.log('RECENT SESSION RESTORE PASS');
 // Go destination actions, routed locally to avoid production traffic.
 await c.route('https://sphereshiftlabs.com/start/**',r=>r.fulfill({status:200,contentType:'text/html',body:'Search'}));await c.route('https://www.youtube.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'YouTube'}));await c.route('https://www.google.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'Google'}));
 await p.locator('[data-id=search]').click();await wait(400);assert((await w.evaluate(id=>chrome.tabs.query({windowId:id}),win)).some(t=>(t.url||t.pendingUrl)?.startsWith('https://sphereshiftlabs.com/start/')));
 await p.locator('[data-id=youtube]').click();await p.locator('[data-id=dashboard]').click();await p.locator('[data-id=bookmarks]').click();await p.locator('[data-id=engines]').click();await p.getByRole('button',{name:'Google',exact:true}).click();await wait(500);
 const opened=await w.evaluate(id=>chrome.tabs.query({windowId:id}),win);for(const u of ['https://www.youtube.com/','chrome://bookmarks/','https://www.google.com/'])assert(opened.some(t=>(t.url||t.pendingUrl)?.startsWith(u)),u);assert(opened.some(t=>(t.url||t.pendingUrl)?.endsWith('/newtab.html')));
 console.log('GO DESTINATIONS PASS');
 // Native discard qualification: advance only the supplied test clock, not browser time.
 await p.locator('[data-id=sleepTabs]').click();await p.locator('[data-id=sleepTabs][aria-pressed=false]').waitFor();await wait(250);assert.equal(await w.evaluate(()=>chrome.alarms.get('kinded-sleep-tabs')),undefined);
 await p.locator('[data-id=sleepTabs]').click();await p.locator('[data-id=sleepTabs][aria-pressed=true]').waitFor();await wait(250);assert(await w.evaluate(()=>chrome.alarms.get('kinded-sleep-tabs')));
 const eligibility=await w.evaluate(()=>{const now=Date.now(),t={url:'https://example.test/',status:'complete',lastAccessed:now-1800000,autoDiscardable:true};return [KindedSpaces.canSleep(t,now),KindedSpaces.canSleep({...t,lastAccessed:now-1799999},now),...['active','pinned','audible','incognito','discarded'].map(k=>KindedSpaces.canSleep({...t,[k]:true},now)),KindedSpaces.canSleep({...t,autoDiscardable:false},now)]});
 assert.deepEqual(eligibility,[true,false,false,false,false,false,false,false]);
 const target=await w.evaluate(async origin=>(await chrome.tabs.query({})).find(t=>t.url===origin+'/alpha').id,origin);
 await w.evaluate(async id=>{await chrome.tabs.update(id,{active:false});const t=await chrome.tabs.get(id);if(t.active){const other=(await chrome.tabs.query({windowId:t.windowId})).find(x=>x.id!==id);await chrome.tabs.update(other.id,{active:true})}},target).catch(()=>{});
 const nativeBefore=await w.evaluate(id=>chrome.tabs.get(id),target);assert(!nativeBefore.active);
 await w.evaluate(()=>KindedSpaces.sleepSweep(Date.now()+31*60000));const after=await w.evaluate(async origin=>(await chrome.tabs.query({})).find(t=>t.url===origin+'/alpha'),origin);assert(after,'Discarded tab remains in browser');assert.equal(after.discarded,true);
 console.log('SLEEP PASS: real tab discard, 30 minute threshold, exclusions, alarm on/off');
 const perf=await c.newPage();await perf.goto('chrome://settings/performance');await wait(300);const prefs=await perf.evaluate(()=>new Promise(r=>chrome.settingsPrivate.getAllPrefs(r)));console.log('NATIVE MEMORY PREF',JSON.stringify(prefs.filter(x=>/high_efficiency|memory_saver/.test(x.key)).map(x=>({key:x.key,value:x.value}))));
 }finally{if(c)await c.close();if(server)server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
