'use strict';
// Local privacy regression using a temporary profile and synthetic state only.
const {chromium}=require('../node_modules/playwright');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-privacy-'));
const app=process.env.KINDED_TEST_APP;
const ext=app?path.join(app,'kinded-core'):path.join(__dirname,'kinded-core');
const srv=http.createServer((req,res)=>{
  res.setHeader('Content-Type','text/html;charset=utf-8');
  const frame='<textarea placeholder="Add a comment"></textarea><button>Post</button>';
  res.end(req.url==='/frame'?frame:'<p>Local test</p>'+frame+'<iframe src="http://localhost:'+srv.address().port+'/frame"></iframe>');
});
(async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  let ctx;
  try{
    ctx=await chromium.launchPersistentContext(profile,{executablePath:app?path.join(app,'Chrome-bin','chrome.exe'):require('./stable-path.cjs'),headless:true,args:['--load-extension='+ext,'--disable-extensions-except='+ext]});
    const worker=ctx.serviceWorkers().find(w=>w.url().endsWith('worker.js'))||await ctx.waitForEvent('serviceworker',{predicate:w=>w.url().endsWith('worker.js')});
    assert.equal(await worker.evaluate(async()=>{
      await chrome.storage.local.set({kindedServer:'https://invalid.example/',kindedJourneyV1:{completed:true},kinded:{on:true,peek:false},prefs:{privateData:'fixture',tools:{coolOff:true}},socialToken:'fixture-local-only',markKey:{fixture:true}});
      return Kinded.api();
    }),'https://sphereshiftlabs.com/api/kinded/');
    const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),worlds=[];
    cdp.on('Runtime.executionContextCreated',({context})=>{if(context.auxData?.type==='isolated')worlds.push(context)});
    await cdp.send('Runtime.enable');
    await page.goto('http://127.0.0.1:'+srv.address().port+'/');
    await page.waitForTimeout(900);
    const world=worlds.find(x=>x.name===new URL(worker.url()).hostname || x.origin===new URL(worker.url()).protocol+'//'+new URL(worker.url()).hostname);
    assert(world,'Missing Kinded content script world');
    const run=async expression=>{
      const r=await cdp.send('Runtime.evaluate',{contextId:world.id,expression,awaitPromise:true,returnByValue:true});
      assert(!r.exceptionDetails,'Page-side assertion failed');return r.result.value;
    };
    assert.equal(await run("typeof KindedPageData"),'object');
    assert.equal(await run("(async()=>{try{await chrome.storage.local.get('socialToken');return false}catch{return true}})()"),true);
    assert.equal(await run("(async()=>{try{await KindedPageData.get('markKey');return false}catch{return true}})()"),true);
    assert.deepEqual(await run("KindedPageData.get('prefs')"),{prefs:{tools:{coolOff:true}}});
    const state=await run("chrome.runtime.sendMessage({type:'kinded-mark',op:'state'})");
    assert.equal(state.value.active,false);
    console.log('PASS fixed service, storage isolation, credential exclusion, restricted preferences and marking off by default');
    await worker.evaluate(()=>chrome.storage.local.set({markSettings:{on:true,line:true}}));
    await page.waitForTimeout(300);
    const box=page.locator('textarea');
    await box.pressSequentially('An unfinished thought',{delay:15});
    await page.waitForFunction(()=>document.querySelector('textarea').value.includes('Kinded User'));
    await box.press('Enter');await page.waitForTimeout(400);
    assert.equal(await worker.evaluate(async()=>(await chrome.storage.session.getKeys()).some(k=>k.startsWith('markPending:'))),false);
    const other=page.frameLocator('iframe').locator('textarea');
    await other.pressSequentially('Separate frame',{delay:10});await page.waitForTimeout(400);
    assert.equal(await other.inputValue(),'Separate frame');
    await worker.evaluate(()=>chrome.storage.local.remove(['markSettings','socialToken','markKey']));
    await page.waitForFunction(()=>!document.querySelector('textarea').value.includes('Kinded User'));
    console.log('PASS explicit opt-in, newline privacy, cross-origin frame exclusion and sign-out refresh');
  }finally{
    await ctx?.close();srv.close();fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
