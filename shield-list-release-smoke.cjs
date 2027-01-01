'use strict';
const fs=require('node:fs/promises'),fsSync=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{generateKeyPairSync,sign}=require('node:crypto'),{execFile,execFileSync}=require('node:child_process'),{promisify}=require('node:util'),https=require('node:https');
const {sourceLock,verifySources,fetchPinned,boundedFetch,inventory,auditData,rebuild,prepareBundle,stageRelease}=require('./shield-list-release.cjs');
const exec=promisify(execFile);
const root=__dirname,baseline=path.join(root,'kinded-core','shield-data'),sources=path.join(root,'evidence-private','shield-source');
let temp,server;
(async()=>{try{
 temp=await fs.mkdtemp(path.join(root,'evidence-private','shield-release-test-'));const lock=await sourceLock();assert.equal(lock.sources.length,8);await verifySources(sources,lock);
 const base=await auditData(baseline);assert.equal(base.ruleSets,16);assert.equal(base.files.length,25);
 const {dir:rebuilt,report}=await rebuild(sources,temp,lock);assert.equal(report.ruleSets,16);
 for(const f of base.files){const r=report.files.find(x=>x.name===f.name);assert(r);if(f.name.endsWith('provenance.json'))assert.deepEqual(JSON.parse(await fs.readFile(path.join(baseline,f.name),'utf8')),JSON.parse(await fs.readFile(path.join(rebuilt,f.name),'utf8')));else assert.equal(r.sha256,f.sha256,'Rebuilt file differs: '+f.name)}
 console.log('REPRODUCIBLE SOURCE BUILD PASS: 8 pinned sources, 16 rulesets, 25 files, all rule/data hashes exact');
 const candidate=await prepareBundle(rebuilt,temp,2),raw=await fs.readFile(path.join(candidate,'manifest.json'));
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');await fs.writeFile(path.join(candidate,'manifest.sig'),sign(null,raw,privateKey),{flag:'wx'});
 const key=path.join(temp,'test-tls.key'),crt=path.join(temp,'test-tls.crt'),pub=path.join(temp,'test-signing-public.pem');
 execFileSync('C:/Program Files/Git/usr/bin/openssl.exe',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',crt,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost'],{stdio:'ignore'});
 await fs.writeFile(pub,publicKey.export({type:'spki',format:'pem'}));const {files}=await inventory(),served=new Set([...files,'manifest.json','manifest.sig']);
 let badSignature=false,redirect=false,servedPayload=0;
 server=https.createServer({key:await fs.readFile(key),cert:await fs.readFile(crt)},async(req,res)=>{try{const n=req.url.slice(1);if(redirect&&n==='manifest.json'){res.writeHead(302,{Location:'https://localhost:'+server.address().port+'/redirected'});res.end();return}if(!served.has(n)){res.writeHead(404);res.end();return}if(n==='manifest.sig'&&badSignature){res.writeHead(200,{'Content-Length':64});res.end(Buffer.alloc(64));return}if(!n.startsWith('manifest.'))servedPayload++;
 const f=path.join(candidate,n),st=await fs.stat(f);res.writeHead(200,{'Content-Length':st.size,'Content-Type':'application/octet-stream'});fsSync.createReadStream(f).pipe(res)
 }catch{res.destroy()}});
 await new Promise(r=>server.listen(0,r));const url='https://localhost:'+server.address().port+'/';
 const args=[path.join(root,'shield-list-release.cjs'),'download',url,temp,pub,'1'],env={...process.env,NODE_EXTRA_CA_CERTS:crt};
 const downloaded=(await exec(process.execPath,args,{env,timeout:180000,maxBuffer:1024*1024})).stdout.trim();assert(downloaded.startsWith(temp));assert.equal(servedPayload,25);
 const staging=path.join(temp,'verified-stage');await fs.mkdir(staging);const stage=await stageRelease(downloaded,staging,publicKey,1);assert.equal(stage.ruleSets,16);assert.equal(stage.files,25);assert.equal(stage.status,'verified-and-staged-not-activated');
 assert.equal(stage.totalBytes,report.total);console.log('SIGNED HTTPS UPDATE PASS: all 25 files transferred over validated loopback TLS, Ed25519 and hashes checked, staged without activating');
 servedPayload=0;badSignature=true;await assert.rejects(exec(process.execPath,args,{env,timeout:30000}),e=>/Signature verification failed/.test(e.stderr));assert.equal(servedPayload,0);badSignature=false;
 await assert.rejects(exec(process.execPath,[...args.slice(0,-1),'2'],{env,timeout:30000}),e=>/revision rejected/.test(e.stderr));assert.equal(servedPayload,0);
 redirect=true;await assert.rejects(exec(process.execPath,args,{env,timeout:30000}));assert.equal(servedPayload,0);redirect=false;
 const f=path.join(downloaded,'easylist.json'),b=await fs.readFile(f);b[5]^=1;await fs.writeFile(f,b);
 await assert.rejects(stageRelease(downloaded,staging,publicKey,1),/digest mismatch/);
 const after=await auditData(baseline);assert.deepEqual(after,base);
 console.log('UPDATE REJECTION PASS: untrusted signature and replay rejected before payload, redirect refused, tampered payload rejected, baseline byte-for-byte unchanged');
 // A pinned-source fetch must fail closed when a known source changes, even if its URL is allowed.
 const first=lock.sources[0],fixture={sources:[first]};
 await assert.rejects(fetchPinned(temp,fixture,async(u,opts)=>{assert.equal(opts.redirect,'error');return new Response('changed source',{status:200})}),/Pinned source changed/);
 await assert.rejects(boundedFetch('http://localhost/',100),/HTTPS/);
 console.log('SOURCE FETCH PASS: changed source digest and non-HTTPS endpoints refused');
 }finally{if(server)await new Promise(r=>server.close(r));if(temp)await fs.rm(temp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
