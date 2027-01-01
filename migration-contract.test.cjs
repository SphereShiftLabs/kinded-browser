'use strict';
const test=require('node:test'),a=require('node:assert/strict'),m=require('./migration-contract.cjs');
test('only supported preferences enter dry-run',()=>a.deepEqual(m.plan({schema:0,prefs:{on:true,peek:false,token:'synthetic',password:'synthetic'},uid:'synthetic'}).changes,{on:true,peek:false}));
test('unknown schema refused',()=>a.throws(()=>m.plan({schema:99,prefs:{on:true}})));
test('invalid booleans refused',()=>a.throws(()=>m.plan({schema:0,prefs:{on:'true'}})));
test('explicit consent required',()=>a.throws(()=>m.apply(m.plan({schema:0,prefs:{on:true}}),{on:false},false)));
test('unsupported settings in forged plan rejected',()=>a.throws(()=>m.apply({schema:1,kind:'kinded-preference-plan',changes:{token:'synthetic'}},{},true)));
test('migration and rollback do not mutate input',()=>{const current={on:false,peek:true};const r=m.apply(m.plan({schema:0,prefs:{on:true}}),current,true);a.deepEqual(r.after,{on:true,peek:true});a.deepEqual(m.rollback(r,r.after),current);a.deepEqual(current,{on:false,peek:true});});
test('rollback refuses divergent state',()=>{const r=m.apply(m.plan({schema:0,prefs:{on:true}}),{on:false},true);a.throws(()=>m.rollback(r,{on:false,peek:true}));});