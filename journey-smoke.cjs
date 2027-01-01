'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('../node_modules/playwright');
const ext=path.join(__dirname,'kinded-core'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-journey-'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));let c;
const stages=['hello','words','people','platform','maxintelligent','age','name','quiet','go'];
(async()=>{
 try{
  c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--enable-unsafe-swiftshader']});
  await c.route('https://sphereshiftlabs.com/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"swaps":[],"items":[]}'}));
  let w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'));if(!w)w=await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:15000});
  const base='chrome-extension://'+new URL(w.url()).host+'/';
  let p;for(let i=0;i<80;i++){p=c.pages().find(x=>x.url().endsWith('/onboard.html'));if(p)break;await wait(250)}
  assert(p,'First install did not automatically open journey');
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.locator('#welcome[open]').waitFor({timeout:15000});
  assert.deepEqual(await p.locator('.ob-step').evaluateAll(es=>es.map(e=>e.dataset.step)),stages);
  const stage=async s=>{await p.waitForFunction(s=>document.getElementById('welcome').dataset.stage===s,s,{timeout:20000});console.log('STAGE',s)};
  await stage('hello');
  await p.waitForFunction(()=>['webgpu','webgl2','none'].includes(document.getElementById('ob-world').dataset.engine),null,{timeout:30000});
  const engine=await p.locator('#ob-world').getAttribute('data-engine');console.log('RENDERER',engine);
  assert.notEqual(engine,'none','Real 3D renderer required');
  await p.waitForFunction(()=>{const c=document.getElementById('ob-world');return c.dataset.earthDay==='loaded'&&c.dataset.earthNight==='loaded'},null,{timeout:25000});
  console.log('BOTH_EARTH_TEXTURES_LOADED');
  for(const theme of ['feed','earth','words']){await p.locator('[data-theme="'+theme+'"]').click();await p.waitForFunction(t=>window.KindedWorld?.theme===t,theme);console.log('WORLD',theme)}
  for(const s of stages.slice(1,6)){await p.locator('#ob-next').click();await stage(s)}
  assert.match(await p.locator('[data-step="maxintelligent"]').innerText(),/Maxintelligent Humans/);
  await p.keyboard.press('End');await stage('age'); // can't jump over required age
  await p.locator('[data-age="adult"]').click();await stage('name');
  await p.locator('#welcome-name').fill('Fixture Name');await p.locator('#ob-next').click();await stage('quiet');
  await p.locator('#ob-next').click();await stage('go');
  await p.screenshot({path:path.join(__dirname,'evidence-private','pass02-journey-earth.png'),timeout:20000});
  await p.locator('.ob-go').click();await p.waitForURL('**/newtab.html',{timeout:20000});
  const done=await w.evaluate(async()=>(await chrome.storage.local.get(['kindedJourneyV1','kindedIntroSeen'])));
  assert.deepEqual(done.kindedJourneyV1,{schema:1,completed:true,age:'adult',name:'Fixture Name'});
  assert.equal(done.kindedIntroSeen,1);
  assert.equal(await p.locator('#first-vision').evaluate(e=>e.open),false);
  assert.deepEqual(errs,[]);
  console.log('NINE_STAGE_JOURNEY PASS: first install, real 3D, all worlds, Earth textures, age gate, optional name, completion');
 }finally{if(c)await c.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
