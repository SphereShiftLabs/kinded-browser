'use strict';
let panelWindow;
chrome.windows.getCurrent().then(w=>panelWindow=w.id);
document.getElementById('lightbar-open').onclick=async function(){
 try{await chrome.sidePanel.open({windowId:panelWindow??(await chrome.windows.getCurrent()).id});}
 catch{this.textContent='Lightbar · Alt+Shift+L'}
};
const $=id=>document.getElementById(id), regions=['Americas','Europe','Africa','Asia','Oceania'], points=[[22,43],[54,24],[55,55],[76,34],[87,71]];
let data={},local={},generation=0;
function add(parent,tag,text,href){
 const e=document.createElement(tag);e.textContent=text;if(href)e.href=href;parent.append(e);return e;
}
function card(title,text){const e=add($('grid'),'article','');add(e,'h2',title);if(text)add(e,'p',text);return e}
function link(e,title,url){return add(e,'a',title,url)}
function action(e,title,f){add(e,'button',title).onclick=f}
function page(v){try{const u=new URL(v);if(u.protocol==='https:'&&!u.search&&!u.hash&&!u.username&&!u.password&&u.hostname.includes('.')&&!/^[0-9.]+$/.test(u.hostname))return u}catch{}}
async function call(op,values={}){
 const r=await chrome.runtime.sendMessage({type:'kinded-social',data:{do:op,...values}});
 if(!r?.ok||r.value?.error)throw Error('Unavailable');return r.value
}
function render(){
 const mine=location.hash==='#mine', q=$('query').value.trim().toLowerCase(),region=$('region').value;
 $('grid').replaceChildren();$('pins').replaceChildren();$('filters').hidden=mine;$('earth').hidden=mine;
 document.querySelector('h1').textContent=document.title=mine?'My Kinded':'Kinded Pulse';
 $('eyebrow').textContent=mine?'YOUR ACCOUNT':'COMMUNITY • LAST HOUR';
 for(const [id,active] of [['personal',mine],['live',!mine]])$(id).toggleAttribute('aria-current',active);
 const account=local.socialAccount, enabled=data.status==='ok', empty=enabled?'No matching public activity yet.':'Public chats are unavailable.';
 if(!mine){
 const marks=card('Kinded-only comments','On supported discussions, Kinded can show only marked comments. Choose Show everyone to restore the full thread.');
 link(marks,'Comment settings','options.html');
 if(!account&&!local.kindedManagedKidLatchV1)link(marks,'Create an adult account to mark comments','social.html?panel=account');
 if(data.closed&&!enabled){
 $('filters').hidden=true;
 const closed=card('Community preview','Chats, messages, public page sharing and regional activity are closed during this beta.');
 const more=add(closed,'details','');add(more,'summary','What will appear here?');
 add(more,'p','Most active chats, trending and new conversations, invitations, regional totals and events will appear when sharing opens.');
 }else{
 const rows=(data.rooms||[]).filter(r=>r.people>=5&&page(r.page)&&(!region||r.regions?.[region]>=5)&&r.page.toLowerCase().includes(q));
 function list(title,items,explain,none=empty){
 const e=card(title,explain);
 if(!items.length)add(e,'p',none);
 for(const r of items.slice(0,8)){const u=page(r.page);if(!u)continue;
 const a=link(e,u.hostname+u.pathname+' · '+r.people+' people',u.href);a.target='_blank';a.rel='noopener noreferrer';
 if(r.messages)add(e,'p',r.messages+' messages · '+Math.max(0,Math.floor((Date.now()-r.last)/60000))+' min ago');
 }}
 list('Most active chats',rows,'Open a page and choose Rooms in the Lightbar to join.');
 list('Happening across the web',(data.pages||[]).filter(x=>page(x.page)&&x.people>=5&&x.page.toLowerCase().includes(q)),'Public comment marks across all regions.',data.pages?'No page has five participants yet.':'Public comment activity unavailable.');
 list('Trending conversations',rows.filter(x=>x.rise>0).sort((a,b)=>b.rise-a.rise),'Message growth over the previous 30 minutes.');
 list('New conversations',rows.filter(x=>x.created>Date.now()-3600000).sort((a,b)=>b.created-a.created),'Rooms created in the last hour.');
 list('Looking for company',rows.filter(x=>x.welcoming>=5),'At least five participants have invited company.');
 const world=card('Around the world','Select a region to filter chats. Lights in the background are Earth imagery.');
 regions.forEach((name,i)=>{const n=data.regions?.[name];if(n>=5){const b=add($('pins'),'button',n);b.title=name;b.style.left=points[i][0]+'%';b.style.top=points[i][1]+'%';b.onclick=()=>{$('region').value=name;render()};add(world,'p',name+' · '+n+' people')}});
 if(!$('pins').childElementCount)add(world,'p','No regional totals to show.');
 const discover=card('Discover','Find rooms by interest.');for(const [name,term] of Object.entries({Science:'science',Music:'music',Space:'nasa',Art:'metmuseum',Nature:'nature',SphereShift:'sphereshift'}))action(discover,name,()=>{$('query').value=term;render()});
 const events=card('Community events');for(const event of data.events||[])if(page(event.url)&&event.start>Date.now())link(events,event.title+' · '+new Date(event.start).toLocaleString(),event.url);
 if(!events.querySelector('a'))add(events,'p','No upcoming events listed.');
 }
 const kind=card('Kindness in action','Share a kinder way to say something.');link(kind,'Suggest a wording change','submit.html');link(kind,'Browse good news','newtab.html');
 }
 const me=card('Your conversations',account?account.name+' · '+(local.socialUnread||0)+' unread':'Sign in to see messages and replies.');
 if(enabled)link(me,'Messages and replies','social.html?panel=messages');else add(me,'p','Messages are closed in this beta.');link(me,'Account and sign-in','social.html?panel=account');
 const people=card('Your people','Availability is shared only between mutual contacts.');
 for(const name of data.friends||[])add(people,'p',name+' · available');
 if(!data.friends?.length)add(people,'p','No availability to show.');
 if(mine){
 const prefs=card('Your activity',(local.myMarks?.length||0)+' comment marks saved on this device.');
 link(prefs,'Comment filters and privacy','options.html');link(prefs,'Your dashboards','https://sphereshiftlabs.com/kinded/founders/');
 const opt=card('Share for one hour','Share availability with mutual contacts and count your messages in listed public rooms on SphereShift Labs, NASA, Nature, The Met and YouTube Music. Optional region and invitation totals appear in groups of five.');
 if(enabled){
 const select=add(opt,'select','');for(const name of ['No region',...regions])select.add(new Option(name,name==='No region'?'':name));
 const invite=add(opt,'label',' Invite company in my public rooms');const check=document.createElement('input');check.type='checkbox';invite.prepend(check);
 async function save(on){try{const result=await call('availability',{on,region:select.value,welcome:check.checked});if(result.status!=='ok')throw Error();await refresh()}catch{add(opt,'p','Could not update availability.')}}
 action(opt,'Share for an hour',()=>save(true));action(opt,'Stop sharing',()=>save(false));if(data.until>Date.now())add(opt,'p','Sharing until '+new Date(data.until).toLocaleTimeString());
 }else add(opt,'p','Sharing is off or unavailable.');
 }else link(people,'Manage availability','live.html#mine');
}
async function refresh(){
 const n=++generation;$('status').textContent='Checking public activity…';
 const d=await chrome.storage.local.get(['socialAccount','socialUnread','myMarks','kindedManagedKidLatchV1']);
 const blocked=d.kindedManagedKidLatchV1||d.socialAccount?.minor;
 const get=async list=>{const r=await fetch('https://sphereshiftlabs.com/api/kinded/?a=social&list='+list,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();return r.json()};
 const [p,r,marks]=blocked?[]:await Promise.all([get('pulse').catch(()=>null),d.socialAccount?call('live').catch(()=>null):null,get('marks&bucket=0000').catch(()=>null)]);
 if(n!==generation)return;local=d;data={...(r||{}),closed:blocked||p?.status==='closed',pages:Array.isArray(p?.pages)?p.pages:null};
 $('status').textContent=blocked?'Public discovery is off for this profile.':(Array.isArray(marks?.marks)?'Comment lookup online':'Comment lookup unavailable')+' · '+(r?.status==='ok'?'Chats updated '+new Date().toLocaleTimeString():p?.status==='closed'?'Public chats closed':'Chats unavailable');
 render();
}
for(const name of regions)$('region').add(new Option(name,name));
$('refresh').onclick=refresh;$('query').oninput=render;$('region').onchange=render;onhashchange=render;
render();refresh();setInterval(()=>{if(!document.hidden)refresh()},60000);
