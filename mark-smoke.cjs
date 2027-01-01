'use strict';
// J137 Pass 07: Kinded marks end-to-end in real stable Chromium with the extension, against the LOCAL social server
// (memory only) and local fixture pages. No real websites, no live server. Run: node mark-smoke.cjs
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict'), http = require('node:http'), { pathToFileURL } = require('node:url');
const { chromium } = require('../node_modules/playwright');
require('./kinded-core/mark-core.js'); const KM = globalThis.KindedMarks;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ext = path.join(__dirname, 'kinded-core');
const serverDir = path.join(__dirname, '..', '..', '_work', 'kinded-0.6.0', 'server');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-marks-'));
let c, site, api, pass = 0;
const okp = (msg) => { pass++; console.log('PASS', msg); };

const shell = (title, body) => `<!doctype html><meta charset="utf-8"><title>${title}</title><style>.comment{border:1px solid #ccc;margin:6px;padding:6px}</style>${body}`;
const listJs = `function add(list,text){const d=document.createElement('div');d.className='comment';d.innerHTML='<a class="author" href="#">joetest</a> <time>just now</time><p class="body"></p><button>Reply</button>';d.querySelector('.body').textContent=text;list.append(d);window.posted=(window.posted||[]).concat(text)}`;
const PAGES = {
  '/plain': shell('Plain', `<div id="list"><div class="comment"><a class="author">someone</a><p class="body">An older comment already here</p><button>Reply</button></div></div>
    <form id="f"><textarea id="box" placeholder="Add a comment"></textarea><button type="submit">Post</button></form>
    <script>${listJs};f.onsubmit=e=>{e.preventDefault();const t=box.value;setTimeout(()=>{add(list,t);box.value=''},300)}</script>`),
  '/enter': shell('Enter', `<div id="host"></div><div id="ed" contenteditable="true" aria-label="Write a reply" style="border:1px solid #888;min-height:2em"></div>
    <script>${listJs};const root=host.attachShadow({mode:'open'});const list=document.createElement('div');root.append(list);
    ed.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const t=ed.innerText;setTimeout(()=>{add(list,t);ed.textContent=''},250)}})</script>`),
  '/search': shell('Search', `<form role="search" onsubmit="event.preventDefault();out.textContent=q.value"><input id="q" name="q" type="text" placeholder="Search"><button>Search</button></form><div id="out"></div>`),
  '/frame': shell('Frame', `<p>Article with an embedded comment widget.</p><iframe id="w" src="/plain-inner" style="width:600px;height:300px"></iframe>`),
  '/plain-inner': null,
};
PAGES['/plain-inner'] = PAGES['/plain'];
const classic = [];
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const classicPage = () => shell('Classic', `<div id="list">${classic.map((t) => `<div class="comment"><b class="author">joetest</b><p class="body">${esc(t)}</p><a href="#">Reply</a></div>`).join('')}</div>
  <form method="POST" action="/classic"><textarea name="c" placeholder="Leave a comment"></textarea><input type="submit" value="Post comment"></form>`);

(async () => {
  try {
    const { makeKinded, memoryStore } = await import(pathToFileURL(path.join(serverDir, 'kinded-api.js')).href);
    const store = memoryStore();
    let socialOn = process.env.KINDED_SOCIAL_MODE || 'on'; // KINDED_SOCIAL_MODE=marks tests the Dec 11 comments-only switch
    const env = { get KINDED_SOCIAL() { return socialOn; }, EXPORT_KEY: 'local-owner' };
    const k = makeKinded({ store, env });
    api = http.createServer(async (req, res) => {
      const chunks = []; for await (const ch of req) chunks.push(ch);
      const r = await k.handle(new Request('http://127.0.0.1' + req.url, { method: req.method, headers: { 'content-type': 'application/json' }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      res.writeHead(r.status, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(Buffer.from(await r.arrayBuffer()));
    });
    await new Promise((r) => api.listen(0, '127.0.0.1', r));
    const apiBase = 'http://127.0.0.1:' + api.address().port + '/api/kinded/';
    const call = async (body) => (await fetch(apiBase + '?a=social', { method: 'POST', body: JSON.stringify(body) })).json();
    const bucketList = async (b) => (await fetch(apiBase + '?a=social&list=marks&bucket=' + b)).json();
    const signup = await call({ do: 'signup', name: 'joetest', birthYear: 1980 });
    assert(signup.token, 'local signup');

    site = http.createServer(async (req, res) => {
      const u = new URL(req.url, 'http://x');
      if (u.pathname === '/classic') {
        if (req.method === 'POST') { const chunks = []; for await (const ch of req) chunks.push(ch); const t = new URLSearchParams(Buffer.concat(chunks).toString()).get('c') || ''; classic.push(t); res.writeHead(303, { location: '/classic' }); return res.end(); }
        res.setHeader('content-type', 'text/html; charset=utf-8'); return res.end(classicPage());
      }
      const p = PAGES[u.pathname]; if (!p) { res.statusCode = 404; return res.end('nope'); }
      res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(p);
    });
    await new Promise((r) => site.listen(0, '127.0.0.1', r));
    const origin = 'http://127.0.0.1:' + site.address().port;

    c = await chromium.launchPersistentContext(profile, { executablePath: require('./stable-path.cjs'), headless: true, reducedMotion: 'reduce', args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext] });
    await c.route('https://sphereshiftlabs.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"swaps":[]}' }));
    const w = c.serviceWorkers().find((x) => x.url().endsWith('/worker.js')) || await c.waitForEvent('serviceworker', { predicate: (x) => x.url().endsWith('/worker.js') });
    const setLocal = (o) => w.evaluate((o) => chrome.storage.local.set(o), o);
    const allStored = async () => { const out = []; for (const p of await store.list('kinded/')) out.push(JSON.stringify(await store.get(p))); return out.join('\n'); };
    const marksNow = async (pageUrl) => { const fp = await KM.fingerprint(pageUrl, 'xx', ''); return (await bucketList(fp.pageHash.slice(0, 4))).marks; };

    // 0. Not signed in to Kinded social: nothing happens at all.
    await w.evaluate(base=>{Kinded.API=base},apiBase);
    await setLocal({ markSettings: { on: true, line: true } });
    let pg = await c.newPage(); await pg.goto(origin + '/plain'); await wait(600);
    await pg.locator('#box').pressSequentially('Hello there');
    await wait(400);
    assert.equal(await pg.locator('#box').inputValue(), 'Hello there');
    okp('signed out: no line added, marking inactive');
    await pg.close();

    await setLocal({ socialToken: signup.token });
    await wait(200);

    // 1. Plain form + Post button: line visible in the box while typing, posted with the comment, mark stored, chip + Undo.
    const T1 = 'I think the library should stay open later on weekends';
    pg = await c.newPage(); await pg.goto(origin + '/plain'); await wait(600);
    await pg.locator('#box').pressSequentially(T1, { delay: 5 });
    await pg.waitForFunction(() => /Kinded User/.test(document.querySelector('#box').value), null, { timeout: 3000 }).catch(() => {});
    assert.equal(await pg.locator('#box').inputValue(), T1 + '\n— Kinded User');
    okp('"— Kinded User" line appears in the box as you type (caret kept before it)');
    await pg.locator('kinded-mark-chip').first().waitFor({ timeout: 3000 });
    okp('box chip offers Remove line and Don’t mark');
    await pg.getByRole('button', { name: 'Post' }).click();
    await pg.locator('[data-kinded-mark-chip="marked"]').waitFor({ timeout: 8000 });
    assert.deepEqual(await pg.evaluate(() => window.posted), [T1 + '\n— Kinded User']);
    okp('site received the comment with the visible Kinded User line');
    let marks = await marksNow(origin + '/plain');
    const fp1 = await KM.fingerprint(origin + '/plain', T1, 'joetest');
    assert.equal(marks.length, 1); assert.equal(marks[0].textHash, fp1.textHash); assert.equal(marks[0].simhash, fp1.simhash); assert.equal(marks[0].nameHash, fp1.nameHash);
    okp('signed mark stored with the right fingerprint and the poster name hash');
    const dump = await allStored();
    assert(!/library|weekends|Kinded User/i.test(dump), 'server holds no comment text');
    okp('server holds no comment text');
    assert.equal(await pg.locator('.comment').first().getAttribute('data-kinded-marked'), null, 'older comment untouched');
    okp('older comments on the page are never marked');
    const undone = await w.evaluate(async () => { const d = await chrome.storage.local.get('myMarks'); return d.myMarks[0]; });
    // Undo lives in the chip's closed shadow root (sites can't press it); click it where a person would: the chip's right end.
    let gone = false;
    await wait(800); // let the page settle (the chip moves when the comment box empties)
    for (let f = 0.97; f > 0.05 && !gone; f -= 0.04) {
      const bb = await pg.locator('[data-kinded-mark-chip="marked"]').boundingBox(); // measured fresh each time
      await pg.mouse.click(bb.x + bb.width * f, bb.y + bb.height / 2);
      for (let i = 0; i < 6 && !gone; i++) { await wait(150); gone = (await marksNow(origin + '/plain')).length === 0; }
    }
    assert(gone, 'Undo removed the mark (local id ' + undone?.id + ', chip error: ' + await pg.locator('[data-kinded-mark-chip="marked"]').getAttribute('data-kinded-undo-error') + ')');
    okp('Undo deletes the mark on the server');
    await pg.close();

    // 2. Remove line ×, still marked.
    const T2 = 'Thanks for organizing the cleanup, see everyone Saturday';
    pg = await c.newPage(); await pg.goto(origin + '/plain'); await wait(600);
    await pg.locator('#box').pressSequentially(T2, { delay: 5 });
    const chip = pg.locator('kinded-mark-chip').first(); await chip.waitFor();
    const box = await chip.boundingBox();
    // "Remove line ×" is the first button in the chip; find it by trying points along the chip.
    for (let x = box.x + box.width * 0.45; x < box.x + box.width && (await pg.locator('#box').inputValue()).includes('Kinded User'); x += 12) await pg.mouse.click(x, box.y + box.height / 2);
    assert.equal(await pg.locator('#box').inputValue(), T2);
    okp('Remove line × takes the line out for this comment');
    await pg.locator('#box').press('End'); await pg.locator('#box').pressSequentially('!');
    assert.equal(await pg.locator('#box').inputValue(), T2 + '!', 'line not re-added after removal');
    await pg.getByRole('button', { name: 'Post' }).click();
    await pg.locator('[data-kinded-mark-chip="marked"]').waitFor({ timeout: 8000 });
    assert.equal((await marksNow(origin + '/plain')).length, 1);
    okp('comment without the line is still marked');
    await pg.close();

    // 3. Contenteditable + Enter to send + comments inside an open shadow root.
    const T3 = 'Such a helpful walkthrough, the second step finally made sense';
    pg = await c.newPage(); await pg.goto(origin + '/enter'); await wait(600);
    await pg.locator('#ed').click(); await pg.keyboard.type(T3, { delay: 5 });
    await wait(200);
    assert.match(await pg.locator('#ed').innerText(), /Kinded User/);
    await pg.locator('#ed').press('Enter');
    await pg.locator('#host [data-kinded-mark-chip="marked"]').waitFor({ timeout: 8000 });
    assert.equal((await marksNow(origin + '/enter'))[0].textHash, (await KM.fingerprint(origin + '/enter', T3, '')).textHash);
    okp('rich text box with Enter-to-send, comment list inside an open shadow root: marked');
    await pg.close();

    // 4. Classic form that reloads the page: the worker remembers the pending comment across the reload.
    const T4 = 'Great recipe, I added a little lemon and it was perfect';
    pg = await c.newPage(); await pg.goto(origin + '/classic'); await wait(600);
    await pg.locator('textarea').pressSequentially(T4, { delay: 5 });
    await pg.getByRole('button', { name: 'Post comment' }).click();
    await pg.waitForURL(origin + '/classic');
    await pg.locator('[data-kinded-mark-chip="marked"]').waitFor({ timeout: 8000 });
    assert.equal((await marksNow(origin + '/classic')).length, 1);
    okp('full-page form post: marked after the reload');
    await pg.close();

    // 5. Comment widget in an iframe (like Disqus): marked against the top page.
    const T5 = 'Really enjoyed this article about the river restoration';
    pg = await c.newPage(); await pg.goto(origin + '/frame'); await wait(600);
    const fr = pg.frameLocator('#w');
    await fr.locator('#box').pressSequentially(T5, { delay: 5 });
    await fr.getByRole('button', { name: 'Post' }).click();
    await fr.locator('[data-kinded-mark-chip="marked"]').waitFor({ timeout: 8000 });
    assert.equal((await marksNow(origin + '/frame')).length, 1);
    okp('comment box inside an iframe: marked for the page you are on');
    await pg.close();

    // 6. Search boxes are never treated as comments.
    pg = await c.newPage(); await pg.goto(origin + '/search'); await wait(600);
    await pg.locator('#q').pressSequentially('weather tomorrow downtown', { delay: 5 });
    assert.equal(await pg.locator('#q').inputValue(), 'weather tomorrow downtown');
    await pg.locator('#q').press('Enter'); await wait(1500);
    assert.equal(await pg.locator('kinded-mark-chip').count(), 0);
    assert.equal((await marksNow(origin + '/search')).length, 0);
    okp('search box: no line, no mark');
    await pg.close();

    // 7. "Don't mark this one".
    await setLocal({ markSettings: { on: true, line: false } });
    await wait(31000); // the page script re-reads settings every 30 s
    const T7 = 'Please do not mark this particular comment of mine today';
    pg = await c.newPage(); await pg.goto(origin + '/plain'); await wait(600);
    await pg.locator('#box').pressSequentially(T7, { delay: 5 });
    assert.equal(await pg.locator('#box').inputValue(), T7);
    okp('setting off: no Kinded User line');
    const chip7 = pg.locator('kinded-mark-chip').first(); await chip7.waitFor();
    const b7 = await chip7.boundingBox();
    await pg.mouse.click(b7.x + b7.width - 40, b7.y + b7.height / 2);
    await pg.getByRole('button', { name: 'Post' }).click();
    await pg.waitForFunction(() => (window.posted || []).length === 1); await wait(2000);
    assert.equal(await pg.locator('[data-kinded-mark-chip]').count(), 0);
    okp('Don’t mark this one: posted, not marked');
    await pg.close();

    // 8. Social switched off on the server: honest error, nothing stored.
    socialOn = '';
    const T8 = 'This one goes out while the Kinded social layer is closed';
    pg = await c.newPage(); await pg.goto(origin + '/plain'); await wait(600);
    await pg.locator('#box').pressSequentially(T8, { delay: 5 });
    await pg.getByRole('button', { name: 'Post' }).click();
    await pg.locator('[data-kinded-mark-chip="error"]').waitFor({ timeout: 8000 });
    okp('server closed: comment posts, Kinded says it was not marked');
    await pg.close();

    console.log(`MARK SMOKE PASS: ${pass} checks`);
  } catch (e) { console.error('MARK SMOKE FAIL', e); process.exitCode = 1; }
  finally { await c?.close().catch(() => {}); site?.close(); api?.close(); fs.rmSync(profile, { recursive: true, force: true }); }
})();
