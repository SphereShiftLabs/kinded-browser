'use strict';
// Isolated adult-browser checks. All accounts and site writes use loopback.
const fs = require('node:fs'), path = require('node:path'), {spawnSync} = require('node:child_process');
const dir=path.join(__dirname,'evidence-private','rc'+require('./kinded-core/manifest.json').version.replaceAll('.',''));
fs.mkdirSync(dir,{recursive:true});
const names=('backup-crypto.test updates.test asset-integrity migration-contract.test mark-core.test history-core.test shield-source-review.test shield-update-verifier.test smoke foundation-defaults first-run-smoke home-smoke journey-smoke journey-recovery import-smoke history-smoke lightbar-broker-smoke lightbar-customize spaces-smoke calm-smoke speak-smoke make-smoke engine-report-smoke adblock-smoke clean-smoke threat-smoke protection-recovery-smoke video-smoke sidecar-smoke social-smoke mark-smoke view-smoke two-profile-smoke sphere-search-smoke').split(' ');
let failed=0;
for(const n of (process.argv.length>2 ? process.argv.slice(2):names)){
  if(!names.includes(n))throw Error('Unknown suite '+n);
  const start=Date.now(),result=spawnSync(process.execPath,[n+'.cjs'],{env:{...process.env,KINDED_SOCIAL_MODE:'marks'},cwd:__dirname,encoding:'utf8',timeout:300000,maxBuffer:4*1024*1024});
  const output=[result.stdout,result.stderr,result.error?.message].filter(Boolean).join('\n');
  fs.writeFileSync(path.join(dir,n+'.log'),output);
  console.log(result.status===0?'PASS':'FAIL',n,Math.round((Date.now()-start)/1000)+'s',output.trim().split('\n').at(-1)?.slice(0,135));
  if(result.status!==0) failed++;
}
process.exitCode=failed?1:0;
