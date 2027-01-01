const {chromium}=require('../node_modules/playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:require('./stable-path.cjs'),headless:true});try{
const p=await b.newPage();await p.addInitScript(()=>chrome.runtime={sendMessage:async()=>({play:false})});
await p.goto(require('url').pathToFileURL(path.resolve('kinded-core/welcome.html')).href);await p.waitForTimeout(650);
for(const [width,height] of [[1440,850],[1280,620],[820,680],[390,760],[1024,900],[661,640],[720,600],[960,800],[320,640],[1536,760],[2560,1400],[1920,1080]]){
await p.setViewportSize({width,height});console.log(width,await p.evaluate(()=>{const rects=[...document.querySelectorAll('nav span,nav i,.mark,h1,section p')].map(e=>{let r=e.getBoundingClientRect();return [e.textContent,r]});const errors=[];for(const [i,[name,r]] of rects.entries()){if(r.left<-.5||r.right>innerWidth+.5)errors.push(name+' out');for(const [k,t] of rects.slice(i+1)){if(r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top)errors.push(name+' x '+k)}}return errors}));
if([1440,390].includes(width))await p.screenshot({path:path.join(process.argv[2],'orbit'+width+'.png'),fullPage:true})}
}finally{await b.close()}})()
