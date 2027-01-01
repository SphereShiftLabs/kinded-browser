'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('../node_modules/playwright');
(async()=>{
 const [profile,port,mode='navigation']=process.argv.slice(2),devtools=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];
 const browser=await chromium.connectOverCDP('http://127.0.0.1:'+devtools,{timeout:10000});
 try{
 const c=browser.contexts()[0],allowed='https://example.org:'+port+'/';let p=c.pages().find(x=>x.url().includes('example.org'));if(!p){for(let i=0;i<80&&!p;i++){await new Promise(r=>setTimeout(r,150));p=c.pages().find(x=>x.url().includes('example.org'))||c.pages()[0]}}assert(p,'No native startup tab');console.log('Native startup tab:',p.url());
 await p.goto(allowed,{timeout:12000});assert.equal(await p.locator('h1').textContent(),'KINDED_NATIVE_POLICY_FIXTURE');
 if(mode==='baseline'){console.log('DISPOSABLE ACCOUNT BASELINE RENDER PASS');return}
 if(mode==='incognito'){
  assert.equal(await p.evaluate(()=>localStorage.getItem('kinded-policy-fixture')),'persistent','Incognito flag must not create private storage context');
  console.log('NATIVE INCOGNITO DISABLED PASS: --incognito retained regular persistent profile');
  return
 }
 await p.evaluate(()=>localStorage.setItem('kinded-policy-fixture','persistent'));
 for(const host of ['example.net','sub.example.org']){
  const blocked=await c.newPage();try{await blocked.goto('https://'+host+':'+port+'/',{timeout:10000});assert.match(await blocked.locator('body').innerText(),/blocked by your administrator|blocked by your organization|ERR_BLOCKED_BY_ADMINISTRATOR/i)}
  catch(e){assert.match(e.message,/ERR_BLOCKED_BY_ADMINISTRATOR/)}finally{await blocked.close()}
 }
 console.log('NATIVE ALLOWLIST PASS: approved HTTPS loaded; unrelated and unapproved subdomain blocked by administrator');
 // Reset Playwright's automation download override to the browser's default.
 // Otherwise CDP can override normal user download behavior in this diagnostic phase.
 const session=await browser.newBrowserCDPSession();await session.send('Browser.setDownloadBehavior',{behavior:'default',eventsEnabled:false});
 await p.goto(allowed);await p.locator('#download').click();await p.waitForTimeout(1800);
 await p.goto('chrome://downloads/');await p.waitForTimeout(1200);
 const downloadRows=await p.locator('downloads-item').evaluateAll(es=>es.map(e=>({text:e.shadowRoot?.textContent||e.textContent,data:e.data||e.data_||null})));
 console.log('NATIVE DOWNLOAD ROWS',JSON.stringify(downloadRows).slice(0,3000));
 const downloadDir=path.join(path.dirname(profile),'downloads');
 assert(!fs.existsSync(path.join(downloadDir,'kinded-test-download.txt')),'Native download escaped mandatory policy');
 assert(!fs.existsSync(downloadDir)||!fs.readdirSync(downloadDir).some(n=>n.endsWith('.crdownload')),'Unexpected partial download file');
 assert(downloadRows.some(r=>/blocked|interrupt|administrator|organization/i.test(JSON.stringify(r)))||downloadRows.length===0,'Unexpected native download status');
 console.log('NATIVE DOWNLOAD BLOCK PASS: native default download behavior, no file written');
 await p.goto('chrome://policy/');await p.waitForTimeout(800);
 const policyRows=await p.locator('policy-row').evaluateAll(es=>es.map(e=>(e.shadowRoot?.textContent||e.textContent||'').replace(/\s+/g,' ').trim()));
 console.log('POLICY ROWS',JSON.stringify(policyRows.filter(x=>/DownloadRestrictions|URLBlocklist|URLAllowlist|IncognitoModeAvailability|BrowserAddPersonEnabled|ExtensionDeveloperModeSettings|ForceGoogleSafeSearch|ForceYouTubeRestrict/.test(x))).slice(0,4000));
 // Chrome may block internal settings under the blanket URL policy. If accessible, check actual switches.
 for(const [url,kind] of [['chrome://extensions/','extensions'],['chrome://settings/people','profiles']]){
  try{
   await p.goto(url,{timeout:8000});
   const body=await p.locator('body').innerText();
   if(/blocked by your administrator|blocked by your organization/i.test(body)){console.log('NATIVE SETTINGS BLOCKED',kind);continue}
   if(kind==='extensions'){
    const toggle=p.locator('extensions-manager').locator('#devMode');
    if(await toggle.count()){assert.equal(await toggle.getAttribute('disabled')!==null||await toggle.getAttribute('aria-disabled')==='true',true,'Extension developer mode should be disabled');console.log('NATIVE EXTENSION DEVELOPER SWITCH DISABLED PASS')}
    else console.log('EXTENSIONS UI: developer mode control not exposed; inspect manually')
   }else console.log('PROFILES UI: navigation allowed; add-person policy requires manual UI qualification')
  }catch(e){if(/ERR_BLOCKED_BY_ADMINISTRATOR/.test(e.message))console.log('NATIVE SETTINGS BLOCKED',kind);else throw e}
 }
 }finally{try{const session=await browser.newBrowserCDPSession();await session.send('Browser.close')}catch{}await browser.close().catch(()=>{})}
})().catch(e=>{console.error(e);process.exitCode=1});
