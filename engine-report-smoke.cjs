'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),http=require('node:http'),{chromium}=require('../node_modules/playwright');
const ext=path.join(__dirname,'kinded-core'),profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-engine-'));let c,server;
const received=[];let reject=false,malformed=false;
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
(async()=>{try{
// All engine logic must still be identical. Only the storage transport changes in Chromium.
const canonical=fs.readFileSync(path.join(__dirname,'../shared/engine.js'),'utf8')
  .replace('chrome.storage.local.get(', 'KindedPageData.get(')
  .replace('chrome.storage.onChanged.addListener(', 'KindedPageData.onChange(');
assert.equal(fs.readFileSync(path.join(ext,'shared.js'),'utf8'),canonical,'engine parity with isolated settings');
for(const a of ['swaps.js','kind-words.js'])assert.equal(hash(path.join(ext,a)),hash(path.join(__dirname,'../shared',a)),a+' canonical parity');
const validate=require('./kinded-core/list-validation.js');assert.throws(()=>validate({swaps:new Array(20001)}));assert.deepEqual(validate({swaps:[null,{id:'article1',from:'idiot',to:'person',article:true,ignored:'x'},{id:'bad',from:null,to:'x'}]}).swaps,[{id:'article1',from:'idiot',to:'person',article:true}]);
server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');let body='';for await(const x of req)body+=x;const a=u.searchParams.get('a');if(req.method==='POST')received.push({a,body:JSON.parse(body)});res.writeHead(a==='report'&&reject?429:200,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify(a==='report'?{status:reject?'slow':'ok'}:malformed?{wrong:true}:{updated:'article-fixture',swaps:[{id:'article1',from:'idiot',to:'person',article:true},{id:'invalid',from:null,to:'bad'}]}))});await new Promise(r=>server.listen(0,'127.0.0.1',r));
c=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
await c.route('https://example.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><p id="a">An idiot</p><p id="b">an <b>idiot</b></p><p id="harm">He will kill an idiot.</p><textarea>an idiot</textarea>'}));
const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});const base='chrome-extension://'+new URL(w.url()).host+'/';
await w.evaluate(async u=>{Kinded.API=u;await chrome.storage.local.set({kindedIntroSeen:1,kinded:{on:true,peek:false}});await kindedSync()},'http://127.0.0.1:'+server.address().port+'/api/kinded');
const list=await w.evaluate(async()=>(await chrome.storage.local.get('kindedList')).kindedList);assert.deepEqual(list.swaps,[{id:'article1',from:'idiot',to:'person',article:true}]);malformed=true;await w.evaluate(()=>kindedSync());assert.deepEqual(await w.evaluate(async()=>(await chrome.storage.local.get('kindedList')).kindedList.swaps),list.swaps);
const side=await c.newPage();await side.goto(base+'sidecar.html');await side.locator('body[data-ready=true]').waitFor();
const windowId=await side.evaluate(async()=>(await chrome.windows.getCurrent()).id);
const page=await c.newPage();await page.goto('https://example.test/');await page.bringToFront();await page.waitForFunction(()=>document.getElementById('a').textContent==='A person'&&document.getElementById('b').textContent==='a person');
assert.equal(await page.locator('#harm').textContent(),'He will kill an idiot.');assert.equal(await page.locator('textarea').inputValue(),'an idiot');
const rpc=(op,data={})=>side.evaluate(async m=>chrome.runtime.sendMessage(m),{type:'kinded-page-tool',op,windowId,...data});
const swaps=await rpc('swaps');assert(swaps.ok&&swaps.value[0].id==='article1'&&swaps.value[0].count===2);assert.equal(received.length,0);
assert.equal((await rpc('report',{id:'missing'})).ok,false);assert.equal(received.length,0);
reject=true;assert.equal((await rpc('report',{id:'article1'})).ok,false);reject=false;const accepted=await rpc('report',{id:'article1'});assert(accepted.ok);assert.equal(received.length,2);for(const x of received){assert.equal(x.a,'report');assert.deepEqual(Object.keys(x.body).sort(),['id','u']);assert.equal(x.body.id,'article1');assert.match(x.body.u,/^[a-z0-9]{24}$/)}
await side.locator('#feedback-link').click();await side.getByRole('heading',{name:'Feedback / Report'}).waitFor();await side.getByRole('button',{name:'This swap is wrong'}).waitFor();await side.getByRole('button',{name:'This swap is wrong'}).click();await side.getByRole('button',{name:'Reported',exact:true}).waitFor();
await side.evaluate(()=>chrome.runtime.sendMessage({type:'kinded-prefs',op:'patch',patch:{on:false}}));await page.waitForFunction(()=>document.getElementById('a').textContent==='An idiot'&&document.getElementById('b').textContent==='an idiot');assert.equal((await rpc('report',{id:'article1'})).ok,false);
console.log('ENGINE PASS: exact canonical engine/swap/dictionary parity, list validation and offline recovery, a/an inline and cross-node, harm/editable preservation, active-page report validation, HTTP failure, exact payload, actual sidecar feedback, pause restoration');
}finally{if(c)await c.close();if(server)await new Promise(r=>server.close(r));try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}})().catch(e=>{console.error(e);process.exitCode=1});
