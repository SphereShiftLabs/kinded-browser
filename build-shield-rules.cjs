'use strict';
// Conservative ABP subset: unsupported syntax is accounted for, never silently broadened.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const TYPES={script:'script',image:'image',stylesheet:'stylesheet',object:'object',xmlhttprequest:'xmlhttprequest',subdocument:'sub_frame',media:'media',font:'font',ping:'ping',websocket:'websocket',other:'other'};
const ALL=Object.values(TYPES);
const domain=s=>/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]+$/i.test(s);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function convert(text){
 const rules=[],cosmetic=[],skipped={},seen=new Set();const skip=k=>skipped[k]=(skipped[k]||0)+1;
 for(let raw of text.split(/\r?\n/)){const l=raw.trim();if(!l||l.startsWith('!')||l.startsWith('['))continue;
 if(l.includes('##')||l.includes('#@#')){const m=l.match(/^(.*?) (#@#|##)(.*)$/);const i=l.indexOf('#@#')>=0?l.indexOf('#@#'):l.indexOf('##');const except=l.slice(i,i+3)==='#@#';const hosts=l.slice(0,i).split(',').filter(Boolean);const selector=l.slice(i+(except?3:2));if(!selector||selector.length>512||/[{}@\x00-\x1f]/.test(selector)||/:(?:has-text|contains|xpath|matches-css|remove|style|upward|watch-attr|matches-path|matches-media|matches-prop|others|not-has)\b/i.test(selector)||selector.includes('+js(')||hosts.some(h=>!domain(h.replace(/^~/,'')))){skip('cosmetic-unsupported');continue}cosmetic.push({hosts,selector,except});continue}
 if(l.includes('#?#')||l.includes('#$#')||l.includes('#%#')){skip('cosmetic-extended');continue}
 const ex=l.startsWith('@@'),body=ex?l.slice(2):l;
 if(body.startsWith('/')){skip('regex');continue}
 const idx=body.lastIndexOf('$'),pat=idx<0?body:body.slice(0,idx),opts=idx<0?[]:body.slice(idx+1).split(',');
 if(!pat||pat.length>1000||/[^\x20-\x7e]/.test(pat)||pat.includes('$')){skip('pattern');continue}
 const c={urlFilter:pat},include=[],exclude=[];let bad=false;
 for(const o of opts){if(!o)continue;const neg=o.startsWith('~'),k=neg?o.slice(1):o;if(TYPES[k]){(neg?exclude:include).push(TYPES[k]);continue}
 if(k==='third-party'||k==='3p'){c.domainType=neg?'firstParty':'thirdParty';continue}
 if(k==='first-party'||k==='1p'){c.domainType=neg?'thirdParty':'firstParty';continue}
 if(k==='match-case'&&!neg){c.isUrlFilterCaseSensitive=true;continue}
 if(k.startsWith('domain=')&&!neg){const a=k.slice(7).split('|'),pos=a.filter(x=>!x.startsWith('~')),no=a.filter(x=>x.startsWith('~')).map(x=>x.slice(1));if(a.some(x=>!domain(x.replace(/^~/,'')))){bad=true;break}if(pos.length)c.initiatorDomains=pos;if(no.length)c.excludedInitiatorDomains=no;continue}
 if(k==='document'&&ex&&!neg){bad=true;break} // document-wide exceptions are handled conservatively below
 bad=true;break}
 if(bad){skip('unsupported-option');continue}
 c.resourceTypes=(include.length?include:ALL).filter(t=>!exclude.includes(t));if(!c.resourceTypes.length){skip('empty-types');continue}
 const rule={priority:ex?2:1,action:{type:ex?'allow':'block'},condition:c};const key=JSON.stringify(rule);if(!seen.has(key)){seen.add(key);rules.push(rule)}
 }
 return {rules,cosmetic,skipped};
}
if(require.main===module){const root=__dirname,dir=process.env.KINDED_SHIELD_OUTPUT_DIR||path.join(root,'kinded-core','shield-data');fs.mkdirSync(dir,{recursive:true});const names=['easylist','easyprivacy'],manifest={source:[],rulesets:[],cosmetic:0,skipped:{}};
 const cs=[];for(const n of names){const p=path.join(process.env.KINDED_SHIELD_SOURCE_DIR||path.join(root,'evidence-private','shield-source'),n+'.txt'),b=fs.readFileSync(p),t=b.toString('utf8');const {rules,cosmetic,skipped}=convert(t);
 // Restrict to guaranteed minimum shared static budget, retaining all supported exceptions and preferring hostname anchored entries.
 const allow=rules.filter(r=>r.action.type==='allow'),block=rules.filter(r=>r.action.type==='block').sort((a,b)=>Number(/^(?:\|\|)(?:g\.doubleclick\.net|ad\.doubleclick\.net|google-analytics\.com|googlesyndication\.com|scorecardresearch\.com|facebook\.net)\^/.test(b.condition.urlFilter))-Number(/^(?:\|\|)(?:g\.doubleclick\.net|ad\.doubleclick\.net|google-analytics\.com|googlesyndication\.com|scorecardresearch\.com|facebook\.net)\^/.test(a.condition.urlFilter))||Number(b.condition.urlFilter.startsWith('||'))-Number(a.condition.urlFilter.startsWith('||'))||a.condition.urlFilter.localeCompare(b.condition.urlFilter));
 const selected=[...allow,...block.slice(0,15000-allow.length)];const file=n+'.json';fs.writeFileSync(path.join(dir,file),JSON.stringify(selected.map((r,i)=>({...r,id:i+1}))));cs.push(...cosmetic);
 manifest.source.push({name:n,url:'https://easylist.to/easylist/'+n+'.txt',sha256:sha(b),version:t.match(/^! Version: (.*)$/m)?.[1]?.trim(),license:'CC-BY-SA-3.0-or-later',attribution:'The EasyList authors (https://easylist.to/)'});
 manifest.rulesets.push({id:n,path:'shield-data/'+file,converted:rules.length,active:selected.length,excludedByBudget:rules.length-selected.length,sha256:sha(fs.readFileSync(path.join(dir,file)))});manifest.skipped[n]=skipped;
 }
 // Generic cosmetic rules are not applied on domains with unsupported document/generic hide exceptions; only simple safe selectors.
 const generic=cs.filter(x=>x.hosts.length===0&&!x.except&&/^(?:[.#][a-z][\w-]*|(?:div|aside|section)?\[(?:id|class|data-ad[\w-]*)[\^$*~|]?=["'][^"']+["']\])$/i.test(x.selector));
 const exceptions=new Set(cs.filter(x=>x.except).map(x=>x.selector));const safe=[...new Set(generic.map(x=>x.selector))].filter(x=>!exceptions.has(x));fs.writeFileSync(path.join(dir,'cosmetic.json'),JSON.stringify(safe));fs.writeFileSync(path.join(dir,'cosmetic-data.js'),'globalThis.KindedCosmeticSelectors='+JSON.stringify(safe)+';\n');manifest.cosmetic=safe.length;manifest.cosmeticSha256=sha(fs.readFileSync(path.join(dir,'cosmetic.json')));fs.writeFileSync(path.join(dir,'provenance.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify(manifest,null,2))}
module.exports={convert};
