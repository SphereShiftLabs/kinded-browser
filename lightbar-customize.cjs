'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('../node_modules/playwright');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-customize-')),ext=path.join(__dirname,'kinded-core');let c,w,base;
async function start(){c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext]});await c.route('https://sphereshiftlabs.com/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"items":[],"swaps":[]}'}));w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});base='chrome-extension://'+new URL(w.url()).host+'/';const p=await c.newPage();await p.goto(base+'sidecar.html');await p.locator('body[data-ready=true]').waitFor();return p}
async function stored(){return w.evaluate(async()=>(await chrome.storage.local.get('prefs')).prefs?.lightbar)}
(async()=>{try{
 let p=await start();assert.equal(await p.locator('.lb-item:visible').count(),29,'a fresh install starts in Lightbar customization');assert.equal(await p.locator('.lb-item.def:visible').count(),8,'the original eight Lightbar defaults stay selected');assert.equal(await p.locator('#customize').textContent(),'Done customizing');await p.locator('#customize').click();await p.locator('#customize[aria-expanded=false]').waitFor();assert.equal(await p.locator('.lb-item:visible').count(),8);const tabs=c.pages().length;
 await p.locator('[data-kit=go] .lb-title').click();await p.waitForFunction(()=>document.querySelector('#lightbar').classList.contains('open'));assert.equal(await p.locator('.lb-item:visible').count(),29);
 await p.locator('[data-id=engines]').click();await p.waitForFunction(()=>document.querySelector('[data-id=engines]').getAttribute('aria-pressed')==='true');
 await p.locator('[data-id=youtube]').click();await p.waitForFunction(()=>document.querySelector('[data-id=youtube]').getAttribute('aria-pressed')==='false');assert.equal(c.pages().length,tabs);
 await p.locator('[data-kit=make] .lb-title').click();await p.locator('#customize[aria-expanded=false]').waitFor();assert(await p.locator('[data-id=engines]').isVisible());assert(await p.locator('[data-id=youtube]').isHidden());
 let data=await stored();assert.deepEqual(data.defaults,{engines:true,youtube:false});assert.equal(data.open,false);
 await c.close();c=null;p=await start();assert(await p.locator('[data-id=engines]').isVisible());assert(await p.locator('[data-id=youtube]').isHidden());
 await p.locator('#customize').focus();await p.keyboard.press('Space');await p.locator('#customize[aria-expanded=true]').waitFor();
 await p.locator('#customize').click();await p.locator('#customize[aria-expanded=false]').waitFor();
 await p.locator('#tour-guide').click();await p.getByRole('heading',{name:'Lightbar tour · 1 of 6'}).waitFor();await p.getByRole('button',{name:'Try unfolding',exact:true}).click();await p.locator('#customize[aria-expanded=true]').waitFor();
 for(let i=2;i<=6;i++){await p.getByRole('button',{name:'Next',exact:true}).click();await p.getByRole('heading',{name:'Lightbar tour · '+i+' of 6'}).waitFor()}
 await p.getByRole('button',{name:'Try folding',exact:true}).click();await p.locator('#customize[aria-expanded=false]').waitFor();await p.getByRole('button',{name:'Finish',exact:true}).click();assert(await p.locator('#detail').isHidden());assert.equal(await w.evaluate(async()=>(await chrome.storage.local.get('kindedLightbarTourSeen')).kindedLightbarTourSeen),1);
 await p.locator('#tour-guide').click();await p.getByRole('heading',{name:'Lightbar tour · 1 of 6'}).waitFor();
 console.log('CUSTOMIZATION PASS: first-install customize view, original defaults, global fold, no action while editing, restart persistence, keyboard, six-step interactive tour and replay');
 }finally{if(c)await c.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
