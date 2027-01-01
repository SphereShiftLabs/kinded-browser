// Kinded worlds (Nov 17, 2026). Three switchable 3D worlds built from ONE cast of real-feeling comments, so a theme
// switch morphs the same comments from one world into the next:
//   WORDS: you fly through harsh comments as jagged red text; each one melts into its kinder version, glowing gold.
//   FEED:  a curved wall of comment cards from every kind of site; cracked dark cards heal into warm ones.
//   EARTH: a night-side planet wrapped in red storms; each kind swap turns a storm into a light, then dawn sweeps around.
// Same story in all three: one comment heals first (one person), healing ripples out (everyone), and every world
// ends as a lit, kind Earth (a kinded world). three.js r170 (WebGPU, falls back to WebGL2 by itself).
// Reads window.__kindedP (story 0..1) and window.__kindedTravel (distance travelled) set by the journey script.
(async () => {
  const canvas = document.getElementById('world') || document.getElementById('ob-world');
  const T = window.THREE;
  if (!canvas) return;
  // Android WebView has its own lightweight native fallback.
  if (!T || window.KindedNative) { canvas.dataset.engine = 'none'; return; }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;
  const THEMES = ['words', 'feed', 'earth'];
  const saved = (() => { try { return localStorage.getItem('kindedTheme'); } catch { return null; } })();
  let theme = THEMES.includes(saved) ? saved : 'earth';
  const want = { words: 0, feed: 0, earth: 0 }; want[theme] = 1;
  const have = { ...want };

  // ---------- the cast ----------
  const PAIRS = [['shut up', 'let\'s pause'], ['you\'re an idiot', 'I disagree'], ['nobody asked', 'thanks for sharing'], ['what a loser', 'we see it differently'],
    ['trash take', 'fair point, but no'], ['you suck at this', 'this needs work'], ['so stupid', 'not quite right'], ['get lost', 'take care'],
    ['learn to read', 'let me explain'], ['dumb question', 'good question'], ['who cares', 'tell me more'], ['worst take ever', 'interesting view'],
    ['pathetic', 'hard to watch'], ['clown', 'friend'], ['cope harder', 'that\'s fair'], ['are you dense?', 'did I explain that well?'],
    ['go touch grass', 'take a break'], ['nobody likes you', 'I\'m not with you here'], ['delete this', 'please rethink this'], ['you\'re a joke', 'I don\'t agree'],
    ['zero brain cells', 'missing some facts'], ['cry about it', 'that\'s okay'], ['embarrassing', 'not your best'], ['L + ratio', 'respectfully, no']];
  const SITES = ['thread', 'replies', 'video', 'forum', 'news', 'chat', 'review', 'stream'];
  const N = small ? 48 : 72;

  // ---------- textures drawn on this device ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const fit = (g, text, max, size, font) => { let s = size; do { g.font = font.replace('#', s); s -= 2; } while (g.measureText(text).width > max && s > 14); };
  const wordHarsh = PAIRS.map(([h]) => tex(512, 96, (g, w, H) => {
    fit(g, h, 480, 60, 'italic 700 #px Georgia, serif'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(120,10,10,.55)'; g.fillText(h, w / 2 - 3, H / 2 + 2); g.fillText(h, w / 2 + 4, H / 2 - 2);
    g.shadowColor = 'rgba(255,60,40,.8)'; g.shadowBlur = 14; g.fillStyle = '#ff6a58'; g.fillText(h, w / 2, H / 2);
    g.globalCompositeOperation = 'destination-out'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .2, H * .3); g.lineTo(w * .45, H * .6); g.lineTo(w * .62, H * .35); g.lineTo(w * .85, H * .7); g.stroke();
  }));
  const wordKind = PAIRS.map(([, k]) => tex(512, 96, (g, w, H) => {
    fit(g, k, 480, 56, 'italic 400 #px Georgia, serif'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,200,110,.95)'; g.shadowBlur = 22; g.fillStyle = '#ffe3a8'; g.fillText(k, w / 2, H / 2); g.shadowBlur = 6; g.fillText(k, w / 2, H / 2);
  }));
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const wrap = (g, text, x, y, max, lh) => { const words = text.split(' '); let line = ''; for (const wd of words) { const t2 = line ? line + ' ' + wd : wd; if (g.measureText(t2).width > max && line) { g.fillText(line, x, y); line = wd; y += lh; } else line = t2; } g.fillText(line, x, y); };
  const card = (text, i, kind) => tex(448, 200, (g, w, h) => {
    round(g, 6, 6, w - 12, h - 12, 22);
    g.fillStyle = kind ? 'rgba(255,248,234,.96)' : 'rgba(16,20,28,.94)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = kind ? '#f0c27a' : '#6b2a2a'; g.stroke();
    g.fillStyle = kind ? '#f3d9b0' : '#2c3340'; g.beginPath(); g.arc(44, 46, 18, 0, 7); g.fill();
    g.font = '600 20px system-ui, sans-serif'; g.fillStyle = kind ? '#8a6a44' : '#7d8796'; g.fillText(SITES[i % SITES.length] + ' · ' + (2 + (i * 7) % 50) + 'm', 74, 53);
    g.font = (kind ? 'italic 400 ' : 'italic 700 ') + '34px Georgia, serif'; g.fillStyle = kind ? '#3b2a16' : '#ff7d6b';
    wrap(g, '“' + text + '”', 30, 112, w - 60, 40);
    if (!kind) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .55, 8); g.lineTo(w * .5, h * .35); g.lineTo(w * .62, h * .55); g.lineTo(w * .56, h - 8); g.stroke(); }
    else { g.shadowColor = 'rgba(255,200,110,.9)'; g.shadowBlur = 24; round(g, 6, 6, w - 12, h - 12, 22); g.strokeStyle = 'rgba(255,210,140,.8)'; g.stroke(); }
  });
  const cardHarsh = PAIRS.map(([h], i) => card(h, i, false)), cardKind = PAIRS.map(([, k], i) => card(k, i, true));
  const storm = tex(128, 128, (g) => { for (let k = 0; k < 7; k++) { const x = 40 + Math.random() * 48, y = 44 + Math.random() * 40, r = 22 + Math.random() * 20, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(170,30,40,.55)'); gr.addColorStop(1, 'rgba(60,10,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const light = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(.25, 'rgba(255,214,140,.85)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

  // ---------- a planet, painted on this device ----------
  const R = 2.2;
  const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
  const r1 = rnd(7), grid = Array.from({ length: 33 * 17 }, () => r1());
  const noise = (x, y) => { const gx = Math.floor(x), gy = Math.floor(y), fx = x - gx, fy = y - gy, at = (a, b) => grid[((b % 17) + 17) % 17 * 33 + ((a % 32) + 32) % 32], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (at(gx, gy) * (1 - sx) + at(gx + 1, gy) * sx) * (1 - sy) + (at(gx, gy + 1) * (1 - sx) + at(gx + 1, gy + 1) * sx) * sy; };
  const land = (u, v) => noise(u * 8, v * 8) * .6 + noise(u * 16, v * 16) * .28 + noise(u * 32, v * 32) * .12;
  const W = 512, H = 256, dayC = document.createElement('canvas'), nightC = document.createElement('canvas'); dayC.width = nightC.width = W; dayC.height = nightC.height = H;
  { const dg = dayC.getContext('2d'), ng = nightC.getContext('2d'), di = dg.createImageData(W, H), ni = ng.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = land(x / W * 4, y / H * 2), lat = Math.abs(y / H - .5) * 2, o = (y * W + x) * 4, isLand = v > .53 - lat * .04;
      const ice = lat > .86;
      const c = ice ? [235, 240, 245] : isLand ? [70 + v * 90, 120 + v * 60, 60 + v * 20] : [20, 55 + v * 40, 110 + v * 60];
      di.data.set([...c, 255], o);
      const city = isLand && !ice && r1() > .93 ? 200 + r1() * 55 : 0;
      ni.data.set([city, city * .8, city * .45, 255], o);
    }
    dg.putImageData(di, 0, 0); ng.putImageData(ni, 0, 0); }
  const dayMap = new T.CanvasTexture(dayC), nightMap = new T.CanvasTexture(nightC); dayMap.colorSpace = nightMap.colorSpace = T.SRGBColorSpace;

  // ---------- scene ----------
  let renderer;
  try {
    renderer = new T.WebGPURenderer({ canvas, antialias: true, alpha: true });
    await renderer.init();
  } catch { canvas.dataset.engine = 'none'; return; }
  canvas.dataset.engine = renderer.backend?.isWebGPUBackend ? 'webgpu' : 'webgl2';
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 2));
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(55, 1, 0.1, 200);
  scene.add(new T.AmbientLight(0xffffff, 0.08));
  const sun = new T.DirectionalLight(0xfff1d6, 0); scene.add(sun);
  const earth = new T.Group(); scene.add(earth);
  const globeMat = new T.MeshStandardMaterial({ map: dayMap, emissiveMap: nightMap, emissive: new T.Color(0xffd9a0), emissiveIntensity: 0, roughness: 0.86, metalness: 0, transparent: true, opacity: 0 });
  const globe = new T.Mesh(new T.SphereGeometry(R, small ? 80 : 128, small ? 40 : 72), globeMat); earth.add(globe);
  // Real NASA global mosaics, not invented continents. Keep the procedural textures if offline.
  const imagery = new T.TextureLoader();
  const earthTexture = (name, key, apply) => {
    canvas.dataset[key] = 'loading';
    imagery.load(chrome.runtime.getURL(name), (map) => {
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = Math.min(8, renderer.capabilities?.getMaxAnisotropy?.() || 4);
      apply(map); globeMat.needsUpdate = true;
      canvas.dataset[key] = 'loaded';
    }, undefined, () => {
      // Keep the procedural globe if a file is unavailable or blocked.
      canvas.dataset[key] = 'fallback';
    });
  };
  earthTexture('earth-blue-marble.png', 'earthDay', (map) => { globeMat.map = map; });
  earthTexture('earth-night-lights.png', 'earthNight', (map) => { globeMat.emissiveMap = map; });
  const airMat = new T.MeshBasicMaterial({ color: 0x8fc4ff, transparent: true, opacity: 0, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false });
  earth.add(new T.Mesh(new T.SphereGeometry(R * 1.045, 80, 40), airMat));

  // each comment: one anchor, six looks (word, card, storm — harsh and kind)
  const sprite = (map, w, h, add) => { const m = new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, blending: add ? T.AdditiveBlending : T.NormalBlending }); const s = new T.Sprite(m); s.scale.set(w, h, 1); s.visible = false; scene.add(s); return s; };
  const items = [];
  const rr = rnd(42);
  for (let i = 0; i < N; i++) {
    const k = i % PAIRS.length;
    // words: a long corridor of comments to fly through, leaving a clear lane down the middle
    const side = rr() < .5 ? -1 : 1, wx = side * (1.6 + rr() * 4.2), wy = (rr() * 2 - 1) * 3.2, wz = -2 - (i / N) * 58 - rr() * 2;
    // feed: a curved wall of cards
    const cols = small ? 8 : 12, row = Math.floor(i / cols), col = i % cols, ang = ((col + .5) / cols - .5) * 2.2, fy = (row - (N / cols - 1) / 2) * 1.35;
    // earth: evenly spread over the sphere (golden spiral)
    const t = (i + .5) / N, inc = Math.acos(1 - 2 * t), az = Math.PI * (1 + Math.sqrt(5)) * i;
    const ep = new T.Vector3(Math.sin(inc) * Math.cos(az), Math.cos(inc), Math.sin(inc) * Math.sin(az)).multiplyScalar(R * 1.03);
    items.push({ k, words: new T.Vector3(wx, wy, wz), feed: new T.Vector3(Math.sin(ang) * 15, fy, -Math.cos(ang) * 15), earthLocal: ep, pos: new T.Vector3(),
      looks: [sprite(wordHarsh[k], 2.7, .5), sprite(wordKind[k], 2.7, .5, true), sprite(cardHarsh[k], 2.3, 1.03), sprite(cardKind[k], 2.3, 1.03), sprite(storm, .75, .75), sprite(light, .3, .3, true)], heal: 0, rank: 0 });
  }
  // the hero: the first comment someone makes kinder. Placed where each world's camera will meet it.
  const hero = items[0];
  hero.words.set(2.3, 0.4, -16); hero.feed.set(Math.sin(.18) * 15, 0.2, -Math.cos(.18) * 15); hero.earthLocal.set(0, Math.sin(.45), Math.cos(.45)).normalize().multiplyScalar(R * 1.03);
  // healing ripples outward from the hero
  items.slice(1).map((it) => [it, it.earthLocal.distanceTo(hero.earthLocal) + rr() * .6]).sort((a, b) => a[1] - b[1]).forEach(([it], n) => { it.rank = (n + 1) / N; });

  // ---------- the story ----------
  const sm = (a, b, x) => { const t2 = Math.min(1, Math.max(0, (x - a) / (b - a))); return t2 * t2 * (3 - 2 * t2); };
  const bump = (a, b, c, d, x) => sm(a, b, x) * (1 - sm(c, d, x));
  const size = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const tmp = new T.Vector3(), camPos = new T.Vector3(), camAim = new T.Vector3(), heroWorld = new T.Vector3();
  const clock0 = performance.now();
  let shown = 0, travel = 0, finalW = 0;

  const frame = () => {
    if (document.hidden || canvas.closest('dialog:not([open])')) return;
    const t = still ? 30 : (performance.now() - clock0) / 1000;
    shown += ((window.__kindedP || 0) - shown) * (still ? 1 : 0.07);
    travel += ((window.__kindedTravel || 0) - travel) * (still ? 1 : 0.07);
    const p = shown;
    for (const th of THEMES) have[th] += (want[th] - have[th]) * (still ? 1 : 0.045);
    finalW = sm(0.8, 0.96, p); // every world ends as a kind Earth
    const w = { words: have.words * (1 - finalW), feed: have.feed * (1 - finalW), earth: have.earth * (1 - finalW) + finalW };
    const sum = w.words + w.feed + w.earth || 1;

    // the planet
    earth.rotation.y = travel * 0.32 + t * 0.015;
    earth.updateMatrixWorld();
    globeMat.opacity = Math.min(1, w.earth * 1.2); airMat.opacity = 0.075 * w.earth + 0.085 * w.earth * (1 - sm(0.7, 0.85, p));
    const dawn = sm(0.74, 0.95, p);
    sun.intensity = 1.75 * dawn; sun.position.set(Math.cos(Math.PI * (1 - dawn) * .9) * 10, 3, Math.sin(Math.PI * (1 - dawn) * .9) * -10 + 6);
    globeMat.emissiveIntensity = (0.25 + 0.9 * sm(0.5, 0.75, p)) * (1 - dawn * 0.7);
    earth.visible = w.earth > 0.01;

    // each comment
    heroWorld.copy(hero.earthLocal).applyMatrix4(earth.matrixWorld);
    for (const it of items) {
      it.heal = it === hero ? sm(0.15, 0.22, p) : sm(0.5 + it.rank * 0.22, 0.54 + it.rank * 0.22, p);
      tmp.copy(it.earthLocal).applyMatrix4(earth.matrixWorld);
      const drift = still ? 0 : Math.sin(t * .4 + it.k) * .08;
      it.pos.set(0, 0, 0).addScaledVector(it.words, w.words / sum).addScaledVector(it.feed, w.feed / sum).addScaledVector(tmp, w.earth / sum);
      it.pos.y += drift * (w.words + w.feed) / sum;
      const glow = it.heal * (1 - it.heal) * 4; // a little flare at the moment it heals
      const ops = [w.words * (1 - it.heal), w.words * it.heal, w.feed * (1 - it.heal), w.feed * it.heal, w.earth * (1 - it.heal) * (1 - dawn * .8), w.earth * it.heal];
      it.looks.forEach((s, n) => {
        const o = Math.min(1, ops[n]) * (n === 4 ? .9 : .95);
        s.visible = o > 0.01; if (!s.visible) return;
        s.position.copy(it.pos); s.material.opacity = o;
        if (n === 5) { const sc = .26 + glow * .4 + (it === hero ? .12 : 0); s.scale.set(sc, sc, 1); }
        if (n === 1 || n === 3) s.scale.x = (n === 1 ? 2.7 : 2.3) * (1 + glow * .12);
      });
    }

    // the camera, blended across worlds
    const one = bump(0.12, 0.18, 0.26, 0.32, p);
    const cw = { pos: new T.Vector3(-0.6, 0, 6 - travel * 5.2), aim: new T.Vector3(0, 0, -40 - travel * 5.2) };
    cw.pos.lerp(tmp.copy(hero.words).add(new T.Vector3(-2.6, -0.3, 5)), one * 0.85); cw.aim.lerp(hero.words, one);
    const cf = { pos: new T.Vector3(Math.sin(travel * .12) * 1.2, 0, 0), aim: new T.Vector3(Math.sin(travel * .12) * 6, 0, -15) };
    cf.pos.lerp(tmp.copy(hero.feed).multiplyScalar(.62), one * 0.8); cf.aim.lerp(hero.feed, one);
    const dist = 8.5 - 3.6 * one + 1.4 * sm(0.5, 0.7, p) - 1.2 * finalW;
    const ce = { pos: new T.Vector3(1.8, 1.2, dist), aim: new T.Vector3(0, 0, 0) };
    ce.pos.lerp(tmp.copy(heroWorld).normalize().multiplyScalar(dist).add(new T.Vector3(1.2, .4, 0)), one); ce.aim.lerp(heroWorld, one * .7);
    camPos.set(0, 0, 0).addScaledVector(cw.pos, w.words / sum).addScaledVector(cf.pos, w.feed / sum).addScaledVector(ce.pos, w.earth / sum);
    camAim.set(0, 0, 0).addScaledVector(cw.aim, w.words / sum).addScaledVector(cf.aim, w.feed / sum).addScaledVector(ce.aim, w.earth / sum);
    // the ending: the kind Earth rises from the bottom of the view like a planet at dawn, leaving the words clear above it
    camAim.y += 2.7 * finalW; camPos.y += 0.5 * finalW;
    if (!still) { camPos.x += Math.sin(t * .23) * .15; camPos.y += Math.cos(t * .19) * .1; }
    camera.position.copy(camPos); camera.lookAt(camAim);
    renderer.render(scene, camera);
  };
  let lastKey = '', stableFrames = 0;
  const fallback = () => { canvas.dataset.engine='none'; try{renderer.setAnimationLoop(null);renderer.dispose()}catch{} };
  renderer.setAnimationLoop(() => {
    if(document.hidden || !document.getElementById('welcome')?.open)return;
    const key=[window.__kindedP,window.__kindedTravel,theme,canvas.dataset.earthDay,canvas.dataset.earthNight,innerWidth,innerHeight].join('|');
    if(still && key===lastKey && stableFrames>4)return;
    stableFrames=key===lastKey?stableFrames+1:0;lastKey=key;
    try{frame()}catch{fallback()}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});

  addEventListener('pagehide',()=>{ renderer.setAnimationLoop(null); renderer.dispose(); },{once:true});

  // ---------- switching worlds ----------
  const setTheme = (name) => {
    if (!THEMES.includes(name)) return;
    theme = name; for (const th of THEMES) want[th] = th === name ? 1 : 0;
    try { localStorage.setItem('kindedTheme', name); } catch {}
    document.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === name));
  };
  setTheme(theme);
  document.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.theme)));
  addEventListener('keydown', (e) => {
    if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.target?.closest?.('input, textarea, select')) setTheme(THEMES[(THEMES.indexOf(theme) + 1) % 3]);
  });
  window.KindedWorld = { setTheme, get theme() { return theme; } };
})().catch(()=>{const c=document.getElementById('ob-world');if(c)c.dataset.engine='none';});
