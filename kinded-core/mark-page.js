'use strict';
// Kinded marks, page part (J137 Pass 07, CHROMIUM-BUILD-PLAN 5a). Works on any site without site code:
//  1. In a comment box, shows the "\u2014 Kinded User" line IN the box as you type (\u00D7 removes it; "Don't mark" skips this one).
//  2. When you send (Enter, Ctrl+Enter, a Post/Reply/Comment/Send button, or the form submit), remembers the tidied text for 2 minutes.
//  3. Waits for that text to appear on the page (also after a reload and inside open shadow roots), then asks the worker to
//     fingerprint, sign and send the mark. Shows "\u2713 Marked as Kinded \u00B7 Undo" beside the comment.
// Nothing is sent anywhere until a comment you wrote actually appears on the page. The text itself never leaves the device.
(() => {
  if (globalThis.__kindedMarkPage) return; globalThis.__kindedMarkPage = true;
  const M = globalThis.KindedMarks; if (!M || !chrome?.runtime?.id) return;
  const PENDING_MS = 120000;
  const POST_WORDS = /^(?:post|reply|comment|send|submit|publish|share|add comment|post comment|post reply|respond|tweet|enviar|publicar|responder|comentar|envoyer|publier|r[\u00E9e]pondre|commenter|senden|antworten|kommentieren|ver[\u00F6o]ffentlichen|invia|rispondi|commenta|pubblica|verzenden|reageren|plaatsen|wy[\u015Bs]lij|odpowiedz|\u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C|\u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C|\u043E\u043F\u0443\u0431\u043B\u0438\u043A\u043E\u0432\u0430\u0442\u044C|\u9001\u4FE1|\u8FD4\u4FE1|\u6295\u7A3F|\u30B3\u30E1\u30F3\u30C8|\u53D1\u9001|\u56DE\u590D|\u53D1\u5E03|\u8BC4\u8BBA|\u767C\u9001|\u56DE\u8986|\u767C\u4F48|\u7559\u8A00|\uAC8C\uC2DC|\uB2F5\uAE00|\uBCF4\uB0B4\uAE30|\uB313\uAE00|g\u00F6nder|yan\u0131tla|yorum yap|\u0625\u0631\u0633\u0627\u0644|\u0631\u062F|\u0646\u0634\u0631|\u05E9\u05DC\u05D7|\u05D4\u05D2\u05D1|\u05E4\u05E8\u05E1\u05DD|\u092D\u0947\u091C\u0947\u0902|\u091C\u0935\u093E\u092C \u0926\u0947\u0902|\u09AA\u09CB\u09B8\u09CD\u099F|g\u1EEDi|tr\u1EA3 l\u1EDDi|b\u00ECnh lu\u1EADn|kirim|balas|komentar)$/iu;
  const NOT_COMMENT = /search|query|^q$|e-?mail|user ?name|login|password|address|zip|postal|phone|url|website|title|subject|coupon|promo|card|cvv|city|country|first ?name|last ?name|full ?name/i;
  const COMMENT_HINT = /comment|reply|join the discussion|public post|post a response|kommentar|comentario|commentaire|\u043A\u043E\u043C\u043C\u0435\u043D\u0442|\u30B3\u30E1\u30F3\u30C8|\u8BC4\u8BBA|\u7559\u8A00|\uB313\uAE00/i;
  const state = { info: null, infoAt: 0, pending: null, boxes: new WeakMap(), observers: new WeakSet(), scanTimer: 0 };
  const send = (op, extra) => new Promise((res) => { try { chrome.runtime.sendMessage({ type: 'kinded-mark', op, ...extra }, (r) => { void chrome.runtime.lastError; res(r?.ok ? r.value : (r ? { error: r.error } : null)); }); } catch { res(null); } });
  async function info() { if (!state.info || Date.now() - state.infoAt > 30000) { const r = await send('state'); if (!r || r.error || r.retry) return state.info || { active: false }; state.info = r; state.infoAt = Date.now(); } return state.info; } // a failed answer (worker waking) is never remembered

  // ---- Finding comment boxes ----
  const attrs = (el) => [el.getAttribute('placeholder'), el.getAttribute('aria-label'), el.getAttribute('name'), el.id, el.getAttribute('data-placeholder'), el.getAttribute('autocomplete')].filter(Boolean).join(' ');
  function editableRoot(el) {
    if (!(el instanceof Element)) return null;
    if (el.matches('textarea')) return el;
    if (el.matches('input')) return /^(?:text|)$/i.test(el.getAttribute('type') || '') ? el : null;
    if (el.isContentEditable) { let r = el; while (r.parentElement && r.parentElement.isContentEditable) r = r.parentElement; return r; }
    return null;
  }
  function isCommentBox(box) {
    if (!box || box.disabled || box.readOnly) return false;
    if (box.closest('[role="search"],form[role="search"],form[action*="search" i],[role="combobox"]') || /^(?:search|searchbox|combobox)$/i.test(box.getAttribute('role') || '')) return false;
    const a = attrs(box) + ' ' + (box.closest('label')?.textContent || '');
    if (NOT_COMMENT.test(a) || /private|direct.message|chat|inbox|support|contact|notes?|e-?mail|feedback|compose/i.test(a)) return false;
    if (box.closest('[role="dialog"] form[action*="message" i],form[action*="contact" i],form[action*="login" i]')) return false;
    if (/(?:^|\.)(?:mail\.google\.com|outlook\.live\.com|outlook\.office\.com|web\.whatsapp\.com|discord\.com|slack\.com)$/.test(location.hostname) ||
        /\/(?:messages?|chats?|inbox|direct|mail|compose)(?:\/|$)/i.test(location.pathname)) return false;
    return COMMENT_HINT.test(a);
  }
  const boxText = (box) => (box.matches('textarea,input') ? box.value : box.innerText || box.textContent || '');
  const composerOf = (box) => box.closest('form') || box.parentElement?.parentElement?.parentElement || box.parentElement || box;
  const boxFromEvent = (e) => { for (const n of e.composedPath()) { const r = n instanceof Element && editableRoot(n); if (r) return r; } return null; };
  const bs = (box) => { let s = state.boxes.get(box); if (!s) { s = { added: false, removed: false, noMark: false, chip: null }; state.boxes.set(box, s); } return s; };

  // ---- The "\u2014 Kinded User" line, visible in the box before sending ----
  const lineFor = (box) => (box.matches('textarea') ? M.LINE_TEXT.textarea : M.LINE_TEXT.input);
  const LINE_RE = new RegExp(M.KINDED_LINE.source, 'iu');
  const hasLine = (box) => LINE_RE.test(boxText(box).replace(/\s+$/, ''));
  function setValue(box, v, caret) {
    const proto = box.matches('textarea') ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(box, v);
    state.self = true; try { box.dispatchEvent(new Event('input', { bubbles: true })); } finally { state.self = false; }
    if (caret != null) try { box.setSelectionRange(caret, caret); } catch {}
  }
  function addLine(box) {
    if (box.matches('textarea,input')) { const c = box.selectionStart, v = box.value.replace(/\s+$/, ''); setValue(box, v + lineFor(box), Math.min(c ?? v.length, v.length)); return hasLine(box); }
    const sel = box.ownerDocument.getSelection(), saved = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    try {
      const end = box.ownerDocument.createRange(); end.selectNodeContents(box); end.collapse(false); sel.removeAllRanges(); sel.addRange(end);
      box.ownerDocument.execCommand('insertText', false, M.LINE_TEXT.input);
    } catch {}
    if (saved) { sel.removeAllRanges(); sel.addRange(saved); }
    return hasLine(box);
  }
  function removeLine(box) {
    if (box.matches('textarea,input')) { const c = box.selectionStart; setValue(box, box.value.replace(/\s*[\u2014\u2013-]{1,2}\s*Kinded User\s*$/iu, ''), c); return; }
    const w = box.ownerDocument.createTreeWalker(box, NodeFilter.SHOW_TEXT); let last = null; while (w.nextNode()) if (/Kinded User/i.test(w.currentNode.data)) last = w.currentNode;
    if (last) { const i = last.data.search(/\s*[\u2014\u2013-]{1,2}\s*Kinded User/i); const r = box.ownerDocument.createRange(); r.setStart(last, Math.max(0, i)); r.setEnd(last, last.data.length);
      const sel = box.ownerDocument.getSelection(); sel.removeAllRanges(); sel.addRange(r); box.ownerDocument.execCommand('delete'); }
  }
  function chipFor(box) {
    const s = bs(box); if (s.chip?.isConnected) return s.chip;
    const host = document.createElement('kinded-mark-chip'); host.style.cssText = 'position:absolute;z-index:2147483646;all:initial;position:absolute;z-index:2147483646';
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = '<style>div{font:12px/1.2 system-ui,sans-serif;display:flex;gap:6px;align-items:center;background:#0b2233;color:#e8f6ff;border-radius:999px;padding:3px 8px;box-shadow:0 2px 8px #0004}button{font:inherit;border:0;border-radius:999px;padding:2px 7px;background:#1d4a66;color:#fff;cursor:pointer}button:hover{background:#2b6a90}</style><div><span part="t">Kinded</span><button data-a="line" title="Remove the Kinded User line from this comment">Remove line \u00D7</button><button data-a="nomark">Don\u2019t mark this one</button></div>';
    root.addEventListener('mousedown', (e) => e.preventDefault());
    root.addEventListener('click', (e) => {
      const a = e.target?.dataset?.a; if (!a) return;
      if (a === 'line') { s.removed = true; removeLine(box); }
      if (a === 'nomark') { s.noMark = !s.noMark; if (s.noMark && s.added) removeLine(box); }
      paint(box);
    });
    host._root = root; s.chip = host; document.documentElement.append(host); return host;
  }
  function paint(box) {
    const s = bs(box), host = chipFor(box), root = host._root, r = box.getBoundingClientRect();
    if (!r.width || !box.isConnected) { host.remove(); return; }
    host.style.left = (scrollX + r.right - 330) + 'px'; host.style.top = (scrollY + r.bottom + 2) + 'px';
    root.querySelector('span').textContent = s.noMark ? 'Kinded: won\u2019t mark this one' : hasLine(box) ? 'Kinded: \u201C\u2014 Kinded User\u201D will be posted' : 'Kinded: will mark this comment';
    root.querySelector('[data-a="line"]').hidden = !hasLine(box);
    root.querySelector('[data-a="nomark"]').textContent = s.noMark ? 'Mark it after all' : 'Don\u2019t mark this one';
  }

  document.addEventListener('input', async (e) => {
    if (state.self || !e.isTrusted) return; // our own line edit, not the person typing
    const box = boxFromEvent(e); if (!box || !isCommentBox(box)) return;
    const st = await info(); if (!st.active) return;
    const s = bs(box), text = boxText(box), bare = M.normalize(text);
    s.edited=!!bare;
    if (!bare) { s.added = false; s.removed = false; s.noMark = false; s.chip?.remove(); return; } // box cleared: next comment starts fresh
    if (s.added && !hasLine(box)) s.removed = true; // they deleted it by hand: respect that
    if (st.line && !s.added && !s.removed && !s.noMark && !hasLine(box)) { s.added = true; if (!addLine(box)) s.removed = true; } // at most one try per comment
    paint(box);
  }, true);
  document.addEventListener('focusout', (e) => { const box = boxFromEvent(e); const s = box && state.boxes.get(box); if (s?.chip) setTimeout(() => { if (document.activeElement !== box && !M.normalize(boxText(box))) s.chip.remove(); }, 300); }, true);

  KindedPageData.onChange((changes, area) => {
    if (area !== 'local' || (!changes.socialToken && !changes.markSettings)) return;
    state.info = null; state.pending = null;
    send('pending-clear');
    for (const el of document.querySelectorAll('textarea,input,[contenteditable]')) {
      const b = state.boxes.get(el);
      if (!b) continue;
      if (b.added && hasLine(el)) removeLine(el);
      b.chip?.remove(); state.boxes.delete(el);
    }
  });
  // ---- Sending ----
  async function sent(box) {
    if (!box || !isCommentBox(box) || !bs(box).edited || bs(box).noMark) return;
    const raw = boxText(box), norm = M.normalize(raw); if (norm.length < 2) return;
    const st = await info(); if (!st.active) return;
    state.pending = { norm, raw, at: Date.now(), composer: composerOf(box), box };
    send('pending-set', { norm, raw });
    bs(box).chip?.remove();
    watch(document); schedule();
  }
  document.addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.key !== 'Enter' || e.isComposing || e.shiftKey || e.altKey) return;
    const box = boxFromEvent(e); if (!box) return;
    if (box.matches('textarea') && !e.ctrlKey && !e.metaKey) return;
    sent(box);
  }, true);
  const label = (b) => (b.getAttribute('aria-label') || b.value || b.getAttribute('title') || b.textContent || '').replace(/\s+/g, ' ').trim();
  function boxNear(btn) {
    const form = btn.closest('form');
    const pick = (scope) => [...scope.querySelectorAll('textarea,input,[contenteditable]:not([contenteditable="false"])')].map(editableRoot).filter((b) => b && isCommentBox(b) && M.normalize(boxText(b)));
    if (form) { const c = pick(form); if (c.length) return c[c.length - 1]; }
    let p = btn.parentElement; for (let i = 0; p && i < 6; i++, p = p.parentElement) { const c = pick(p); if (c.length) return c.sort((a, b) => dist(a, btn) - dist(b, btn))[0]; }
    return null;
  }
  const dist = (a, b) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return Math.hypot(x.right - y.left, x.bottom - y.top); };
  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const btn = e.composedPath().find((n) => n instanceof Element && n.matches('button,[role="button"],input[type="submit"],input[type="button"]'));
    // A submit button may still be cancelled by validation or Cool off.
    // Only the subsequent submit event can establish intent for that form.
    if (!btn || btn.closest('kinded-mark-chip') || (btn.form && btn.type === 'submit')) return;
    const l = label(btn); if (!l || l.length > 40 || !POST_WORDS.test(l.replace(/[.!\u2026]+$/, ''))) return;
    sent(boxNear(btn));
  }, true);
  document.addEventListener('submit', (e) => { if (!e.isTrusted) return; const f = e.target; if (!(f instanceof HTMLFormElement)) return; const c = [...f.querySelectorAll('textarea,input,[contenteditable]')].map(editableRoot).filter((b) => b && isCommentBox(b) && M.normalize(boxText(b))); if (c.length) sent(c[c.length - 1]); }, true);

  // ---- Waiting for the comment to appear ----
  function watch(root) {
    if (state.observers.has(root)) return; state.observers.add(root);
    new MutationObserver((list) => {
      if (!state.pending) return;
      for (const m of list) for (const n of m.addedNodes) if (n instanceof Element) for (const el of [n, ...n.querySelectorAll('*')].slice(0, 2000)) if (el.shadowRoot) watch(el.shadowRoot);
      schedule();
    }).observe(root, { subtree: true, childList: true, characterData: true });
  }
  function schedule() { clearTimeout(state.scanTimer); state.scanTimer = setTimeout(scan, 200); }
  const textOf = (el) => M.normalize(globalThis.kindedOriginalText?.(el) ?? (el.innerText != null && el.isConnected ? el.innerText : el.textContent));
  const excluded = (el, p) => el.closest('kinded-mark-chip,script,style,noscript,textarea,[contenteditable]:not([contenteditable="false"])') || (p.composer && p.composer.contains(el)) || el.querySelector?.('textarea,[contenteditable="true"]');
  function deepest(root, p) {
    const has = (el) => { const t = textOf(el); return t.includes(p.norm) || M.sameComment(t, p.norm); };
    if (!has(root) || excluded(root, p)) {
      for (const c of root.children) { const d = deepest(c, p); if (d) return d; }
      if (root.shadowRoot) for (const c of root.shadowRoot.children) { const d = deepest(c, p); if (d) return d; }
      return null;
    }
    let el = root;
    for (;;) {
      const kids = [...el.children, ...(el.shadowRoot ? el.shadowRoot.children : [])].filter((c) => !excluded(c, p) && has(c));
      if (!kids.length) return el; el = kids[0];
    }
  }
  function scan() {
    const p = state.pending; if (!p) return;
    if (Date.now() - p.at > PENDING_MS) { state.pending = null; send('pending-clear'); return; }
    const body = deepest(document.body, p); if (!body || body.closest('[data-kinded-marked]')) return;
    const t = textOf(body); if (t.length > p.norm.length * 1.6 + 40) return; // too big to be just this comment
    state.pending = null;
    confirm(body, p);
  }
  function nameNear(body) {
    let block = body;
    for (let i = 0; i < 6 && block.parentElement; i++) { block = block.parentElement; const sib = [...(block.parentElement?.children || [])].filter((x) => x !== block && x.tagName === block.tagName && x.className === block.className); if (sib.length) break; }
    const cands = [...block.querySelectorAll('a,strong,b,h3,h4,h5,cite,[class*="author" i],[class*="user" i],[class*="name" i],[rel="author"],[itemprop="author"]')];
    for (const c of cands) {
      if (body.contains(c) || c.contains(body)) continue;
      if (!(c.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      const t = (c.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length >= 2 && t.length <= 40 && !/\b(?:ago|reply|share|like|report|edited|points?|votes?)\b|^\d/i.test(t)) return t;
    }
    return '';
  }
  async function confirm(body, p) {
    body.setAttribute('data-kinded-marked', 'pending');
    const r = await send('mark', { url: location.href, text: p.raw, name: nameNear(body) });
    if (!r || r.error) { body.setAttribute('data-kinded-marked', 'failed'); badge(body, null, r?.error || 'Kinded couldn\u2019t mark this comment.'); return; }
    body.setAttribute('data-kinded-marked', r.id);
    badge(body, r);
  }
  function badge(body, r, error) {
    const host = document.createElement('kinded-mark-chip'); host.style.cssText = 'all:initial;display:inline-block;margin:4px 0 0 0';
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = '<style>span{font:12px/1.3 system-ui,sans-serif;display:inline-flex;gap:6px;align-items:center;background:#e7f7ee;color:#0d4d2b;border:1px solid #9bd3b4;border-radius:999px;padding:2px 9px}span.err{background:#fff4e5;color:#6b3d00;border-color:#f0c58a}button{font:inherit;border:0;background:none;color:#0b5cad;text-decoration:underline;cursor:pointer;padding:0}</style><span></span>';
    const s = root.querySelector('span');
    if (error) { s.className = 'err'; s.textContent = error; setTimeout(() => host.remove(), 9000); }
    else {
      s.append('\u2713 Marked as Kinded \u00B7 '); const u = document.createElement('button'); u.textContent = 'Undo'; s.append(u);
      u.onclick = async () => { u.disabled = true; const x = await send('unmark', { id: r.id, bucket: r.bucket }); if (x && !x.error) { s.textContent = 'Unmarked'; body.setAttribute('data-kinded-marked', 'undone'); setTimeout(() => host.remove(), 4000); } else { u.disabled = false; s.title = x?.error || 'no answer'; host.setAttribute('data-kinded-undo-error', s.title); } };
    }
    host.setAttribute('data-kinded-mark-chip', error ? 'error' : 'marked');
    body.after(host);
  }

  // After a full-page post (classic forms), the worker kept the pending text for this tab: look for it on load.
  (async () => {
    const p = await send('pending-get'); if (!p || p.error || !p.norm) return; // worker answers null when marking is off
    state.pending = { norm: p.norm, raw: p.raw || p.norm, at: p.at, composer: null };
    watch(document); scan();
  })();
})();
