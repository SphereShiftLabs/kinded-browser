'use strict';
(()=>{
 const el=id=>document.getElementById(id),key='kindedHomeVisibilityV1';
 let state={search:false,news:false};
 const status=el('good-news-tiles');
 function paint(){el('home-search').hidden=state.search;el('good-news').hidden=state.news;el('restore-home').hidden=!(state.search||state.news)}
 async function change(patch,focus){const prior=state;state={...state,...patch};paint();try{await chrome.storage.local.set({[key]:state});}catch{state=prior;paint();el('home-status').textContent='Could not save visibility preference. Please try again.';return}el('home-status').textContent='';if(focus)el(focus).focus()}
 chrome.storage.local.get([key,'kindedStats']).then(data=>{state={search:data[key]?.search===true,news:data[key]?.news===true};el('weight').textContent=String(Math.max(0,Number(data.kindedStats?.total)||0));paint()}).catch(paint);
 let press;
 el('home-search').addEventListener('pointerdown',e=>{if(e.button===2)press=setTimeout(()=>change({search:true},'restore-home'),520)});
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>clearTimeout(press),true);
 el('home-search').addEventListener('contextmenu',e=>e.preventDefault());
 el('home-search').title='Hold the right mouse button to hide search';
 el('hide-search').onclick=()=>change({search:true},'restore-home');
 el('hide-news').onclick=()=>change({news:true},'restore-home');
 el('restore-home').onclick=()=>change({search:false,news:false},'search');
 chrome.storage.onChanged.addListener((changes,area)=>{if(area!=='local')return;if(changes[key]){const v=changes[key].newValue;state={search:v?.search===true,news:v?.news===true};paint()}if(changes.kindedStats)el('weight').textContent=String(Math.max(0,Number(changes.kindedStats.newValue?.total)||0))});
 async function bookmarks(){const out=el('home-bookmarks');try{const tree=await chrome.bookmarks.getTree(),all=[];function walk(nodes){for(const n of nodes){if(n.url&&/^https?:\/\//i.test(n.url))all.push(n);if(n.children)walk(n.children)}}walk(tree);out.replaceChildren();for(const b of all.slice(0,12)){const a=document.createElement('button');a.type='button';a.textContent=b.title||b.url;a.title=b.title||b.url;a.onclick=()=>location.assign(b.url);out.append(a)}el('empty-bookmarks').hidden=all.length>0}catch{el('empty-bookmarks').textContent='Bookmarks are temporarily unavailable. Open the native bookmarks manager.'}}
 bookmarks();for(const e of [chrome.bookmarks.onCreated,chrome.bookmarks.onRemoved,chrome.bookmarks.onChanged])e.addListener(bookmarks);
 function safeURL(x){try{const u=new URL(x);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
 async function goodNews(){status.textContent='Loading good news…';try{const r=await fetch('https://sphereshiftlabs.com/api/goodnews/',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error('Unavailable');const data=await r.json();if(!Array.isArray(data.items))throw Error('Unexpected response');status.replaceChildren();for(const it of data.items.slice(0,16)){const url=safeURL(it?.link);if(!url||typeof it.title!=='string')continue;const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';const imageURL=safeURL(it.image);if(imageURL?.startsWith('https:')){const img=document.createElement('img');img.src=imageURL;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();a.append(img)}const title=document.createElement('span');title.textContent=it.title.slice(0,280);a.append(title);const source=document.createElement('small');source.textContent=String(it.source||'').slice(0,100);a.append(source);status.append(a)}if(!status.childElementCount)status.textContent='Good news is on its way.'}catch{status.textContent='Good news is temporarily unavailable. ';const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=goodNews;status.append(retry)}}
 goodNews();
})();