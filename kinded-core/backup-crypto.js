'use strict';
// Password-protected backups use a fixed format. No file-selected algorithms,
// work factors, URLs or code. Only the worker sees the decrypted payload.
globalThis.KindedBackupCrypto = (() => {
  const encoder = new TextEncoder();
  const aad = encoder.encode('Kinded private backup v2');
  const limit = 4*1024*1024;
  const encode = bytes => {
    let text='';
    for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(text);
  };
  const decode = str => {
    if(typeof str!=='string' || str.length>limit*2)throw Error('Invalid backup.');
    return Uint8Array.from(atob(str),c=>c.charCodeAt(0));
  };
  const derive = async (password,salt) => {
    if(typeof password!=='string'||password.length<12||password.length>512)throw Error('Use a passphrase of 12 to 512 characters.');
    const base = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},base,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  };
  async function seal(data,password) {
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const bytes=encoder.encode(JSON.stringify(data));
    if(bytes.length>limit)throw Error('This backup is too large.');
    const blob=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},await derive(password,salt),bytes);
    return {kind:'kinded-backup',v:2,at:new Date().toISOString(),salt:encode(salt),iv:encode(iv),ciphertext:encode(new Uint8Array(blob))};
  }
  async function open(file,password) {
    if(file?.kind!=='kinded-backup'||file.v!==2)throw Error('Expected a protected Kinded backup.');
    try {
      const salt=decode(file.salt),iv=decode(file.iv),cipher=decode(file.ciphertext);
      if(salt.length!==16 || iv.length!==12 || cipher.length<16 || cipher.length>limit+16)throw Error();
      const data=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad},await derive(password,salt),cipher);
      return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
    } catch { throw Error('Check the passphrase and backup file. Nothing was restored.'); }
  }
  return {seal,open};
})();
