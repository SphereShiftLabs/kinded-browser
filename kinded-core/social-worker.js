'use strict';
// Kinded social in Chromium (J137 Pass 09, CHROMIUM-BUILD-PLAN Phase 7). Port of the Electron main-process social() bridge:
// the sign-in token stays in the worker (chrome.storage.local), never in a web page. The page address is shared only when
// the person presses a room button. Unread count on the toolbar icon (none during quiet hours). Private backup/restore and a
// one-time import of the Electron Kinded profile (whitelisted keys only; never cookies or passwords).
(() => {
  const PAGE_ACTIONS = new Set(['rooms', 'join', 'create-room']), REDDIT = 'reddit.com';
  const PAGES = new Set(['social.html', 'options.html','live.html']);
  const trusted = (s) => { if (s.id !== chrome.runtime.id || s.tab?.incognito) return false; try { const u = new URL(s.url); return u.protocol === 'chrome-extension:' && u.hostname === chrome.runtime.id && PAGES.has(u.pathname.slice(1)); } catch { return false; } };
  const fromReddit = (s) => s.id === chrome.runtime.id && s.tab && !s.tab.incognito && /^https:\/\/([a-z]+\.)?reddit\.com\//.test(s.tab.url || '');
  const get = (k) => chrome.storage.local.get(k);
  async function prefs() {
    const d = await get(['socialPrefs', 'viewSettings', 'kindedOnlyOff']);
    const p = { hideFlagged: false, quiet: { on: false, from: 22, to: 7 }, ...(d.socialPrefs || {}) };
    return { ...p, kindedOnly: d.viewSettings?.kindedOnly ?? true, kindedOff: d.kindedOnlyOff || [] };
  }
  const quietNow = (q) => { if (!q?.on) return false; const h = new Date().getHours(); return q.from <= q.to ? h >= q.from && h < q.to : h >= q.from || h < q.to; };
  async function kid() { try { return !!(await globalThis.KindedKid?.read?.())?.active; } catch { return true; } }
  async function call(body) {
    const r = await fetch((await Kinded.api()) + '?a=social', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (!r.ok && ![400,401,429].includes(r.status)) throw Error('Kinded could not answer (' + r.status + ').');
    const result=await r.json();
    if(!r.ok && !result?.error)throw Error('Kinded could not complete this request.');
    return result;
  }
  async function badge(n) { try { await chrome.action.setBadgeText({ text: n ? String(Math.min(n, 99)) : '' }); await chrome.action.setBadgeBackgroundColor({ color: '#1d6fa5' }); } catch {} }
  async function activeTab() { let win; try { win = await chrome.windows.getLastFocused({ windowTypes: ['normal'] }); } catch { return null; } const [t] = await chrome.tabs.query({ active: true, windowId: win.id }); return t?.url && /^https?:/.test(t.url) ? t : null; }

  async function social(data) {
    const act = String(data?.do || '');
    if (!/^[a-z-]{2,20}$/.test(act)) throw Error('Unknown action');
    if (act === 'signout') { await chrome.storage.local.remove(['socialToken', 'socialAccount', 'socialSeen', 'socialUnread', 'markKey', 'myMarks', 'markSettings']); await badge(0); return { status: 'ok' }; }
    if (act === 'prefs') {
      const d = await get(['socialPrefs', 'viewSettings']), n = data.prefs || {}, p = { hideFlagged: false, quiet: { on: false, from: 22, to: 7 }, ...(d.socialPrefs || {}) };
      if ('hideFlagged' in n) p.hideFlagged = !!n.hideFlagged;
      if (n.quiet) p.quiet = { on: !!n.quiet.on, from: Math.min(23, Math.max(0, n.quiet.from | 0)), to: Math.min(23, Math.max(0, n.quiet.to | 0)) };
      const save = { socialPrefs: p };
      if ('kindedOnly' in n) save.viewSettings = { ...(d.viewSettings || {}), kindedOnly: !!n.kindedOnly };
      await chrome.storage.local.set(save); lists.at = 0; return { status: 'ok', prefs: await prefs() };
    }
    const body = {}; for (const [k, v] of Object.entries(data || {})) if (!['token', 'page', 'u'].includes(k)) body[k] = v;
    if (PAGE_ACTIONS.has(act)) { const t = await activeTab(); if (!t) throw Error('Open a web page first.'); body.page = t.url; }
    if(['live','availability'].includes(act)&&await kid())return {status:'closed'}; const d = await get(['socialToken', 'socialAccount', 'socialSeen']);
    if (act === 'signup') {
      if (d.socialToken) throw Error('Sign out before creating another account.');
      if (await kid() && new Date().getFullYear() - Number(data.birthYear) >= 18) throw Error('This is a protected profile. Ask the adult who set it up.');
      // The comments service does not need a browser installation ID.
    } else { if (!d.socialToken) return { error: 'Sign in to Kinded first.', signin: true }; body.token = d.socialToken; }
    const j = await call(body);
    if (j.status === 'closed') return j;
    if (act === 'signup' && okToken(j.token) && j.account?.id===j.token.split('.')[0]) await chrome.storage.local.set({ socialToken: j.token, socialAccount: j.account, socialSeen: {} });
    if (j.account && (d.socialToken || j.token)) await chrome.storage.local.set({ socialAccount: j.account });
    if (act === 'settings' && j.settings && d.socialAccount) await chrome.storage.local.set({ socialAccount: { ...d.socialAccount, settings: j.settings } });
    if (act === 'site-tag') lists.at = 0;
    if (act === 'inbox' && !j.error) {
      const seen = d.socialSeen || {}, me = d.socialAccount?.id, q = (await prefs()).quiet;
      const unread = quietNow(q) ? 0 : j.requests.length + j.invites.length + j.threads.filter((x) => x.last.from !== me && x.last.at > (seen[x.thread] || 0)).length;
      await chrome.storage.local.set({ socialUnread: unread }); await badge(unread);
      j.quiet = q;
    }
    if (act === 'thread' && !j.error) { await chrome.storage.local.set({ socialSeen: { ...(d.socialSeen || {}), [j.thread]: Date.now() } }); await social({ do: 'inbox' }).catch(() => {}); } // refresh the unread count now
    if (j.signin && (await get('socialToken')).socialToken===d.socialToken) { await chrome.storage.local.remove(['socialToken', 'socialAccount','markKey','myMarks','markSettings']); await badge(0); }
    delete j.token;
    return j;
  }

  async function snapshot() {
    const d = await get(['socialToken', 'socialAccount', 'socialUnread', 'kinded']), t = await activeTab();
    let me = null; try { const m = await get('kindedMe'); me = m.kindedMe || null; } catch {}
    return { signedIn: !!d.socialToken, account: d.socialAccount || null, unread: d.socialUnread || 0, prefs: await prefs(), tab: t ? { id: t.id, url: t.url, title: t.title } : null, peek: !!d.kinded?.peek, me, kid: await kid() };
  }

  // ---- Private backup, restore, and the one-time Electron import ----
  const BACKUP_KEYS = ['kindedUid', 'socialToken', 'socialAccount', 'socialPrefs', 'markKey', 'markSettings', 'viewSettings', 'kindedOnlyOff', 'kinded', 'myMarks'];
  async function backup(pass) { return KindedBackupCrypto.seal(await get(BACKUP_KEYS),pass); }
  const okToken = (t) => typeof t === 'string' && /^a[a-z0-9]{10,30}\.[a-z0-9]{10,60}$/.test(t);
  async function restore(b,pass,legacy) {
    if(b?.v===2) b={kind:'kinded-backup',v:1,data:await KindedBackupCrypto.open(b,pass)};
    else if(legacy!==true) throw Error('Confirm the older backup before restoring.');
    if (b?.kind !== 'kinded-backup' || b.v !== 1 || !b.data || typeof b.data !== 'object' || Array.isArray(b.data)) throw Error('That isn\u2019t a Kinded backup file.');
    const out = {};
    for (const k of BACKUP_KEYS) if (k in b.data) out[k] = b.data[k];
    if ('socialToken' in out && (!okToken(out.socialToken) || out.socialAccount?.id!==out.socialToken.split('.')[0])) throw Error('Invalid account in backup.');
    if(!out.socialToken){delete out.socialAccount;delete out.markKey;delete out.myMarks;}
    else {
      out.markKey ??= null; out.myMarks ??= []; out.socialSeen={}; out.socialUnread=0;
      if(!Array.isArray(out.myMarks)||out.myMarks.length>500)throw Error('Invalid mark history.');
    }
    // Restore cannot silently opt the user into sharing.
    out.markSettings={on:false,line:false,pulse:false};
    if(out.kindedOnlyOff && (!Array.isArray(out.kindedOnlyOff)||out.kindedOnlyOff.length>500||!out.kindedOnlyOff.every(h=>typeof h==='string' && h.length<=253)))throw Error('Invalid list of sites.');
    if ('kindedUid' in out && !/^[a-z0-9]{16,40}$/.test(out.kindedUid || '')) delete out.kindedUid;
    if (out.markKey && !(out.markKey.priv?.kty==='OKP' && out.markKey.priv.crv==='Ed25519' && out.markKey.pub===out.markKey.priv.x && /^[a-zA-Z0-9_-]{43}$/.test(out.markKey.pub))) throw Error('Invalid signing key.');
    await chrome.storage.local.set(out); lists.at = 0;
    return { restored: Object.keys(out) };
  }
  // Electron profile (kinded-profile.json): only these, never anything else.
  async function importElectron(p, confirmed) {
    if (confirmed !== true) throw Error('Kinded imports only after you say OK.');
    if (!p || typeof p !== 'object' || !p.prefs) throw Error('That isn\u2019t a Kinded Browser profile (kinded-profile.json).');
    const out = {}, took = [];
    if (/^[a-z0-9]{16,40}$/.test(p.uid || '')) { out.kindedUid = p.uid; took.push('Kinded ID (keeps Pro and badges)'); }
    if (okToken(p.social?.token)) { Object.assign(out,{markKey:null,myMarks:[],markSettings:{on:false,line:false,pulse:false},socialSeen:{},socialUnread:0}); out.socialToken = p.social.token; out.socialAccount = p.social.account || null; took.push('Kinded account sign-in'); }
    if (p.socialPrefs && typeof p.socialPrefs === 'object') {
      const sp = p.socialPrefs; out.socialPrefs = { hideFlagged: !!sp.hideFlagged, quiet: sp.quiet ? { on: !!sp.quiet.on, from: Math.min(23, Math.max(0, sp.quiet.from | 0)), to: Math.min(23, Math.max(0, sp.quiet.to | 0)) } : { on: false, from: 22, to: 7 } };
      took.push('Boundaries and quiet hours');
    }
    if (typeof p.prefs.peek === 'boolean' || typeof p.prefs.on === 'boolean') { const k = (await get('kinded')).kinded || {}; out.kinded = { ...k, ...(typeof p.prefs.on === 'boolean' ? { on: p.prefs.on } : {}), ...(typeof p.prefs.peek === 'boolean' ? { peek: p.prefs.peek } : {}) }; took.push('Community swaps on/off and tap-to-see'); }
    await chrome.storage.local.set({ ...out, electronImportedAt: new Date().toISOString() }); lists.at = 0;
    return { took };
  }

  // ---- Reddit: Kinded tags and opt-in hiding of flagged people (port of Electron shared/social-page.js) ----
  const lists = { at: 0, flagged: [], people: {} };
  async function redditConfig() {
    const p = await prefs(), on = (await get('kinded')).kinded?.on !== false;
    if (Date.now() - lists.at > 600000) {
      try {
        const base = await Kinded.api(), grab = async (k) => (await fetch(base + '?a=social&list=' + k + '&site=' + REDDIT, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000) })).json();
        const [f, k] = await Promise.all([grab('flagged'), grab('kinded')]), hex = (h) => /^[0-9a-f]{20}$/.test(h);
        lists.flagged = f.status === 'closed' ? [] : (Array.isArray(f.flagged) ? f.flagged.filter(hex).slice(0, 200000) : []);
        lists.people = k.status === 'closed' || !k.people ? {} : Object.fromEntries(Object.entries(k.people).filter(([h]) => hex(h)).slice(0, 200000).map(([h, v]) => [h, { tag: !!v.tag, ...(typeof v.label === 'string' ? { label: v.label.slice(0, 30) } : {}) }]));
        lists.at = Date.now();
      } catch {}
    }
    // Kinded-only on Reddit is handled by the any-site view (view-page.js); this script adds tags and opt-in flag hiding.
    return { site: REDDIT, hideFlagged: p.hideFlagged && on, kindedOnly: false, flagged: lists.flagged, people: lists.people };
  }

  chrome.runtime.onMessage.addListener((m, s, reply) => {
    if (m?.type === 'kinded-reddit-social') { if (!fromReddit(s)) { reply({ ok: false }); return; } redditConfig().then((value) => reply({ ok: true, value }), () => reply({ ok: false })); return true; }
    if (m?.type !== 'kinded-social') return;
    if (!trusted(s)) { reply({ ok: false, error: 'Unauthorized social surface' }); return; }
    const run = m.op === 'snapshot' ? snapshot() : m.op === 'backup' ? backup(m.passphrase) : m.op === 'restore' ? restore(m.backup,m.passphrase,m.legacyConfirmed) : m.op === 'import-electron' ? importElectron(m.profile, m.confirmed) : m.op === 'peek' ? (async () => { const k = (await get('kinded')).kinded || {}; await chrome.storage.local.set({ kinded: { ...k, peek: !!m.value } }); return true; })() : social(m.data);
    run.then((value) => reply({ ok: true, value }), (e) => reply({ ok: false, error: e.message }));
    return true;
  });
  // No polling with an account token while messaging is closed.
  chrome.alarms.clear('kinded-inbox');
})();
