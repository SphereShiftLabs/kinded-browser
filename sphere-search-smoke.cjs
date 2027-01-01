const {chromium}=require('../node_modules/playwright'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const ext=path.resolve(process.argv[2] || 'kinded-core');
 const c=await chromium.launchPersistentContext('',{executablePath:require('./stable-path.cjs'),headless:true,viewport:{width:1440,height:900},args:['--load-extension='+ext,'--disable-extensions-except='+ext]});
 try{
 const p=await c.newPage();
 await p.addInitScript(()=>{for(const k of ['ssl-opening-v2','ssl-tour-v1','ssl-navigation-welcome-v2'])localStorage.setItem(k,'1')}); await p.goto('https://sphereshiftlabs.com/',{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(5000);
 console.log(p.frames().map(f=>f.url()).slice(0,6));
  const f=p.frame({url:/embed=1/});
 const bar=f.locator('#kinded-orbit'), input=bar.locator('input');
 await input.waitFor({timeout:12000});
 await p.getByText('Explore SphereShift',{exact:false}).first().click({timeout:3000}).catch(()=>{}); await p.waitForTimeout(1300); await input.fill('Across the universe');
 await input.hover(); await p.waitForTimeout(650); await p.screenshot({path:'evidence-private/ready.jpg'});
 await input.click({button:'right',timeout:6000});
 await p.waitForTimeout(660);
 await p.screenshot({path:'evidence-private/tides.jpg'});
 await f.waitForFunction(()=>document.querySelector("#kinded-orbit").hidden,null,{timeout:10000});
 assert(await bar.evaluate(el=>el.hidden));
 const box=await f.locator('#sky').boundingBox();
 console.log(box);
 await p.mouse.click(box.x+box.width/2,box.y+box.height/2,{button:'right'});
 await input.waitFor({timeout:5000});
 assert.equal(await input.inputValue(),'Across the universe');
 await c.route('https://sphereshiftlabs.com/start/**',route=>route.fulfill({body:'test'}));
  await p.emulateMedia({reducedMotion:'reduce'});
 await input.click({button:'right'});
 assert(await bar.evaluate(el=>el.hidden));
 assert.equal(await f.locator('#kinded-tides').count(),0);
 await Promise.all([f.waitForNavigation({waitUntil:'domcontentloaded'}), f.evaluate(()=>location.reload()).catch(()=>{})]);
 await f.locator('#hole-label[title*="restore"]').waitFor({state:'attached',timeout:20000});
 assert(await bar.evaluate(el=>el.hidden));
 await p.mouse.click(box.x+box.width/2,box.y+box.height/2,{button:'right'});
 await input.fill('Across the universe');
 console.log('restored',await input.inputValue(),p.url()); await input.press('Enter'); console.log('after enter',p.url());
 await p.waitForURL('https://sphereshiftlabs.com/start/**',{timeout:20000,waitUntil:'commit'});
 assert.equal(new URL(p.url()).searchParams.get('q'),'Across the universe');
 console.log('PASS');

 }finally{await c.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
