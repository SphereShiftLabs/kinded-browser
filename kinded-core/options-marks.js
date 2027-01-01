'use strict';
// Settings for Kinded comment marks and the Kinded-only view (J137 Pass 07/08).
(async () => {
  const d = await chrome.storage.local.get(['markSettings', 'viewSettings', 'kindedOnlyOff']);
  const mark = { on: false, line: false, pulse: false, ...(d.markSettings || {}) }, view = { kindedOnly: true, badges: true, ...(d.viewSettings || {}) };
  const sec = document.createElement('section'); sec.id = 'kinded-comments-settings';
  const h = document.createElement('h2'); h.textContent = 'Kinded comments'; sec.append(h);
  const row = (text, obj, key, store, note) => {
    const l = document.createElement('label'); l.style.display = 'block'; l.style.margin = '6px 0';
    const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!obj[key]; c.dataset.key = store + '.' + key;
    c.onchange = async () => { obj[key] = c.checked; await chrome.storage.local.set({ [store]: obj }); };
    l.append(c, ' ' + text); if (note) { const s = document.createElement('small'); s.textContent = ' ' + note; s.style.opacity = '.75'; l.append(s); }
    sec.append(l);
  };
  row('Mark the comments I post as Kinded', mark, 'on', 'markSettings', '(needs a Kinded account and sends fingerprints of the page, comment and detected display name)');
  row('Add \u201C\u2014 Kinded User\u201D to my comments', mark, 'line', 'markSettings', '(you see it in the box and can remove it each time)');
  row('Show only comments with Kinded marks across sites', view, 'kindedOnly', 'viewSettings', '(on detected discussions, with parent replies for context. A mark matches wording and does not verify identity.)');
  row('Show the Kinded User badge', view, 'badges', 'viewSettings');
  // Page sharing stays off in the comments-only release.
  const off = d.kindedOnlyOff || [];
  if (off.length) {
    const p = document.createElement('p'); p.textContent = 'Sites where you always see everyone:'; sec.append(p);
    for (const host of off) { const b = document.createElement('button'); b.type = 'button'; b.textContent = host + ' \u00D7'; b.title = 'Use Kinded-only on ' + host + ' again'; b.style.margin = '2px';
      b.onclick = async () => { const cur = (await chrome.storage.local.get('kindedOnlyOff')).kindedOnlyOff || []; await chrome.storage.local.set({ kindedOnlyOff: cur.filter((x) => x !== host) }); b.remove(); }; sec.append(b); }
  }
  document.querySelector('#kinded').after(sec);
})();
