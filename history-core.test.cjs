// J137 Pass 10: history file reader tests on FAKE databases. Run: node history-core.test.cjs
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync } = require('node:child_process');
require('./kinded-core/sqlite-lite.js'); require('./kinded-core/history-core.js');
const H = globalThis.KindedHistory;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-hist-'));
execFileSync('python', [path.join(__dirname, 'history-fixtures.py'), dir]);
let pass = 0, fail = 0; const ok = (n, c) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const read = (f) => fs.readFileSync(path.join(dir, f));
for (const f of ['History', 'History-64k']) {
  const r = H.extract(read(f));
  const urls = r.entries.map((e) => e.url);
  ok(f + ': source', r.source === 'Chrome or Edge');
  ok(f + ': all ordinary rows read (b-tree interior pages)', r.found >= 3005);
  ok(f + ': typed sites first', urls[0] === 'https://news.example.org/');
  ok(f + ': http kept', urls.includes('http://library.example.net/hours'));
  ok(f + ': address with a password refused', !urls.some((u) => u.includes('private.example.com')));
  ok(f + ': chrome:// and file:// refused', !urls.some((u) => /^(chrome|file):/.test(u)));
  ok(f + ': hidden rows skipped', !urls.some((u) => u.includes('hidden.example')));
  ok(f + ': older than a year skipped', !urls.some((u) => u.includes('old.example.com')));
  ok(f + ': row spread over overflow pages read correctly', r.entries.some((e) => e.url === 'https://long.example.com/' && e.title.startsWith('Long title yyy') && e.visits === 4));
  ok(f + ': addresses over 2,048 characters refused', !urls.some((u) => u.includes('toolong.example.com')));
  ok(f + ': unicode title intact', r.entries.some((e) => e.title === 'Caf\u00E9 \u2615 \u65E5\u672C'));
  ok(f + ': visit times converted', r.entries.every((e) => e.last > Date.now() - 366 * 86400000 && e.last <= Date.now() + 60000));
  ok(f + ': no password data in output', !JSON.stringify(r).includes('secret-pass') && !JSON.stringify(r).includes('bank.example'));
}
const lim = H.extract(read('History'), { limit: 100 });
ok('limit respected', lim.entries.length === 100 && lim.skipped > 0);
const ff = H.extract(read('places.sqlite'));
ok('firefox source', ff.source === 'Firefox');
ok('firefox rows', ff.entries.map((e) => e.url).join() === 'https://fox.example.org/a,https://fox.example.org/b');
let threw = ''; try { H.extract(read('not-a-db.txt')); } catch (e) { threw = e.message; }
ok('non-database refused politely', /isn.t a browser history/.test(threw));
threw = ''; try { H.extract(read('History').subarray(0, 8192)); } catch (e) { threw = e.message; }
ok('cut-off file refused', /damaged|incomplete|unsupported/i.test(threw));
fs.rmSync(dir, { recursive: true, force: true });
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
