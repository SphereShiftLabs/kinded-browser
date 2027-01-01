const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
const app=process.argv[2],w=process.argv[3],user=fs.mkdtempSync(path.join(w,'ntp-')),ext=path.join(app,'kinded-core');
fs.cpSync(path.join(w,'new-user-L97wxX/Default/Local Extension Settings'),path.join(user,'Default/Local Extension Settings'),{recursive:true});
const c=await chromium.launchPersistentContext(user,{executablePath:path.join(app,'Chrome-bin/chrome.exe'),headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--force-dark-mode','--load-extension='+ext+','+path.join(app,'kinded-theme'),'--no-default-browser-check']});
try{
const show=()=>console.log(c.pages().map(p=>p.url()));

const p=c.pages()[0];await p.waitForURL('**/orbit.html',{timeout:60000});await p.waitForTimeout(7500);
assert.equal(await p.locator('nav>*').count(),8);assert.equal(await p.locator('#substack').getAttribute('href'),'https://joetruax.substack.com/p/i-dont-want-an-artificial-overlord?r=9rakfk&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true');
assert(await p.locator('#substack img').evaluate(i=>i.naturalWidth===1080))
for(const [width,height] of [[1440,850],[1024,650],[768,670],[390,770],[320,640]]){
await p.setViewportSize({width,height});await p.waitForTimeout(350);
const chromeColors=await p.evaluate(()=>['header','.top','footer'].map(s=>getComputedStyle(document.querySelector(s)).backgroundColor));
assert(chromeColors.every(c=>c==='rgb(27, 29, 34)'));assert((await p.locator('#browser-version').innerText()).includes('0.6.16'));
console.log(width,await p.evaluate(()=>{
const els=[...document.querySelectorAll('nav i,nav span,.mark,h1')].map(el=>el.getBoundingClientRect());
let collisions=[];els.forEach((a,i)=>els.slice(i+1).forEach((b,j)=>{if(a.x<b.right&&b.x<a.right&&a.y<b.bottom&&b.y<a.bottom)collisions.push([i,i+j+1])}));return collisions}));
if([1440,390].includes(width))await p.screenshot({path:path.join(w,'Kinded16-'+width+'.png')})
}
await c.serviceWorkers()[0].evaluate(()=>chrome.tabs.create({}));await new Promise(r=>setTimeout(r,1800));show();
assert(c.pages().every(p=>p.url().endsWith('/orbit.html')))
}finally{await c.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

