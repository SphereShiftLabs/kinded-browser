'use strict';
// The small UI kit Electron's social panels expect (window.KindedUI), rebuilt for a Chromium side-panel page (J137 Pass 09).
(() => {
  const content = document.getElementById('content');
  let snap = null, current = 'spaces', toastTimer = 0;
  const node = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const toast = (msg) => { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 6000); };
  const button = (text, fn, cls) => { const b = node('button', text, cls); b.type = 'button'; b.onclick = async () => { try { await fn(); } catch (e) { toast(e.message || String(e)); } }; return b; };
  async function rpc(msg) { const r = await chrome.runtime.sendMessage({ type: 'kinded-social', ...msg }); if (!r?.ok) throw Error(r?.error || 'Kinded could not answer.'); return r.value; }
  window.KindedUI = {
    node, button, toast, rpc,
    heading: (t) => content.append(node('h3', t)),
    paragraph: (t) => content.append(node('p', t)),
    locked: (t) => content.append(node('p', t, 'locked')),
    toggle(label, checked, onChange, note, disabled) {
      const l = node('label', null, 'toggle'), c = node('input'), span = node('span', label);
      c.type = 'checkbox'; c.checked = !!checked; c.disabled = !!disabled; c.setAttribute('aria-label', label);
      c.onchange = async () => { try { await onChange(c.checked); } catch (e) { toast(e.message); } };
      if (note) span.append(node('small', note)); l.append(c, span); content.append(l); return c;
    },
    invoke: async (kind, data) => { try { return await rpc({ op: 'social', data }); } catch (e) { return { error: e.message }; } },
    run: async (name, data) => {
      if (name === 'settings' && 'peek' in data) { await rpc({ op: 'peek', value: data.peek }); return; }
      if (name === 'translate') { const t = snap?.tab; if (!t) throw Error('Open a web page first.'); await chrome.tabs.create({ url: 'https://translate.google.com/translate?sl=auto&tl=' + encodeURIComponent(data.lang) + '&u=' + encodeURIComponent(t.url) }); }
    },
    state: () => ({ tabs: snap?.tab ? [snap.tab] : [], active: snap?.tab?.id, prefs: { peek: snap?.peek }, me: snap?.me, social: { signedIn: !!snap?.signedIn, account: snap?.account, prefs: snap?.prefs || { quiet: {}, kindedOff: [] }, unread: snap?.unread, mobile: false } }),
    open: (which) => show(which),
    refresh: () => show(current),
  };
  async function show(which) {
    current = which; history.replaceState(null, '', '?panel=' + which);
    document.body.dataset.ready = 'false';
    for (const b of document.querySelectorAll('#tabs button')) { if (b.dataset.p === which) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
    snap = await rpc({ op: 'snapshot' }).catch((e) => { toast(e.message); return null; });
    const u = document.getElementById('unread'); u.hidden = !snap?.unread; u.textContent = snap?.unread ? snap.unread + ' new' : '';
    content.replaceChildren();
    if (which === 'backup') await window.KindedBackup(content);
    else await window.KindedSocial.panel(which, content);
    document.body.dataset.panel = which; document.body.dataset.ready = 'true';
  }
  window.KindedShell = { show };
})();
