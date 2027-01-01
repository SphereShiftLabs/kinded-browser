'use strict';
// Shared helpers for Kinded's pages and background worker.
globalThis.Kinded = {
  API: 'https://sphereshiftlabs.com/api/kinded/',
  SITE: 'https://sphereshiftlabs.com/kinded/',
  async api() { return this.API; },
  // A random install ID, made on this device. It is never linked to your name, email or browsing.
  async uid() {
    const d = await chrome.storage.local.get('kindedUid');
    if (typeof d.kindedUid==='string' && /^[a-z0-9]{16,40}$/.test(d.kindedUid)) return d.kindedUid;
    const abc = 'abcdefghijklmnopqrstuvwxyz0123456789', id = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => abc[b % 36]).join('');
    await chrome.storage.local.set({kindedUid: id}); return id;
  },
  async call(action, body) {
    if(!['submit','report','kinder','me','pro'].includes(action))throw Error('Unsupported request');
    const base = await this.api(), u = await this.uid();
    const r = await fetch(`${base}?a=${action}`, {method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({...body,u}),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000),redirect:'error'});
    if(!r.ok)throw Error('Kinded could not answer ('+r.status+').');return r.json();
  },
  async settings() { const d = await chrome.storage.local.get('kinded'); return {on: true, peek: false, ...(d.kinded || {})}; },
  BADGES: [
    {id: 'firstLight', name: 'First Light', how: 'Your first swap that stays live for 30 days', gives: 'Your voice'},
    {id: 'helper', name: 'Helper', how: '10 swaps that stay live', gives: 'Living labels'},
    {id: 'guardian', name: 'Guardian', how: '10 reports confirmed right', gives: 'Quiet hours'},
    {id: 'bridge', name: 'Bridge', how: 'Swaps in a second language (coming)', gives: 'Translate'},
    {id: 'connector', name: 'Connector', how: '3 friends you invited still using Kinded after 30 days (coming)', gives: 'Kinded rooms'},
    {id: 'steady', name: 'Steady', how: 'Use Kinded on 30 different days', gives: 'Weight lifted (full stats)'},
    {id: 'builder', name: 'Builder', how: '100 swaps that stay live', gives: 'Everything'},
  ],
};
