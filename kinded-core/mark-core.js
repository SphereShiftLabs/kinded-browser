'use strict';
// Kinded marks: shared text tidying and fingerprints (J137 Pass 07, CHROMIUM-BUILD-PLAN 5a/5c).
// Used by the page script (to spot your comment), the worker (to fingerprint and sign it) and Node tests.
// The comment text itself never leaves the device: only SHA-256 and a 64-bit SimHash of the tidied text.
(function (g) {
  const KINDED_LINE = /(?:^|\s)[\u2014\u2013-]{1,2}\s*kinded\s+user\s*$/u;
  const NOISE = /(?:^|\s)(?:read more|show less|show more|see more|see less|\(edited\)|\[edited\]|edited)\s*$/u;
  const ZERO = /[\u200B-\u200F\u2028-\u202F\u2060-\u206F\uFEFF\u00AD]/gu;
  const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0E\uFE0F\u20E3]/gu;
  const LINE_TEXT = { textarea: '\n\u2014 Kinded User', input: ' \u2014 Kinded User' };

  function normalize(raw) {
    let s = String(raw == null ? '' : raw).normalize('NFKC').toLowerCase()
      .replace(ZERO, '').replace(EMOJI, '')
      .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'").replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
      .replace(/\u2026/g, '...').replace(/\s+/g, ' ').trim();
    for (let i = 0; i < 3; i++) s = s.replace(KINDED_LINE, '').replace(NOISE, '').replace(/(?:\.\.\.)\s*$/u, '').trim();
    return s;
  }

  // Keep only the query parts that choose the content; drop tracking and everything else.
  const KEEP = new Set(['v', 'id', 'p', 'story', 'item', 'article', 'post', 'thread', 'topic', 'comment', 'page_id', 'storyid', 'articleid', 't_id']);
  function canonicalPage(href) {
    let u; try { u = new URL(href); } catch { return ''; }
    if (!/^https?:$/.test(u.protocol)) return '';
    let host = u.hostname.toLowerCase().replace(/^(?:www|m|mobile|amp)\./, '');
    if (/(^|\.)reddit\.com$/.test(host)) host = 'reddit.com';
    let path = u.pathname.replace(/\/+$/, '') || '/';
    if (host.endsWith('reddit.com')) path = path.replace(/^(\/r\/[^/]+\/comments\/[a-z0-9]+).*$/i, '$1');
    const keep = [...u.searchParams].filter(([k]) => KEEP.has(k.toLowerCase())).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const q = keep.length ? '?' + keep.map(([k, v]) => encodeURIComponent(k.toLowerCase()) + '=' + encodeURIComponent(v)).join('&') : '';
    return 'https://' + host + path + q;
  }

  async function sha256hex(s) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  const M64 = (1n << 64n) - 1n;
  function fnv64(s) { let h = 0xcbf29ce484222325n; for (const ch of s) { h ^= BigInt(ch.codePointAt(0)); h = (h * 0x100000001b3n) & M64; } return h; }
  function simhash(norm) {
    const words = String(norm).replace(/[^\p{L}\p{N}' ]+/gu, ' ').split(' ').filter(Boolean);
    const feats = words.length < 2 ? words.concat([...String(norm)].slice(0, 64)) : words.concat(words.slice(1).map((w, i) => words[i] + ' ' + w));
    const v = new Array(64).fill(0);
    for (const f of feats) { const h = fnv64(f); for (let i = 0; i < 64; i++) v[i] += (h >> BigInt(i)) & 1n ? 1 : -1; }
    let out = 0n; for (let i = 0; i < 64; i++) if (v[i] > 0) out |= 1n << BigInt(i);
    return out.toString(16).padStart(16, '0');
  }
  function distance(a, b) { let x = BigInt('0x' + a) ^ BigInt('0x' + b), n = 0; while (x) { n += Number(x & 1n); x >>= 1n; } return n; }

  // Same comment? Exact tidy text, or close SimHash with similar length (truncation, small edits).
  function sameComment(normA, normB) {
    if (!normA || !normB) return false;
    if (normA === normB) return true;
    const la = normA.length, lb = normB.length;
    if (Math.min(la, lb) < 12 || Math.min(la, lb) / Math.max(la, lb) < 0.7) return false;
    if (distance(simhash(normA), simhash(normB)) <= 3) return true;
    const [short, long] = la < lb ? [normA, normB] : [normB, normA];
    if (short.length >= 40 && long.startsWith(short.replace(/\W+$/, ''))) return true; // cut off with "Read more"
    const wa = new Set(normA.match(/[\p{L}\p{N}']+/gu) || []), wb = new Set(normB.match(/[\p{L}\p{N}']+/gu) || []);
    let both = 0; for (const w of wa) if (wb.has(w)) both++;
    return wa.size >= 5 && both / (wa.size + wb.size - both) >= 0.8; // a word or two edited

  }

  const markText = (m) => ['kinded-mark-v1', m.pageHash, m.textHash, m.simhash, m.nameHash || '', m.time].join('|');

  async function fingerprint(pageUrl, rawText, displayName) {
    const page = canonicalPage(pageUrl), norm = normalize(rawText);
    if (!page || norm.length < 2) return null;
    const name = normalize(displayName || '').replace(/^@/, '');
    return {
      pageHash: await sha256hex(page), textHash: await sha256hex(page + '|' + norm), simhash: simhash(norm),
      nameHash: name ? (await sha256hex('name|' + name)).slice(0, 16) : '',
    };
  }

  g.KindedMarks = { normalize, canonicalPage, sha256hex, simhash, distance, sameComment, fingerprint, markText, LINE_TEXT, KINDED_LINE };
})(globalThis);
