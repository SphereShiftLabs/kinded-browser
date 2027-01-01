'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('../node_modules/playwright');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-import-test-'));
 const ext=path.join(__dirname,'kinded-core');let c;
 try{
  c=await chromium.launchPersistentContext(dir,{executablePath:require('./stable-path.cjs'),headless:true,args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
  let w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'));if(!w)w=await c.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:10000});
  const p=c.pages()[0]||await c.newPage();
  await p.goto('chrome-extension://'+new URL(w.url()).host+'/newtab.html');
  await p.locator('#import-browser').waitFor({timeout:10000});
  await p.locator('#import-browser').click();
    async function findPage(needle){for(let i=0;i<60;i++){const page=c.pages().find(x=>x.url().includes(needle));if(page)return page;await new Promise(r=>setTimeout(r,200));}throw Error('Missing '+needle+'; open pages: '+c.pages().map(x=>x.url()).join(', '))}
  const q=await findPage('/import.html');
  assert.equal(await q.locator('#confirm').isDisabled(),true);
  const flatten=nodes=>nodes.flatMap(n=>[n,...flatten(n.children||[])]);
  const before=await q.evaluate(()=>chrome.bookmarks.getTree());
  const html='<!DOCTYPE NETSCAPE-Bookmark-file-1><META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8"><TITLE>Bookmarks</TITLE><H1>Bookmarks</H1><DL><p><DT><A HREF="https://example.test/peace">Peace</A><DT><H3>Projects</H3><DL><p><DT><A HREF="https://example.test/nested">Nested</A><DT><A HREF="javascript:alert(1)">Excluded script</A><DT><A HREF="https://user:pass@example.test/">Excluded credential</A></DL><p><DT><A HREF="http://example.test/kindness">Kindness</A></DL><p>';
  await q.locator('#file').setInputFiles({name:'browser-export.html',mimeType:'text/html',buffer:Buffer.from(html)});
  await q.locator('#confirm').waitFor({state:'visible'});
  await q.waitForFunction(()=>!document.getElementById('confirm').disabled,null,{timeout:10000});
  const preview=await q.locator('#preview').textContent();console.log('IMPORT_PREVIEW',preview);
  assert.match(preview,/3 bookmarks, 1 folders, 2 excluded/);
  assert.deepEqual(await q.evaluate(()=>chrome.bookmarks.getTree()),before,'Selection alone cannot import');
  await q.locator('#confirm').click();await q.waitForFunction(()=>document.getElementById('status').textContent.includes('Imported 3'),null,{timeout:10000});
  const after=flatten(await q.evaluate(()=>chrome.bookmarks.getTree()));
  const folder=after.find(n=>n.title.startsWith('Imported bookmarks '));assert(folder);
  const created=flatten([folder]);assert.equal(created.filter(x=>x.url).length,3);
  assert(created.some(x=>x.title==='Projects'&&x.children.some(y=>y.title==='Nested')));
  assert(!created.some(x=>x.title.startsWith('Excluded')));
  const beforeUrls=flatten(before).filter(x=>x.url).map(x=>x.url);
  assert(beforeUrls.every(u=>after.some(x=>x.url===u)));
  console.log('BOOKMARK_IMPORT PASS: explicit selection and confirmation, folder nesting, exclusions, original bookmarks preserved');
  await q.locator('#native').click();const native=await findPage('chrome://settings/importData');
  
  const options=native.locator('#browserSelect option');await options.first().waitFor({state:'attached',timeout:10000});
  const labels=await options.allTextContents();assert(labels.some(x=>x.includes('Bookmarks HTML File')));console.log('NATIVE_IMPORT_SOURCES',labels);
  await q.locator('#passwords').click();const pass=await findPage('chrome://password-manager/settings');
  
  console.log('PASSWORD_MANAGER_ROUTE PASS (no password data accessed)');
 }finally{if(c)await c.close();try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});