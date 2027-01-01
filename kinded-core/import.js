'use strict';
const $=id=>document.getElementById(id);
const MAX_BYTES=10*1024*1024,MAX_NODES=10000,MAX_DEPTH=32;
let selected=null,reading=0,busy=false;
function parseExport(raw){
 const template=document.createElement('template');
 template.innerHTML=raw; // inert: never attach imported HTML to the document
 const root=template.content.querySelector('dl');
 if(!root)throw Error('Choose a valid exported bookmarks HTML file.');
 const counts={bookmarks:0,folders:0,excluded:0,visited:0};
 const title=(s,fallback)=>(s||'').trim().slice(0,200)||fallback;
 function check(depth){if(depth>MAX_DEPTH||++counts.visited>MAX_NODES)throw Error('This bookmark export exceeds the supported size or nesting limit.')}
 function readLink(a,depth){
  check(depth);let u;
  try{u=new URL(a.getAttribute('href')||'')}catch{counts.excluded++;return null}
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.href.length>8192){counts.excluded++;return null}
  counts.bookmarks++;return {title:title(a.textContent,u.hostname),url:u.href};
 }
 function readList(dl,depth){
  const out=[],kids=Array.from(dl.children);
  for(let i=0;i<kids.length;i++){
   const e=kids[i];if(e.tagName==='A'){const node=readLink(e,depth);if(node)out.push(node);continue}
   if(e.tagName!=='DT')continue;
   const ch=Array.from(e.children),h=ch.find(x=>x.tagName==='H3'),a=ch.find(x=>x.tagName==='A');
   if(h){
    check(depth);let next=ch.find(x=>x.tagName==='DL');
    if(!next&&kids[i+1]?.tagName==='DL')next=kids[++i];
    counts.folders++;out.push({title:title(h.textContent,'Imported folder'),children:next?readList(next,depth+1):[]});
   }else if(a){const node=readLink(a,depth);if(node)out.push(node)}
  }
  return out;
 }
 const nodes=readList(root,0);
 if(!counts.bookmarks)throw Error('No supported HTTP/HTTPS bookmarks found.');
 return {nodes,bookmarks:counts.bookmarks,folders:counts.folders,excluded:counts.excluded};
}
$('file').addEventListener('change',async()=>{
 const run=++reading;selected=null;$('confirm').disabled=true;$('status').textContent='';
 const f=$('file').files[0];if(!f){$('preview').textContent='No file selected.';return}
 try{
  if(f.size>MAX_BYTES)throw Error('Bookmark file must be 10 MB or smaller.');
  const parsed=parseExport(await f.text());if(run!==reading)return;
  selected=parsed;$('preview').textContent=parsed.bookmarks+' bookmarks, '+parsed.folders+' folders, '+parsed.excluded+' excluded links. Nothing imported yet.';
  $('confirm').disabled=false;
 }catch(e){if(run===reading)$('preview').textContent=e.message;}
});
async function addNodes(parent,nodes){
 for(const node of nodes){
  if(node.url){await chrome.bookmarks.create({parentId:parent,title:node.title,url:node.url});continue}
  const folder=await chrome.bookmarks.create({parentId:parent,title:node.title});
  await addNodes(folder.id,node.children);
 }
}
$('confirm').addEventListener('click',async()=>{
 if(busy||!selected)return;
 busy=true;$('file').disabled=true;$('confirm').disabled=true;
 let root;
 try{
  $('status').textContent='Importing into a new bookmark folder...';
  root=await chrome.bookmarks.create({title:'Imported bookmarks '+new Date().toISOString().slice(0,16).replace('T',' ')});
  await addNodes(root.id,selected.nodes);
  $('status').textContent='Imported '+selected.bookmarks+' bookmarks into a new folder.';
  $('preview').textContent='Import complete.';selected=null;$('file').value='';
 }catch(e){
  let rollback=true;if(root){try{await chrome.bookmarks.removeTree(root.id)}catch{rollback=false}}
  $('status').textContent=rollback?'Import failed. No partial folder retained.':'Import failed and cleanup was incomplete. Review the new Imported bookmarks folder.';
 }finally{busy=false;$('file').disabled=false;$('confirm').disabled=!selected;}
});
$('native').addEventListener('click',()=>chrome.tabs.create({url:'chrome://settings/importData'}));
$('passwords').addEventListener('click',()=>chrome.tabs.create({url:'chrome://password-manager/settings'}));
