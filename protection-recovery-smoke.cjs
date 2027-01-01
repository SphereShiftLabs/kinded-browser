'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('../node_modules/playwright');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-protection-recovery-')),ext=path.join(__dirname,'kinded-core');let c;
async function launch(){c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:120000});const side=await c.newPage();await side.goto('chrome-extension://'+new URL(w.url()).host+'/sidecar.html');await side.locator('body[data-ready=true]').waitFor({timeout:120000});return {w,side}}
(async()=>{try{
let {w,side}=await launch();
const rpc=(page,type,op,extra={})=>page.evaluate(m=>chrome.runtime.sendMessage(m),{type,op,...extra});
const health=()=>rpc(side,'kinded-protection','health');
let h=await health();assert(h.ok&&h.value.healthy);const initial=h.value.enabled.slice().sort();assert(initial.includes('clean_porn')&&initial.includes('safe_search')&&initial.includes('threat_malware_1')&&initial.includes('easylist'));
assert((await rpc(side,'kinded-prefs','patch',{patch:{tools:{adblock:false}}})).ok);
assert((await rpc(side,'kinded-clean','lock',{pin:'582937'})).ok);
assert((await rpc(side,'kinded-clean','category',{cat:'gambling',on:false,pin:'582937'})).ok);
const before=await w.evaluate(()=>chrome.storage.local.get(['prefs','kindedCleanLockV1']));
await w.evaluate(()=>chrome.declarativeNetRequest.updateEnabledRulesets({disableRulesetIds:['clean_porn','safe_search','threat_phishing'],enableRulesetIds:['clean_gambling']}));
h=await health();assert(h.ok&&!h.value.healthy);assert.deepEqual(h.value.missing.sort(),['clean_porn','safe_search','threat_phishing']);assert.deepEqual(h.value.unexpected,['clean_gambling']);
await side.locator('#protection-link').click();await side.getByText('Protection needs attention.',{exact:true}).waitFor();await side.getByRole('button',{name:'Repair configured protection'}).click();await side.getByText('All configured protection rulesets are active.',{exact:true}).waitFor();
h=await health();assert(h.ok&&h.value.healthy);assert(!h.value.enabled.includes('easylist')&&!h.value.enabled.includes('clean_gambling'));
assert.deepEqual(await w.evaluate(()=>chrome.storage.local.get(['prefs','kindedCleanLockV1'])),before);
assert(!(await rpc(side,'kinded-clean','category',{cat:'gambling',on:true,pin:'000000'})).ok);
assert((await rpc(side,'kinded-clean','category',{cat:'gambling',on:true,pin:'582937'})).ok);
await w.evaluate(()=>chrome.declarativeNetRequest.updateEnabledRulesets({disableRulesetIds:['threat_phishing']}));
assert(!(await health()).value.healthy);await c.close();c=null;
({w,side}=await launch());
await side.waitForFunction(async()=>{const r=await chrome.runtime.sendMessage({type:'kinded-protection',op:'health'});return r?.ok&&r.value.healthy},null,{timeout:20000});
h=await health();assert(h.value.enabled.includes('threat_phishing'));assert(!h.value.enabled.includes('easylist'));assert((await rpc(side,'kinded-clean','read')).value.locked);
assert((await rpc(side,'kinded-clean','unlock',{pin:'582937'})).ok);
console.log('PROTECTION RECOVERY PASS: real native-rule drift, missing/unexpected detection, actual sidecar repair, PIN preserved, user opt-outs preserved, restart recovery');
}finally{if(c)await c.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
