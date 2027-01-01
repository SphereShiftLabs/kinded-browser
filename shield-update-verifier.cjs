'use strict';
// Candidate-only static protection data staging; never activates or edits an installed extension.
const fs=require('node:fs/promises'),path=require('node:path');
const {createHash,createPublicKey,verify,timingSafeEqual}=require('node:crypto');
const MAX_MANIFEST=128*1024,MAX_FILE=32*1024*1024,MAX_TOTAL=256*1024*1024;
const SHA=/^[a-f0-9]{64}$/, SAFE=/^(?:easylist|easyprivacy|cosmetic|cosmetic-data|provenance|clean-[a-z]+|threat-[a-z]+(?:-[1-9][0-9]?)?|safe-search|LICENSE-[A-Z0-9.-]+)\.(?:json|js|txt)$/;
const SHA256=b=>createHash('sha256').update(b).digest('hex'),fail=msg=>{throw Error(msg)};
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const exact=(o,keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const validName=n=>typeof n==='string'&&n.length<100&&SAFE.test(n);
const integer=n=>Number.isSafeInteger(n)&&n>0;
function trustedNames(names){if(!Array.isArray(names)||names.length<1||names.length>100||names.some(n=>!validName(n))||new Set(names).size!==names.length)fail('Invalid trusted file inventory');return new Set(names)}
function verifyManifest(raw,sig,{publicKey,trustedFiles,minimumRevision,now=Date.now()}={}){
 if(!Buffer.isBuffer(raw)||raw.length===0||raw.length>MAX_MANIFEST)fail('Invalid manifest length');
 if(!Buffer.isBuffer(sig)||sig.length!==64)fail('Invalid signature length');
 if(!integer(minimumRevision)||!Number.isSafeInteger(now))fail('Invalid trusted revision/time');
 const allowed=trustedNames(trustedFiles),key=publicKey?.type==='public'?publicKey:createPublicKey(publicKey);
 if(key.asymmetricKeyType!=='ed25519'||!verify(null,raw,key,sig))fail('Signature verification failed');
 let m;try{m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{fail('Malformed manifest')}
 if(!exact(m,['format','revision','issuedAt','expiresAt','files'])||m.format!=='kinded-shield-v1'||!integer(m.revision)||m.revision<=minimumRevision)fail('Manifest format or revision rejected');
 if(!Number.isSafeInteger(m.issuedAt)||!Number.isSafeInteger(m.expiresAt)||m.issuedAt>now+300000||m.expiresAt<=now||m.expiresAt<=m.issuedAt||m.expiresAt-m.issuedAt>31*86400000)fail('Manifest outside validity window');
 if(!Array.isArray(m.files)||m.files.length!==allowed.size)fail('File inventory mismatch');
 const seen=new Set();let total=0;
 for(const e of m.files){if(!exact(e,['name','bytes','sha256'])||!allowed.has(e.name)||seen.has(e.name)||!integer(e.bytes)||e.bytes>MAX_FILE||typeof e.sha256!=='string'||!SHA.test(e.sha256))fail('Invalid file record');total+=e.bytes;if(total>MAX_TOTAL)fail('Bundle exceeds total size limit');seen.add(e.name)}
 return m;
}
const samePath=(a,b)=>process.platform==='win32'?a.toLowerCase()===b.toLowerCase():a===b;
async function realDir(dir){const st=await fs.lstat(dir);if(!st.isDirectory()||st.isSymbolicLink())fail('Directory must not be a link');const real=await fs.realpath(dir);if(!samePath(path.resolve(dir),real))fail('Directory ancestry is not canonical');return real}
async function readBounded(root,name,max,exactLength){
 if(path.basename(name)!==name)fail('Unsafe filename');const file=path.join(root,name),st=await fs.lstat(file);
 if(!st.isFile()||st.isSymbolicLink()||st.size>max||(exactLength!==undefined&&st.size!==exactLength))fail('Invalid file size/type: '+name);
 const real=await fs.realpath(file);if(!samePath(path.dirname(real),root))fail('File resolves outside candidate directory');
 const fd=await fs.open(file,'r');try{const before=await fd.stat();if(!before.isFile()||before.size!==st.size||before.ino!==st.ino||before.dev!==st.dev)fail('File changed before read');
 const b=Buffer.alloc(before.size);let offset=0;while(offset<b.length){const r=await fd.read(b,offset,b.length-offset,offset);if(!r.bytesRead)fail('File changed during read');offset+=r.bytesRead}
 const after=await fd.stat();if(after.size!==before.size||after.mtimeMs!==before.mtimeMs)fail('File changed during read');return b
 }finally{await fd.close()}
}
async function stageCandidate(candidateDir,stagingRoot,trust){
 const root=await realDir(candidateDir),stageRoot=await realDir(stagingRoot);
 const rel1=path.relative(root,stageRoot),rel2=path.relative(stageRoot,root);if(!rel1||!rel2||!rel1.startsWith('..')&&!path.isAbsolute(rel1)||!rel2.startsWith('..')&&!path.isAbsolute(rel2))fail('Candidate and staging roots must be separate');
 const raw=await readBounded(root,'manifest.json',MAX_MANIFEST),sig=await readBounded(root,'manifest.sig',64,64),m=verifyManifest(raw,sig,trust);
 const expected=new Set(['manifest.json','manifest.sig',...m.files.map(e=>e.name)]),entries=await fs.readdir(root);if(entries.length!==expected.size||entries.some(n=>!expected.has(n)))fail('Unexpected candidate files');
 const dst=await fs.mkdtemp(path.join(stageRoot,'shield-r'+m.revision+'-'));
 try{for(const e of m.files){const b=await readBounded(root,e.name,MAX_FILE,e.bytes);if(!timingSafeEqual(Buffer.from(SHA256(b),'hex'),Buffer.from(e.sha256,'hex')))fail('File digest mismatch: '+e.name);await fs.writeFile(path.join(dst,e.name),b,{flag:'wx',mode:0o600})}
 await fs.writeFile(path.join(dst,'manifest.json'),raw,{flag:'wx',mode:0o600});await fs.writeFile(path.join(dst,'manifest.sig'),sig,{flag:'wx',mode:0o600});return {status:'verified-and-staged-not-activated',revision:m.revision,stagedDirectory:dst,files:m.files.length}
 }catch(e){await fs.rm(dst,{recursive:true,force:true});throw e}
}
module.exports={verifyManifest,stageCandidate,realDir,readBounded,MAX_FILE,MAX_TOTAL};
