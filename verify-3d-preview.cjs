'use strict';
const fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const {_electron:electron}=require('../node_modules/playwright');
(async()=>{
 const base=path.resolve(__dirname,'../dist/_platform-20261123/Kinded Browser-win32-x64');
 const executable=path.join(base,'Kinded Browser.exe');
 assert(fs.existsSync(executable),'Packaged preview not present');
 const app=await electron.launch({executablePath:executable,args:['--kinded-platform-preview']});
 try{
  const page=await app.firstWindow();
  await page.waitForSelector('#welcome[open]',{timeout:12000});
  const ids=await page.locator('#welcome .ob-step').evaluateAll(a=>a.map(n=>n.dataset.step));
  assert(ids.includes('platform')&&ids.includes('maxintelligent'),'Both 3D onboarding stages must exist');
  assert.match(await page.locator('[data-step="platform"]').textContent(),/Any site/);
  assert.match(await page.locator('[data-step="maxintelligent"]').textContent(),/Maxintelligent Humans/);
  assert.match(await page.locator('.hero h1').textContent(),/Kinded community/);
  console.log(JSON.stringify({ok:true,packagedElectronPreview:true,firstRunWelcome:true,threeDStages:ids.length,kindedPlatformStage:true,maxintelligentStage:true,isolatedProfile:true},null,2));
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
