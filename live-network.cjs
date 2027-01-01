const {chromium}=require('../node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const root=process.argv[2],ext=path.join(root,'kinded-core'),user=fs.mkdtempSync(path.resolve('dist/live-'));
 const c=await chromium.launchPersistentContext(user,{executablePath:path.join(root,'Chrome-bin/chrome.exe'),headless:true,args:['--enable-unsafe-swiftshader','--disable-extensions-except='+ext,'--load-extension='+ext]});
 try{
 const w=c.serviceWorkers().find(x=>x.url().endsWith('/worker.js'))||await c.waitForEvent('serviceworker',{timeout:30000});
 for(let n=0;n<100&&!c.pages().some(p=>p.url().includes('NameOurHome'));n++)await new Promise(r=>setTimeout(r,300));
 const p=c.pages().find(p=>p.url().includes('NameOurHome'));assert(p);await p.bringToFront();
 await p.waitForSelector('#campaignFilm:visible',{timeout:35000}).then(()=>console.log('film visible')).catch(()=>console.log('film not observed',p.url(),p.title()));
 console.log(await p.title());
 if(!p.url().endsWith('live.html'))await p.locator('a[href="/orbits/?kinded=welcome"]').click({timeout:12000});
 await p.waitForURL(w.url().replace('worker.js','live.html'),{timeout:30000});
 await p.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('Comment lookup online'),null,{timeout:22000});
 console.log(await p.locator('#status').innerText(),await p.locator('aside').innerText());
 assert(await p.locator('text=Community preview').count());console.log('ONLINE PASS')
 }finally{await c.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
