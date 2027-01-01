'use strict';
// Pure planning contract; never reads a live browser profile or credentials.
const assert=require('node:assert/strict');
const fields=['on','peek'];
function plain(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x))}
function snapshot(input){if(!plain(input))throw Error('Expected settings object');const result={};for(const k of fields){if(Object.hasOwn(input,k)){if(typeof input[k]!=='boolean')throw Error('Invalid '+k);result[k]=input[k]}}return result}
function plan(input){if(!plain(input)||input.schema!==0||!plain(input.prefs))throw Error('Unsupported explicit export schema');return Object.freeze({schema:1,kind:'kinded-preference-plan',changes:Object.freeze(snapshot(input.prefs))});}
function apply(p,current,consent){if(consent!==true)throw Error('Explicit consent required');if(!plain(p)||p.schema!==1||p.kind!=='kinded-preference-plan')throw Error('Invalid migration plan');const changes=snapshot(p.changes);if(Object.keys(p.changes).some(k=>!fields.includes(k)))throw Error('Disallowed settings');const before=snapshot(current);return {schema:1,before,after:{...before,...changes}}}
function rollback(receipt,current){if(!plain(receipt)||receipt.schema!==1)throw Error('Invalid rollback receipt');assert.deepEqual(snapshot(current),snapshot(receipt.after),'Current settings changed; refuse overwrite');return snapshot(receipt.before)}
module.exports={plan,apply,rollback};