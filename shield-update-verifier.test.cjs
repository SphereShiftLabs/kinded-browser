'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {generateKeyPairSync,sign,createHash}=require('node:crypto');
const {verifyManifest,stageCandidate,MAX_FILE}=require('./shield-update-verifier.cjs');
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const now=Date.now(),trustedFiles=['easylist.json','LICENSE-NOTICE.txt'],trust={publicKey,trustedFiles,minimumRevision:7,now};
const files={'easylist.json':Buffer.from('[{"id":1}]'),'LICENSE-NOTICE.txt':Buffer.from('fixture license')};
function manifest(overrides={}){return {format:'kinded-shield-v1',revision:8,issuedAt:now-1000,expiresAt:now+86400000,files:Object.entries(files).map(([name,b])=>({name,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})),...overrides}}
function signed(m){const raw=Buffer.from(JSON.stringify(m));return [raw,sign(null,raw,privateKey)]}
function check(m,t=trust){return verifyManifest(...signed(m),t)}
async function fixture(t,mutate){const root=await fs.mkdtemp(path.join(os.tmpdir(),'kinded-stage-test-'));t.after(()=>fs.rm(root,{recursive:true,force:true}));const src=path.join(root,'candidate'),dest=path.join(root,'stage');await fs.mkdir(src);await fs.mkdir(dest);const [raw,sig]=signed(manifest());await fs.writeFile(path.join(src,'manifest.json'),raw);await fs.writeFile(path.join(src,'manifest.sig'),sig);for(const [name,b] of Object.entries(files))await fs.writeFile(path.join(src,name),b);if(mutate)await mutate(src);return {src,dest}}
test('valid Ed25519 manifest',()=>assert.equal(check(manifest()).revision,8));
test('tampered signed bytes rejected',()=>{const [raw,sig]=signed(manifest());raw[10]^=1;assert.throws(()=>verifyManifest(raw,sig,trust),/Signature/)});
test('untrusted signing key rejected',()=>assert.throws(()=>check(manifest(),{...trust,publicKey:generateKeyPairSync('ed25519').publicKey}),/Signature/));
test('replay and older revision rejected',()=>{for(const revision of [7,6])assert.throws(()=>check(manifest({revision})),/revision/)});
test('expired and future manifest rejected',()=>{assert.throws(()=>check(manifest({expiresAt:now-1})),/validity/);assert.throws(()=>check(manifest({issuedAt:now+600000})),/validity/)});
test('path traversal rejected',()=>{const m=manifest();m.files[0].name='../easylist.json';assert.throws(()=>check(m),/record/)});
test('duplicate omitted oversized files rejected',()=>{const m=manifest();m.files[1]=m.files[0];assert.throws(()=>check(m),/record/);const n=manifest();n.files.pop();assert.throws(()=>check(n),/inventory/);const p=manifest();p.files[0].bytes=MAX_FILE+1;assert.throws(()=>check(p),/record/)});
test('verified payload staged without overwrite',async t=>{const {src,dest}=await fixture(t);const r=await stageCandidate(src,dest,trust);assert.equal(r.status,'verified-and-staged-not-activated');assert.deepEqual(await fs.readFile(path.join(r.stagedDirectory,'easylist.json')),files['easylist.json']);assert.deepEqual(await fs.readFile(path.join(src,'easylist.json')),files['easylist.json']);const second=await stageCandidate(src,dest,trust);assert.notEqual(r.stagedDirectory,second.stagedDirectory)});
test('tampered payload rejected, failed staging cleaned',async t=>{const {src,dest}=await fixture(t,async s=>{const b=Buffer.from(files['easylist.json']);b[0]^=1;await fs.writeFile(path.join(s,'easylist.json'),b)});await assert.rejects(stageCandidate(src,dest,trust),/digest mismatch/);assert.deepEqual(await fs.readdir(dest),[])});
test('missing and extra files rejected',async t=>{const {src,dest}=await fixture(t,async s=>fs.writeFile(path.join(s,'extra.js'),'bad'));await assert.rejects(stageCandidate(src,dest,trust),/Unexpected/);await fs.unlink(path.join(src,'extra.js'));await fs.unlink(path.join(src,'easylist.json'));await assert.rejects(stageCandidate(src,dest,trust),/Unexpected/)});
test('linked candidate directory rejected',async t=>{const {src,dest}=await fixture(t);const link=path.join(path.dirname(src),'linked');await fs.symlink(src,link,process.platform==='win32'?'junction':'dir');await assert.rejects(stageCandidate(link,dest,trust),/link/);assert.deepEqual(await fs.readdir(dest),[])});
test('candidate/staging overlap rejected',async t=>{const {src}=await fixture(t);await assert.rejects(stageCandidate(src,src,trust),/separate/)});
