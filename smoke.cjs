'use strict';
// Native Chromium extension test, with local API fixture and NO production writes.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium} = require('../node_modules/playwright');
const extension = path.join(__dirname,'kinded-core');
const secondExtension = path.join(__dirname,'extension-compat-fixture');
const pointer = path.join(__dirname,'runtime','current-revision.txt');
const executable = require('./stable-path.cjs');
(async()=>{
  assert(fs.existsSync(path.join(extension,'manifest.json')),'Kinded core missing');
  assert(fs.existsSync(executable),'Local Chromium fixture binary missing');
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://127.0.0.1');
    res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});
    res.end(JSON.stringify({updated:'offline-kind-test-1',swaps:[{id:'fixture-only',from:'you are stupid',to:'you made a mistake'}]}));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-native-fixture-'));
  let context;
  try{
    context=await chromium.launchPersistentContext(profile,{executablePath:executable,headless:true,args:['--disable-extensions-except='+extension+','+secondExtension,'--load-extension='+extension+','+secondExtension]});
    let worker=context.serviceWorkers()[0];
    if(!worker)worker=await context.waitForEvent('serviceworker',{timeout:15000});
    assert.match(worker.url(),/^chrome-extension:\/\//);
    await worker.evaluate(async base=>{Kinded.API=base;await chrome.storage.local.set({kinded:{on:true,peek:false}});await chrome.storage.local.remove('kindedList');},'http://127.0.0.1:'+server.address().port+'/api/kinded');
    const fixture='<!doctype html><html><body><p id="target">you are stupid</p><p id="preserved">I will kill someone. You are stupid.</p><textarea id="editing">you are stupid</textarea></body></html>';
    await context.route('https://example.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:fixture}));
    const page=await context.newPage();
    await page.goto('https://example.test/thread');
    await worker.evaluate(()=>kindedSync());
    await page.waitForFunction(()=>document.querySelector('#target')?.textContent?.includes('you made a mistake'),null,{timeout:8000});
    assert.match(await page.locator('#target').textContent(),/you made a mistake/i);
    assert.match(await page.locator('#preserved').textContent(),/kill someone.*stupid/i);
    assert.equal(await page.locator('#editing').inputValue(),'you are stupid');
    assert.equal(await page.locator('html').getAttribute('data-kind-compat'),'loaded','Second independent extension should coexist');
    const newtab=await context.newPage();
    const homeErrors=[];
    newtab.on('pageerror',e=>homeErrors.push(e.message));
    await newtab.goto('chrome-extension://'+new URL(worker.url()).host+'/newtab.html');
    assert.match(await newtab.locator('h1').textContent(),/Kinded/i);
    assert.match(await newtab.locator('.lab-home').textContent(),/SphereShift Labs/i,'SphereShift Labs must be prominent in the navigation');
    assert.equal(await newtab.locator('.lab-home').getAttribute('href'),'https://sphereshiftlabs.com/');
    assert.equal(await newtab.locator('#sphere-home').getAttribute('href'),'https://sphereshiftlabs.com/');
    assert.match(await newtab.locator('.lab-footer').textContent(),/SphereShiftLabs\.com/i);
    await newtab.waitForFunction(()=>document.getElementById('first-vision')?.open,{timeout:5000});
    assert.match(await newtab.locator('#first-vision').textContent(),/Maxintelligent Humans/);
    await newtab.locator('#continue').click();
    assert.equal(await newtab.locator('#first-vision').evaluate(el=>el.open),false);
    assert.equal(await newtab.locator('.brand img').evaluate(el=>el.complete&&el.naturalWidth>0),true,'Image 2 shield logo should load');
    await newtab.locator('#swaps-toggle').click();
    await newtab.locator('#swaps-toggle[aria-pressed=false]:enabled').waitFor();
    await page.waitForFunction(()=>document.querySelector('#target').textContent==='you are stupid');
    assert.equal((await worker.evaluate(async()=>(await chrome.storage.local.get('kinded')).kinded)).on,false,'Lightbar must pause the real Kinded swaps');
    await newtab.locator('#swaps-toggle').click();
    await newtab.locator('#swaps-toggle[aria-pressed=true]:enabled').waitFor();
    await page.waitForFunction(()=>document.querySelector('#target').textContent==='you made a mistake');
    assert.equal((await worker.evaluate(async()=>(await chrome.storage.local.get('kinded')).kinded)).on,true,'Lightbar must restore swaps');
    const again=await context.newPage();
    await again.goto('chrome-extension://'+new URL(worker.url()).host+'/newtab.html');
    await again.waitForTimeout(200);
    assert.equal(await again.locator('#first-vision').evaluate(el=>el.open),false,'The introduction must not repeat after completion');
    assert.deepEqual(homeErrors,[]);
    console.log(JSON.stringify({ok:true,engine:'standalone Chromium (no Electron)',kindedCoreLoaded:true,communitySwaps:true,harmTextPreserved:true,editableTextUntouched:true,kindedNewTab:true,fixture:'local only'},null,2));
  }finally{
    if(context)await context.close();
    await new Promise(r=>server.close(r));
    try{fs.rmSync(profile,{recursive:true,force:true});}catch{}
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
