// Kinded on Reddit pages (Nov 19, 2026): the Kinded tag on comments by verified Kinded users (including comments from
// before they joined), their label where they chose to show it, opt-in hiding of flagged people, and Kinded-only view.
// Runs in its own isolated world. Uses only the whole public lists the browser downloaded: nothing you read is sent anywhere.
(() => {
  const G = globalThis;
  if (G.__kindedSocial) return; // already running on this page; configure() updates it
  let cfg = { site: '', hideFlagged: false, kindedOnly: false, flagged: [], people: {} }, flagged = new Set(), showAll = false, timer = null;
  const cache = new Map();
  async function hash(name) {
    const key = cfg.site + '|' + name.toLowerCase();
    if (cache.has(key)) return cache.get(key);
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kinded-social|author|' + key));
    const h = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
    cache.set(key, h); return h;
  }
  // New Reddit (shreddit-comment / shreddit-post) and old Reddit (.thing[data-author]).
  function items() {
    const out = [];
    for (const el of document.querySelectorAll('shreddit-comment[author], shreddit-post[author]')) out.push({ el, author: el.getAttribute('author'), anchor: el.querySelector('[slot="commentMeta"] a[href*="/user/"], a[href*="/user/"]') });
    for (const el of document.querySelectorAll('.thing[data-author]')) out.push({ el, author: el.getAttribute('data-author'), anchor: el.querySelector(':scope > .entry .author') });
    return out.filter((x) => x.author && x.author !== '[deleted]');
  }
  function pill(text, title) {
    const s = document.createElement('span');
    s.className = 'kinded-tag'; s.textContent = text; s.title = title;
    s.style.cssText = 'display:inline-block;margin-left:6px;padding:0 7px;border-radius:9px;font:600 11px/18px system-ui,sans-serif;background:#f3ead7;color:#4a3b1f;border:1px solid #d9c79f;vertical-align:middle';
    return s;
  }
  let bar = null;
  function count(hidden) {
    if (!cfg.kindedOnly && !cfg.hideFlagged) { bar?.remove(); bar = null; return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483646;background:#fbf7ee;color:#2d2618;border:1px solid #d9c79f;border-radius:20px;padding:6px 12px;font:13px system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.15)';
      const t = document.createElement('span'), b = document.createElement('button');
      b.style.cssText = 'margin-left:8px;border:0;background:none;color:#7a5a12;text-decoration:underline;cursor:pointer;font:inherit';
      b.onclick = () => { showAll = !showAll; scan(); };
      bar.append(t, b); document.documentElement.append(bar);
    }
    bar.firstChild.textContent = (cfg.kindedOnly ? 'Kinded-only' : 'Kinded') + ' · ' + hidden + ' hidden';
    bar.lastChild.textContent = showAll ? 'Filter again' : 'Show everyone';
  }
  async function scan() {
    let hidden = 0;
    for (const it of items()) {
      const h = await hash(it.author), who = cfg.people[h];
      if (who && it.anchor && !it.el.dataset.kindedTagged) {
        it.el.dataset.kindedTagged = '1';
        if (who.tag) it.anchor.after(pill('Kinded', 'This person is now a Kinded user (verified account).'));
        if (who.label) it.anchor.after(pill(who.label, 'Their Kinded label'));
      }
      const hide = !showAll && ((cfg.hideFlagged && flagged.has(h)) || (cfg.kindedOnly && !(who && who.tag)));
      const target = it.el.matches('shreddit-comment') ? it.el : it.el.matches('.thing') ? it.el : it.el;
      if (hide) { if (target.style.display !== 'none') { target.dataset.kindedHid = '1'; target.style.display = 'none'; } hidden++; }
      else if (target.dataset.kindedHid) { target.style.display = ''; delete target.dataset.kindedHid; }
    }
    count(hidden);
    return hidden;
  }
  G.__kindedSocial = {
    configure(next) { cfg = { ...cfg, ...next }; flagged = new Set(cfg.flagged || []); clearInterval(timer); scan(); timer = setInterval(scan, 1500); },
    scan,
  };
})();
