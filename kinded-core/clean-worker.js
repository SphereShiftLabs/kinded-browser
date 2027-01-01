'use strict';
(()=>{
 const dnr=chrome.declarativeNetRequest,cats=KindedCleanCategories.categories,labels=KindedCleanCategories.labels,key='kindedCleanLockV1';let tail=Promise.resolve();
 const serial=fn=>{const r=tail.then(fn);tail=r.catch(()=>{});return r};
 async function setRules(clean){const ids=cats.map(k=>'clean_'+k).concat('safe_search'),enabled=await dnr.getEnabledRulesets(),on=ids.filter((id,i)=>clean[id==='safe_search'?'porn':cats[i]]!==false),off=ids.filter(id=>!on.includes(id));await dnr.updateEnabledRulesets({enableRulesetIds:on.filter(id=>!enabled.includes(id)),disableRulesetIds:off.filter(id=>enabled.includes(id))})}
 const bytes=s=>Uint8Array.from(s.match(/.{2}/g)||[],x=>parseInt(x,16));const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
 async function derive(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes(salt),iterations:210000,hash:'SHA-256'},k,256))}
 async function getLock(){return (await chrome.storage.local.get(key))[key]||null}
 async function verify(lock,pin){if(!lock)return;if(Date.now()<(lock.until||0))throw Error('Too many attempts. Try again later.');const match=typeof pin==='string'&&pin.length<=64&&pin.length>0&&await derive(pin,lock.salt)===lock.hash;if(!match){const tries=(lock.tries||0)+1;await chrome.storage.local.set({[key]:{...lock,tries,until:tries>=5?Date.now()+60000:0}});throw Error('Incorrect PIN')}if(lock.tries)await chrome.storage.local.set({[key]:{...lock,tries:0,until:0}})}
 async function state(){const p=await KindedPrefs.get();return {clean:p.clean,labels,locked:!!p.kid?.active||!!await getLock(),managed:!!p.kid?.active}}
 async function run(m){const lock=await getLock();if(m.op==='read')return state();if((await KindedKid.read()).active)throw Error('Administrator-managed Clean web cannot be changed here');if(m.op==='lock'){if(lock)throw Error('Already locked');if(typeof m.pin!=='string'||!/^\d{6,12}$/.test(m.pin))throw Error('Choose a 6–12 digit PIN.');const salt=hex(crypto.getRandomValues(new Uint8Array(16)));await chrome.storage.local.set({[key]:{salt,hash:await derive(m.pin,salt),tries:0,until:0}});return state()}if(m.op==='unlock'){if(!lock)throw Error('Not locked');await verify(lock,m.pin);await chrome.storage.local.remove(key);return state()}if(m.op==='category'){if(!cats.includes(m.cat)||typeof m.on!=='boolean')throw Error('Invalid category');await verify(lock,m.pin);await KindedPrefs.setClean(m.cat,m.on);return state()}throw Error('Unknown operation')}
 async function reconcile(){await setRules((await KindedPrefs.get()).clean)}

 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-clean')return;if(!KindedPrefs.authorized(s)){reply({ok:false,error:'Unauthorized Clean web surface'});return}serial(()=>run(m)).then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true});
 globalThis.KindedClean={setRules,reconcile};
})();
