import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const {makeMarks,marksStore}=await import(process.argv[2]?pathToFileURL(process.argv[2]):new URL('../../../Event-Horizon/_work/kinded-marks-20261214/api/_kinded/marks-route.js',import.meta.url));
const db=new Map(), hashes=new Map();let hits=1;
async function redis(c,k,id,value) {
 if(c==='EVAL')return hits;
 if(c==='MSETNX'){if(db.has(k)||db.has(value))return 0;db.set(k,JSON.parse(id));db.set(value,JSON.parse(arguments[4]));return 1}
 if(!hashes.has(k))hashes.set(k,new Map());const box=hashes.get(k);
 if(c==='HGET')return box.get(id);
 if(c==='HVALS')return [...box.values()];
 if(c==='HSET')return box.set(id,value);
 if(c==='HDEL')return box.delete(id);
 throw Error(c);
}
const store=marksStore({get:k=>db.get(k),put:(k,v)=>db.set(k,v)},redis);
const api=makeMarks({store,redis,enabled:true});
async function query(body,status=200,fn=api){
 const get=typeof body==='string';
 const res=await fn(new Request('https://example.org/?a=social'+(get?'&'+body:''),get?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}));
 const data=await res.json();assert.equal(res.status,status,JSON.stringify(data));return data;
}
await query('list=marks&bucket=0000',503,makeMarks({store,redis,enabled:false}));
assert.equal((await query({do:'send'})).status,'closed');
assert.equal((await query('list=pulse')).status,'closed');
const user={do:'signup',name:'sampleaccount',birthYear:1980,u:'1234567890123456'};
await query({...user,birthYear:2012},400);
const {token}=await query(user);assert.ok(token);
await query(user,400);assert(!JSON.stringify([...db.values()]).includes('1980'));assert(!JSON.stringify([...db.values()]).includes(user.u));
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
await query({do:'mark-key',token,publicKey:publicKey.export({format:'jwk'}).x});
const mark={pageHash:'a'.repeat(64),textHash:'b'.repeat(64),simhash:'0'.repeat(16),nameHash:'',time:Date.now()};
const sig=sign(null,Buffer.from(['kinded-mark-v1',...Object.values(mark)].join('|')),privateKey).toString('base64url');
await query({do:'mark',token,mark:{...mark,time:mark.time-1},sig},400);
const {id}=await query({do:'mark',token,mark,sig,page:'https://example.com'});
const list='list=marks&bucket=aaaa';
const {time,...publicMark}=mark;
assert.deepEqual((await query(list)).marks,[publicMark]);
const other=await query({...user,name:'sampleother'});
await query({do:'unmark',token:other.token,bucket:'aaaa',id},400);
await query({do:'unmark',token,bucket:'aaaa',id});assert.deepEqual((await query(list)).marks,[]);
hits=301;await query(list,429);
console.log('PASS offline marks route, signup restrictions, account minimization, closed services, key, signed mark, privacy, ownership, deletion, throttling and outage');
