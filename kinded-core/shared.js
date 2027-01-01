'use strict';
// Kinded shared list, on every website (Nov 17, 2026).
// Swaps exact phrases the community approved. Everything happens on this device; what you read is never sent anywhere.
// "No Sign" by default: no marks, no highlights. Optional setting "Let me tap to see the original".
(() => {
  if (window.__kinded) return; window.__kinded = true;
  const SKIP = 'a,script,style,noscript,textarea,input,select,option,blockquote,q,cite,[role="blockquote"],code,pre,kbd,samp,svg,math,[contenteditable]:not([contenteditable="false"]),[role="textbox"],.kinded-peek';
  const HARM = new Set('kill kills killed killing killer die dies died dying dead death deaths murder murders murdered shoot shoots shot shooting stab stabbed stabbing hang hanged hanging hurt hurts hurting rape raped raping rapist suicide suicidal kys kms unalive strangle choke beat beaten beating punch punched slit throat lynch drown poison behead torture'.split(' '));
  let regex = null, map = new Map(), settings = {on: true, peek: false}, observer = null, queued = new Set(), timer = 0, lifted = 0;
  const applied = new Map(); // swap id -> {from, to, count} on this page (for "this swap is wrong")
  const originals = new WeakMap(); // text node -> original text (No Sign mode)
  const key = s => s.toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’']/g, "['’]?").replace(/\s+/g, '\\s+');

  function build(list) {
    map = new Map(); const pats = [];
    for (const s of (list?.swaps || [])) { const k = key(s.from); if (k && !map.has(k)) { map.set(k, s); pats.push(s.from.trim()); } }
    pats.sort((a, b) => b.length - a.length);
    regex = pats.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${pats.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'giu') : null;
  }
  const APOS = {dont:"don't",cant:"can't",wont:"won't",youre:"you're",thats:"that's",isnt:"isn't",doesnt:"doesn't",didnt:"didn't",wasnt:"wasn't",arent:"aren't",werent:"weren't",couldnt:"couldn't",shouldnt:"shouldn't",wouldnt:"wouldn't",im:"I'm",ive:"I've",theyre:"they're",hasnt:"hasn't",havent:"haven't"};
  const tidyTo = to => String(to).replace(/(^|[^\p{L}'’])([\p{L}]+)(?=$|[^\p{L}'’])/gu, (all, pre, w) => { const k = w.toLowerCase(); if (k === 'i') return pre + 'I'; if (APOS[k]) { const v = APOS[k]; return pre + (/^[A-Z]/.test(w) ? v.charAt(0).toUpperCase() + v.slice(1) : v); } return all; });
  const keepCase = (orig, to) => { to = tidyTo(to); return /^[A-Z]/.test(orig) ? to.charAt(0).toUpperCase() + to.slice(1) : to; };
  // a/an (Nov 17): a swap marked `article` also fixes the "a"/"an" right in front ("an idiot" -> "a person").
  const anFirst = (s) => { const w = String(s).trim().toLowerCase().replace(/^[^a-z]+/, ''); if (/^(hour|honest|honor|honour|heir)/.test(w)) return true; if (/^(uni|use|usu|eu|one|once|ur)/.test(w)) return false; return /^[aeiou]/.test(w); };
  const fixArt = (before, to) => before.replace(/(^|[^\p{L}\p{N}])(an|a)(\s+)$/iu, (all, pre, art, sp) => { const want = anFirst(to) ? 'an' : 'a'; return pre + (/^A/.test(art) ? want.charAt(0).toUpperCase() + want.slice(1) : want) + sp; });
  const ART_END = /(^|[^\p{L}\p{N}])(an|a)(\s*)$/iu;
  const wantArt = (art, to) => { const want = anFirst(to) ? 'an' : 'a'; return /^A/.test(art) ? want.charAt(0).toUpperCase() + want.slice(1) : want; };
  // The text node holding the a/an when the phrase starts its own node (bold, italic, link). Same block only.
  function prevArticle(node, gap) {
    if (/\S/.test(gap)) return null;
    const block = node.parentElement?.closest('p,li,blockquote,td,div,section,article,h1,h2,h3,h4,h5,h6') || document.body;
    const w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT); w.currentNode = node;
    let prev = w.previousNode(); while (prev && !prev.data.trim() && /^\s*$/.test(prev.data)) { gap = prev.data + gap; prev = w.previousNode(); }
    if (!prev || prev.parentElement?.closest(SKIP)) return null;
    const m = prev.data.match(ART_END); if (!m || !(m[3] || gap)) return null;
    return { node: prev, m };
  }
  function fixPrevArticle(node, gap, to) {
    const p = prevArticle(node, gap); if (!p) return null;
    const { node: prev, m } = p, art = m[2], fixed = wantArt(art, to);
    if (fixed === art) return null;
    const o = prev.data, k = o.slice(0, o.length - m[0].length) + m[1] + fixed + m[3];
    if (!originals.has(prev)) originals.set(prev, { text: o, rewritten: k });
    prev.data = k; return { node: prev, o, k };
  }
  function harmNear(node) {
    const block = node.parentElement?.closest('shreddit-comment,[data-testid="comment"],article,[role="comment"]') || node.parentElement?.closest('p,li,blockquote,td,div,section') || node.parentElement;
    const text = (block?.textContent || node.data).toLowerCase();
    for (const w of text.split(/[^a-z]+/)) if (HARM.has(w)) return true;
    return false;
  }
  // Exact quotations can span inline elements. Treat an unclosed opening
  // quote conservatively, and leave apostrophes inside words alone.
  function inQuote(node, start, length) {
    const block = node.parentElement.closest('p,li,td,div,section,article,h1,h2,h3,h4,h5,h6') || node.parentElement;
    const range = document.createRange();
    range.setStart(block, 0); range.setEnd(node, start);
    const prefix = range.toString();
    let close = '';
    for (let i = 0; i < prefix.length; ++i) {
      const ch = prefix[i];
      if ((ch === "'" || ch === '’') && /[\p{L}\p{N}]/u.test(prefix[i-1] || '') &&
          /[\p{L}\p{N}]/u.test(prefix[i+1] || node.data[start] || '')) continue;
      if (close) { if (ch === close) close = ''; continue; }
      if (ch === "'" && /[\p{L}\p{N}]/u.test(prefix[i-1] || '')) continue;
      close = ({ '"':'"', "'":"'", '“':'”', '‘':'’', '«':'»', '‹':'›', '「':'」', '『':'』', '„':'“', '\x60':'\x60' })[ch] || '';
    }
    return !!close || /["“”«»„]/.test(node.data.slice(start, start + length));
  }
  // The comment matcher must see the words a person posted, even after
  // a local rewrite. These maps live only in Kinded Core's isolated world.
  const peeks = new WeakMap();
  globalThis.kindedOriginalText = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let text = '', changed = false;
    while (w.nextNode()) {
      const n = w.currentNode, o = originals.get(n), peek = peeks.get(n.parentElement);
      if (peek && (n.data === peek.k || n.data === peek.o)) { text += peek.o; changed = true; }
      else if (o && n.data === o.rewritten) { text += o.text; changed = true; }
      else text += n.data;
    }
    return changed ? text : null;
  };
  function swapNode(node) {
    if (!regex || !node.data || node.data.length < 3) return;
    const parent = node.parentElement; if (!parent || parent.closest(SKIP)) return;
    regex.lastIndex = 0; if (!regex.test(node.data)) return;
    if (harmNear(node)) return; // text about harm is always left exactly as written
    regex.lastIndex = 0;
    const found = [];
    let out = '', last = 0, mm; regex.lastIndex = 0;
    const crossArt = [];
    while ((mm = regex.exec(node.data))) { const s = map.get(key(mm[0])); if (!s || inQuote(node, mm.index, mm[0].length)) continue; let before = out + node.data.slice(last, mm.index); if (s.article) { if (!out && !last && !ART_END.test(before)) crossArt.push([before, s.to]); before = fixArt(before, s.to); } out = before + keepCase(mm[0], s.to); last = mm.index + mm[0].length; found.push(s); }
    out += node.data.slice(last);
    if (!found.length || out === node.data) return;
    const cross = crossArt.length ? fixPrevArticle(node, crossArt[0][0], crossArt[0][1]) : null;
    for (const s of found) { const a = applied.get(s.id) || {id: s.id, from: s.from, to: s.to, count: 0}; a.count++; applied.set(s.id, a); }
    lifted += found.length;
    if (settings.peek) {
      // Tap to see the original: wrap each swap so a click flips it.
      const frag = document.createDocumentFragment(); let last = 0; regex.lastIndex = 0; let m;
      while ((m = regex.exec(node.data))) {
        const s = map.get(key(m[0])); if (!s || inQuote(node, m.index, m[0].length)) continue;
        let chunk = node.data.slice(last, m.index), artO = '', artK = '';
        if (s.article) { const am = chunk.match(/(^|[^\p{L}\p{N}])(an|a)(\s+)$/iu); if (am) { artO = am[2] + am[3]; artK = wantArt(am[2], s.to) + am[3]; chunk = chunk.slice(0, chunk.length - am[0].length) + am[1]; } }
        frag.append(chunk);
        const span = document.createElement('span'); span.className = 'kinded-peek'; span.textContent = artK + keepCase(m[0], s.to);
        span.dataset.o = artO + m[0]; span.dataset.k = span.textContent; peeks.set(span, {o: span.dataset.o, k: span.dataset.k}); span.title = 'Kinded: tap to see the original';
        const linked = !last && !artO && s.article && cross && cross.node ? cross : null; // a/an in the text before the formatting
        span.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const showO = span.textContent === span.dataset.k; span.textContent = showO ? span.dataset.o : span.dataset.k; if (linked && linked.node.isConnected) linked.node.data = showO ? linked.o : linked.k; });
        frag.append(span); last = m.index + m[0].length;
      }
      frag.append(node.data.slice(last)); node.replaceWith(frag);
    } else { originals.set(node, {text:node.data, rewritten:out}); node.data = out; }
  }
  function walk(root) {
    if (!root || !regex || !settings.on) return;
    if (root.nodeType === Node.TEXT_NODE) return swapNode(root);
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE && root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) swapNode(n);
  }
  function flush() {
    timer = 0; if (!settings.on) { queued.clear(); return; } observer?.disconnect();
    try { for (const n of queued) walk(n); } finally { queued.clear(); observe(); }
    if (lifted) { const n = lifted; lifted = 0; try { chrome.runtime.sendMessage({type: 'kinded-lifted', n, site: location.hostname}); } catch {} }
  }
  const queue = n => { queued.add(n); if (!timer) timer = setTimeout(flush, 30); };
  function observe() {
    observer ||= new MutationObserver(changes => { for (const c of changes) { if (c.type === 'characterData') queue(c.target); for (const n of c.addedNodes || []) queue(n); } });
    observer.observe(document.documentElement || document, {subtree: true, childList: true, characterData: true});
  }
  function restoreAll() {
    observer?.disconnect();
    const w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode, o = originals.get(n); if (o !== undefined) { if(n.data===o.rewritten)n.data = o.text; originals.delete(n); } }
    for (const s of document.querySelectorAll('span.kinded-peek')) { const p = peeks.get(s); if (p && (s.textContent === p.k || s.textContent === p.o)) s.replaceWith(document.createTextNode(p.o)); }
    applied.clear();
  }
  async function start() {
    const d = await KindedPageData.get(['kinded', 'kindedList']);
    settings = {on: true, peek: false, ...(d.kinded || {})}; build(d.kindedList);
    if (settings.on) { observe(); queue(document.documentElement); }
    KindedPageData.onChange((c, area) => {
      if (area !== 'local' || (!c.kinded && !c.kindedList)) return;
      restoreAll();
      if (c.kinded) settings = {on: true, peek: false, ...(c.kinded.newValue || {})};
      if (c.kindedList) build(c.kindedList.newValue);
      if (settings.on) { observe(); queue(document.documentElement); }
    });
    chrome.runtime.onMessage.addListener((msg, _s, reply) => { if (msg?.type === 'kinded-page') reply({swaps: [...applied.values()]}); });
  }
  start().catch(() => {});
})();
