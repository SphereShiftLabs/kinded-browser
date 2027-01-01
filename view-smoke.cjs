'use strict';
// J137 Pass 08: Kinded-only view, badges, "Show everyone", per-site off, Pulse, in real stable Chromium against the LOCAL
// social server (memory only) and loopback fixture pages. No real websites. Run: node view-smoke.cjs
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict'), http = require('node:http'), { pathToFileURL } = require('node:url');
const { chromium } = require('../node_modules/playwright');
require('./kinded-core/mark-core.js'); const KM = globalThis.KindedMarks;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ext = path.join(__dirname, 'kinded-core');
const serverDir = path.join(__dirname, '..', '..', '_work', 'kinded-0.6.0', 'server');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-view-'));
let c, site, api, pass = 0;
const okp = (m) => { pass++; console.log('PASS', m); };
const enc = (u8) => Buffer.from(u8).toString('base64url');

const people = ['alice', 'bob', 'carol', 'dan', 'erin', 'frank', 'gina', 'hal', 'ivy', 'jo', 'kai'];
const say = (i) => `Comment number ${i}: I appreciated the point about the new bus routes and the schedule`;
const block = (name, text, inner = '') => `<div class="comment c-${Math.floor(Math.random() * 1e6)}"><div class="meta"><a class="author" href="/u/${name}">${name}</a> <span class="when">${(name.length % 9) + 1}h ago</span></div><p class="text">${text}</p><div class="actions"><button>Reply</button><button>Share</button></div>${inner}</div>`;
const shell = (t, b) => `<!doctype html><meta charset="utf-8"><title>${t}</title><style>.comment{border:1px solid #ccc;margin:6px;padding:6px}</style>${b}`;
const thread = () => shell('Thread', `<article><h1>City bus changes</h1><p>Article body text about the city bus network and new routes for next year.</p></article>
  <nav><ul><li><a href="/">Home</a></li><li><a href="/news">News</a></li><li><a href="/about">About</a></li></ul></nav>
  <section id="comments">${people.slice(0, 8).map((n, i) => block(n, say(i) + (i === 1 ? '\n\u2014 Kinded User' : ''))).join('')}</section>
  <script>window.more=()=>{const s=document.getElementById('comments');s.insertAdjacentHTML('beforeend',${JSON.stringify(people.slice(8, 11).map((n, i) => block(n, say(i + 8))).join(''))})}</script>`);
const PAGES = {
  '/thread': thread,
  '/one':()=>shell('One','<section id="comments">'+block('alice',say(1))+'</section>'),
  '/two':()=>shell('Two','<section class="comment-list">'+block('alice',say(1))+block('bob',say(2))+'</section>'),
  '/nested': () => shell('Nested', `<section id="c">${block('alice', say(20), '<div class="replies">' + block('bob', say(21)) + block('carol', say(22)) + block('dan', say(23)) + '</div>')}${block('erin', say(24))}${block('frank', say(25))}${block('gina', say(26))}</section>`),
  '/shadow': () => shell('Shadow', `<div id="host"></div><script>const r=host.attachShadow({mode:'open'});r.innerHTML=${JSON.stringify('<div class="list">' + people.slice(0, 5).map((n, i) => block(n, say(30 + i))).join('') + '</div>')}</script>`),
  '/article': () => shell('Article', `<header><nav><a href="/">Home</a> <a href="/x">X</a> <a href="/y">Y</a> <a href="/z">Z</a></nav></header><main><h1>A quiet article</h1>${[1, 2, 3, 4, 5].map((i) => `<p>Paragraph ${i} of a long article about gardens, rivers and the good people who look after them every week.</p>`).join('')}</main><ul class="links"><li><a href="/a">Related one</a></li><li><a href="/b">Related two</a></li><li><a href="/c">Related three</a></li></ul>`),
  '/edited': () => shell('Edited', `<section>${block('alice', say(40) + ' \u{1F642} (edited)')}${block('bob', say(41))}${block('carol', say(42))}${block('dan', say(43))}</section>`),
};

(async () => {
  try {
    const { makeKinded, memoryStore } = await import(pathToFileURL(path.join(serverDir, 'kinded-api.js')).href);
    const store = memoryStore();
    const k = makeKinded({ store, env: { KINDED_SOCIAL: process.env.KINDED_SOCIAL_MODE || 'on', EXPORT_KEY: 'local-owner' } }); // KINDED_SOCIAL_MODE=marks tests the Dec 11 comments-only switch
    api = http.createServer(async (req, res) => {
      const chunks = []; for await (const ch of req) chunks.push(ch);
      const r = await k.handle(new Request('http://127.0.0.1' + req.url, { method: req.method, headers: { 'content-type': 'application/json' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(Buffer.from(await r.arrayBuffer()));
    });
    await new Promise((r) => api.listen(0, '127.0.0.1', r));
    const apiBase = 'http://127.0.0.1:' + api.address().port + '/api/kinded/';
    const call = async (body) => (await fetch(apiBase + '?a=social', { method: 'POST', body: JSON.stringify(body) })).json();
    site = http.createServer((req, res) => { const p = PAGES[new URL(req.url, 'http://x').pathname]; if (!p) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(p()); });
    await new Promise((r) => site.listen(0, '127.0.0.1', r));
    const origin = 'http://127.0.0.1:' + site.address().port;

    // Kinded people mark some comments (as their own browsers would: fingerprint + Ed25519 signature).
    const accounts = {};
    const person = async (name, year = 1985) => {
      if (accounts[name]) return accounts[name];
      const s = await call({ do: 'signup', name: 'k' + name, birthYear: year }); assert(s.token, 'signup ' + name);
      const kp = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
      await call({ do: 'mark-key', token: s.token, publicKey: enc(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))) });
      return (accounts[name] = { token: s.token, kp });
    };
    const markAs = async (name, pageUrl, text, opts = {}) => {
      const p = await person(name, opts.year), fp = await KM.fingerprint(pageUrl, text, opts.noName ? '' : name), m = { ...fp, time: Date.now() };
      const sig = enc(new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, p.kp.privateKey, new TextEncoder().encode(KM.markText(m)))));
      const r = await call({ do: 'mark', token: p.token, mark: m, sig, ...(opts.page ? { page: opts.page } : {}) }); assert.equal(r.status, 'ok', JSON.stringify(r)); return r;
    };
    await markAs('alice', origin + '/thread', say(0));
    await markAs('bob', origin + '/thread', say(1));          // posted with the visible "\u2014 Kinded User" line
    await markAs('kidkid', origin + '/thread', say(2), { year: new Date().getUTCFullYear() - 13, noName: true }); // under-18 mark
    await markAs('jo', origin + '/thread', say(9));           // arrives later via "infinite scroll"
    await markAs('carol', origin + '/nested', say(22));
    await markAs('bob', origin + '/shadow', say(31));
    await markAs('alice', origin + '/edited', say(40));        // page shows it with an emoji and (edited)

    c = await chromium.launchPersistentContext(profile, { executablePath: require('./stable-path.cjs'), headless: true, reducedMotion: 'reduce', args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    await c.route('https://sphereshiftlabs.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"swaps":[]}' }));
    const w = c.serviceWorkers().find((x) => x.url().endsWith('/worker.js')) || await c.waitForEvent('serviceworker', { predicate: (x) => x.url().endsWith('/worker.js') });
    await w.evaluate(base=>{Kinded.API=base},apiBase); // signed OUT viewer: the view needs no account
    const visible = (pg) => pg.locator('.comment .author:visible').allTextContents();
    const count = (pg) => pg.locator('kinded-view-bar').getAttribute('data-kinded-count');
    const clickBar = async (pg, fromRight) => {
      const before = await count(pg), b = await pg.locator('kinded-view-bar').boundingBox();
      const xs = []; for (let x = b.x + 20; x < b.x + b.width - 4; x += 10) xs.push(x); if (fromRight) xs.reverse();
      for (const x of xs) { await pg.mouse.click(x, b.y + b.height / 2); await wait(60); if (!(await pg.locator('kinded-view-bar').count()) || (await count(pg)) !== before) return; }
      throw Error('bar button not found');
    };

    for(const [route,total] of [['one',1],['two',2]]){
      const short=await c.newPage();await short.goto(origin+'/'+route);
      await short.locator('kinded-view-bar').waitFor({timeout:10000});
      assert.equal(await count(short),'0/'+total);
      await clickBar(short,false);await short.waitForFunction(()=>!document.querySelector('[data-kinded-hidden]'));
      assert.equal((await visible(short)).length,total);await short.close();okp(route+' comment detection and restore');
    }
    // 1. Thread: only Kinded people's comments, badges, line hidden, honest counts.
    let pg = await c.newPage(); await pg.goto(origin + '/thread');
    await pg.locator('kinded-view-bar').waitFor({ timeout: 8000 });
    await pg.waitForFunction(() => document.querySelectorAll('[data-kinded-hidden]').length >= 6);
    assert.deepEqual(await visible(pg), ['alice', 'bob']);
    assert.equal(await count(pg), '2/8');
    okp('Kinded-only: 2 of 8 comments shown (signed-out viewer, bucket download only)');
    assert.equal(await pg.locator('.comment').count(), 8);
    okp('hidden comments are still on the page (display:none, never deleted)');
    assert.equal(await pg.locator('[data-kinded-badge]').count(), 2);
    okp('Kinded User badge beside each Kinded comment');
    assert.doesNotMatch(await pg.locator('.comment').nth(1).locator('.text').innerText(), /Kinded User/);
    okp('the typed "\u2014 Kinded User" line is hidden for Kinded viewers (no double label)');
    assert(!(await visible(pg)).includes('carol'));
    okp('under-18 mark is not shown to an adult/signed-out viewer');
    assert.equal(await pg.locator('article p:visible').count(), 1); assert.equal(await pg.locator('nav li:visible').count(), 3);
    okp('article text and menus untouched');
    await clickBar(pg, false);
    assert.equal((await visible(pg)).length, 8); assert.equal(await count(pg), 'all');
    okp('Show everyone brings every comment back');
    await clickBar(pg, false);
    assert.deepEqual(await visible(pg), ['alice', 'bob']);
    okp('Kinded-only again');
    await pg.evaluate(() => window.more());
    await pg.waitForFunction(() => document.querySelector('kinded-view-bar')?.getAttribute('data-kinded-count') === '3/11', null, { timeout: 8000 });
    assert.deepEqual(await visible(pg), ['alice', 'bob', 'jo']);
    okp('comments that load while scrolling are filtered too (3 of 11)');
    await pg.close();

    // 2. Nested replies: a Kinded reply keeps its parent visible for context.
    pg = await c.newPage(); await pg.goto(origin + '/nested');
    await pg.locator('kinded-view-bar').waitFor({ timeout: 8000 }); await wait(500);
    const v2 = await visible(pg);
    assert(v2.includes('carol') && v2.includes('alice') && !v2.includes('bob') && !v2.includes('erin'), JSON.stringify(v2));
    okp('nested: Kinded reply shown with its parent; other replies hidden');
    await pg.close();

    // 3. Comments inside an open shadow root.
    pg = await c.newPage(); await pg.goto(origin + '/shadow');
    await pg.locator('kinded-view-bar').waitFor({ timeout: 8000 }); await wait(500);
    assert.deepEqual(await visible(pg), ['bob']);
    okp('comments inside an open shadow root are found and filtered');
    await pg.close();

    // 4. A page without comments: nothing changes, no bar.
    pg = await c.newPage(); await pg.goto(origin + '/article'); await wait(1500);
    assert.equal(await pg.locator('kinded-view-bar').count(), 0); assert.equal(await pg.locator('[data-kinded-hidden]').count(), 0);
    assert.equal(await pg.evaluate(() => document.documentElement.getAttribute('data-kinded-view')), 'not-found');
    okp('no comment section found: nothing hidden, no bar (never hides on a guess)');
    await pg.close();

    // 5. Emoji and "(edited)" on the page still match the mark.
    pg = await c.newPage(); await pg.goto(origin + '/edited');
    await pg.locator('kinded-view-bar').waitFor({ timeout: 8000 }); await wait(500);
    assert.deepEqual(await visible(pg), ['alice']);
    okp('edited comment with an emoji still matches');
    // 6. Per-site off.
    await clickBar(pg, true);
    await pg.reload(); await wait(1500);
    assert.equal(await pg.locator('kinded-view-bar').count(), 0); assert.equal((await visible(pg)).length, 4);
    okp('"Always show everyone on this site" is remembered after reload');
    await w.evaluate(() => chrome.storage.local.set({ kindedOnlyOff: [] }));
    await pg.close();

    // 7. Pulse on the new tab: 5 different people shared one public page within the hour.
    await c.route('https://sphereshiftlabs.com/api/kinded/?a=social&list=pulse',async r=>r.fulfill({json:await (await fetch(apiBase+'?a=social&list=pulse')).json()}));
    const pulsePage = 'https://news.example.org/story/river';
    for (const [i, n] of ['alice', 'bob', 'dan', 'erin'].entries()) await markAs(n, pulsePage, say(60 + i), { page: pulsePage });
    const ext0 = new URL(w.url()).host;
    pg = await c.newPage(); await pg.goto('chrome-extension://' + ext0 + '/newtab.html');
    await pg.locator('#kinded-pulse').waitFor({ timeout: 8000 });
    assert.match(await pg.locator('#kinded-pulse').innerText(), /Quiet right now/);
    okp('Pulse quiet with only 4 people');
    await markAs('frank', pulsePage, say(64), { page: pulsePage });
    await pg.reload(); await pg.locator('#kinded-pulse a').waitFor({ timeout: 8000 });
    assert.match(await pg.locator('#kinded-pulse').innerText(), /news\.example\.org\/story\/river \u00B7 5 Kinded people/);
    okp('Pulse lists the page once 5 different Kinded people commented there');
    await pg.close();

    // 8. Settings page offers the switches.
    pg = await c.newPage(); await pg.goto('chrome-extension://' + ext0 + '/options.html');
    await pg.locator('#kinded-comments-settings').waitFor();
    assert.equal(await pg.locator('#kinded-comments-settings input[type=checkbox]').count(), 4);
    assert.equal(await pg.locator('[data-key="markSettings.pulse"]').count(), 0);
    okp('settings: 4 switches, no page sharing in the comments-only release');
    await pg.locator('[data-key="viewSettings.kindedOnly"]').uncheck(); await wait(300);
    const pg2 = await c.newPage(); await pg2.goto(origin + '/thread'); await wait(1500);
    assert.equal(await pg2.locator('kinded-view-bar').count(), 0); assert.equal((await visible(pg2)).length, 8);
    okp('turning Kinded-only off shows everyone everywhere');

    console.log(`VIEW SMOKE PASS: ${pass} checks`);
  } catch (e) { console.error('VIEW SMOKE FAIL', e); process.exitCode = 1; }
  finally { await c?.close().catch(() => {}); site?.close(); api?.close(); fs.rmSync(profile, { recursive: true, force: true }); }
})();
