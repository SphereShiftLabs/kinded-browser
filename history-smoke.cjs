'use strict';
// J137 Pass 10: history import + password guidance in real stable Chromium, using FAKE history files only. Run: node history-smoke.cjs
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict'), { execFileSync } = require('node:child_process');
const { chromium } = require('../node_modules/playwright');
const ext = path.join(__dirname, 'kinded-core');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-histui-')), fx = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-histfx-'));
let c, pass = 0; const okp = (m) => { pass++; console.log('PASS', m); };
(async () => {
  try {
    execFileSync('python', [path.join(__dirname, 'history-fixtures.py'), fx]);
    c = await chromium.launchPersistentContext(profile, { executablePath: require('./stable-path.cjs'), headless: true, args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    await c.route('https://sphereshiftlabs.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"swaps":[]}' }));
    const w = c.serviceWorkers().find((x) => x.url().endsWith('/worker.js')) || await c.waitForEvent('serviceworker', { predicate: (x) => x.url().endsWith('/worker.js') });
    const base = 'chrome-extension://' + new URL(w.url()).host + '/';
    const search = (text) => w.evaluate((t) => chrome.history.search({ text: t, startTime: 0, maxResults: 10000 }), text);
    const p = await c.newPage(); p.on('dialog', (d) => d.accept());
    await p.goto(base + 'import.html');
    await p.locator('#history-file').setInputFiles(path.join(fx, 'History'));
    await p.getByText('from Chrome or Edge', { exact: false }).waitFor({ timeout: 15000 });
    assert.match(await p.locator('#history-preview').innerText(), /Example News/);
    assert.equal((await search('news.example.org')).length, 0);
    okp('Chrome/Edge history file read on the device; preview shown; nothing added yet');
    await p.locator('#history-add').click();
    await p.getByText('Added', { exact: false }).waitFor({ timeout: 60000 });
    assert.equal((await search('news.example.org')).length, 1);
    assert.equal((await search('library.example.net')).length, 1);
    assert.equal((await search('private.example.com')).length, 0);
    assert.equal((await search('old.example.com')).length, 0);
    assert.equal((await search('hidden.example.com')).length, 0);
    okp('sites added to Kinded history; private, hidden and old addresses left out');
    const all = await search('example.com');
    assert(all.length > 200 && all.length <= 5000);
    okp('bulk import (' + all.length + ' example.com sites) within the 5,000 limit');
    await p.locator('#history-undo').waitFor();
    await p.locator('#history-undo').click();
    await p.getByText('Removed the imported sites', { exact: false }).waitFor({ timeout: 60000 });
    assert.equal((await search('news.example.org')).length, 0);
    okp('Undo removes the imported sites');
    await p.locator('#history-file').setInputFiles(path.join(fx, 'places.sqlite'));
    await p.getByText('from Firefox', { exact: false }).waitFor({ timeout: 15000 });
    okp('Firefox history file recognised');
    await p.locator('#history-file').setInputFiles(path.join(fx, 'not-a-db.txt'));
    await p.getByText('isn’t a browser history', { exact: false }).waitFor();
    okp('a wrong file gets a plain explanation');
    const tabP = c.waitForEvent('page');
    await p.locator('#passwords-open').click();
    const pm = await tabP; await pm.waitForLoadState();
    assert.match(pm.url(), /^chrome:\/\/password-manager\//);
    await pm.waitForTimeout(2500);
    const text = await pm.evaluate(() => { const out = []; const walk = (n) => { if (n.nodeType === 3) { const t = n.data.trim(); if (t) out.push(t); return; } if (n.nodeType !== 1 && n.nodeType !== 11) return; if (n.nodeType === 1 && /^(STYLE|SCRIPT|TEMPLATE)$/.test(n.tagName)) return; if (n.shadowRoot) walk(n.shadowRoot); for (const k of n.childNodes) walk(k); }; walk(document.documentElement); return out.join(' | '); });
    assert.match(text, /Import passwords \| To import passwords to Password Manager on this device, select a CSV file\. \| Select file/);
    okp('password button opens Chromium’s own Password Manager, which offers Import passwords (no credentials used)');
    console.log(`HISTORY SMOKE PASS: ${pass} checks`);
  } catch (e) { console.error('HISTORY SMOKE FAIL', e); process.exitCode = 1; }
  finally { await c?.close().catch(() => {}); fs.rmSync(profile, { recursive: true, force: true }); fs.rmSync(fx, { recursive: true, force: true }); }
})();
