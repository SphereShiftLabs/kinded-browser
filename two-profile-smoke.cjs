'use strict';
// End-to-end release rehearsal. Both adult accounts and their posts exist
// only in memory on this computer. No API credentials, accounts or live writes.
const {chromium}=require('../node_modules/playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {pathToFileURL}=require('url');
const root=fs.mkdtempSync(path.join(require('os').tmpdir(),'kinded-pair-'));
const packageApp=process.env.KINDED_TEST_APP;
const ext=packageApp?path.join(packageApp,'kinded-core'):path.join(__dirname,'kinded-core');
const exe=packageApp?path.join(packageApp,'Chrome-bin','chrome.exe'):require('./stable-path.cjs');
const staged=path.resolve(__dirname,'../../../Event-Horizon/_work/kinded-marks-20261214/api/_kinded/kinded-api.js');
const contexts=[];
const from='this is a stupid idea',to='this is a bad idea',text=from+' for a bus route in our neighborhood.';
let server, origin, failLookup=false, posted='', approvals=0;
function pass(what){console.log('PASS',what); approvals++;}
const row=(author,body)=>'<div class="comment"><a class="author">'+author+'</a> <time>just now</time><p class="body">'+body+'</p><button>Reply</button></div>';
async function closedButton(c,p,label){const client=await c.newCDPSession(p);await client.send('DOM.enable');const {root}=await client.send('DOM.getDocument',{depth:-1,pierce:true});const flat=n=>[n,...(n.children||[]).flatMap(flat),...(n.shadowRoots||[]).flatMap(flat)];const b=flat(root).find(n=>n.nodeName==='BUTTON'&&n.children?.some(t=>t.nodeValue===label));assert(b,'Closed-shadow button '+label);const o=await client.send('DOM.resolveNode',{nodeId:b.nodeId});await client.send('Runtime.callFunctionOn',{objectId:o.object.objectId,functionDeclaration:'function(){this.click()}'});await client.detach()}
async function newProfile(name){
  const c=await chromium.launchPersistentContext(path.join(root,name),{headless:true,executablePath:exe,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
  contexts.push(c);
  await c.route('https://sphereshiftlabs.com/**',r=>r.fulfill({json:{items:[],swaps:[]}}));
  const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js')});
  const options=await c.newPage();
  await w.evaluate(async base=>{Kinded.API=base;await chrome.storage.local.set({markSettings:{on:true,line:true},kindedJourneyV1:{completed:true}});await kindedSync();},origin+'/api/kinded/');
  await options.goto(new URL('options.html',w.url()).href);
  const reply=await options.evaluate(name=>chrome.runtime.sendMessage({type:'kinded-social',op:'social',data:{do:'signup',name,birthYear:1980}}),name);
  assert(reply.ok&&reply.value?.account,reply.error||reply.value?.error||'No account');
  const page=await c.newPage();
  return {c,w,page,options};
}
(async()=>{
  const {makeKinded,memoryStore}=await import(pathToFileURL(staged).href);
  const store=memoryStore(), k=makeKinded({store,env:{EXPORT_KEY:'fixture-only'}});
  const {makeMarks,marksStore}=await import(pathToFileURL(path.join(path.dirname(staged),'marks-route.js')).href);
  const buckets=new Map();
  async function redis(command,key,field,value){
    if(command==='EVAL')return 1;
    if(command==='MSETNX'){
      if(await store.get(key)||await store.get(value))return 0;
      await store.put(key,JSON.parse(field));await store.put(value,JSON.parse(arguments[4]));return 1;
    }
    if(!buckets.has(key))buckets.set(key,new Map());
    const bucket=buckets.get(key);
    if(command==='HGET')return bucket.get(field);
    if(command==='HVALS')return [...bucket.values()];
    if(command==='HSET')return bucket.set(field,value);
    if(command==='HDEL')return bucket.delete(field);
    throw Error('Unexpected Redis operation');
  }
  const comments=makeMarks({store:marksStore(store,redis),redis,enabled:true});
  server=http.createServer(async(req,res)=>{
    const chunks=[];for await(const ch of req)chunks.push(ch);
    const raw=Buffer.concat(chunks).toString();
    if(req.url.startsWith('/api/')){
      if(failLookup && (raw.includes('"do":"marks"')||req.url.includes('list=marks'))){res.writeHead(503);return res.end('{}');}
      const request=new Request(origin+req.url,{method:req.method,headers:req.headers,body:raw||undefined});
      const r=await (new URL(request.url).searchParams.get('a')==='social'?comments(request):k.handle(request));
      res.writeHead(r.status,{'content-type':'application/json','cache-control':'no-store'});return res.end(Buffer.from(await r.arrayBuffer()));
    }
    if(req.url==='/post'){posted=raw;res.end('ok');return;}
    res.setHeader('content-type','text/html;charset=utf-8');res.setHeader('cache-control','no-store');
    res.end('<!doctype html><meta charset="utf-8"><title>Town hall</title>'+
      '<p id="quotes">“'+from+'” and '+from+'</p><p id="split">She said “<b>'+from+'</b>” today.</p>'+
      '<blockquote>'+from+'</blockquote><p id="single">He said &apos;'+from+'&apos;.</p><a id="link" href="#">'+from+'</a>'+
      '<p id="fake" class="kinded-peek">Original site content</p>'+
      '<textarea id="private" placeholder="Private message"></textarea><textarea id="notes"></textarea>'+
      '<section id="thread">'+['Ann','Bob','Cam'].map((n,i)=>row(n,'This is another public comment from a different reader number '+i)).join('')+
      (posted?row('alicepost',posted):'')+'</section>'+
      '<form id="form"><textarea id="box" placeholder="Add a comment"></textarea><button id="send">Post</button></form>'+
      '<script>form.onsubmit=async e=>{e.preventDefault();const body=box.value;await fetch("/post",{method:"POST",body});const copy=thread.firstElementChild.cloneNode(true);copy.removeAttribute("style");copy.removeAttribute("data-kinded-hidden");copy.querySelector("a").textContent="alicepost";copy.querySelector("p").textContent=body;thread.append(copy);box.value=""}</script>');
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
  const a=await newProfile('alicepost'),b=await newProfile('bobreads');
  pass('Separate adult profiles signed up using the staged comments-only API');
  const proposed=await a.w.evaluate(({from,to})=>Kinded.call('submit',{from,to}),{from,to});
  assert.equal(proposed.status,'pending');
  const review=async act=>(await fetch(origin+'/api/kinded/?a=owner',{method:'POST',headers:{'content-type':'application/json','x-owner-key':'fixture-only'},body:JSON.stringify({do:act,id:proposed.id})})).json();
  await review('approve');await b.w.evaluate(()=>kindedSync());
  const p=b.page;
  await p.goto(origin+'/article');
  await p.waitForFunction(to=>document.querySelector('#quotes').textContent.endsWith(to),to);
  assert.equal(await p.locator('#quotes').textContent(),'“'+from+'” and '+to);
  for(const selector of ['#split','#single','blockquote','#link'])assert((await p.locator(selector).textContent()).includes(from));
  pass('Proposed wording was approved and synced, with quoted text, split quotes, block quotes and links intact');
  await b.w.evaluate(()=>chrome.storage.local.set({kinded:{on:true,peek:true}}));
  await p.locator('#quotes .kinded-peek').waitFor();
  assert.equal(await p.locator('#quotes .kinded-peek').count(),1);
  await p.locator('#quotes .kinded-peek').click();
  assert.equal(await p.locator('#quotes').textContent(),'“'+from+'” and '+from);
  await b.w.evaluate(()=>chrome.storage.local.set({kinded:{on:true,peek:false}}));
  assert.equal(await p.locator('#fake').textContent(),'Original site content');
  pass('Tap to reveal and restore work without changing site-owned elements');
  a.page.on('pageerror',e=>console.error('fixture',e.message));
  await a.page.goto(origin+'/article');
  for(const selector of ['#private','#notes']){
    await a.page.locator(selector).pressSequentially('Do not change my private notes');await a.page.waitForTimeout(350);
    assert.equal(await a.page.locator(selector).inputValue(),'Do not change my private notes');
  }
  pass('Private messages and generic text areas left untouched');
  await a.page.locator('#box').pressSequentially(text,{delay:10});
  await a.page.waitForFunction(()=>document.querySelector('#box').value.includes('Kinded User'),null,{timeout:8000});
  await a.page.locator('#send').click();
  if (!posted) { await a.page.waitForTimeout(400); if (!posted) { await closedButton(a.c,a.page,'Send it as is'); await a.page.locator('#send').click(); } }
  await a.page.locator('[data-kinded-mark-chip="marked"]').waitFor({state:'attached',timeout:14000}).catch(async err=>{
    console.error({posted,thread:await a.page.locator('#thread').innerHTML(),box:await a.page.locator('#box').inputValue()}); throw err;
  });
  assert(posted.startsWith(text));
  await p.reload();await p.locator('kinded-view-bar[data-kinded-count="1/4"]').waitFor({timeout:12000});
  assert.equal(await p.locator('.author:visible').innerText(),'alicepost');
  assert((await p.locator('.body:visible').innerText()).startsWith(to));
  assert.equal(await p.locator('kinded-view-badge').count(),1);
  for(const key of await store.list('kinded/'))assert(!JSON.stringify(await store.get(key)).includes('bus route in our neighborhood'));
  pass('A posted and signed a mark. B saw only that comment, with kinder wording. The mark service stored no comment body');
  await b.options.locator('[data-key="viewSettings.kindedOnly"]').uncheck();
  await p.waitForFunction(()=>!document.querySelector('kinded-view-bar'));
  assert.equal(await p.locator('.author:visible').count(),4);
  assert.equal(await p.locator('kinded-view-badge').count(),0);
  pass('Turning filtering off restored the open tab immediately');
  failLookup=true;
  await b.options.locator('[data-key="viewSettings.kindedOnly"]').check();
  await p.locator('kinded-view-bar[data-kinded-count="unavailable"]').waitFor({timeout:12000});
  assert.equal(await p.locator('.author:visible').count(),4);
  pass('A failed lookup left all comments visible with a retry option');
  failLookup=false;
  await p.reload();await p.locator('kinded-view-bar[data-kinded-count="1/4"]').waitFor();
  await p.locator('.comment').last().locator('.body').evaluate(n=>n.textContent='A different comment on a recycled page element');
  await p.locator('kinded-view-bar[data-kinded-count="0/4"]').waitFor();
  assert.equal(await p.locator('kinded-view-badge').count(),0);
  pass('A reused comment element lost its old badge and was rechecked');
  await review('pull');await b.w.evaluate(()=>kindedSync());
  await p.waitForFunction(from=>document.querySelector('#quotes').textContent.endsWith(from),from);
  pass('Removing the approved phrase restored the original on an open page');
  console.log('TWO PROFILE PASS',approvals);
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  for(const c of contexts)await c.close().catch(()=>{});
  server?.close();fs.rmSync(root,{recursive:true,force:true,maxRetries:5});
});
