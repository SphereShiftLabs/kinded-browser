'use strict';
const fs=require('node:fs'), path=require('node:path'),crypto=require('node:crypto');
const spec=require('./stable-runtime.json');
if(spec.channel!=='stable'||!/^\d+\.\d+\.\d+\.\d+$/.test(spec.version)||spec.binary!=='Chrome-bin/chrome.exe')throw Error('Invalid stable runtime pin');
const executable=path.join(__dirname,'runtime','stable',spec.version,spec.binary);
if(!fs.existsSync(executable))throw Error('Pinned stable Chromium is not installed (run 70b)');
if(crypto.createHash('sha256').update(fs.readFileSync(executable)).digest('hex')!==spec.executableSha256.toLowerCase())throw Error('Stable executable checksum mismatch');
module.exports=executable;
