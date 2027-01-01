'use strict';
// Live check (visits the Chrome Web Store only, throwaway profile, no accounts):
// installs 5 popular extensions next to Kinded in the pinned stable Chromium,
// checks each runs, disables/enables, asks for updates, then removes it.
// Also checks Kinded and uBlock Origin Lite both still block trackers together.
// Exercises the Windows confirmation dialog in this temporary test profile only.
const { chromium } = require('../node_modules/playwright');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), assert = require('assert/strict'), { spawn } = require('child_process');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const EXTS = [
  ['ddkjiahejlhfcafbddmgiahcphecmpfh', 'uBlock Origin Lite', 'ublock-origin-lite'],
  ['nngceckbapebfimnlniiiahkandclblb', 'Bitwarden', 'bitwarden-password-manager'],
  ['kbfnbcaeplbcioakkpcpgfkobkghlhen', 'Grammarly', 'grammarly-ai-writing-and-grammar'],
  ['eimadpbcbfnmbkopoojfekhnkhdbieeh', 'Dark Reader', 'dark-reader'],
  ['aapbdbdomjkkjkaonfhkkikfgjllcleb', 'Google Translate', 'google-translate'],
];
const KINDED_ID = 'fnkkcmafkmadcdhcegkkholklnccigof';
const TRACKER = 'https://www.google-analytics.com/analytics.js';
const rows = [];
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-ext-compat-'));
  const ext = path.resolve(__dirname,'dist','Kinded-'+require('./kinded-core/manifest.json').version,'app','kinded-core');
  assert(fs.existsSync(ext),'Build the package before testing');
  const child = spawn(require('./stable-path.cjs'), ['--user-data-dir=' + dir, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--load-extension=' + ext,  'about:blank'], { stdio: 'ignore' });
  const srv = http.createServer((_, r) => { r.setHeader('content-type', 'text/html'); r.end('<title>t</title>'); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const local = `http://127.0.0.1:${srv.address().port}/`;
  let c;
  try {
    const portfile = path.join(dir, 'DevToolsActivePort');
    for (let i = 0; i < 900 && !fs.existsSync(portfile); i++) await wait(100);
    c = await chromium.connectOverCDP('http://127.0.0.1:' + fs.readFileSync(portfile, 'utf8').split(/\r?\n/)[0]);
    const ctx = c.contexts()[0];
    const p = ctx.pages()[0];
    const mgr = await ctx.newPage(); await mgr.goto('chrome://extensions/'); await mgr.waitForTimeout(800);
    const info = (id) => mgr.evaluate((id) => new Promise(r => chrome.management.get(id, (x) => r(chrome.runtime.lastError ? null : { enabled: x.enabled, version: x.version, name: x.name }))), id);
    const setEnabled = (id, on) => mgr.evaluate(([id, on]) => new Promise(r => chrome.management.setEnabled(id, on, () => r(!chrome.runtime.lastError))), [id, on]);
    const k = await info(KINDED_ID); assert(k && k.enabled, 'Kinded not loaded with its permanent ID'); console.log('Kinded loaded', k.version);
    const blocked = async () => {
      const t = await ctx.newPage();
      try {
        await t.goto('https://example.org/',{waitUntil:'domcontentloaded'});
        const url = TRACKER+'?kindedtest='+Date.now();
        let failure = '';
        t.on('requestfailed',r=>{if(r.url()===url)failure=r.failure().errorText});
        // Test a real third-party script request without executing the script.
        const result = await t.evaluate(src=>new Promise(resolve=>{
          const link=document.createElement('link');link.rel='preload';link.as='script';
          link.onload=()=>resolve('loaded');link.onerror=()=>resolve('error');
          link.href=src;document.head.append(link);setTimeout(()=>resolve('timeout'),12000);
        }),url);
        await wait(300);
        console.log('Tracker preload',result,failure);
        assert(result==='loaded' || failure.includes('ERR_BLOCKED_BY_CLIENT'),'Tracker probe inconclusive');
        return result==='error' && failure.includes('ERR_BLOCKED_BY_CLIENT');
      } finally { await t.close(); }
    };
    const installed = [];
    for (const [id, name, slug] of EXTS) {
      const row = { name, install: false, runs: false, toggle: false, update: false, remove: null, kindedOk: false, note: '' };
      rows.push(row);
      try {
        await p.goto(`https://chromewebstore.google.com/detail/${slug}/${id}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const b = p.getByRole('button', { name: /Add to Chrome/i }).first();
        await b.waitFor({ timeout: 20000 });
        for (let i = 0; i < 20 && !(await b.isEnabled()); i++) await wait(500);
        // The manager tab and the first-run journey can both take focus.
        await p.bringToFront();
        await p.waitForFunction(()=>document.visibilityState==='visible' && document.hasFocus(),null,{timeout:15000});
        let cancelled = false;
        const observe = msg => { if (/User cancelled install/i.test(msg.text())) cancelled = true; };
        p.on('console',observe);
        let x;
        try {
          await b.click();
          require('node:child_process').execFileSync('pwsh',['-NoProfile','-File',path.join(__dirname,'webstore-dialog-test.ps1'),String(child.pid),dir,name],{cwd:__dirname,timeout:18000});
          for (let i = 0; i < 180 && !(x && x.enabled); i++) {
            await wait(500); x = await info(id);
            if (cancelled && !x) throw Error('Chromium reported a cancelled install before registration');
          }
        } finally { p.off('console',observe); }
        assert(x && x.enabled, 'not installed');
        row.install = true; row.version = x.version;
        await wait(1500);
        for (const pg of ctx.pages()) if (pg !== p && pg !== mgr && !pg.url().startsWith('chrome')) await pg.close().catch(() => {});
        const t = await ctx.newPage(); await t.goto(local); await t.waitForTimeout(800); await t.close();
        row.runs = !!(await info(id)).enabled;
        row.toggle = (await setEnabled(id, false)) && !(await info(id)).enabled && (await setEnabled(id, true)) && (await info(id)).enabled;
        row.update = await mgr.evaluate(() => new Promise(r => chrome.developerPrivate.autoUpdate(() => r(!chrome.runtime.lastError))));
        row.kindedOk = !!(await info(KINDED_ID)).enabled;
        installed.push(id);
      } catch (e) { row.note = e.message.split('\n')[0]; }
      console.log(JSON.stringify(row));
    }
    // Coexistence: Kinded + uBlock Origin Lite both block, and each still blocks alone.
    const ubo = EXTS[0][0];
    const co = { both: null, kindedAlone: null, uboAlone: null };
    if (installed.includes(ubo)) {
      co.both = await blocked();
      await setEnabled(ubo, false); co.kindedAlone = await blocked(); await setEnabled(ubo, true);
      await setEnabled(KINDED_ID, false); await wait(4000); co.uboAlone = await blocked();
      await setEnabled(ubo,false); co.neither = await blocked();
      await setEnabled(KINDED_ID, true); await setEnabled(ubo,true);
    }
    console.log('BLOCKING TOGETHER', JSON.stringify(co));
    for (const id of installed) {
      await mgr.bringToFront();
      const removal = mgr.evaluate((id) => new Promise(r => chrome.management.uninstall(id, { showConfirmDialog: true }, () => r(!chrome.runtime.lastError))), id);
      const name = EXTS.find(e=>e[0]===id)[1];
      await wait(700);
      if (await info(id)) require('node:child_process').execFileSync('pwsh',['-NoProfile','-File',path.join(__dirname,'webstore-dialog-test.ps1'),String(child.pid),dir,name,'-Remove'],{cwd:__dirname,timeout:18000});
      const ok = await Promise.race([removal,wait(8000).then(()=>false)]);
      rows.find(r => r.name === EXTS.find(e => e[0] === id)[1]).remove = ok && !(await info(id));
    }
    fs.writeFileSync(path.join(dir, '..', 'kinded-ext-compat-result.json'), JSON.stringify({ rows, co, kinded: k.version, date: new Date().toISOString() }, null, 1));
    for (const r of rows) console.log(`${r.install && r.runs && r.toggle && r.update && r.remove && r.kindedOk ? 'PASS' : 'FAIL'} ${r.name} ${r.version || ''} install:${r.install} runs:${r.runs} off/on:${r.toggle} update-check:${r.update} remove:${r.remove} kinded-still-on:${r.kindedOk} ${r.note}`);
    assert(rows.every(r => r.install && r.runs && r.toggle && r.update && r.remove && r.kindedOk), 'some extensions failed');
    console.log('STORE LIFECYCLE PASS',rows.length);
    assert(co.both && co.kindedAlone && co.uboAlone && co.neither===false, 'blocking coexistence failed');
    console.log('PASS Kinded + uBlock Origin Lite: both on, Kinded alone and uBlock alone each block the test tracker');
  } finally {
    srv.close();
    if (c) { const s = await c.newBrowserCDPSession().catch(() => null); if (s) await s.send('Browser.close').catch(() => {}); }
    if(child.exitCode===null) await new Promise(r => { child.on('exit', r); setTimeout(r, 8000); });
    try { child.kill(); } catch {}
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 12 }); }
    catch(e) { console.warn('Test profile cleanup failed',e.code,dir); process.exitCode=1; }
  }
})().catch(e => { console.error(e); process.exit(1); });
