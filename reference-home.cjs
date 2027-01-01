'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {_electron:electron}=require('../node_modules/playwright');
const root=path.resolve(__dirname,'..'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-reference-'));
let app;
(async()=>{
 try{
 for(const f of ['desktop','shared','ui','assets','package.json'])fs.cpSync(path.join(root,f),path.join(tmp,f),{recursive:true});
 // Only the temporary app uses dependencies from the read-only original package.
 const mod=path.join(root,'node_modules');fs.symlinkSync(mod,path.join(tmp,'node_modules'),'junction');
 app=await electron.launch({executablePath:path.join(mod,'electron','dist','electron.exe'),args:[tmp,'--kinded-test'],cwd:tmp,env:{...process.env,ELECTRON_RUN_AS_NODE:undefined}});
 const p=await app.firstWindow();await p.waitForSelector('#welcome[open]',{timeout:20000});
 await p.keyboard.press('End');await p.locator('.ob-age button[data-age="adult"]').click();await p.locator('#ob-skip-name').click();await p.locator('#ob-next').click();await p.waitForFunction(()=>window.__kindedP>0.99,null,{timeout:15000});await p.screenshot({path:path.join(__dirname,'evidence-private','pass02-journey-electron.png'),timeout:15000});await p.locator('.ob-go').click();await p.waitForSelector('#welcome[open]',{state:'hidden',timeout:15000});
 assert.match(await p.locator('.hero h1').innerText(),/Your Kinded community/);
 await p.screenshot({path:path.join(__dirname,'evidence-private','pass02-home-electron.png'),fullPage:true,timeout:15000});
 console.log('ELECTRON REFERENCE CAPTURED from disposable copy');
 }finally{if(app)await app.close();try{fs.rmSync(path.join(tmp,'node_modules'));fs.rmSync(tmp,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});
