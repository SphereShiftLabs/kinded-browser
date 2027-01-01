'use strict';
const $=id=>document.getElementById(id);
$('browser-version').textContent='Version '+chrome.runtime.getManifest().version;
let panelWindow;
chrome.windows.getCurrent().then(w=>panelWindow=w.id);
$('lightbar-open').onclick=async()=>{
 const message=$('lightbar-message');message.hidden=true;
 try{
  await chrome.sidePanel.open({windowId:panelWindow??(await chrome.windows.getCurrent()).id});
  $('lightbar-open').dataset.opened='true';
 }catch(e){console.warn('Lightbar',e.message);message.textContent='Use Alt+Shift+L to open the Lightbar.';message.hidden=false;}
};
$('access').onclick=()=>$('founders').showModal();
$('news').onclick=()=>$('announcements').showModal();
const video=document.querySelector('video');
let campaign=false,timeout;
function finish(){
 if($('splash').hidden)return;
 clearTimeout(timeout);video.pause();$('splash').hidden=true;
 if(campaign)location.replace($('campaign').href);
}
function play(first){
 campaign=first;video.muted=true;video.currentTime=0;$('audio').textContent='Sound on';
 $('splash').hidden=false;timeout=setTimeout(finish,10000);video.play().catch(finish);
}
video.onended=finish;video.onerror=finish;
$('skip').onclick=finish;
$('audio').onclick=()=>{video.muted=!video.muted;$('audio').textContent=video.muted?'Sound on':'Mute'};
document.addEventListener('keydown',e=>{if(e.key==='Escape')finish()});
$('replay').onclick=()=>{$('announcements').close();play(false)};
chrome.runtime.sendMessage({type:'kinded-opening'}).then(r=>{if(r?.play)play(r.first)}).catch(()=>{});
// Project the two bundled equirectangular Earth textures onto a sphere.
async function pixels(name){
 const img=new Image();img.src=name;await img.decode();
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d');
 ctx.drawImage(img,0,0,c.width,c.height);return ctx.getImageData(0,0,c.width,c.height).data;
}
async function earth(){
 const [night,day]=await Promise.all(['earth-night-lights.png','earth-blue-marble.png'].map(pixels));
 const canvas=document.querySelector('canvas'),size=canvas.width,ctx=canvas.getContext('2d'),out=ctx.createImageData(size,size),p=out.data;
 const tilt=.52,ct=Math.cos(tilt),st=Math.sin(tilt);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=2*(x+.5)/size-1,b=1-2*(y+.5)/size,z=Math.sqrt(1-a*a-b*b);if(!(z>=0))continue;
  const lon=Math.atan2(a,z*ct-b*st)+.91,lat=Math.asin(b*ct+z*st);
  const i=4*((Math.floor(2048*(.5+lon/(2*Math.PI)))&2047)+2048*Math.min(1023,Math.floor(1024*(.5-lat/Math.PI)))),o=4*(y*size+x);
  const light=Math.max(0,.53*b+.32*a-.45*z),rim=(1-z)**4,land=.11+.44*light;
  const lum=night[i]*.62+.095*(night[i-4]+night[i+4]+night[i-8192]+night[i+8192]);
  const glow=Math.max(0,(lum||night[i])-night[i+2]*.55)*1.78;
  p[o]=7+day[i]*land+night[i]*.36+glow+rim*75;
  p[o+1]=14+day[i+1]*land+night[i+1]*.38+glow*.78+rim*91;
  p[o+2]=23+day[i+2]*land+night[i+2]*.43+glow*.43+rim*110;
  p[o+3]=255;
 }
 ctx.putImageData(out,0,0);
}
earth().catch(()=>document.querySelector('.globe').style.background='url(earth-night-lights.png) center/cover');
