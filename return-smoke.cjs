const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('../node_modules/playwright');
const [work,app]=process.argv.slice(2),base=process.argv[4]||fs.mkdtempSync(path.join(work,'return-')),ext=path.join(base,'kinded-core'),user=path.join(base,'profile'),id='fnkkcmafkmadcdhcegkkholklnccigof';
(async()=>{
for(const mode of (process.argv[4]?['upgrade','restart']:['old','upgrade','restart'])){
 if(mode!=='restart')fs.cpSync(path.join(mode==='old'?path.join(work,'pkg/app'):__dirname,'kinded-core'),ext,{recursive:true});
 const c=await chromium.launchPersistentContext(user,{executablePath:path.join(app,'Chrome-bin/chrome.exe'),headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--load-extension='+ext,'--no-default-browser-check']});
 try{
 await c.route('https://sphereshiftlabs.com/**',r=>r.fulfill({contentType:'text/html',body:'<title>offline</title>'}));
 let w=c.serviceWorkers().find(w=>w.url().startsWith('chrome-extension://'+id))||await c.waitForEvent('serviceworker',{timeout:45000});
 await new Promise(r=>setTimeout(r,2400));
 console.log(mode,w.url(),c.pages().map(p=>p.url()),await w.evaluate(()=>chrome.runtime.getManifest().version));
 if(mode==='old'){
 await w.evaluate(()=>chrome.storage.local.set({kindedIntroSeen:1,preserveTester:true}));
 continue;
 }
 assert(await w.evaluate(async()=>!!(await chrome.storage.local.get('preserveTester')).preserveTester));
 const home=c.pages().find(p=>p.url().endsWith('/welcome.html'));if(!home)console.log(await w.evaluate(async()=>[await chrome.tabs.query({}).then(t=>t.map(x=>[x.url,x.pendingUrl,x.active])),await chrome.storage.session.get('openingShown')]));assert(home);
 if(await home.locator('#skip').isVisible())await home.locator('#skip').click();
 await home.locator('nav svg').first().waitFor({timeout:10000});
 home.on('console',m=>{if(m.text().includes('Lightbar'))console.log(m.text())});await home.locator('#lightbar-open').click();
 await home.waitForFunction(()=>document.querySelector('#lightbar-open').dataset.opened==='true',null,{timeout:7000}).catch(()=>console.log('panel pending'));
 console.log('Lightbar opened',await w.evaluate(async()=> (await chrome.runtime.getContexts({contextTypes:['SIDE_PANEL']})).length));
 await home.screenshot({path:path.join(work,'Lightbar-Home.png')});
 const tab=await w.evaluate(()=>chrome.tabs.create({}));await new Promise(r=>setTimeout(r,2000));
 const t=c.pages().at(-1);console.log('new tab',t.url(),await t.title());assert.equal(await t.locator('nav svg').count(),7);
 await t.goto('chrome-extension://'+id+'/onboard.html');await t.waitForURL('**/welcome.html',{timeout:10000});
 await t.goto('chrome-extension://'+id+'/onboard.html?replay=1');await t.waitForSelector('#kinded-version',{state:'attached',timeout:15000});console.log(await t.locator('#kinded-version').textContent());
 }finally{await c.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1})
