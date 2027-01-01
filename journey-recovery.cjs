'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('../node_modules/playwright');
const ext=path.join(__dirname,'kinded-core'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-recovery-'));
let c,w,base;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function start(failGraphics=false){
 c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext,...(failGraphics?['--disable-gpu','--disable-webgl','--disable-webgpu']:['--enable-unsafe-swiftshader'])]});
 await c.route('https://sphereshiftlabs.com/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"swaps":[],"items":[]}'}));
 w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:15000});
 base='chrome-extension://'+new URL(w.url()).host+'/';
 if(failGraphics)await c.addInitScript(()=>{Object.defineProperty(navigator,'gpu',{value:undefined,configurable:true});const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){if(t==='webgpu'||t==='webgl2'||t==='webgl')return null;return old.call(this,t,...args)}});
}
async function page(url){const p=await c.newPage();await p.goto(base+url,{waitUntil:'domcontentloaded'});return p}
async function stage(p,s){await p.waitForFunction(s=>document.getElementById('welcome')?.dataset.stage===s,s,{timeout:20000});const active=await p.locator('.ob-step:not([aria-hidden="true"])').count();assert.equal(active,1);}
async function get(k){return w.evaluate(async k=>(await chrome.storage.local.get(k))[k],k)}
(async()=>{
 try{
  await start();
  // Fresh installation opens its own tour tab; use it, not a duplicate.
  let p;for(let i=0;i<60;i++){p=c.pages().find(x=>x.url().endsWith('/onboard.html'));if(p)break;await delay(250)}assert(p);
  await stage(p,'hello');await p.locator('#ob-next').focus();await p.keyboard.press('Space');await stage(p,'words'); // native button keyboard handling
  await p.keyboard.press('End');await stage(p,'age');
  await p.locator('[data-age="adult"]').click();await stage(p,'name');await p.locator('#welcome-name').fill('Resume Fixture');await p.locator('#ob-next').click();await stage(p,'quiet');
  await p.locator('#journey-exit').click();await p.waitForURL('**/newtab.html',{timeout:15000});
  assert.equal((await get('kindedJourneyDraftV1')).stage,'quiet');
  assert.equal(await get('kindedJourneyV1'),undefined);
  await ctxClose();
  await start();p=await page('newtab.html');await p.locator('#journey-replay').click();await stage(p,'quiet');assert.equal(await p.locator('#welcome-name').inputValue(),'Resume Fixture');
  await p.locator('#ob-next').click();await stage(p,'go');
  // Force a storage error only in the disposable test page; verify visible error and retry.
  await p.evaluate(()=>{const real=chrome.storage.local.set.bind(chrome.storage.local);window.fixtureRestore=()=>chrome.storage.local.set=real;chrome.storage.local.set=async()=>{throw Error('fixture storage failure')}});
  await p.locator('.ob-go').click();await p.locator('#journey-error').waitFor();assert.match(await p.locator('#journey-error').innerText(),/could not be saved/);
  await p.evaluate(()=>window.fixtureRestore());await p.locator('.ob-go').click();await p.waitForURL('**/newtab.html',{timeout:15000});
  const completed=await get('kindedJourneyV1');assert.equal(completed.name,'Resume Fixture');assert.equal(await get('kindedJourneyDraftV1'),undefined);
  // A completed journey does not overwrite original age/name on replay.
  await p.locator('#journey-replay').click();await p.waitForURL('**/onboard.html?replay=1');await stage(p,'hello');
  await p.keyboard.press('End');await stage(p,'age');await p.locator('[data-age="under18"]').click();await stage(p,'name');
  await p.locator('#welcome-name').fill('Other');await p.locator('#ob-next').click();await stage(p,'quiet');await p.locator('#ob-next').click();await stage(p,'go');
  await p.locator('.ob-go').click();await p.locator('#journey-error').waitFor();assert.match(await p.locator('#journey-error').innerText(),/not approved for under-18/);assert.deepEqual(await get('kindedJourneyV1'),completed);
  await p.keyboard.press('Home');await stage(p,'hello');await p.keyboard.press('End');await stage(p,'go'); // prior under18 remains selected; change using keyboard/back navigation
  await p.keyboard.press('Home');await stage(p,'hello');for(const s of ['words','people','platform','maxintelligent','age']){await p.locator('#ob-next').click();await stage(p,s)}
  await p.locator('[data-age="adult"]').click();await stage(p,'name');await p.locator('#welcome-name').fill('Other');await p.locator('#ob-next').click();await stage(p,'quiet');await p.locator('#ob-next').click();await stage(p,'go');await p.locator('.ob-go').click();await p.waitForURL('**/newtab.html');assert.deepEqual(await get('kindedJourneyV1'),completed);
  console.log('PERSISTENCE_REPLAY_STORAGE_ERROR_KEYBOARD_UNDER18 PASS');
  await ctxClose();
  await start(true);p=await page('onboard.html?replay=1');await stage(p,'hello');await p.locator('#graphics-status').waitFor({timeout:25000});assert.match(await p.locator('#graphics-status').innerText(),/complete the same tour in text mode/);
  await p.locator('#retry-graphics').click();await p.locator('#graphics-status').waitFor({timeout:25000});
  await p.locator('#ob-next').click();await stage(p,'words');assert(await p.locator('.ob-words').isVisible());
  await p.locator('#journey-exit').click();await p.waitForURL('**/newtab.html');assert.deepEqual(await get('kindedJourneyV1'),completed);
  console.log('GRAPHICS_FALLBACK_AND_RETRY PASS');
 }finally{await ctxClose();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
async function ctxClose(){if(c){await c.close();c=null}}
