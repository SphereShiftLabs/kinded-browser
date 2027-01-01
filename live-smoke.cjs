const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
const ext=process.argv[2]||path.resolve('kinded-core'),user=fs.mkdtempSync(path.resolve('dist/live-')),errors=[];
let c;
try{
c=await chromium.launchPersistentContext(user,{executablePath:process.argv[3]||require('./stable-path.cjs'),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{timeout:15000});
const base=new URL(w.url()).origin;
const url=w.url().replace(/worker.js$/,'');
await c.route('https://sphereshiftlabs.com/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html><body>Demo</body></html>'}));
for(let i=0;i<60&&!c.pages().some(p=>p.url().includes('NameOurHome'));i++)await new Promise(r=>setTimeout(r,250));
console.log('tabs',c.pages().map(p=>p.url().slice(0,95)));
assert(c.pages().some(p=>p.url().includes('NameOurHome/?onboarding=1&kinded=welcome')));
const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
await p.goto('https://sphereshiftlabs.com/orbits/?kinded=welcome').catch(()=>{});
await p.waitForURL(url+'live.html');await p.getByText('Most active chats').waitFor();
await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('unavailable'));
await p.locator('#personal').click();await p.getByText('Your activity',{exact:true}).waitFor();
await p.locator('nav a').first().click();await p.locator('a[href="live.html"]').first().waitFor();
console.log('home widths',await p.evaluate(()=>[document.body.scrollWidth,innerWidth]));
await p.locator('a[href="live.html"]').first().click();await p.waitForSelector('#earth');
await p.evaluate(()=>{data={status:'ok',rooms:[{page:'https://science.nasa.gov/',people:6,messages:9,last:Date.now(),created:Date.now(),rise:2,welcoming:5,regions:{Europe:5}}],regions:{Europe:5},pages:[{page:'javascript:alert(1)',people:6}]};render()});
assert.equal(await p.locator('a[href^="javascript:"]').count(),0);
await p.locator('#pins button').click();assert.equal(await p.locator('#region').inputValue(),'Europe');
await p.locator('#query').fill('missing');assert.equal(await p.locator('a[href*="nasa"]').count(),0);
await p.goto(url+'social.html?panel=account');await p.getByText('Create my Kinded account').waitFor();
console.log(errors);assert(!errors.length);console.log('LIVE NAV PASS');
}finally{await c?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
