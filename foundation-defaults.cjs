'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const {chromium}=require('../node_modules/playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-foundation-'));
 const binary=require('./stable-path.cjs'),ext=path.join(__dirname,'kinded-core');
 const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end('<title>J137 Foundation '+req.url+'</title><h1>Fixture '+req.url+'</h1>')});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const child=spawn(binary,['--user-data-dir='+profile,'--remote-debugging-port=0','--no-default-browser-check','--load-extension='+ext,'chrome://newtab/'],{stdio:'ignore'});
 let browser;
 try{
  const portfile=path.join(profile,'DevToolsActivePort');
  for(let i=0;i<200&&!fs.existsSync(portfile);i++)await wait(100);
  browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(portfile,'utf8').split(/\r?\n/)[0]);
  await wait(2000);
  const c=browser.contexts()[0], p=await c.newPage();
  await p.goto('chrome://settings/');await wait(800);
  const prefs=await p.evaluate(()=>new Promise(r=>chrome.settingsPrivate.getAllPrefs(r)));
  const get=k=>prefs.find(x=>x.key===k)?.value;
  assert.equal(get('homepage'),'https://sphereshiftlabs.com/');
  assert.equal(get('browser.show_home_button'),true);
  assert.equal(get('homepage_is_newtabpage'),false);
  assert.equal(get('download.prompt_for_download'),true);
  assert.equal(get('default_search_provider_data.template_url_data')?.url,'https://sphereshiftlabs.com/start/?q={searchTerms}');
  console.log('NATIVE_DEFAULTS PASS: Home visible, URL, native search, download prompt');
  const second=await c.newPage();assert(c.pages().includes(second));await second.close();assert(!c.pages().includes(second));
  await p.goto(base+'/one');await p.goto(base+'/two');await p.goBack({waitUntil:"commit",timeout:10000});assert.equal(p.url(),base+'/one');await p.goForward({waitUntil:"commit",timeout:10000});assert.equal(p.url(),base+'/two');await p.reload({waitUntil:"domcontentloaded",timeout:10000});assert.equal(p.url(),base+'/two');console.log('TAB_NAVIGATION PASS');
  const states=await p.evaluate(async()=>{const r={};for(const name of ['geolocation','notifications','camera','microphone','clipboard-read','accelerometer'])r[name]=(await navigator.permissions.query({name})).state;return r});
  assert.deepEqual(states,{geolocation:'prompt',notifications:'prompt',camera:'prompt',microphone:'prompt','clipboard-read':'prompt',accelerometer:'denied'});
  console.log('PERMISSIONS PASS',JSON.stringify(states));
  await p.evaluate(()=>localStorage.setItem('j137-test','fixture'));
  await p.goto('chrome://bookmarks/');await wait(500);
  const b=await p.evaluate(()=>chrome.bookmarks.create({title:'J137 isolated test',url:'https://example.test/'}));
  assert.equal(b.title,'J137 isolated test');await p.evaluate(id=>chrome.bookmarks.remove(id),b.id);
  console.log('BOOKMARK_ADD_REMOVE PASS');
  await p.goto('chrome://history/');await wait(700);
  assert((await p.getByText(/J137 Foundation/).count())>=2);console.log('HISTORY PASS');
  const n=await c.newPage();await n.goto('chrome://newtab/', {waitUntil:'domcontentloaded',timeout:10000});
  await n.locator('#search').waitFor({timeout:10000});
  if(await n.locator('#first-vision').evaluate(e=>e.open))await n.locator('#continue').click();
  await c.route('https://sphereshiftlabs.com/start/**',r=>r.fulfill({status:200,contentType:'text/html',body:'Kinded Search fixture'}));
  await n.locator('#search').fill('kindness & peace');await n.locator('#search-form button').click();
  await n.waitForURL('https://sphereshiftlabs.com/start/**');
  assert.equal(new URL(n.url()).searchParams.get('q'),'kindness & peace');console.log('NEWTAB_SEARCH PASS');
  await p.goto('chrome://settings/clearBrowserData');await wait(1000);
  for(const label of ['Browsing history','Cookies and other site data']){
   const cb=p.locator('settings-checkbox').filter({hasText:label}).first();
   await cb.waitFor({timeout:10000});
   if(!await cb.evaluate(e=>e.checked??e.shadowRoot?.querySelector('cr-checkbox')?.checked))await cb.click();
   assert(await cb.evaluate(e=>e.checked??e.shadowRoot?.querySelector('cr-checkbox')?.checked),'Expected selection: '+label);
  }
  await p.locator('#deleteButton').click({timeout:10000});
  await p.locator('#deleteButton').waitFor({state:'hidden',timeout:20000});
  await p.goto('chrome://history/');await wait(800);
  assert.equal(await p.getByText(/J137 Foundation/).count(),0,'Fixture history must be cleared');
  await p.goto(base+'/after');assert.equal(await p.evaluate(()=>localStorage.getItem('j137-test')),null,'Fixture site data must be cleared');
  console.log('HISTORY_AND_SITE_DATA_CLEAR PASS');

 }finally{if(browser)await browser.close().catch(()=>{});if(child.exitCode===null)child.kill();await new Promise(r=>server.close(r));await wait(700);try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});