'use strict';
// A brand-new Kinded profile must open on Kinded's own page, never Chromium's
// "Sign in to Chromium" intro screen (chrome://intro). Normal launch, no --no-first-run.
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert/strict'), { spawn, execSync } = require('child_process');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-firstrun-'));
  const ext = path.join(__dirname, 'kinded-core');
  const ch = spawn(require('./stable-path.cjs'), ['--user-data-dir=' + prof, '--load-extension=' + ext, '--remote-debugging-port=0', '--no-default-browser-check'], { stdio: 'ignore' });
  try {
    const pf = path.join(prof, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(pf); i++) await wait(100);
    await wait(5000);
    const port = fs.readFileSync(pf, 'utf8').split(/\r?\n/)[0];
    const pages = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(t => t.type === 'page').map(t => t.url);
    console.log('first window shows:', pages.join(' | '));
    assert(!pages.some(u => u.startsWith('chrome://intro')), 'Chromium sign-in intro shown');
    assert(pages.some(u => /^chrome(-extension)?:\/\/(newtab|[a-p]{32})/.test(u)), 'Kinded page not shown');
    console.log('FIRST RUN SMOKE PASS: opens on Kinded, no "Sign in to Chromium" screen');
  } finally {
    try { execSync(`taskkill /F /T /PID ${ch.pid}`, { stdio: 'ignore' }); } catch {}
    await wait(1500); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 });
  }
})().catch(e => { console.error(e.message); process.exit(1); });
