const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
const app=process.argv[2],out=process.argv[3],user=process.argv[4],ext=path.join(app,'kinded-core');
const c=await chromium.launchPersistentContext(user,{executablePath:path.join(app,'Chrome-bin/chrome.exe'),headless:true,viewport:{width:1440,height:850},ignoreDefaultArgs:['--disable-extensions'],args:['--enable-unsafe-swiftshader','--load-extension='+ext,'--no-default-browser-check']});
try{
const until=async(fn,n=120)=>{for(let k=0;k<n;k++){const v=await fn();if(v)return v;await new Promise(r=>setTimeout(r,250))}throw Error('Timeout: '+fn)};
c.on('page',q=>q.on('pageerror',e=>console.log(e.message.slice(0,140))));
const home=()=>c.pages().find(x=>x.url().endsWith('/orbit.html'));
const p=await until(home,240);
await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.15,null,{timeout:25000});
console.log('Splash playing',await p.locator('video').evaluate(v=>[v.currentTime,v.duration,v.videoWidth]));
await p.waitForSelector('#splash',{state:'hidden',timeout:30000});await p.waitForTimeout(900);assert(p.url().endsWith('orbit.html'));console.log('Returning user home');
await p.waitForSelector('nav svg');assert.equal(await p.locator('nav svg').count(),7);
await p.waitForTimeout(1100);assert(await p.locator('#splash').isHidden());
await p.screenshot({path:path.join(out,'v16-Home.png')});
await p.getByText('Kinded Clean Up',{exact:true}).click();await p.waitForURL('**/cleanup.html');
await p.waitForSelector('[data-ready]');await p.screenshot({path:path.join(out,'v16-Cleanup.png')});
const panels=()=>p.evaluate(async()=> (await chrome.runtime.getContexts({contextTypes:['SIDE_PANEL']})).length);
assert.equal(await panels(),0);
console.log('dashboard ready');await p.locator('form input').fill('Review phrase');await p.locator('form button').click();await p.locator('input[type=checkbox]').check();await p.waitForSelector('#progress:has-text("1 completed")');await p.reload();await p.waitForSelector('input:checked');for(const b of await p.locator('#tasks button').all())await p.locator('#tasks button').first().click();await p.waitForSelector('#tasks:empty',{state:'attached'});console.log('Queue persisted and removed');await p.getByText('Welcome',{exact:true}).click();
await p.locator('#lightbar-open').click();await until(panels,40);console.log('7 links, dashboard and native Lightbar PASS');
}finally{await c.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
