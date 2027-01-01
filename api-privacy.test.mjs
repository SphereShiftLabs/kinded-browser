import assert from 'node:assert/strict';
import {makeKinded,memoryStore} from '../../../Event-Horizon/_work/kinded-marks-20261214/api/_kinded/kinded-api.js';
import {makeSearch} from '../../../Event-Horizon/_work/kinded-marks-20261214/api/_kinded/search-core.js';
import {boundedText} from '../../../Event-Horizon/_work/kinded-marks-20261214/api/_kinded/request-guard.js';
import {GET} from '../../../Event-Horizon/_work/kinded-marks-20261214/api/kinded.js';
const base='https://example.invalid/api/kinded/?a=';
const req=(action,body,headers={})=>new Request(base+action,body==null?{}:{method:'POST',body,headers});
const service=makeKinded({store:memoryStore(),env:{EXPORT_KEY:'fixture'},fetchImpl:()=>{throw Error('unexpected network call')}});
const post=(key,body)=>service.handle(req('owner',body,{'x-owner-key':key}));
assert.equal((await post('','{}')).status,401);
assert.equal((await post('fixture','invalid')).status,400);
assert.equal((await post('fixture',JSON.stringify({do:'seed',swaps:[]}))).status,200);
const u='a'.repeat(24);
const x=await service.handle(req('me&u='+u)), y=await service.handle(req('me',JSON.stringify({u})));
assert.equal(y.status,200);assert.deepEqual(await x.json(),await y.json());
assert.equal((await service.handle(req('me',JSON.stringify({u:[]})))).status,400);
assert.equal((await service.handle(req('report',' '.repeat(33000)))).status,413);
await assert.rejects(boundedText(req('test','é'.repeat(4097)),8192),RangeError);
assert.equal(await boundedText(req('test','é'.repeat(4096)),8192),'é'.repeat(4096));
if(!process.env.KV_REST_API_URL && !process.env.UPSTASH_REDIS_REST_URL)assert.equal((await GET(req('list'))).status,503);
let calls=0;
const search=makeSearch({env:{BRAVE_SEARCH_KEY:'fixture'},getList:async()=>({swaps:[]}),fetchImpl:async(u,o)=>{
  assert.equal(o.redirect,'error');calls++;
  return Response.json({web:{results:[{url:'https://example.org/',title:'Test result',description:'Test'}]}});
}});
for(const q of ['City','City','CITY']){
  const r=await search(new Request('https://example.invalid/?q='+q));
  const data=await r.json();assert.equal(data.q,q);assert.equal(data.results.length,1);
}
assert.equal(calls,2);
console.log('PASS owner authorization, input byte limits, private storage outage, profile POST, search isolation and cache');
