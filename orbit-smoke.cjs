const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const ext=process.argv[2]||path.resolve('kinded-core'),user=fs.mkdtempSync(path.resolve('dist/home-')),out=process.argv[3];
 for(let boot=0;boot<1;boot++){
 const c=await chromium.launchPersistentContext(user,{executablePath:process.argv[4]||require('./stable-path.cjs'),headless:true,viewport:{width:1440,height:850},args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
 try{
 let solar=0;
 await c.route('https://sphereshiftlabs.com/NameOurHome/**',r=>{solar++;return r.fulfill({contentType:'text/html',body:'<title>Campaign</title>'})});
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{timeout:30000});
 const url=w.url().replace('worker.js','');
 for(let i=0;i<60&&!c.pages().some(p=>p.url()===url+'welcome.html');i++)await new Promise(r=>setTimeout(r,200));
 console.log('start',boot,c.pages().map(p=>p.url()));
 const p=c.pages().find(p=>p.url()===url+'welcome.html');assert(p);p.setDefaultTimeout(12000);
 p.on('pageerror',e=>console.error('page',e.message));
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.2);
 console.log('playing',await p.locator('video').evaluate(v=>v.duration));
 if(!boot){
 await p.locator('#skip').click();await p.waitForURL('**/NameOurHome/**');assert.equal(solar,1);
 await p.goto(url+'welcome.html');
 }else await p.locator('#skip').click();
 await p.waitForTimeout(750);assert(await p.locator('#splash').isHidden());assert.equal(await p.locator('nav>*').count(),7);
 if(boot){assert.equal(solar,0);console.log('SECOND LAUNCH PASS');continue}
 await p.screenshot({path:path.join(out,'Kinded-Orbit.png')});
 for(const width of [1440,820,390]){
 await p.setViewportSize({width,height:850});
 await p.evaluate(()=>{for(const e of document.querySelectorAll('nav i, nav span')){const r=e.getBoundingClientRect();if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('a,button')!==e.parentElement)throw Error(e.parentElement.textContent)}});
 }
 await p.setViewportSize({width:1440,height:850});
 await p.locator('#access').click();await p.locator('#founders[open]').waitFor();await p.keyboard.press('Escape');
 await p.locator('#news').click();await p.locator('#announcements[open]').waitFor();await p.keyboard.press('Escape');
 await p.setViewportSize({width:820,height:680});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.locator('nav a').first().click();await p.locator('#detail input[type=checkbox]').nth(4).waitFor({state:'attached',timeout:20000});console.log('clean',await p.locator('#detail').innerText());assert(await p.locator('#detail input[type=checkbox]').count()>=5);
 console.log('FIRST LAUNCH PASS')
 }finally{await c.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
