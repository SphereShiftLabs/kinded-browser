'use strict';
// Import page additions (J137 Pass 10): history from Chrome, Edge or Firefox (a file the person picks, read on this device,
// preview first, confirm to add, undo), and guided password moving through Chromium's own Password Manager screen.
// Kinded code never opens, reads or stores passwords.
(() => {
  const $ = (id) => document.getElementById(id);
  const file = $('history-file'), preview = $('history-preview'), add = $('history-add'), undo = $('history-undo'), out = $('history-status');
  let pending = null;
  const say = (el, t) => { el.textContent = t; };
  async function refreshUndo() { const d = await chrome.storage.local.get('historyImport'); undo.hidden = !d.historyImport?.urls?.length; if (!undo.hidden) undo.textContent = 'Remove the ' + d.historyImport.urls.length + ' imported sites'; }
  file.addEventListener('change', async () => {
    pending = null; add.disabled = true; say(out, '');
    const f = file.files[0]; if (!f) { say(preview, 'No file selected.'); return; }
    if (f.size > 1024 * 1024 * 1024) { say(preview, 'That file is too large to read here.'); return; }
    say(preview, 'Reading on this device\u2026');
    try {
      const r = globalThis.KindedHistory.extract(await f.arrayBuffer());
      if (!r.entries.length) { say(preview, 'No sites from the last year were found in that file.'); return; }
      pending = r;
      preview.replaceChildren();
      const p = document.createElement('p'); p.textContent = `Found ${r.found.toLocaleString()} addresses from ${r.source}. Ready to add your ${r.entries.length.toLocaleString()} most-visited sites from the last year.` + (r.skipped ? ` ${r.skipped.toLocaleString()} were left out (older, private, unusual or beyond the limit).` : '');
      const ul = document.createElement('ul'); for (const e of r.entries.slice(0, 8)) { const li = document.createElement('li'); li.textContent = (e.title || new URL(e.url).hostname) + ' \u2014 ' + new URL(e.url).hostname; ul.append(li); }
      preview.append(p, ul);
      add.disabled = false; add.textContent = 'Add ' + r.entries.length.toLocaleString() + ' sites to Kinded history';
    } catch (e) {
      say(preview, (e.message || 'That file could not be read.') + (/damaged|incomplete|NotReadable|could not be read/i.test(String(e.message) + e.name) ? ' If that browser is open, close it and try again.' : ''));
    }
  });
  add.addEventListener('click', async () => {
    if (!pending) return; add.disabled = true;
    const urls = [];
    for (const [i, e] of pending.entries.entries()) { try { await chrome.history.addUrl({ url: e.url }); urls.push(e.url); } catch {} if (i % 200 === 0) say(out, 'Adding\u2026 ' + i + ' / ' + pending.entries.length); }
    await chrome.storage.local.set({ historyImport: { at: Date.now(), source: pending.source, urls } });
    say(out, `Added ${urls.length.toLocaleString()} sites. They now show up when you type in the address bar. Visit dates show as today.`);
    pending = null; file.value = ''; refreshUndo();
  });
  undo.addEventListener('click', async () => {
    const d = await chrome.storage.local.get('historyImport'), urls = d.historyImport?.urls || [];
    if (!urls.length || !confirm('Remove the ' + urls.length + ' imported sites from Kinded history? Visits you made to them in Kinded are removed too.')) return;
    for (const url of urls) { try { await chrome.history.deleteUrl({ url }); } catch {} }
    await chrome.storage.local.remove('historyImport'); say(out, 'Removed the imported sites.'); refreshUndo();
  });
  $('passwords-open').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://password-manager/settings' }));
  refreshUndo();
})();
