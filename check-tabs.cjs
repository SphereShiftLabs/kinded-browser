const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
const app=process.argv[2],w=process.argv[3],user=fs.mkdtempSync(path.join(w,'ntp-')),ext=path.join(app,'kinded-core');
fs.cpSync(path.join(w,'new-user-L97wxX/Default/Local Extension Settings'),path.join(user,'Default/Local Extension Settings'),{recursive:true});
const c=await chromium.launchPersistentContext(user,{executablePath:path.join(app,'Chrome-bin/chrome.exe'),headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--force-dark-mode','--load-extension='+ext+','+path.join(app,'kinded-theme'),'--no-default-browser-check']});
try{
const show=()=>console.log(c.pages().map(p=>p.url()));
await new Promise(r=>setTimeout(r,9000));show();
const worker=c.serviceWorkers()[0];if(!worker)throw Error("missing worker")
await worker.evaluate(()=>chrome.tabs.create({}));await new Promise(r=>setTimeout(r,3500));show();
for(const p of c.pages()){assert(p.url().endsWith('welcome.html'));assert.equal(await p.locator('nav svg').count(),7);console.log(await p.title(),await p.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches))}
}finally{await c.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
