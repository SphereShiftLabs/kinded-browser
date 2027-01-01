'use strict';
// Offline release tool. No downloads or installations. The private key stays
// outside the client tree. Publish only the notice and reviewed artifact.
const fs=require('node:fs'), crypto=require('node:crypto'), path=require('node:path'),assert=require('node:assert/strict');
const {verify}=require('../kinded-core/updates.js');
const version=require('../kinded-core/manifest.json').version,chromium=require('../stable-runtime.json').version;
function notice(bytes,key){
 if(key.asymmetricKeyType!=='rsa'||key.asymmetricKeyDetails.modulusLength<3072)throw Error('RSA 3072 or larger required');
 const notice=JSON.stringify({product:'Kinded-Windows-x64',version,chromium,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),expires:Date.now()+45*86400000});
 return {notice,signature:crypto.sign('sha256',Buffer.from(notice),key).toString('base64')};
}
async function main(){
 const [mode,file,publicFile,destination]=process.argv.slice(2);
 if(mode==='test'){
   const {privateKey,publicKey}=crypto.generateKeyPairSync('rsa',{modulusLength:3072});
   const pin=publicKey.export({format:'jwk'}),sample=Buffer.from('test package'),envelope=notice(sample,privateKey);
   const checked=await verify(envelope,pin,'0.6.10',chromium);
   assert(checked.available);assert.equal(checked.sha256,crypto.createHash('sha256').update(sample).digest('hex'));
   await assert.rejects(verify({...envelope,notice:envelope.notice+' '},pin,'0.6.10',chromium));
   console.log('PASS separate update identity, release digest and changed notice rejection');return;
 }
 if(mode!=='sign'||!destination||!process.env.KINDED_OFFLINE_KEY)throw Error('Use test, or sign <installer> <pinned-public-jwk> <new-notice> with KINDED_OFFLINE_KEY set to an offline RSA key file');
 const source=fs.realpathSync(process.env.KINDED_OFFLINE_KEY);
 if(source.toLowerCase().startsWith(path.resolve(__dirname,'..').toLowerCase()+path.sep))throw Error('Keep the key outside the source tree');
 const key=crypto.createPrivateKey(fs.readFileSync(source)), pin=JSON.parse(fs.readFileSync(publicFile));
 const envelope=notice(fs.readFileSync(file),key);
 await verify(envelope,pin,version,chromium);
 fs.writeFileSync(destination,JSON.stringify(envelope),{flag:'wx'});
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
