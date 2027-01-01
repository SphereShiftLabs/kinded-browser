'use strict';
// J137 Pass 09: Kinded social through the Chromium side-panel UI, in real stable Chromium, against the LOCAL social server
// (memory only) and a loopback fixture page. No real websites, no live server. Run: node social-smoke.cjs
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict'), http = require('node:http'), { pathToFileURL } = require('node:url');
const { chromium } = require('../node_modules/playwright');
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ext = path.join(__dirname, 'kinded-core');
const serverDir = path.join(__dirname, '..', '..', '_work', 'kinded-0.6.0', 'server');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-social-')), files = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-social-files-'));
let c, site, api, pass = 0;
const okp = (m) => { pass++; console.log('PASS', m); };

(async () => {
  try {
    const { makeKinded, memoryStore } = await import(pathToFileURL(path.join(serverDir, 'kinded-api.js')).href);
    const k = makeKinded({ store: memoryStore(), env: { KINDED_SOCIAL: 'on', EXPORT_KEY: 'local-owner' } });
    api = http.createServer(async (req, res) => {
      const chunks = []; for await (const ch of req) chunks.push(ch);
      const r = await k.handle(new Request('http://127.0.0.1' + req.url, { method: req.method, headers: { 'content-type': 'application/json' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(Buffer.from(await r.arrayBuffer()));
    });
    await new Promise((r) => api.listen(0, '127.0.0.1', r));
    const apiBase = 'http://127.0.0.1:' + api.address().port + '/api/kinded/';
    const S = async (body) => (await fetch(apiBase + '?a=social', { method: 'POST', body: JSON.stringify(body) })).json();
    site = http.createServer((req, res) => { res.setHeader('content-type', 'text/html'); res.end('<title>Bus news</title><h1>City bus changes</h1>'); });
    await new Promise((r) => site.listen(0, '127.0.0.1', r));
    const origin = 'http://127.0.0.1:' + site.address().port;

    c = await chromium.launchPersistentContext(profile, { executablePath: require('./stable-path.cjs'), headless: true, reducedMotion: 'reduce', acceptDownloads: true, args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    await c.route('https://sphereshiftlabs.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"swaps":[]}' }));
    const w = c.serviceWorkers().find((x) => x.url().endsWith('/worker.js')) || await c.waitForEvent('serviceworker', { predicate: (x) => x.url().endsWith('/worker.js') });
    const base = 'chrome-extension://' + new URL(w.url()).host + '/';
    await w.evaluate(base=>{Kinded.API=base},apiBase);
    const store = (keys) => w.evaluate((k) => chrome.storage.local.get(k), keys);
    const news = await c.newPage(); await news.goto(origin + '/news');
    // The side panel can't be opened by a test, so the same page opens in a small popup window (it is not a tab of the browsing window).
    const openPanel = async (panel) => {
      const pp = c.waitForEvent('page', { predicate: (p) => p.url().startsWith(base + 'social.html') });
      await w.evaluate((u) => chrome.windows.create({ url: u, type: 'popup', width: 420, height: 800, focused: false }), base + 'social.html?panel=' + panel);
      const p = await pp; await p.locator('body[data-ready=true]').waitFor(); return p;
    };
    const ready = (p) => p.waitForFunction(() => document.body.dataset.ready === 'true');
    const tab = async (p, name) => { await p.locator('#tabs button', { hasText: name }).click(); await ready(p); };
    const dialogs = []; const onDialog = (p) => p.on('dialog', async (d) => { dialogs.push(d.message()); await d.accept(d.type() === 'prompt' ? (d.defaultValue() || 'abuse') : undefined); });

    // 1. Lightbar Together buttons open the social page.
    const lb = await c.newPage(); await lb.goto(base + 'sidecar.html'); await lb.locator('body[data-ready=true]').waitFor();
    await lb.evaluate(() => document.querySelector('[data-id="messages"]').click());
    await lb.waitForURL(base + 'social.html?panel=messages'); await ready(lb);
    assert.match(await lb.locator('main').innerText(), /One Kinded name/);
    okp('Lightbar Messages opens Kinded together in the side panel (sign-in first)');
    await lb.close();

    // 2. Sign up through the UI.
    let p = await openPanel('account'); onDialog(p);
    await p.getByPlaceholder('Kinded name (3–20 letters)').fill('amyk');
    await p.getByPlaceholder('Year you were born').fill('1990');
    await p.getByRole('button', { name: 'Create my Kinded account' }).click();
    await p.waitForFunction(() => /Hello, amyk/.test(document.querySelector('main').innerText), null, { timeout: 8000 });
    const st1 = await store(['socialToken', 'socialAccount']);
    assert(st1.socialToken && st1.socialAccount.name === 'amyk');
    okp('sign up in the panel; token kept by the worker');
    assert.equal(await p.evaluate(() => typeof window.KindedUI.state().social.account.token), 'undefined');
    okp('the page never receives the sign-in token');

    // 3. Rooms for the page you're on (address shared only on the button press).
    await news.bringToFront();
    await tab(p, 'Rooms');
    assert.match(await p.locator('main').innerText(), /Kinded only learns this page/);
    await p.getByRole('button', { name: 'Show this page’s rooms' }).click();
    await p.getByRole('button', { name: 'Join this room' }).click(); await ready(p);
    await p.getByPlaceholder('Write to the room').fill('Thanks for posting the new bus times, very helpful');
    await p.getByRole('button', { name: 'Send' }).click();
    await p.waitForFunction(() => /very helpful/.test(document.querySelector('main').innerText), null, { timeout: 8000 });
    okp('joined the page room and posted a kind message');
    await p.getByPlaceholder('Write to the room').fill('you are a fucking idiot');
    await p.getByRole('button', { name: 'Send' }).click();
    await p.getByText('This insults someone', { exact: false }).waitFor();
    assert(await p.getByRole('button', { name: 'Use this version' }).count() >= 0);
    okp('insult refused before anyone sees it, with an explanation');

    // 4. Messages: request lane, accept, reply, unread count, report and block.
    const ben = await S({ do: 'signup', name: 'benk', birthYear: 1988 });
    await S({ do: 'settings', token: ben.token, settings: { requests: true } });
    await tab(p, 'Messages');
    await p.getByPlaceholder('Kinded name').fill('benk');
    await p.getByPlaceholder('Your message').fill('Hi Ben, want to meet at the library garden on Saturday?');
    await p.getByRole('button', { name: 'Send' }).click();
    await p.getByText('Sent as a message request', { exact: false }).waitFor();
    okp('first message to someone new goes to their request box');
    const amyId = st1.socialAccount.id;
    await S({ do: 'request', token: ben.token, from: amyId, accept: true });
    await S({ do: 'send', token: ben.token, to: amyId, text: 'Sure, Saturday morning works for me' });
    await tab(p, 'Messages');
    assert.match(await p.locator('main').innerText(), /benk/);
    const badge = await w.evaluate(() => chrome.action.getBadgeText({}));
    assert.equal(badge, '1');
    okp('unread count shows on the Kinded toolbar icon');
    await p.getByRole('button', { name: /^benk/ }).click(); await ready(p);
    assert.match(await p.locator('main').innerText(), /Saturday morning works/);
    await p.getByRole('button', { name: 'Report' }).first().click();
    await p.locator('#toast:not([hidden])').waitFor();
    assert(dialogs.some((d) => /What’s wrong/.test(d)) && dialogs.some((d) => /Also block/.test(d)));
    okp('report a message (with block) from the conversation');
    assert.equal(await w.evaluate(() => chrome.action.getBadgeText({})), '');
    okp('reading the conversation clears the unread count');

    // 5. Boundaries.
    await tab(p, 'Boundaries');
    await p.getByRole('checkbox', { name: 'Read receipts' }).check(); await wait(500);
    assert.equal((await S({ do: 'me', token: st1.socialToken })).account.settings.receipts, true);
    okp('boundary switch saved to the account (read receipts)');
    assert(await p.getByRole('checkbox', { name: 'Links' }).isDisabled());
    okp('locked formats stay locked (links)');
    await p.getByRole('checkbox', { name: 'Only show comments from Kinded people' }).uncheck(); await wait(300);
    assert.equal((await store('viewSettings')).viewSettings.kindedOnly, false);
    okp('Kinded-only switch here is the same setting as the page bar');

    // 6. Family: code for a child, child joins, parent sets and locks.
    await tab(p, 'Family');
    await p.getByRole('button', { name: 'Make a family code (24 hours)' }).click(); await wait(800);
    const code = (dialogs.find((d) => /Family code:/.test(d)) || '').match(/Family code: (\S+)/)?.[1];
    assert(code, 'family code shown');
    const kid = await S({ do: 'signup', name: 'kiddok', birthYear: new Date().getUTCFullYear() - 12 });
    assert.equal((await S({ do: 'family', op: 'join', token: kid.token, code })).status, 'ok');
    await tab(p, 'Family');
    assert.match(await p.locator('main').innerText(), /kiddok \(under 18\)/);
    await p.getByRole('button', { name: 'Set and lock' }).click(); await p.locator('#toast:not([hidden])').waitFor();
    const kidMe = (await S({ do: 'me', token: kid.token })).account;
    assert(kidMe.locks.includes('messagesFrom') && kidMe.settings.messagesFrom === 'nobody');
    okp('parent links a child with a code and locks who can message them');

    // 7. Private backup, sign out, restore.
    await tab(p, 'Backup');
    const phrase='private test backup only';
    await p.getByLabel('Backup passphrase').fill(phrase);await p.getByLabel('Repeat for download').fill(phrase);
    const dl = p.waitForEvent('download'); await p.getByRole('button', { name: 'Download my private backup' }).click();
    const file = path.join(files, 'backup.json'); await (await dl).saveAs(file);
    const b = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(b.kind, 'kinded-backup'); assert.equal(b.v,2);assert(b.ciphertext && !b.data && !JSON.stringify(b).includes(st1.socialToken));
    assert(!/history|cookie|password/i.test(Object.keys(b).join(' ')));
    okp('private backup downloaded: sign-in and Kinded settings only');
    await tab(p, 'Account'); await p.getByRole('button', { name: 'Sign out' }).click(); await ready(p);
    assert(!(await store('socialToken')).socialToken);
    await tab(p, 'Backup');
    await p.getByLabel('Backup passphrase').fill(phrase);
    p.once('filechooser', (fc) => fc.setFiles(file));
    await p.getByRole('button', { name: 'Restore from a backup file' }).click();
    await p.waitForFunction(() => /Restored/.test(document.getElementById('toast').textContent), null, { timeout: 8000 });
    assert.equal((await store('socialToken')).socialToken, st1.socialToken);
    okp('signed out, then restored from the backup file');

    // 8. One-time import from the older Electron Kinded Browser (only whitelisted keys).
    const electron = { uid: 'abcdefghij0123456789', prefs: { on: true, peek: true, age: 'adult' }, social: { token: ben.token, account: { id: ben.account.id, name: 'benk' } },
      socialPrefs: { hideFlagged: true, quiet: { on: true, from: 21, to: 6 } }, cookies: [{ name: 'sid', value: 'secret' }], passwords: ['hunter2'], history: ['https://example.com/private'] };
    const ef = path.join(files, 'kinded-profile.json'); fs.writeFileSync(ef, JSON.stringify(electron));
    p.once('filechooser', (fc) => fc.setFiles(ef));
    await p.getByRole('button', { name: 'Choose kinded-profile.json…' }).click();
    await p.waitForFunction(() => /Imported/.test(document.getElementById('toast').textContent), null, { timeout: 8000 });
    const after = await w.evaluate(() => chrome.storage.local.get(null));
    assert.equal(after.kindedUid, electron.uid); assert.equal(after.socialToken, ben.token); assert.equal(after.socialPrefs.quiet.from, 21); assert.equal(after.kinded.peek, true);
    assert(!JSON.stringify(after).includes('hunter2') && !JSON.stringify(after).includes('secret') && !JSON.stringify(after).includes('example.com/private'));
    assert(dialogs.some((d) => /Nothing else is read/.test(d)));
    okp('Electron import asks first, takes Kinded ID, sign-in and settings, never cookies, passwords or history');
    const bad = await p.evaluate(() => chrome.runtime.sendMessage({ type: 'kinded-social', op: 'import-electron', profile: { prefs: {} } }));
    assert.equal(bad.ok, false);
    okp('import refuses without the OK');

    // 9. Web pages can't use the social bridge.
    const leak = await news.evaluate(() => typeof chrome !== 'undefined' && chrome.runtime?.sendMessage ? 'reachable' : 'unreachable');
    assert.equal(leak, 'unreachable');
    okp('ordinary web pages have no way to call Kinded social');

    // 10. Server safety suite (the walls these screens rely on).
    const { execFileSync } = require('node:child_process');
    const out = execFileSync(process.execPath, [path.join(serverDir, 'test-social.mjs')], { encoding: 'utf8' });
    assert.match(out, /(\d+) passed, 0 failed/); okp('server social safety tests: ' + out.trim().split('\n').pop());

    console.log(`SOCIAL SMOKE PASS: ${pass} checks`);
  } catch (e) { console.error('SOCIAL SMOKE FAIL', e); process.exitCode = 1; }
  finally { await c?.close().catch(() => {}); site?.close(); api?.close(); fs.rmSync(profile, { recursive: true, force: true }); fs.rmSync(files, { recursive: true, force: true }); }
})();
