'use strict';
// Installs the built package into a throwaway folder, checks files, registry,
// shortcuts, opens a link with the exact command Windows would use, reinstalls
// (upgrade), uninstalls via the "Installed apps" command, and checks nothing is left.
// Default: registry writes go to a sandbox key. --real-hkcu also does one round
// trip in the real per-user registry (temp folders), proving it leaves no trace.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), assert = require('assert/strict');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('../node_modules/playwright');
const manifest = require('./kinded-core/manifest.json');
const pkg = process.env.KINDED_TEST_PACKAGE || path.join(__dirname, 'dist', 'Kinded-' + manifest.version);
const EXPECTED_ID = 'fnkkcmafkmadcdhcegkkholklnccigof';
const realHkcu = process.argv.includes('--real-hkcu');
let n = 0; const ok = (m) => { n++; console.log('PASS ' + m); };
const ps = (script) => execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], { encoding: 'utf8' }).trim();
const q = (s) => "'" + s.replace(/'/g, "''") + "'";
const splitCmd = (cmd) => (cmd.match(/(?:"[^"]*"|[^\s"])+/g) || []).map(t => t.replace(/"/g, ''));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const regDump = (base) => JSON.parse(ps(`$o=[ordered]@{};foreach($k in 'Clients\\StartMenuInternet\\Kinded','Classes\\KindedHTML','Microsoft\\Windows\\CurrentVersion\\Uninstall\\Kinded'){$p=Join-Path ${q(base)} $k;$o[$k]=[bool](Test-Path -LiteralPath $p)};$ra=Get-ItemProperty -LiteralPath (Join-Path ${q(base)} 'RegisteredApplications') -Name Kinded -ErrorAction SilentlyContinue;$o['RegisteredApplications.Kinded']=if($ra){$ra.Kinded}else{$null};$o|ConvertTo-Json -Compress`));
const regVal = (base, rel, name) => ps(`$p=Join-Path ${q(base)} ${q(rel)};${name === '(default)' ? '(Get-Item -LiteralPath $p).GetValue(\'\')' : `(Get-ItemProperty -LiteralPath $p).${name}`}`);

async function openLikeWindows(base, url) {
  const cmd = regVal(base, 'Classes\\KindedHTML\\shell\\open\\command', '(default)');
  assert.match(cmd, /--single-argument %1$/);
  const parts = splitCmd(cmd.replace('%1', url));
  const port = 9300 + Math.floor(Math.random() * 500);
  parts.splice(parts.indexOf('--single-argument'), 0, `--remote-debugging-port=${port}`, '--no-first-run', '--headless=new');
  const proc = spawn(parts[0], parts.slice(1), { stdio: 'ignore' });
  let browser;
  for (let i = 0; i < 60 && !browser; i++) { try { browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await new Promise(r => setTimeout(r, 500)); } }
  assert(browser, 'installed Kinded did not start');
  const ctx = browser.contexts()[0];
  let page; for (let i = 0; i < 40 && !page; i++) { page = ctx.pages().find(p => p.url() === url); if (!page) await new Promise(r => setTimeout(r, 250)); }
  assert(page, 'link did not open in installed Kinded');
  await page.waitForLoadState('load');
  assert.equal(await page.title(), 'Kinded install test');
  let sw; for (let i = 0; i < 40 && !sw; i++) { sw = ctx.serviceWorkers().find(w => w.url().endsWith('/worker.js')); if (!sw) await new Promise(r => setTimeout(r, 250)); }
  assert(sw, 'Kinded core did not load in installed browser');
  const id = new URL(sw.url()).host;
  const s = await browser.newBrowserCDPSession(); await s.send('Browser.close').catch(() => {});
  await new Promise(r => { proc.on('exit', r); setTimeout(r, 10000); });
  return id;
}

async function roundTrip(label, base) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-install-'));
  const root = path.join(tmp, 'Programs', 'Kinded'), profile = path.join(tmp, 'Profile'), sm = path.join(tmp, 'StartMenu'), dt = path.join(tmp, 'Desktop');
  const before = regDump(base);
  const install = () => ps(`& ${q(path.join(pkg, 'install.ps1'))} -InstallRoot ${q(root)} -ProfileRoot ${q(profile)} -RegistryBase ${q(base)} -StartMenuDir ${q(sm)} -DesktopDir ${q(dt)} -Quiet`);
  install();
  try {
  const files = walk(path.join(root, 'app'));
  assert(fs.existsSync(path.join(root, 'app', 'Kinded.exe')) && fs.existsSync(path.join(root, 'app', 'Chrome-bin', 'chrome.exe')) && fs.existsSync(path.join(root, 'app', 'kinded-core', 'manifest.json')) && !fs.existsSync(path.join(root, 'app', 'extension')) && fs.existsSync(path.join(root, 'uninstall.ps1')));
  assert(!files.some(f => /\.bak|debug\.log$/.test(f)) && !files.some(f => f.includes(path.sep + '_metadata' + path.sep)), 'backups or caches were installed');
  ok(`${label}: app installed (${files.length} files), no backups/caches copied`);
  const reg = regDump(base);
  assert.deepEqual(Object.values(reg).slice(0, 3), [true, true, true]);
  assert.equal(reg['RegisteredApplications.Kinded'], 'Software\\Clients\\StartMenuInternet\\Kinded\\Capabilities');
  assert.equal(regVal(base, 'Clients\\StartMenuInternet\\Kinded\\Capabilities\\URLAssociations', 'https'), 'KindedHTML');
  assert.equal(regVal(base, 'Clients\\StartMenuInternet\\Kinded\\Capabilities\\FileAssociations', "'.html'"), 'KindedHTML');
  assert.equal(regVal(base, 'Microsoft\\Windows\\CurrentVersion\\Uninstall\\Kinded', 'DisplayVersion'), manifest.version);
  ok(`${label}: listed in Default apps (http, https, .html) and Installed apps (v${manifest.version})`);
  for (const d of [sm, dt]) {
    const t = ps(`$s=(New-Object -ComObject WScript.Shell).CreateShortcut(${q(path.join(d, 'Kinded.lnk'))});$s.TargetPath+'|'+$s.Arguments`);
    assert.equal(t, path.join(root, 'app', 'Kinded.exe') + '|');
  }
  ok(`${label}: Start menu and desktop shortcuts point directly at Kinded.exe with no extension flags`);
  const srv = http.createServer((_, r) => { r.setHeader('content-type', 'text/html'); r.end('<title>Kinded install test</title><p>hello'); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const id = await openLikeWindows(base, `http://127.0.0.1:${srv.address().port}/hello`);
  srv.close();
  assert.equal(id, EXPECTED_ID);
  ok(`${label}: a link opened with Windows' registered command loads in Kinded, add-on ID is the permanent one`);
  fs.writeFileSync(path.join(profile, 'keep-me.txt'), 'profile data');
  install();
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'install-record.json'), 'utf8').replace(/^﻿/, '')).version, manifest.version);
  assert(fs.existsSync(path.join(profile, 'keep-me.txt')));
  ok(`${label}: reinstall over the top works and keeps the profile`);
  const un = regVal(base, 'Microsoft\\Windows\\CurrentVersion\\Uninstall\\Kinded', 'UninstallString');
  const parts = splitCmd(un); execFileSync(parts[0], [...parts.slice(1), '-Quiet'], { encoding: 'utf8' });
  assert(!fs.existsSync(root), 'install folder left behind');
  assert(!fs.existsSync(path.join(sm, 'Kinded.lnk')) && !fs.existsSync(path.join(dt, 'Kinded.lnk')), 'shortcut left behind');
  assert.deepEqual(regDump(base), before, 'registry not restored');
  assert(fs.existsSync(path.join(profile, 'keep-me.txt')), 'profile should be kept');
  ok(`${label}: uninstall from Installed apps removes app, shortcuts and registry entries; keeps the profile`);
  } finally {
    if (fs.existsSync(path.join(root, 'install-record.json'))) { try { ps(`& ${q(path.join(root, 'uninstall.ps1'))} -Quiet`); } catch (e) { console.error('cleanup uninstall failed', e.message); } }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

(async () => {
  assert(fs.existsSync(path.join(pkg, 'install.ps1')), 'Build the package first: installer/build-package.ps1');
  const sums = fs.readFileSync(path.join(pkg, 'SHA256SUMS.txt'), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
  const crypto = require('crypto');
  for (const line of sums) { const [h, rel] = [line.slice(0, 64), line.slice(66)]; assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(pkg, rel))).digest('hex'), h, rel); }
  ok(`package checksums match (${sums.length} files)`);
  const sandbox = 'HKCU:\\Software\\KindedInstallTest\\' + Date.now();
  try { await roundTrip('sandbox registry', sandbox); } finally { ps("Remove-Item -LiteralPath "+q(sandbox)+" -Recurse -Force -ErrorAction SilentlyContinue"); }
  if (realHkcu) {
    const pre = regDump('HKCU:\\Software');
    assert.deepEqual(Object.values(pre), [false, false, false, null], 'Kinded already registered for this user; not touching it');
    await roundTrip('real per-user registry', 'HKCU:\\Software');
  }
  console.log(`INSTALL SMOKE PASS: ${n} checks`);
})().catch(e => { console.error(e); process.exit(1); });
