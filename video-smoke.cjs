'use strict';
// Plays small local test videos in every common format in Kinded's pinned
// stable Chromium (the same build the installer ships). No websites visited.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), assert = require('assert/strict');
const { chromium } = require('../node_modules/playwright');
const dir = path.join(__dirname, 'video-fixture');
const cases = [
  ['h264-aac.mp4', 'video/mp4', 'H.264 + AAC (most news sites, X/Twitter)', true],
  ['vp9-opus.webm', 'video/webm', 'VP9 + Opus (YouTube)', true],
  ['av1-opus.webm', 'video/webm', 'AV1 + Opus (newer YouTube/Netflix-style)', true],
  ['vp8-vorbis.webm', 'video/webm', 'VP8 + Vorbis (older web video)', true],
  ['mp3.mp3', 'audio/mpeg', 'MP3 audio (podcasts)', true],
  ['hevc-aac.mp4', 'video/mp4', 'HEVC/H.265 (some phones/Apple; optional)', false],
];
(async () => {
  const srv = http.createServer((req, res) => {
    const f = path.join(dir, path.basename(decodeURIComponent(req.url.split('?')[0])));
    if (req.url === '/') { res.setHeader('content-type', 'text/html'); return res.end('<title>video</title>'); }
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
    const c = cases.find(x => x[0] === path.basename(f)); res.setHeader('content-type', c ? c[1] : 'application/octet-stream'); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'kinded-video-'));
  const ctx = await chromium.launchPersistentContext(prof, { executablePath: require('./stable-path.cjs'), headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await ctx.newPage(); await page.goto(base);
  const types = await page.evaluate(() => ({ h264: MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'), vp9: MediaSource.isTypeSupported('video/webm; codecs="vp9, opus"'), av1: MediaSource.isTypeSupported('video/mp4; codecs="av01.0.05M.08"'), hevc: MediaSource.isTypeSupported('video/mp4; codecs="hvc1.1.6.L93.B0"') }));
  console.log('Streaming support (used by YouTube and players):', JSON.stringify(types));
  assert(types.h264 && types.vp9 && types.av1, 'streaming formats missing');
  let pass = 0, fails = [];
  for (const [file, , label, required] of cases) {
    const r = await page.evaluate(async (src) => new Promise((resolve) => {
      const isAudio = src.endsWith('.mp3'); const el = document.createElement(isAudio ? 'audio' : 'video'); el.muted = true; el.src = src; document.body.append(el);
      const done = (ok, why) => { resolve({ ok, why, t: el.currentTime, w: el.videoWidth || 0, frames: el.getVideoPlaybackQuality ? el.getVideoPlaybackQuality().totalVideoFrames : 0 }); el.remove(); };
      el.onerror = () => done(false, 'error ' + (el.error && el.error.code));
      el.ontimeupdate = () => { if (el.currentTime > 0.5) done(true, 'played'); };
      setTimeout(() => done(false, 'timeout'), 8000);
      el.play().catch(e => done(false, e.name));
    }), base + file);
    const good = r.ok && (file.endsWith('.mp3') || (r.w === 160 && r.frames > 0));
    console.log(`${good ? 'PLAYS' : 'NO   '} ${label}: ${r.why}, ${r.t.toFixed(2)}s${r.w ? `, ${r.w}px, ${r.frames} frames` : ''}`);
    if (good) pass++; else if (required) fails.push(label);
  }
  await ctx.close(); srv.close(); fs.rmSync(prof, { recursive: true, force: true });
  assert.equal(fails.length, 0, 'Required formats failed: ' + fails.join('; '));
  console.log(`VIDEO SMOKE PASS: ${pass}/${cases.length} formats play (all required ones)`);
})().catch(e => { console.error(e); process.exit(1); });
