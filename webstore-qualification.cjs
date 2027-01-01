// Explicit live qualification only. Never pass the test confirmation switch to a normal launch.
const {chromium}=require('../node_modules/playwright');
const fs=require('node:fs'), os=require('node:os'), path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const id='ddkjiahejlhfcafbddmgiahcphecmpfh';
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kinded-store-qualification-'));
 const binary=require('./stable-path.cjs');
 const child=spawn(binary,['--user-data-dir='+dir,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore'});
 let c;
 try {
  const portfile=path.join(dir,'DevToolsActivePort');
  for(let i=0;i<150&&!fs.existsSync(portfile);i++)await wait(100);
  c=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(portfile,'utf8').split(/\r?\n/)[0]);
  const p=c.contexts()[0].pages()[0];
  const media=await p.evaluate(()=>{const v=document.createElement('video');return {h264:v.canPlayType('video/mp4; codecs="avc1.42E01E"'),aac:v.canPlayType('audio/mp4; codecs="mp4a.40.2"')}});
  assert(media.h264&&media.aac,'Expected media capabilities');console.log('MEDIA',media);
  await p.goto('https://chromewebstore.google.com/detail/ublock-origin-lite/'+id,{waitUntil:'domcontentloaded',timeout:30000});
  const b=p.getByRole('button',{name:/Add to Chrome/i}).first();
  await b.waitFor({timeout:15000});
  for(let i=0;i<20&&!(await b.isEnabled());i++)await wait(500);
  assert(await b.isEnabled(),'Chrome Web Store install action unavailable');
  await b.click();
          require('node:child_process').execFileSync('pwsh',['-NoProfile','-File',path.join(__dirname,'webstore-dialog-test.ps1'),String(child.pid),dir,'uBlock Origin Lite'],{cwd:__dirname,timeout:18000});
  const ext=path.join(dir,'Default','Extensions',id);
  let manifest;
  for(let i=0;i<60&&!manifest;i++){await wait(500);if(fs.existsSync(ext)){for(const v of fs.readdirSync(ext)){const f=path.join(ext,v,'manifest.json');if(fs.existsSync(f)){manifest=JSON.parse(fs.readFileSync(f,'utf8'));break}}}}
  assert(manifest,'No installed Web Store package detected');
  await p.goto('chrome://extensions/');
  await p.waitForTimeout(1000);
  const card=await p.locator('extensions-item').filter({hasText:/uBlock Origin Lite/i}).count();
  console.log('WEBSTORE_INSTALL',JSON.stringify({id,version:manifest.version,manifestVersion:manifest.manifest_version,extensionManagerCard:card}));
  assert.equal(manifest.manifest_version,3);
  assert(card>0,'Installed extension not shown in manager');
 }finally {if(c)await c.close();if(child.exitCode===null)child.kill();await wait(800);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
})().catch(e=>{console.error(e);process.exitCode=1});