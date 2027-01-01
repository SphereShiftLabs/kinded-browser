'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process'),http=require('node:http'),https=require('node:https'),{chromium}=require('../node_modules/playwright');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-managed-kid-')),profile=path.join(tmp,'profile'),ext=path.join(tmp,'extension');
const source=path.join(__dirname,'kinded-core'),baseReg='HKLM\\SOFTWARE\\Policies\\Chromium';let c,server,tls,reg,id,created=false;const hits=[];
const regExec=(...args)=>cp.execFileSync('reg.exe',[...args,'/reg:64'],{stdio:['ignore','pipe','pipe'],encoding:'utf8'});
function exists(k){try{regExec('query',k);return true}catch{return false}}
async function start(){
 c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,ignoreHTTPSErrors:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--host-resolver-rules=MAP * 127.0.0.1','--no-proxy-server']});
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:120000});
 const base='chrome-extension://'+new URL(w.url()).host+'/';const side=await c.newPage();await side.goto(base+'sidecar.html');await side.locator('body[data-ready=true]').waitFor({timeout:120000});return {w,base,side}
}
const rpc=(side,type,op,extra={})=>side.evaluate(m=>chrome.runtime.sendMessage(m),{type,op,...extra});
const fixture=(req,res)=>{hits.push({host:req.headers.host,url:req.url});res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><p id="fixture">Local managed test</p>')};
const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',r));
(async()=>{try{
 assert(!exists(baseReg),'Existing Chromium policy tree; do not run test');
 fs.cpSync(source,ext,{recursive:true,filter:p=>!path.basename(p).includes('.bak-')&&path.basename(p)!=='_metadata'});
 const key=path.join(tmp,'fixture.key'),cert=path.join(tmp,'fixture.crt');cp.execFileSync('C:/Program Files/Git/usr/bin/openssl.exe',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=example.org'],{stdio:'ignore'});
 server=http.createServer(fixture);tls=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},fixture);await listen(server);await listen(tls);
 const port=server.address().port,ssl=tls.address().port;
 let {w,base,side}=await start();id=new URL(base).host;assert(/^[a-p]{32}$/.test(id));reg=baseReg+'\\3rdparty\\extensions\\'+id+'\\policy';
 assert(!(await rpc(side,'kinded-kid','status')).value.active,'Adult fixture unexpectedly managed');
 assert((await rpc(side,'kinded-prefs','patch',{patch:{tools:{adblock:false,scamGuard:false}}})).ok);
 assert((await rpc(side,'kinded-clean','category',{cat:'porn',on:false})).ok);
 const adult=await w.evaluate(()=>chrome.storage.local.get('prefs'));assert.equal(adult.prefs.tools.adblock,false);assert.equal(adult.prefs.clean.porn,false);
 await c.close();c=null;
 assert(!exists(baseReg),'Policy root appeared');created=true;
 regExec('add',reg,'/v','KidModeEnabled','/t','REG_DWORD','/d','1','/f');
 regExec('add',reg,'/v','KidAllowedHostsJson','/t','REG_SZ','/d','["example.org"]','/f');
 ({w,base,side}=await start());
 await side.waitForFunction(async()=>{const k=await chrome.runtime.sendMessage({type:'kinded-kid',op:'status'});return k?.ok&&k.value.active&&k.value.valid},null,{timeout:30000});
 const raw=await w.evaluate(()=>chrome.storage.managed.get(null));assert.equal(raw.KidModeEnabled,1);assert.deepEqual(JSON.parse(raw.KidAllowedHostsJson),['example.org']);
 let p=(await rpc(side,'kinded-prefs','read')).value;assert(p.kid.active&&p.tools.adblock&&p.tools.scamGuard&&Object.values(p.clean).every(Boolean));
 await side.waitForFunction(async()=>{const r=await chrome.runtime.sendMessage({type:'kinded-protection',op:'health'});return r?.ok&&r.value.healthy&&r.value.enabled.length===16},null,{timeout:30000});
 const rules=await w.evaluate(()=>chrome.declarativeNetRequest.getDynamicRules());assert.equal(rules.filter(x=>[1800001,1800002,1800003].includes(x.id)).length,3);
 assert(!(await rpc(side,'kinded-prefs','patch',{patch:{tools:{adblock:false}}})).ok);
 assert(!(await rpc(side,'kinded-prefs','patch',{patch:{tools:{scamGuard:false}}})).ok);
 assert(!(await rpc(side,'kinded-clean','category',{cat:'porn',on:false,pin:'123456'})).ok);
 assert(!(await rpc(side,'kinded-clean','unlock',{pin:'123456'})).ok);
 assert(!(await rpc(side,'kinded-kid','setAllowlist',{hosts:['example.net']})).ok);
 const local=await w.evaluate(()=>chrome.storage.local.get('prefs'));assert.equal(local.prefs.tools.adblock,false);assert.equal(local.prefs.clean.porn,false);
 const page=await c.newPage();await page.goto('https://example.org:'+ssl+'/');assert.equal(await page.locator('#fixture').textContent(),'Local managed test');
 for(const u of ['https://example.net:'+ssl+'/','http://example.org:'+port+'/'])await assert.rejects(page.goto(u),/ERR_BLOCKED_BY_CLIENT/);
 assert(!hits.some(h=>h.host.startsWith('example.net:')||h.host==='example.org:'+port));
 await side.locator('#customize').click();await side.locator('[data-id=kidWalls]').click();await side.locator('[data-id=kidWalls][aria-pressed=true]').waitFor();await side.locator('#customize').click();await side.locator('[data-id=kidWalls]').click();await side.getByRole('heading',{name:'Kid walls',exact:true}).waitFor();assert(await side.getByText('Administrator-managed policy detected.',{exact:true}).isVisible());
 await side.locator('[data-id=clean]').click();await side.getByText('Clean web is controlled by your parent or administrator. All five categories stay protected.').waitFor();assert.equal(await side.locator('#detail input').count(),0);
 const opts=await c.newPage();await opts.goto(base+'options.html');await opts.getByText('Administrator-managed policy detected.',{exact:true}).waitFor();
 console.log('MANAGED POLICY PASS: actual Windows managed storage, forced 16 rulesets, locked controls, protected adult preferences, supplemental network allowlist, actual Lightbar and settings');
 await c.close();c=null;regExec('delete',reg,'/f');
 ({w,base,side}=await start());
 const k=(await rpc(side,'kinded-kid','status')).value;assert(k.active&&!k.valid&&k.hosts.length===0,'Managed removal must fail closed');
 await side.waitForFunction(async()=>{const r=await chrome.runtime.sendMessage({type:'kinded-protection',op:'health'});return r?.ok&&r.value.healthy},null,{timeout:30000});
 await w.evaluate(()=>KindedKid.reconcile());const deny=await c.newPage();await assert.rejects(deny.goto('https://example.org:'+ssl+'/'),/ERR_BLOCKED_BY_CLIENT/);
 console.log('MANAGED LOSS PASS: latched managed profile remains restricted on missing policy after restart');
 }finally{if(c)await c.close();if(created&&reg){
  // Remove only the unique test extension policy subtree and its empty parents.
  if(exists(reg))regExec('delete',reg,'/f');
  for(const k of [baseReg+'\\3rdparty\\extensions\\'+id,baseReg+'\\3rdparty\\extensions',baseReg+'\\3rdparty',baseReg]){
   if(!exists(k))continue;const text=regExec('query',k);const lines=text.trim().split(/\r?\n/).filter(x=>x.trim());if(lines.length===1)regExec('delete',k,'/f')
  }
 }
 for(const s of [server,tls])if(s)await new Promise(r=>s.close(r));try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}
 }
 assert(!exists(baseReg),'Temporary Chromium registry tree not cleaned');
 console.log('MANAGED FIXTURE CLEANUP PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
