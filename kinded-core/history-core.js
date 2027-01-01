'use strict';
// History import (J137 Pass 10): turn a Chrome/Edge "History" or Firefox "places.sqlite" file the person chose into a short,
// safe list of sites to add to Kinded's history. Runs on this device only. Never reads passwords, cookies or form data:
// only the urls / moz_places table (address, title, visit count, last visit).
(function (g) {
  const CHROME_EPOCH_MS = 11644473600000;
  function safeUrl(s) {
    try { const u = new URL(String(s)); if (!/^https?:$/.test(u.protocol) || u.username || u.password || s.length > 2048) return null; return u.href; } catch { return null; }
  }
  function extract(buf, { limit = 5000, days = 365, now = Date.now() } = {}) {
    const db = g.KindedSQLite.open(buf), t = db.tables(), out = [];
    let source;
    if (t.urls) {
      source = 'Chrome or Edge';
      for (const r of db.table('urls')) {
        if (r.hidden) continue; const url = safeUrl(r.url); if (!url) continue;
        const last = r.last_visit_time ? Math.round(r.last_visit_time / 1000 - CHROME_EPOCH_MS) : 0;
        out.push({ url, title: String(r.title || '').slice(0, 300), visits: r.visit_count | 0, typed: r.typed_count | 0, last });
      }
    } else if (t.moz_places) {
      source = 'Firefox';
      for (const r of db.table('moz_places')) {
        if (r.hidden) continue; const url = safeUrl(r.url); if (!url) continue;
        out.push({ url, title: String(r.title || '').slice(0, 300), visits: r.visit_count | 0, typed: r.typed | 0, last: r.last_visit_date ? Math.round(r.last_visit_date / 1000) : 0 });
      }
    } else throw Error('That file isn\u2019t a Chrome, Edge or Firefox history file.');
    const since = now - days * 86400000;
    const kept = out.filter((x) => x.last >= since && x.visits > 0).sort((a, b) => (b.typed - a.typed) || (b.visits - a.visits) || (b.last - a.last));
    return { source, found: out.length, entries: kept.slice(0, limit), skipped: out.length - Math.min(kept.length, limit) };
  }
  g.KindedHistory = { extract, safeUrl };
})(globalThis);
