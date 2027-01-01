'use strict';
// Private build/review/staging only. Static MV3 list activation belongs to the separately qualified signed installer/updater.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const {stageCandidate,verifyManifest,realDir,readBounded,MAX_FILE,MAX_TOTAL}=require('./shield-update-verifier.cjs');
const ROOT=__dirname,EXT=path.join(ROOT,'kinded-core'),BASE=path.join(EXT,'shield-data'),LIMIT=80*1024*1024;
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),fail=m=>{throw Error(m)};
const sourceURLs=Object.fromEntries(['easylist','easyprivacy'].map(n=>[n+'.txt','https://easylist.to/easylist/'+n+'.txt']).concat(['porn','gambling','drugs','phishing','malware','scam'].map(n=>[n+'-nl.txt','https://raw.githubusercontent.com/blocklistproject/Lists/master/alt-version/'+n+'-nl.txt'])));
const notices=['LICENSE-NOTICE.txt','LICENSE-BLOCKLISTPROJECT.txt','LICENSE-EASYLIST-CC-BY-SA-3.0.txt'];
const extra=['provenance.json','clean-provenance.json','threat-provenance.json','cosmetic.json','cosmetic-data.js','clean-categories.js',...notices];
async function inventory(){const m=JSON.parse(await fs.readFile(path.join(EXT,'manifest.json'),'utf8'));const rules=m.declarative_net_request.rule_resources;
 if(!Array.isArray(rules)||rules.length<1)fail('Invalid trusted extension rules inventory');
 const map=new Map();for(const r of rules){if(!/^shield-data\/[a-z0-9-]+\.json$/.test(r.path)||map.has(r.id))fail('Invalid trusted rules path');map.set(r.id,path.basename(r.path))}
 const files=[...map.values(),...extra].sort();if(new Set(files).size!==files.length)fail('Duplicate trusted file');return {map,files}}
async function sourceLock(file=path.join(ROOT,'shield-source-lock.json')){
 const v=JSON.parse(await fs.readFile(file,'utf8'));
 if(v.format!=='kinded-shield-source-v1'||!Array.isArray(v.sources)||v.sources.length!==Object.keys(sourceURLs).length)fail('Invalid source lock');
 const seen=new Set();for(const e of v.sources){if(!Object.hasOwn(sourceURLs,e.file)||e.url!==sourceURLs[e.file]||seen.has(e.file)||!Number.isSafeInteger(e.bytes)||e.bytes<100||e.bytes>LIMIT||!/^[a-f0-9]{64}$/.test(e.sha256)||!e.license||!e.attribution||!e.sourceVersion)fail('Invalid source pin');seen.add(e.file)}
 return v
}
async function boundedFetch(url,max,fetcher=fetch){
 const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.hash)fail('HTTPS endpoint required');
 const r=await fetcher(u,{redirect:'error',signal:AbortSignal.timeout(90000),cache:'no-store'});
 if(!r.ok||r.redirected||r.url&&r.url!==u.href||!r.body)fail('Source HTTP/redirect failure');
 const len=Number(r.headers.get('content-length'));if(Number.isFinite(len)&&len>max)fail('Download too large');
 const chunks=[];let size=0;for await(const chunk of r.body){size+=chunk.length;if(size>max)fail('Download exceeds bound');chunks.push(Buffer.from(chunk))}
 return Buffer.concat(chunks,size)
}
async function verifySources(dir,lock){dir=await realDir(dir);for(const e of lock.sources){const b=await readBounded(dir,e.file,LIMIT,e.bytes);if(sha(b)!==e.sha256)fail('Source hash mismatch: '+e.file)}return dir}
async function fetchPinned(dest,lock,fetcher=fetch){
 dest=await realDir(dest);const stage=await fs.mkdtemp(path.join(dest,'source-'));
 try{for(const e of lock.sources){const b=await boundedFetch(e.url,e.bytes,fetcher);if(b.length!==e.bytes||sha(b)!==e.sha256)fail('Pinned source changed: '+e.file);await fs.writeFile(path.join(stage,e.file),b,{flag:'wx'})}
 return await verifySources(stage,lock)}catch(e){await fs.rm(stage,{recursive:true,force:true});throw e}
}
function reviewSource(previous,b){
 if(!Buffer.isBuffer(b)||b.length<Math.max(100,Math.floor(previous.bytes/2))||b.length>LIMIT)fail('Unexpected source size');
 const text=new TextDecoder('utf-8',{fatal:true}).decode(b),head=text.slice(0,8192);let version;
 if(previous.file.startsWith('easy')){if(!head.startsWith('[Adblock Plus')||!head.includes('https://easylist.to/pages/licence.html'))fail('Unexpected EasyList source header');version=head.match(/^! Version:\s*(\d{12})\s*$/m)?.[1]}
 else{if(!/^# Title:/m.test(head)||!/^# License:\s*MIT\s*$/m.test(head)||!/^# Format:\s*domains\s*$/m.test(head))fail('Unexpected domain-list source header');version=head.match(/^# Last modified:\s*(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC)\s*$/m)?.[1]}
 if(!version||version<previous.sourceVersion)fail('Missing or stale source version');const digest=sha(b);
 if(version===previous.sourceVersion&&digest!==previous.sha256)fail('Same-version source bytes changed; requires explicit source review');
 return {...previous,sourceVersion:version,bytes:b.length,sha256:digest}
}
async function fetchReview(stageRoot,previous,fetcher=fetch){
 previous=previous||await sourceLock();stageRoot=await realDir(stageRoot);const dst=await fs.mkdtemp(path.join(stageRoot,'source-review-'));
 try{const sourceDir=path.join(dst,'sources');await fs.mkdir(sourceDir);const updated=[];
  for(const e of previous.sources){if(e.url!==sourceURLs[e.file])fail('Unapproved source URL');const b=await boundedFetch(e.url,LIMIT,fetcher);updated.push(reviewSource(e,b));await fs.writeFile(path.join(sourceDir,e.file),b,{flag:'wx'})}
  const reviewLock=path.join(dst,'source-lock.review.json');await fs.writeFile(reviewLock,JSON.stringify({format:'kinded-shield-source-v1',sources:updated},null,2)+'\n',{flag:'wx'});
  await sourceLock(reviewLock);return {status:'review-required-not-installed',sourceDir,reviewLock,changed:updated.filter((x,i)=>x.sha256!==previous.sources[i].sha256).map(x=>x.file)}
 }catch(e){await fs.rm(dst,{recursive:true,force:true});throw e}
}
async function auditData(dir,{signed=false}={}){
 dir=await realDir(dir);const {map,files}=await inventory();const entries=await fs.readdir(dir);const expected=new Set([...files,...(signed?['manifest.json','manifest.sig']:[])]);
 if(entries.length!==expected.size||entries.some(n=>!expected.has(n)))fail('Data inventory differs from trusted extension');
 const records=[];let total=0;const bytes={};
 for(const name of files){const b=await readBounded(dir,name,MAX_FILE);if(!b.length)fail('Empty data file');total+=b.length;if(total>MAX_TOTAL)fail('Bundle too large');records.push({name,bytes:b.length,sha256:sha(b)});bytes[name]=b}
 const parse=n=>JSON.parse(bytes[n].toString('utf8'));
 const metas=[parse('provenance.json'),parse('clean-provenance.json'),parse('threat-provenance.json')],seen=new Set();
 const sourceEntries=[...metas[0].source,...metas[1].sources,...metas[2].sources],sourceSeen=new Set();
 for(const e of sourceEntries){const n=e.name?e.name+'.txt':e.cat+'-nl.txt';if(!Object.hasOwn(sourceURLs,n)||e.url!==sourceURLs[n]||sourceSeen.has(n)||!/^[a-f0-9]{64}$/.test(e.sha256)||!e.attribution||!(e.version||e.modified)||e.license!==(n.startsWith('easy')?'CC-BY-SA-3.0-or-later':'MIT (list header); repository Unlicense'))fail('Invalid list source provenance');sourceSeen.add(n)}
 if(sourceSeen.size!==Object.keys(sourceURLs).length)fail('Missing source provenance');
 for(const m of metas){if(!Array.isArray(m.rulesets))fail('Missing rule provenance');for(const e of m.rulesets){
  if(!map.has(e.id)||seen.has(e.id)||e.path!=='shield-data/'+map.get(e.id)||sha(bytes[map.get(e.id)])!==e.sha256)fail('Rule provenance mismatch: '+e.id);
  const list=parse(map.get(e.id));if(!Array.isArray(list)||list.length!==(e.rules??e.active)||!list.length)fail('Rule count mismatch: '+e.id);
  const ids=new Set();for(const r of list){if(!Number.isSafeInteger(r.id)||r.id<1||ids.has(r.id)||!r.condition||!r.action)fail('Invalid/duplicate rule: '+e.id);ids.add(r.id);
   if(['easylist','easyprivacy'].includes(e.id)){if(!['allow','block'].includes(r.action.type)||!Array.isArray(r.condition.resourceTypes)||r.condition.resourceTypes.includes('main_frame'))fail('Unsafe ad rule');}
   else if(e.id.startsWith('clean_')){if(r.action.type!=='redirect'||r.action.redirect?.extensionPath!=='/blocked.html?cat='+e.id.slice(6)||!Array.isArray(r.condition.resourceTypes)||r.condition.resourceTypes.some(t=>!['main_frame','sub_frame'].includes(t)))fail('Unsafe Clean web rule');}
   else if(e.id.startsWith('threat_')){if(r.action.type==='redirect'){if(r.action.redirect?.extensionPath!=='/blocked.html?cat=threat')fail('Unsafe threat redirect')}else if(r.action.type!=='block')fail('Unsafe threat rule')}
   else if(e.id==='safe_search'){if(!['redirect','modifyHeaders'].includes(r.action.type))fail('Unsafe safe search rule')}
   else fail('Unknown ruleset');
  }seen.add(e.id)
 }}
 if(seen.size!==map.size)fail('Missing ruleset provenance');
 const cosmetics=parse('cosmetic.json');
 if(!Array.isArray(cosmetics)||cosmetics.some(x=>typeof x!=='string'||x.length>512||/[{}@\x00-\x1f]/.test(x)||!/^(?:[.#][a-z][\w-]*|(?:div|aside|section)?\[(?:id|class|data-ad[\w-]*)[\^$*~|]?=["'][^"']+["']\])$/i.test(x))||cosmetics.length!==metas[0].cosmetic||sha(bytes['cosmetic.json'])!==metas[0].cosmeticSha256||bytes['cosmetic-data.js'].toString('utf8')!=='globalThis.KindedCosmeticSelectors='+JSON.stringify(cosmetics)+';\n')fail('Cosmetic provenance mismatch');
 for(const n of notices)if(bytes[n].length<200)fail('Missing license text');
 // Static categories and SafeSearch logic are application code, not remotely supplied configuration.
 for(const n of ['safe-search.json','clean-categories.js'])if(dir!==BASE&&sha(bytes[n])!==sha(await fs.readFile(path.join(BASE,n))))fail('Static protection behavior changed: '+n);
 return {files:records,total,ruleSets:seen.size}
}
async function rebuild(sourceDir,stageRoot,lock){
 lock=lock||await sourceLock();sourceDir=await verifySources(sourceDir,lock);stageRoot=await realDir(stageRoot);const dst=await fs.mkdtemp(path.join(stageRoot,'reviewed-data-'));
 try{
  for(const n of ['build-shield-rules.cjs','build-clean-rules.cjs','build-threat-rules.cjs'])cp.execFileSync(process.execPath,[path.join(ROOT,n)],{env:{...process.env,KINDED_SHIELD_SOURCE_DIR:sourceDir,KINDED_SHIELD_OUTPUT_DIR:dst},stdio:'ignore',timeout:180000});
  for(const n of notices)await fs.copyFile(path.join(BASE,n),path.join(dst,n));
  const report=await auditData(dst);const metas=await Promise.all(['provenance.json','clean-provenance.json','threat-provenance.json'].map(n=>fs.readFile(path.join(dst,n),'utf8').then(JSON.parse)));
 const produced=[...metas[0].source,...metas[1].sources,...metas[2].sources];
 for(const e of lock.sources){const found=produced.find(x=>(x.name?x.name+'.txt':x.cat+'-nl.txt')===e.file);if(!found||found.sha256!==e.sha256||found.url!==e.url||found.license!==e.license||found.attribution!==e.attribution||(found.version||found.modified)!==e.sourceVersion)fail('Source pin/provenance mismatch')}
 return {dir:dst,report}
 }catch(e){await fs.rm(dst,{recursive:true,force:true});throw e}
}
async function prepareBundle(dataDir,dest,revision,now=Date.now()){
 if(!Number.isSafeInteger(revision)||revision<2)fail('Invalid release revision');
 const {files}=await auditData(dataDir);dest=await realDir(dest);const out=await fs.mkdtemp(path.join(dest,'unsigned-r'+revision+'-'));
 try{for(const e of files){const b=await readBounded(await realDir(dataDir),e.name,MAX_FILE,e.bytes);if(sha(b)!==e.sha256)fail('Data changed during packaging');await fs.writeFile(path.join(out,e.name),b,{flag:'wx'})}
 const manifest={format:'kinded-shield-v1',revision,issuedAt:now,expiresAt:now+14*86400000,files};
 await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});return out
 }catch(e){await fs.rm(out,{recursive:true,force:true});throw e}
}
async function stageRelease(candidate,stageRoot,publicKey,minimumRevision){
 const {files}=await inventory(),r=await stageCandidate(candidate,stageRoot,{publicKey,minimumRevision,trustedFiles:files});
 try{const audit=await auditData(r.stagedDirectory,{signed:true}),raw=await fs.readFile(path.join(r.stagedDirectory,'manifest.json')),sig=await fs.readFile(path.join(r.stagedDirectory,'manifest.sig')),m=verifyManifest(raw,sig,{publicKey,minimumRevision,trustedFiles:files});const byName=new Map(m.files.map(x=>[x.name,x]));for(const e of audit.files){const expected=byName.get(e.name);if(!expected||e.sha256!==expected.sha256||e.bytes!==expected.bytes)fail('Staged data changed after verification')}return {...r,ruleSets:audit.ruleSets,totalBytes:audit.total}}
 catch(e){await fs.rm(r.stagedDirectory,{recursive:true,force:true});throw e}
}
async function downloadRelease(base,dest,publicKey,minimumRevision,fetcher=fetch){
 const u=new URL(base);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.pathname.endsWith('/'))fail('Trusted HTTPS bundle base required');
 const {files}=await inventory(),trust={publicKey,minimumRevision,trustedFiles:files};dest=await realDir(dest);const raw=await boundedFetch(new URL('manifest.json',u).href,128*1024,fetcher),sig=await boundedFetch(new URL('manifest.sig',u).href,64,fetcher),m=verifyManifest(raw,sig,trust);
 const dir=await fs.mkdtemp(path.join(dest,'download-r'+m.revision+'-'));
 try{for(const e of m.files){const b=await boundedFetch(new URL(e.name,u).href,e.bytes,fetcher);if(b.length!==e.bytes||sha(b)!==e.sha256)fail('Downloaded payload digest mismatch');await fs.writeFile(path.join(dir,e.name),b,{flag:'wx'})}
 await fs.writeFile(path.join(dir,'manifest.json'),raw,{flag:'wx'});await fs.writeFile(path.join(dir,'manifest.sig'),sig,{flag:'wx'});await auditData(dir,{signed:true});return dir
 }catch(e){await fs.rm(dir,{recursive:true,force:true});throw e}
}
module.exports={sourceLock,verifySources,fetchPinned,fetchReview,reviewSource,boundedFetch,inventory,auditData,rebuild,prepareBundle,stageRelease,downloadRelease};
if(require.main===module)(async()=>{const [op,...a]=process.argv.slice(2);
 if(op==='audit'&&a.length===0){const r=await auditData(BASE);console.log(JSON.stringify({ruleSets:r.ruleSets,files:r.files.length,totalBytes:r.total}))}
 else if(op==='build'&&[2,3].includes(a.length)){const r=await rebuild(a[0],a[1],a[2]?await sourceLock(a[2]):undefined);console.log(JSON.stringify({dir:r.dir,ruleSets:r.report.ruleSets,files:r.report.files.length}))}
 else if(op==='fetch-pinned'&&a.length===1)console.log(await fetchPinned(a[0],await sourceLock()));
 else if(op==='fetch-review'&&a.length===1)console.log(JSON.stringify(await fetchReview(a[0])));
 else if(op==='prepare'&&a.length===3)console.log(await prepareBundle(a[0],a[1],Number(a[2])));
 else if(op==='stage'&&a.length===4)console.log(JSON.stringify(await stageRelease(a[0],a[1],await fs.readFile(a[2]),Number(a[3]))));
 else if(op==='download'&&a.length===4)console.log(await downloadRelease(a[0],a[1],await fs.readFile(a[2]),Number(a[3])));
 else fail('Usage: audit | build <source-dir> <stage-root> [review-lock] | fetch-review <stage-root> | fetch-pinned <stage-root> | prepare <data-dir> <stage-root> <revision> | stage <signed-dir> <stage-root> <trusted-public-key> <minimum-revision> | download <trusted-https-base/> <stage-root> <trusted-public-key> <minimum-revision>');
})().catch(e=>{console.error(e.message);process.exitCode=1});
