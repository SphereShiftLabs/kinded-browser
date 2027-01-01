'use strict';
// Kinded marks, background part (J137 Pass 07, CHROMIUM-BUILD-PLAN 5a). Keeps the person's own Ed25519 key on this device,
// fingerprints a just-posted comment, signs the fingerprint and sends ONLY that to the Kinded server. Undo deletes it.
// Off unless signed in to Kinded social (socialToken) and never in administrator-managed Kid Mode or incognito.
(() => {
  const M = globalThis.KindedMarks, PENDING_MS = 120000, KEEP = 500;
  const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function fromPage(s) {
    if(s.id !== chrome.runtime.id || !Number.isInteger(s.tab?.id) || s.tab.incognito || !Number.isInteger(s.frameId))return false;
    try {
      const doc = new URL(s.url), top = new URL(s.tab.url);
      return /^https?:$/.test(doc.protocol) && doc.origin === top.origin && (!s.origin || s.origin===doc.origin);
    } catch { return false; }
  }
  async function settings() { const d = await chrome.storage.local.get(['markSettings', 'socialToken']); return {on:d.markSettings?.on===true,line:d.markSettings?.line===true,token:d.socialToken||''}; }
  async function kid() { try { return !!(await globalThis.KindedKid?.read?.())?.active; } catch { return true; } }
  async function api(body) {
    const base = await Kinded.api();
    const r = await fetch(base + '?a=social', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(15000) });
    if (!r.ok && r.status!==400) throw Error('Kinded could not answer (' + r.status + ').');
    const j = await r.json();
    if (j.status === 'closed') throw Error('Kinded social isn\u2019t open yet, so this comment wasn\u2019t marked.');
    if (!r.ok && !j.error) throw Error('Invalid comment response.');
    if (j.error) { const e = Error(j.error); e.needKey = !!j.needKey; throw e; }
    return j;
  }
  // One key per device. The private half never leaves chrome.storage.local; the server only ever sees the public half.
  async function key(token, force) {
    const tokenId = token.split('.')[0], d = await chrome.storage.local.get('markKey');
    let k = d.markKey;
    if (!k) {
      const kp = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
      k = { priv: await crypto.subtle.exportKey('jwk', kp.privateKey), pub: b64u(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))), registeredFor: '' };
    }
    if (force || k.registeredFor !== tokenId) { await api({ do: 'mark-key', token, publicKey: k.pub }); k.registeredFor = tokenId; }
    await chrome.storage.local.set({ markKey: k });
    return crypto.subtle.importKey('jwk', k.priv, { name: 'Ed25519' }, false, ['sign']);
  }
  async function mark(m, s) {
    const st = await settings();
    if (!st.on || !st.token || await kid()) throw Error('Marking is off.');
    const pending = await readPending(s,st);
    if (!pending || typeof m.text!=='string' || pending.raw!==m.text || (m.name!=null && (typeof m.name!=='string'||m.name.length>160))) throw Error('Comment confirmation expired.');
    await chrome.storage.session.remove(pkey(s));
    const fp = await M.fingerprint(s.tab.url, pending.raw, m.name);
    if (!fp) throw Error('Nothing to mark.');
    const body = { ...fp, time: Date.now() };
    const send = async (force) => {
      const priv = await key(st.token, force);
      const sig = b64u(new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, priv, new TextEncoder().encode(M.markText(body)))));
      const current = await settings();
      if (current.token!==st.token || !current.on) throw Error('Marking is off.');
      return api({ do: 'mark', token: st.token, mark: body, sig });
    };
    let r; try { r = await send(false); } catch (e) { if (!e.needKey && !/signature/.test(e.message)) throw e; r = await send(true); }
    cache.clear();
    const bucket = fp.pageHash.slice(0, 4), d = await chrome.storage.local.get('myMarks');
    if (!/^[0-9a-f]{24}$/.test(r?.id)) throw Error('Invalid comment receipt.');
    if((await settings()).token!==st.token)throw Error('Account changed.');
    const mine = [{ id: r.id, bucket, pageHash: fp.pageHash, textHash: fp.textHash, at: body.time }, ...(d.myMarks || []).filter((x) => x.id !== r.id)].slice(0, KEEP);
    await chrome.storage.local.set({ myMarks: mine });
    return { id: r.id, bucket };
  }
  async function unmark(m) {
    const st = await settings();
    if (!/^[0-9a-f]{24}$/.test(m.id || '') || !/^[0-9a-f]{4}$/.test(m.bucket || '')) throw Error('Nothing to unmark.');
    const mine=(await chrome.storage.local.get('myMarks')).myMarks||[];
    if(!mine.some(x=>x.id===m.id && x.bucket===m.bucket && x.pageHash===m.pageHash))throw Error('Unknown mark.');
    await api({ do: 'unmark', token: st.token, id: m.id, bucket: m.bucket });
    cache.clear();
    const d = await chrome.storage.local.get('myMarks');
    await chrome.storage.local.set({ myMarks: (d.myMarks || []).filter((x) => x.id !== m.id) });
    return { id: m.id };
  }
  // ---- Kinded-only view (Pass 08, plan 5b): ask for a whole 4-hex bucket, match on this device. ----
  const cache = new Map();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.socialToken || changes.markSettings)) {cache.clear(); purgePending(true).catch(()=>{});}
  });
  async function bucketMarks(bucket, fresh) {
    const c = cache.get(bucket);
    if (!fresh && c && Date.now() - c.at < 30000) return c.marks;
    let j;
    {
      const r = await fetch((await Kinded.api()) + '?a=social&list=marks&bucket=' + bucket,
        { credentials: 'omit', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw Error('Comment lookup failed');
      j = await r.json();
    }
    if (j?.error || j?.bucket !== bucket || !Array.isArray(j.marks) ||
        !j.marks.every(x => /^[a-f0-9]{64}$/.test(x?.textHash) && /^[a-f0-9]{64}$/.test(x?.pageHash) &&
          /^[a-f0-9]{16}$/.test(x?.simhash) && (!x.nameHash || /^[a-f0-9]{16}$/.test(x.nameHash)))) throw Error('Invalid comment list');
    if (cache.size >= 64) cache.delete(cache.keys().next().value);
    cache.set(bucket, { at: Date.now(), marks: j.marks });
    return j.marks;
  }
  async function viewState(s) {
    const d = await chrome.storage.local.get(['viewSettings', 'kindedOnlyOff']), host = (() => { try { return new URL(s.tab.url).hostname; } catch { return ''; } })();
    const on = (d.viewSettings?.kindedOnly ?? true) && !(d.kindedOnlyOff || []).includes(host);
    return { on, host, badges: d.viewSettings?.badges ?? true };
  }
  async function match(m, s) {
    const items = Array.isArray(m.items) ? m.items.slice(0, 2000) : [];
    const first = await M.fingerprint(s.tab.url, 'xx', ''); if (!first) throw Error('No page available');
    if(!(await viewState(s)).on)return {matched:[],total:items.length,marksHere:0};
    const marks = await bucketMarks(first.pageHash.slice(0, 4), m.fresh);
    const here = marks.filter((x) => x.pageHash === first.pageHash);
    const matched = [];
    if (here.length) for (let i = 0; i < items.length; i++) {
      const fp = await M.fingerprint(s.tab.url, String(items[i]?.text || '').slice(0, 5000), String(items[i]?.name || '').slice(0, 80)); if (!fp) continue;
      if (here.some(x=>x.textHash===fp.textHash && (!x.nameHash || x.nameHash===fp.nameHash))) matched.push(i);
    }
    return { matched, total: items.length, marksHere: here.length };
  }
  async function siteOff(m, s) {
    const { host } = await viewState(s), d = await chrome.storage.local.get('kindedOnlyOff'), set = new Set(d.kindedOnlyOff || []);
    if (m.off) set.add(host); else set.delete(host);
    await chrome.storage.local.set({ kindedOnlyOff: [...set].slice(-500) }); return { off: !!m.off, host };
  }
  const pkey = (s) => 'markPending:' + s.tab.id + ':' + s.frameId;
  const scope = (s) => JSON.stringify([s.tab.url,s.url].map(value=>{const u=new URL(value);return [u.origin,u.pathname,u.search,u.hash]}));
  async function readPending(s,st){
    if(!st.on || !st.token || await kid())return null;
    const key=pkey(s),p=(await chrome.storage.session.get(key))[key];
    if(!p || p.scope!==scope(s) || p.account!==st.token.split('.')[0] || Date.now()-p.at>=PENDING_MS)return null;
    return {raw:p.raw,norm:p.norm,at:p.at};
  }
  async function purgePending(all=false,id=null) {
    const prefix=id==null?'markPending:':'markPending:'+id+':';
    const keys=(await chrome.storage.session.getKeys()).filter(k=>k.startsWith(prefix));
    if(!keys.length){if(id==null)await chrome.alarms.clear('kinded-expire-drafts');return;}
    const items=await chrome.storage.session.get(keys);
    await chrome.storage.session.remove(keys.filter(k=>all || Date.now()-items[k]?.at>=PENDING_MS));
  }
  chrome.tabs.onRemoved.addListener(id=>purgePending(true,id).catch(()=>{}));
  chrome.alarms.onAlarm.addListener(a=>{if(a.name==='kinded-expire-drafts')purgePending().catch(()=>{})});
  async function run(m, s) {
    if (m.op === 'state') {
      const st = await settings(); let k; try { k = await globalThis.KindedKid?.read?.(); } catch { k = { active: true, valid: false, reason: 'unreadable' }; }
      if (k?.active && k.valid === false && /unreadable/i.test(k.reason || '')) return { active: false, line: st.line, retry: true }; // locked for now; the page asks again
      return { active: st.on && !!st.token && !k?.active, line: st.line };
    }
    if (m.op === 'pending-set') {
      const st=await settings();
      if(!st.on || !st.token || await kid() || typeof m.raw!=='string' || m.raw.length>5000 || !m.norm || m.norm!==M.normalize(m.raw))return false;
      await chrome.storage.session.set({[pkey(s)]:{scope:scope(s),account:st.token.split('.')[0],norm:m.norm,raw:m.raw,at:Date.now()}});
      if (!await chrome.alarms.get('kinded-expire-drafts')) await chrome.alarms.create('kinded-expire-drafts',{periodInMinutes:1});
      return true;
    }
    if (m.op === 'pending-get') return readPending(s,await settings());
    if (m.op === 'pending-clear') { await chrome.storage.session.remove(pkey(s)); return true; }
    if (m.op === 'view-state') return viewState(s);
    if (m.op === 'match') return match(m, s);
    if (m.op === 'site-off') return siteOff(m, s);
    if (m.op === 'mark') return mark(m, s);
    if (m.op === 'unmark') return unmark({...m,pageHash:(await M.fingerprint(s.tab.url,'xx',''))?.pageHash});
    throw Error('Unknown operation');
  }
  chrome.runtime.onMessage.addListener((m, s, reply) => {
    if (m?.type !== 'kinded-mark') return;
    if (!fromPage(s)) { reply({ ok: false, error: 'Unauthorized mark surface' }); return; }
    run(m, s).then((value) => reply({ ok: true, value }), (e) => reply({ ok: false, error: e.message }));
    return true;
  });
})();
