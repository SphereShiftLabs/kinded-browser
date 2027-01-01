'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),https=require('node:https'),cp=require('node:child_process'),{chromium}=require('../node_modules/playwright');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-threat-')),ext=path.join(__dirname,'kinded-core'),hits=[];let c,server,tls;
const data=require('./kinded-core/shield-data/threat-phishing.json');
const threat=data.flatMap(r=>r.condition.requestDomains).find(h=>/^[a-z][a-z0-9-]+\.com$/.test(h));
const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',r));
const respond=(req,res)=>{hits.push({host:req.headers.host,url:req.url,restrict:req.headers['youtube-restrict']});res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><p id="fixture">Local test only</p>')};
(async()=>{try{
assert(threat);const key=path.join(profile,'fixture.key'),cert=path.join(profile,'fixture.crt');cp.execFileSync('C:/Program Files/Git/usr/bin/openssl.exe',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=fixture.test'],{stdio:'ignore'});
server=http.createServer(respond);tls=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},respond);await listen(server);await listen(tls);const port=server.address().port,ssl=tls.address().port;
c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,ignoreHTTPSErrors:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--host-resolver-rules=MAP * 127.0.0.1','--no-proxy-server']});
const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:120000});const base='chrome-extension://'+new URL(w.url()).host+'/';const side=await c.newPage();await side.goto(base+'sidecar.html');await side.locator('body[data-ready=true]').waitFor({timeout:120000});const page=await c.newPage();
console.log('RULESETS',await w.evaluate(()=>chrome.declarativeNetRequest.getEnabledRulesets()));
const patch=tools=>side.evaluate(patch=>chrome.runtime.sendMessage({type:'kinded-prefs',op:'patch',patch}),{tools});
const clean=(on)=>side.evaluate(on=>chrome.runtime.sendMessage({type:'kinded-clean',op:'category',cat:'porn',on}),on);
await page.goto('http://'+threat+':'+port+'/');await page.getByRole('heading',{name:'Scam guard blocked a known threat'}).waitFor({timeout:10000});assert(!hits.some(h=>h.host.startsWith(threat+':')));console.log('THREAT BLOCK PASS');
await page.goto('http://paypa1.test:'+port+'/');const cd=await c.newCDPSession(page);await cd.send('DOM.enable');const flatten=n=>[n,...(n.children||[]).flatMap(flatten),...(n.shadowRoots||[]).flatMap(flatten)];
await page.waitForTimeout(350);assert(flatten((await cd.send('DOM.getDocument',{depth:-1,pierce:true})).root).some(n=>n.nodeValue?.includes('looks like paypal')));assert((await patch({scamGuard:false})).ok);await page.waitForTimeout(300);assert(!flatten((await cd.send('DOM.getDocument',{depth:-1,pierce:true})).root).some(n=>n.nodeValue?.includes('looks like paypal')));assert((await patch({scamGuard:true})).ok);console.log('LOOKALIKE PASS');
for(const [host,p,key,value] of [['www.google.com','/search?q=test&safe=off','safe','active'],['www.bing.com','/search?q=test&adlt=off','adlt','strict'],['duckduckgo.com','/?q=test&kp=-2','kp','1']]){
 await page.goto('https://'+host+':'+ssl+p,{timeout:15000});const u=new URL(page.url());console.log('SAFE',host,u.search);assert.equal(u.searchParams.get(key),value);assert.equal(u.searchParams.get('q'),'test')
}
await page.goto('https://www.youtube.com:'+ssl+'/watch?v=fixture',{timeout:15000});assert(hits.some(h=>h.host.startsWith('www.youtube.com:')&&h.restrict==='Strict'));console.log('YOUTUBE HEADER PASS');
assert((await clean(false)).ok);await page.goto('https://www.google.com:'+ssl+'/search?q=test&safe=off',{timeout:15000});assert.equal(new URL(page.url()).searchParams.get('safe'),'off');await page.goto('https://www.youtube.com:'+ssl+'/watch?v=fixture',{timeout:15000});assert.equal(hits.filter(h=>h.host.startsWith('www.youtube.com:')&&h.url.startsWith('/watch')).at(-1).restrict,undefined);assert((await clean(true)).ok);
console.log('THREAT PASS: listed threat blocked before network, local lookalike warning and pause, Google/Bing/DuckDuckGo actual URL enforcement, actual YouTube strict header, adult category toggling');
}finally{if(c)await c.close();for(const s of [server,tls])if(s)await new Promise(r=>s.close(r));try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
