'use strict';
const assert=require('node:assert/strict'), {verify}=require('./kinded-core/updates.js');
const {generateKeyPairSync,sign}=require('node:crypto');
(async()=>{
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const pin=publicKey.export({format:'jwk'});
 const engine=require('./stable-runtime.json').version, now=Date.now();
 const make=(change={})=>{
   const notice=JSON.stringify({product:'Kinded-Windows-x64',version:'0.7.0',chromium:engine,sha256:'a'.repeat(64),expires:now+86400000,...change});
   return {notice,signature:sign('sha256',Buffer.from(notice),privateKey).toString('base64')};
 };
 const check=n=>verify(n,pin,'0.6.11',engine,now);
 const good=make();assert.equal((await check(good)).available,true);
 assert.equal((await check(make({version:'0.6.11'}))).available,false);
 await assert.rejects(check({...good,notice:good.notice.replace('0.7.0','1.0.0')}));
 await assert.rejects(check({...good,signature:''}));
 for(const change of [{version:'0.6.9'},{chromium:'158.0.8127.89'},{expires:now},{sha256:'bad'},{product:'Other'},{version:'bad'}])await assert.rejects(check(make(change)));
 console.log('UPDATE NOTICES PASS: 10 checks including signed notice, tampering, expiry and downgrade rejection');
})().catch(e=>{console.error(e);process.exitCode=1});
