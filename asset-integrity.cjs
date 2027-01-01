'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.join(__dirname,'kinded-core'),manifest=require('./asset-manifest.json');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const asset of manifest.assets){const f=path.join(root,asset.path);assert.equal(hash(f),asset.sha256,asset.path+' checksum');if(asset.source){const s=path.resolve(__dirname,'..',asset.source);assert.equal(hash(s),asset.sha256,asset.path+' canonical source mismatch')}}
function walk(dir){for(const d of fs.readdirSync(dir,{withFileTypes:true})){if(d.name.includes('.bak-'))continue;const p=path.join(dir,d.name);if(d.isDirectory())walk(p);else assert(!/\.(woff2?|ttf|otf|mp3|ogg|wav|m4a|aac|flac)$/i.test(p),'Unlisted font/audio asset: '+p)}}
walk(root);assert(fs.existsSync(path.join(root,'vendor','three-LICENSE.txt')));assert(fs.existsSync(path.join(root,'LICENSE-KINDED.txt')));
console.log('ASSET_INTEGRITY PASS:',manifest.assets.length,'pinned assets, original sources match; no bundled fonts/audio');
