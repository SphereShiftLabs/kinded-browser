'use strict';
// Kinded-only view (J137 Pass 08, CHROMIUM-BUILD-PLAN 5b + 5d). On by default (Joe, D5), per-site off, "Show everyone" always there.
// Finds comment blocks with no site code (a container whose children share one structure and each have a name, a time,
// a body and a Reply/Like-type button). Asks the worker which blocks match
// Kinded marks by requesting a 4-hex bucket instead of the full URL. Non-matching blocks are
// hidden with display:none, never deleted. If no comment section is found, nothing on the page changes.
(() => {
  if (globalThis.__kindedViewPage) return; globalThis.__kindedViewPage = true;
  const M = globalThis.KindedMarks; if (!M || !chrome?.runtime?.id) return;
  const send = (op, extra) => new Promise((res) => { try { chrome.runtime.sendMessage({ type: 'kinded-mark', op, ...extra }, (r) => { void chrome.runtime.lastError; res(r?.ok ? r.value : null); }); } catch { res(null); } });
  const TIME = /\b\d+\s*(?:s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|d|days?|w|wks?|weeks?|mo|months?|y|yrs?|years?)\s*ago\b|\bjust now\b|\byesterday\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b|\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/i;
  const ACTION = /^(?:reply|like|upvote|downvote|vote|share|report|respond|quote|award|\d+\s+repl(?:y|ies)|responder|r[\u00E9e]pondre|antworten|rispondi|\u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C|\u8FD4\u4FE1|\u56DE\u590D|\uB2F5\uAE00)$/iu;
  const NAMEISH = 'a,strong,b,cite,h3,h4,h5,[class*="author" i],[class*="user" i],[class*="name" i],[rel="author"],[itemprop="author"]';
  const OURS = 'kinded-view-bar,kinded-view-badge,kinded-mark-chip';
  const st = { view: null, blocks: new Set(), done: new WeakMap(), labels: new Map(), signatures: new Map(), revision: 0, page: location.href, matched: new Set(), hidden: new Set(), showAll: false, bars: new Map(), timer: 0, status: 'idle' };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const label = (b) => clean(b.getAttribute('aria-label') || b.textContent || b.value || '');

  // ---- 5d: finding comment blocks ----
  const sig = (el) => el.tagName + '.' + [...el.classList].filter((c) => !/\d{3,}|^(?:is|has)-|active|selected|odd|even|first|last|new|highlight/i.test(c)).sort().join('.');
  function* elements(root, cap = 25000) {
    const stack = [root]; let n = 0;
    while (stack.length && n < cap) {
      const el = stack.pop(); if (!(el instanceof Element) && !(el instanceof ShadowRoot) && !(el instanceof Document)) continue;
      if (el instanceof Element) { n++; if (el.matches(OURS + ',script,style,noscript,svg,head')) continue; yield el; if (el.shadowRoot) stack.push(el.shadowRoot); }
      for (let i = el.children.length - 1; i >= 0; i--) stack.push(el.children[i]);
    }
  }
  const inNested = (el, block) => { for (let p = el.parentElement; p && p !== block; p = p.parentElement) if (st.blocks.has(p) || p.__kindedBlock) return true; return false; };
  function parts(block) {
    const all = [...block.querySelectorAll('*')].filter((e) => !inNested(e, block) && !e.closest(OURS));
    const nameEl = all.find((e) => e.matches(NAMEISH) && (() => { const t = clean(e.textContent); return t.length >= 2 && t.length <= 40 && !TIME.test(t) && !ACTION.test(t); })());
    const hasTime = !!all.find((e) => e.matches('time') || (!e.childElementCount && TIME.test(clean(e.textContent)))) || TIME.test(clean(block.textContent).slice(0, 600));
    const hasAction = all.some((e) => e.matches('button,a,[role="button"]') && ACTION.test(label(e)));
    let body = null, best = 0;
    for (const e of all) {
      if (e === nameEl || e.contains(nameEl) || e.matches('button,a,time,[role="button"]') || e.querySelector('button,time,[role="button"]') || [...st.blocks].some((b) => b !== block && e.contains(b))) continue;
      const len = clean(e.textContent).length; if (len > best) { best = len; body = e; }
    }
    return { nameEl, name: nameEl ? clean(nameEl.textContent) : '', hasTime, hasAction, body, text: body ? globalThis.kindedOriginalText?.(body) ?? (body.innerText || body.textContent) : '' };
  }
  function detect() {
    const found = new Set();
    // Never let site-supplied attributes identify a Kinded user.
    for (const el of elements(document.documentElement)) {
      const min=el.matches('[role="feed"][aria-label*="comment" i], [itemprop="commentList"], #comments, .comments, .comment-list, [data-testid="comments"]') ? 1 : 3;
      if (el.children.length < min) continue;
      const groups = new Map(); for (const c of el.children) { const s = sig(c); groups.set(s, (groups.get(s) || []).concat(c)); }
      const g = [...groups.values()].sort((a, b) => b.length - a.length)[0]; if (!g || g.length < min) continue;
      const good = g.filter(c => {
        const p = parts(c);
        return p.nameEl && p.hasTime && p.hasAction && clean(p.text).length >= 2;
      });
      if (good.length >= min && good.length / g.length >= 0.6) good.forEach(c => found.add(c));
    }
    return found;
  }

  // ---- 5b: hide, bar, badges ----
  const hide = (b) => { if (st.hidden.has(b)) return; b.dataset.kindedPrevDisplay = b.style.getPropertyValue('display'); b.style.setProperty('display', 'none', 'important'); b.setAttribute('data-kinded-hidden', ''); st.hidden.add(b); };
  const show = (b) => { if (!st.hidden.has(b)) return; const v = b.dataset.kindedPrevDisplay || ''; v ? b.style.setProperty('display', v) : b.style.removeProperty('display'); delete b.dataset.kindedPrevDisplay; b.removeAttribute('data-kinded-hidden'); st.hidden.delete(b); };
  function badge(block, p) {
    if (st.labels.get(block)?.isConnected) return;
    if (p.body) { const w = document.createTreeWalker(p.body, NodeFilter.SHOW_TEXT); let last = null; while (w.nextNode()) if (clean(w.currentNode.data)) last = w.currentNode; if (last && /[\u2014\u2013-]{1,2}\s*Kinded User\s*$/i.test(last.data)) { const old = last.data; last.data = last.data.replace(/\s*[\u2014\u2013-]{1,2}\s*Kinded User\s*$/i, ''); st.signatures.set(block, {last,old,value:last.data}); } }
    if (!st.view.badges) return;
    const host = document.createElement('kinded-view-badge'); host.style.cssText = 'all:initial;display:inline-block;margin:0 6px;vertical-align:middle';
    const r = host.attachShadow({ mode: 'closed' }); r.innerHTML = '<style>span{font:600 11px/1.4 system-ui,sans-serif;background:#e3f4ff;color:#0a4a75;border:1px solid #9fd0f0;border-radius:999px;padding:1px 7px}</style><span title="Matches a Kinded comment mark on this page">Kinded User</span>';
    host.setAttribute('data-kinded-badge', ''); st.labels.set(block,host);
    (p.nameEl || p.body || block.firstElementChild || block).after(host);
  }
  function topBlocks() { return [...st.blocks].filter((b) => ![...st.blocks].some((o) => o !== b && o.contains(b))); }
  function paintBars() {
    const tops = topBlocks(); if (!tops.length) return;
    const containers = new Set(tops.map((b) => b.parentElement || b.getRootNode().host).filter(Boolean));
    // One bar, before the first comment section on the page.
    const first = [...containers][0];
    let host = st.bars.get('main');
    if (!host || !host.isConnected) {
      host = document.createElement('kinded-view-bar'); host.style.cssText = 'all:initial;display:block;margin:8px 0';
      const r = host.attachShadow({ mode: 'closed' }); host._r = r;
      r.innerHTML = '<style>div{font:13px/1.4 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#0b2233;color:#eaf6ff;border-radius:10px;padding:7px 12px}b{color:#9fe0ff}button{font:inherit;border:0;border-radius:999px;padding:3px 10px;background:#1d4a66;color:#fff;cursor:pointer}button:hover{background:#2b6a90}</style><div><b>Kinded-only</b><span></span><button data-a="all">Show everyone</button><button data-a="site">Always show everyone on this site</button></div>';
      r.addEventListener('click', async (e) => {
        const a = e.target?.dataset?.a; if (!a) return;
        if (a === 'all' && st.status === 'unavailable') { reset(); schedule(); return; }
        if (a === 'all') { st.showAll = !st.showAll; apply(); }
        if (a === 'site') { await send('site-off', { off: true }); st.showAll = true; st.view.on = false; apply(); host.remove(); }
      });
      first.before(host); st.bars.set('main', host);
    }
    const total = st.blocks.size, shown = [...st.blocks].filter((b) => !st.hidden.has(b)).length, r = host._r;
    if (st.status === 'unavailable') {
      host.setAttribute('data-kinded-count','unavailable');
      r.querySelector('b').textContent = 'Showing everyone';
      r.querySelector('span').textContent = 'Kinded couldn’t check comment marks.';
      r.querySelector('[data-a="all"]').textContent = 'Try again';
      return;
    }
    host.setAttribute('data-kinded-count', st.showAll ? 'all' : shown + '/' + total);
    r.querySelector('b').textContent = st.showAll ? 'Showing everyone' : 'Kinded-only';
    r.querySelector('span').textContent = st.showAll ? `${total} comments \u00B7 ${st.matched.size} with Kinded marks` : st.matched.size ? `showing ${shown} of ${total} comments` : 'No matching Kinded marks here yet.';
    r.querySelector('[data-a="all"]').textContent = st.showAll ? 'Kinded-only' : 'Show everyone';
  }
  function apply() {
    for (const b of st.blocks) {
      const keep = st.status === 'unavailable' || st.showAll || st.matched.has(b) || [...st.matched].some(m => b.contains(m));
      keep ? show(b) : hide(b);
    }
    paintBars();
  }
  function clearBadge(b) {
    st.labels.get(b)?.remove(); st.labels.delete(b);
    const line = st.signatures.get(b);
    if (line && line.last.data === line.value) line.last.data = line.old;
    st.signatures.delete(b); st.matched.delete(b);
  }
  function reset() {
    ++st.revision;
    for (const b of st.blocks) { show(b); clearBadge(b); }
    st.bars.forEach(h => h.remove()); st.bars.clear();
    st.blocks.clear(); st.done = new WeakMap(); st.view = null;
    st.status = 'idle'; st.page = location.href; st.showAll = false;
    document.documentElement.removeAttribute('data-kinded-view');
  }
  function key(p) { return JSON.stringify([p.name, M.normalize(p.text)]); }
  async function run() {
    if (st.page !== location.href) reset();
    if (st.view && !st.view.on) return;
    if (st.status === 'unavailable' && Date.now() < st.nextAttempt) return;
    const rev = ++st.revision;
    const found = detect();
    for (const b of st.blocks) if (!b.isConnected || !found.has(b)) {
      show(b); clearBadge(b); st.done.delete(b); st.blocks.delete(b);
    }
    if (!found.size) {
      st.bars.forEach(h => h.remove()); st.bars.clear();
      document.documentElement.setAttribute('data-kinded-view','not-found'); return;
    }
    if (!st.view) {
      const view = await send('view-state');
      if (rev !== st.revision || !view) return;
      st.view = view; if (!view.on) return;
    }
    found.forEach(b => st.blocks.add(b));
    const info = [];
    for (const b of found) {
      const p = parts(b);
      if (st.done.get(b) !== key(p)) info.push([b,p]);
    }
    if (!info.length) { apply(); return; }
    const hits = new Set();
    let available = true;
    for (let off = 0; off < info.length; off += 250) {
      const items = info.slice(off,off + 250).map(([,p]) => ({text:p.text.slice(0,5000), name:p.name}));
      const r = await send('match', {items, fresh: off === 0 && st.status !== 'active'});
      if (rev !== st.revision || location.href !== st.page) return;
      if (!Array.isArray(r?.matched) || r.total !== items.length) { available = false; break; }
      for (const i of r.matched) hits.add(off+i);
    }
    if (!available) {
      for (const b of st.blocks) clearBadge(b);
      st.done = new WeakMap(); st.status = 'unavailable'; st.nextAttempt = Date.now() + 30000;
    } else {
      info.forEach(([b,p], i) => {
        clearBadge(b); st.done.set(b,key(p));
        if (hits.has(i)) { st.matched.add(b); badge(b,p); }
      });
      st.status = 'active';
    }
    document.documentElement.setAttribute('data-kinded-view', st.status);
    apply();
  }
  const schedule = () => { clearTimeout(st.timer); st.timer = setTimeout(run, 300); };
  const ours = n => n instanceof Element && (n.matches(OURS) || !!n.closest?.(OURS));
  new MutationObserver(list => {
    if (list.some(m => m.type !== 'childList' || [...m.addedNodes,...m.removedNodes].some(n => !ours(n)))) schedule();
  }).observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['data-kinded-marked']});
  KindedPageData.onChange((c,area) => {
    if (area === 'local' && (c.viewSettings || c.kindedOnlyOff || c.socialToken || c.kindedServer || c.myMarks)) { reset(); schedule(); }
  });
  window.addEventListener('popstate',schedule);
  window.addEventListener('online', () => { if (st.status === 'unavailable') { st.nextAttempt = 0; schedule(); } });
  run();
})();
