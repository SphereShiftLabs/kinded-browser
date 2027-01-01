'use strict';
const $ = id => document.getElementById(id);
async function render() {
  const s = await Kinded.settings(), d = await chrome.storage.local.get(['kindedStats', 'kindedList']);
  $('state').textContent = s.on ? 'On, quietly, on every site.' : 'Paused.';
  $('toggle').textContent = s.on ? 'Pause Kinded' : 'Turn Kinded on';
  $('lifted').textContent = (d.kindedStats?.total || 0).toLocaleString();
  const n = d.kindedList?.swaps?.length || 0;
  $('listinfo').textContent = d.kindedList ? `${n.toLocaleString()} community swap${n === 1 ? '' : 's'}, updated ${new Date(d.kindedList.at).toLocaleTimeString()}.` : 'Getting the community list…';
}
async function pageRPC(op,data={}){const w=await chrome.windows.getCurrent();const r=await chrome.runtime.sendMessage({type:'kinded-page-tool',op,windowId:w.id,...data});if(!r?.ok)throw Error(r?.error||'Page unavailable');return r.value}
async function pageSwaps(){
 const box=$('swaps');let list;try{list=await pageRPC('swaps')}catch{return}
 if(!list?.length)return;box.replaceChildren();
 for(const s of list){const row=document.createElement('div'),txt=document.createElement('span'),btn=document.createElement('button');row.className='swap';txt.textContent=s.to+' · '+s.count+'x';btn.className='secondary small';btn.textContent='This swap is wrong';btn.onclick=async()=>{btn.disabled=true;try{const r=await pageRPC('report',{id:s.id});btn.textContent=r.message}catch(e){btn.disabled=false;btn.textContent='Retry report';$('state').textContent=e.message}};row.append(txt,btn);box.append(row)}
}
$('toggle').addEventListener('click', async () => { $('toggle').disabled=true;try{const r=await chrome.runtime.sendMessage({type:'kinded-prefs',op:'toggle',key:'on'});if(!r?.ok)throw Error(r?.error||'Preference unavailable');await render()}catch(e){$('state').textContent=e.message}finally{$('toggle').disabled=false} });
$('settings').addEventListener('click', () => chrome.tabs.create({url: chrome.runtime.getURL('options.html#kinded')}));
render(); pageSwaps();

let lightbarWindowId=null;$('open-lightbar').disabled=true;chrome.windows.getCurrent().then(w=>{if(!w.incognito){lightbarWindowId=w.id;$('open-lightbar').disabled=false}}).catch(()=>{});
$('open-lightbar').addEventListener('click',()=>{if(!Number.isInteger(lightbarWindowId))return;chrome.sidePanel.open({windowId:lightbarWindowId}).then(()=>window.close(),e=>{$('state').textContent=e.message})});
chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c.kinded)render().catch(()=>{});});