'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const {chromium}=require('../node_modules/playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-sidecar-')),ext=path.join(__dirname,'kinded-core');
 const server=http.createServer((req,res)=>{res.setHeader('content-type','text/html');res.end('<title>Sidecar fixture</title><h1>Fixture</h1>')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const child=spawn(require('./stable-path.cjs'),['--user-data-dir='+profile,'--remote-debugging-port=0','--no-default-browser-check','--load-extension='+ext,url],{stdio:'ignore'});let browser;
 try{
 const pf=path.join(profile,'DevToolsActivePort');for(let i=0;i<150&&!fs.existsSync(pf);i++)await wait(100);
 browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(pf,'utf8').split(/\r?\n/)[0]);const c=browser.contexts()[0];const p=await c.newPage();await p.goto(url);await p.bringToFront();
 const host=p.locator('#kinded-lightbar-launcher');await host.waitFor();assert.equal(await host.evaluate(e=>e.shadowRoot),null);const r=await host.boundingBox();assert(r.width>=40&&r.height>=40);
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});const base='chrome-extension://'+new URL(w.url()).host+'/';
 assert.equal((await w.evaluate(()=>chrome.sidePanel.getOptions({}))).path,'sidecar.html');
 // Fresh installs open the onboarding tab asynchronously; wait for it before the real user gesture.
 await c.waitForEvent('page',{predicate:x=>x.url()===base+'onboard.html',timeout:1000}).catch(()=>{});
 for(let i=0;i<100&&!c.pages().some(x=>x.url()===base+'onboard.html');i++)await wait(100);
 await p.bringToFront();await p.waitForFunction(()=>document.visibilityState==='visible'&&document.hasFocus(),null,{timeout:15000});
 const active=await w.evaluate(async()=>{const [t]=await chrome.tabs.query({active:true,lastFocusedWindow:true});return t?.url});assert.equal(active,url+'/','Fixture must be the active tab before the gesture');
 const box=await host.boundingBox();assert(box);assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x:box.x+box.width/2,y:box.y+box.height/2}),'kinded-lightbar-launcher');
 const cdp=await browser.newBrowserCDPSession();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);let target,targets;
 for(let i=0;i<150;i++){const x=await cdp.send('Target.getTargets');targets=x.targetInfos;target=targets.find(x=>x.url===base+'sidecar.html');if(target)break;await wait(200)}
 if(!target){const d=await c.newCDPSession(p);await d.send('DOM.enable');const flat=n=>[n,...(n.children||[]).flatMap(flat),...(n.shadowRoots||[]).flatMap(flat)];const button=flat((await d.send('DOM.getDocument',{depth:-1,pierce:true})).root).find(n=>n.nodeName==='BUTTON'&&n.attributes?.includes('Open Kinded Lightbar'));console.log('SIDE PANEL DIAGNOSTICS',JSON.stringify({active,targets:targets.map(x=>({type:x.type,url:x.url})),button:button?.attributes}));await p.screenshot({path:path.join(__dirname,'evidence-private','pass05-sidecar-failure.png')}).catch(()=>{})}
 assert(target,'Native side panel target not found');console.log('NATIVE SIDE PANEL OPENED',target.type);
 const panel=await c.newPage();await panel.goto(base+'sidecar.html');assert.equal(await panel.locator('.lb-kit').count(),7);assert.equal(await panel.locator('.lb-item').count(),29);assert.equal(await panel.locator('.lb-item:visible').count(),8);
 await panel.locator('body[data-ready=true]').waitFor({timeout:120000});
 await panel.locator('#customize').click();assert.equal(await panel.locator('.lb-item:visible').count(),29);
 const expected=['go','spaces','calm','speak','shield','make','together'];assert.deepEqual(await panel.locator('.lb-kit').evaluateAll(es=>es.map(e=>e.dataset.kit)),expected);
 await panel.screenshot({path:path.join(__dirname,'evidence-private','pass03-sidecar.png')});
 console.log('SEVEN KITS / 29 ITEMS / 8 DEFAULTS / CLOSED SHADOW PASS');
 }finally{if(browser)await browser.close().catch(()=>{});child.kill();server.close();await wait(700);try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
