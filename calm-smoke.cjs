'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{chromium}=require('../node_modules/playwright');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-calm-')),ext=path.join(__dirname,'kinded-core');let c,server;
(async()=>{try{
 server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify({updated:'calm-fixture',swaps:[{id:'fixture',from:'you are stupid',to:'you made a mistake'}]}))});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
 await c.route('https://example.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><p id="test">you are stupid</p><section id="comments"><p>Discussion</p></section><textarea>you are stupid</textarea><div style="height:3000px"></div>'}));
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});
 const base='chrome-extension://'+new URL(w.url()).host+'/';await w.evaluate(async u=>{Kinded.API=u;await chrome.storage.local.set({kindedIntroSeen:1,kinded:{on:true,peek:false}});await kindedSync()},'http://127.0.0.1:'+server.address().port+'/api/kinded');
 const p=await c.newPage();await p.goto(base+'sidecar.html');await p.locator('body[data-ready=true]').waitFor();
 const site=await c.newPage();await site.goto('https://example.test/');await site.waitForFunction(()=>document.getElementById('test').textContent==='you made a mistake');
 const win=await p.evaluate(async()=>(await chrome.windows.getCurrent()).id);
 await site.bringToFront();const heat=await p.evaluate(async windowId=>chrome.runtime.sendMessage({type:'kinded-page-tool',op:'heat',windowId}),win);assert.deepEqual(heat,{ok:true,value:1});
 await p.locator('[data-id=quiet]').click();await p.locator('[data-id=quiet][aria-pressed=true]').waitFor();await site.locator('#comments').waitFor({state:'hidden'});
 await p.locator('[data-id=quiet]').click();await site.locator('#comments').waitFor({state:'visible'});
 await p.locator('#customize').click();await p.locator('#customize[aria-expanded=true]').waitFor();for(const id of ['brake','heat','weight']){await p.locator('[data-id='+id+']').click();await p.locator('[data-id='+id+'][aria-pressed=true]').waitFor()}
 await p.locator('#customize').click();await p.locator('#customize[aria-expanded=false]').waitFor();
 await p.locator('[data-id=brake]').click();await p.getByLabel('Minutes before check-in').fill('1');await p.getByRole('button',{name:'Save minutes'}).click();await p.getByText('Check-in interval saved.').waitFor();
 await site.bringToFront();const client=await c.newCDPSession(site),contexts=[];client.on('Runtime.executionContextCreated',e=>contexts.push(e.context));await client.send('Runtime.enable');await site.waitForTimeout(300);const isolated=contexts.find(x=>x.auxData?.type==='isolated'&&x.name?.includes('Kinded'))||contexts.find(x=>x.auxData?.type==='isolated'&&x.origin?.includes(new URL(w.url()).host));assert(isolated);
 const r=await client.send('Runtime.evaluate',{contextId:isolated.id,expression:'(()=>{const t=Date.now();for(let i=0;i<=61;i++)KindedPageTools.scrollAt(t+i*1000);return true})()',returnByValue:true});assert.equal(r.result.value,true);
 await client.send('DOM.enable');const doc=await client.send('DOM.getDocument',{depth:-1,pierce:true});function flatten(n){return [n,...(n.children||[]).flatMap(flatten),...(n.shadowRoots||[]).flatMap(flatten)]}const flat=flatten(doc.root);assert(flat.some(n=>n.nodeValue==='Still choosing this?'));const keep=flat.find(n=>n.nodeName==='BUTTON'&&n.children?.some(t=>t.nodeValue==='Keep going'));assert(keep);const obj=await client.send('DOM.resolveNode',{nodeId:keep.nodeId});await client.send('Runtime.callFunctionOn',{objectId:obj.object.objectId,functionDeclaration:'function(){this.click()}'});
 await p.locator('[data-id=brake]').click();await p.locator('[data-id=brake][aria-pressed=false]').waitFor();assert.equal(await w.evaluate(async()=>(await chrome.storage.local.get('prefs')).prefs.tools.brake),false);
 await site.waitForTimeout(1800);const stat=await w.evaluate(async()=>(await chrome.storage.local.get('kindedStats')).kindedStats);assert(stat.total>=1);assert.equal(await site.locator('textarea').inputValue(),'you are stupid');
 console.log('CALM PASS: actual heat count, quiet hide/restore, sustained-scroll check-in, keep going, interval and toggle persisted, local weight, editable preserved');
 }finally{if(c)await c.close();if(server)server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
