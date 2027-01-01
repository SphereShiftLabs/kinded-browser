'use strict';
// Read-only public checks. Never open a personal profile, log in or post.
const {chromium}=require('../node_modules/playwright');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const app=path.resolve(process.env.KINDED_TEST_APP||path.join(__dirname,'dist','Kinded-'+require('./kinded-core/manifest.json').version,'app'));
const ext=path.join(app,'kinded-core'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-public-'));
(async()=>{
 let c;
 try {
  c=await chromium.launchPersistentContext(profile,{executablePath:path.join(app,'Chrome-bin','chrome.exe'),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
  const w=c.serviceWorkers().find(w=>w.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:w=>w.url().endsWith('/worker.js')});
  assert.equal(new URL(w.url()).hostname,'fnkkcmafkmadcdhcegkkholklnccigof');
  const result=await w.evaluate(async()=>{
    const get=async part=>{let r=await fetch('https://sphereshiftlabs.com/api/kinded/?a='+part,{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('API '+r.status);return r.json()};
    const list=await get('list'),bucket=await get('social&list=marks&bucket=0000'),inactive=await get('social&list=flagged');
    return {phrases:list.swaps.length,marks:Array.isArray(bucket.marks),closed:inactive.status==='closed'};
  });
  assert(result.phrases>=10&&result.marks&&result.closed);console.log('PASS live API',result);
  for(const [url,target] of [['https://en.wikipedia.org/wiki/Chicago','h1'],['https://news.ycombinator.com/','a.storylink,.titleline a'],['https://sphereshiftlabs.com/kinded/','body'],['https://www.youtube.com/','ytd-app'],['https://www.w3schools.com/html/html5_video.asp','video']]){
   const p=await c.newPage();
   try{
    const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:35000});assert(r.ok(),'HTTP '+r.status());
    await p.locator(target).first().waitFor({state:'visible',timeout:15000});
    if(target==='video'){
      await p.locator('video').first().evaluate(async v=>{v.muted=true;await Promise.race([v.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('playback timed out')),12000))]);});
      await p.waitForFunction(()=>document.querySelector('video').currentTime>1,null,{timeout:12000});
    }
    console.log('PASS',url,target==='video'?'played':'loaded');
   } catch(e){console.log('FAIL',url,e.message.split('\n')[0]);process.exitCode=1}finally{await p.close()}
  }
 }finally{if(c)await c.close();fs.rmSync(profile,{recursive:true,force:true,maxRetries:4})}
})().catch(e=>{console.error(e);process.exitCode=1});
