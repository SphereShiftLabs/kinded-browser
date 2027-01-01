'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require('../node_modules/playwright');
const ext=path.join(__dirname,'kinded-core');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-home-test-'));
const fixture={items:[{title:'Fixture: community restores a park',source:'Local fixture',link:'https://example.test/good'},{title:'unsafe fixture',source:'fixture',link:'javascript:alert(1)'}]};
let ctx;
async function start(){ctx=await chromium.launchPersistentContext(profile,{executablePath:require('./stable-path.cjs'),headless:true,reducedMotion:'reduce',args:['--disable-extensions-except='+ext,'--load-extension='+ext]});await ctx.route('https://sphereshiftlabs.com/api/goodnews/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fixture)}));await ctx.route('https://sphereshiftlabs.com/start/**',r=>r.fulfill({status:200,contentType:'text/html',body:'Search fixture'}));let w=ctx.serviceWorkers().find(x=>x.url().endsWith('/worker.js'));if(!w)w=await ctx.waitForEvent('serviceworker',{predicate:x=>x.url().endsWith('/worker.js'),timeout:15000});const p=await ctx.newPage();await p.goto('chrome-extension://'+new URL(w.url()).host+'/newtab.html',{waitUntil:'domcontentloaded'});return p;}
(async()=>{
 try{
 let p=await start();
 await p.locator('#continue').click({timeout:15000});
 await p.getByText('Fixture: community restores a park').waitFor({timeout:12000});
 assert.equal(await p.getByText('unsafe fixture').count(),0);
 assert.equal(await p.locator('.lab-home').getAttribute('href'),'https://sphereshiftlabs.com/');
 assert.match(await p.locator('h1').innerText(),/Your Kinded community/);
 assert.equal(await p.locator('#home-earth').evaluate(e=>getComputedStyle(e).backgroundImage.includes('earth-blue-marble.png')),true);
 await p.evaluate(async()=>{const b=await chrome.bookmarks.create({title:'J137 home fixture',url:'https://example.test/bookmark'});await chrome.storage.local.set({kindedStats:{total:23}});});
 await p.getByRole('button',{name:'J137 home fixture'}).waitFor();
 await p.locator('#weight').waitFor();assert.equal(await p.locator('#weight').innerText(),'23');
 await p.screenshot({path:path.join(__dirname,'evidence-private','pass02-home-chromium.png'),fullPage:true,timeout:15000});
 await p.locator('#hide-search').click();assert(await p.locator('#home-search').isHidden());assert(await p.locator('#good-news').isVisible());
 await p.locator('#hide-news').click();assert(await p.locator('#good-news').isHidden());assert(await p.locator('#restore-home').isVisible());
 await ctx.close();ctx=null;
 p=await start();await p.locator('#restore-home').waitFor();assert(await p.locator('#home-search').isHidden());assert(await p.locator('#good-news').isHidden());
 await p.locator('#restore-home').click();assert(await p.locator('#home-search').isVisible());assert(await p.locator('#good-news').isVisible());
 await p.locator('#search').fill('kindness & peace');await p.locator('#search-form button').click();await p.waitForURL('https://sphereshiftlabs.com/start/**');assert.equal(new URL(p.url()).searchParams.get('q'),'kindness & peace');
 console.log('HOME PASS: canonical headline, branding, Earth, real stats, bookmarks, safe news, search, independent hide and restore after full restart');
 }finally{if(ctx)await ctx.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
