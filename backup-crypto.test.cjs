const assert=require('node:assert/strict');
require('./kinded-core/backup-crypto.js');
(async()=>{
  const {seal,open}=globalThis.KindedBackupCrypto;
  const data={socialToken:'synthetic token',markKey:{priv:'synthetic signing key'}};
  const pass='correct test passphrase';
  const a=await seal(data,pass),b=await seal(data,pass);
  assert(!JSON.stringify(a).includes('synthetic'));
  assert.notEqual(a.iv,b.iv);assert.notEqual(a.salt,b.salt);assert.notEqual(a.ciphertext,b.ciphertext);
  assert.deepEqual(await open(a,pass),data);
  await assert.rejects(seal(data,'short'));
  await assert.rejects(open(a,'wrong passphrase'));
  await assert.rejects(open({...a,ciphertext:b.ciphertext},pass));
  await assert.rejects(open({...a,iv:b.iv},pass));
  await assert.rejects(open({...a,v:1},pass));
  console.log('PASS encrypted backup, unique salt and IV, wrong password, tamper and version rejection');
})().catch(e=>{console.error(e);process.exitCode=1})
