// Kinded Browser first run (Nov 17, 2026): a short journey, travelled the same way as sphereshiftlabs.com/kinded/.
// Scroll UP (or ↑, Space, swipe down, the → button) to move forward. Each step flies toward you from the distance.
// It fills in the same #age and #welcome-name fields the browser already uses, then submits #welcome-form.
(() => {
  const dlg = document.getElementById('welcome');
  if (!dlg) return;
  const $ = (s) => dlg.querySelector(s), $$ = (s) => [...dlg.querySelectorAll(s)];
  const steps = $$('.ob-step'), last = steps.length - 1, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AGE_STEP = steps.findIndex((s) => s.dataset.step === 'age');
  const NAME_STEP = steps.findIndex((s) => s.dataset.step === 'name');
  // The two new Kinded / Maxintelligent stages remain part of the existing 3D sky journey.
  const progress = {hello:0,words:0.15,people:0.33,platform:0.49,maxintelligent:0.63,age:0.70,name:0.75,quiet:0.84,go:1};
  const STORY = steps.map(s=>progress[s.dataset.step] ?? 0.75);
  let pos = 0, target = 0, idle = null, dir = 0, announced = -1;
  const ageChosen = () => !!$('#age').value;
  const limit = () => (ageChosen() ? last : AGE_STEP);
  const clamp = (v) => Math.max(0, Math.min(limit(), v));
  const nudgeAge = () => { if (!ageChosen() && target >= AGE_STEP) $('.ob-age').classList.add('ask'); };
  const go = (v) => { dir = Math.sign(v - target) || dir; target = clamp(v); nudgeAge(); clearTimeout(idle); idle = setTimeout(() => { target = clamp(dir > 0 ? Math.ceil(target - 0.12) : Math.floor(target + 0.12)); }, 220); };
  const step = (n) => { target = clamp(Math.round(target) + n); nudgeAge(); };
  const typing = (e) => e.target?.closest?.('input, select, textarea');

  dlg.addEventListener('wheel', (e) => { if (!dlg.open) return; e.preventDefault(); const px = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY; go(target - px / 900); }, { passive: false });
  let ty = null;
  dlg.addEventListener('touchstart', (e) => { if (!typing(e)) ty = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchmove', (e) => { if (ty === null) return; const y = e.touches[0].clientY; go(target + (y - ty) / innerHeight * 1.6); ty = y; }, { passive: true });
  dlg.addEventListener('touchend', () => { ty = null; });
  addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (typing(e) && e.key !== 'Enter') return;
    if (e.key === ' ' && e.target?.closest?.('button, a')) return;
    if (['ArrowUp', 'PageUp', ' '].includes(e.key) || (e.key === 'Enter' && typing(e))) { e.preventDefault(); step(1); }
    else if (['ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'End') { e.preventDefault(); target = clamp(last); nudgeAge(); }
    else if (e.key === 'Home') { e.preventDefault(); target = 0; }
  });
  $('#ob-next').onclick = () => step(1);
  $('#ob-back').onclick = () => step(-1);
  $$('[data-jump-step]').forEach((b) => b.addEventListener('click', () => {
    const i = steps.findIndex((s) => s.dataset.step === b.dataset.jumpStep);
    if (i >= 0) { target = clamp(i); nudgeAge(); }
  }));
  $$('[data-nav-theme]').forEach((b) => b.addEventListener('click', () => {
    const theme = b.dataset.navTheme;
    dlg.querySelector(`[data-theme="${theme}"]`)?.click();
  }));
  $('#ob-begin').onclick = () => step(1);
  $('#ob-explore').onclick = () => $('#journey-exit').click();
  $$('.ob-age button').forEach((b) => b.onclick = () => {
    $('#age').value = b.dataset.age;
    $$('.ob-age button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('.ob-age').classList.remove('ask');
    setTimeout(() => step(1), still ? 0 : 350);
  });
  $('#ob-skip-name').onclick = () => { $('#welcome-name').value = ''; step(1); };

  // floating words: harsh at first, kind once you've met Kinded
  const PAIRS = [['shut up', 'let\'s pause'], ['loser', 'friend'], ['nobody asked', 'thanks for sharing'], ['you\'re an idiot', 'I disagree'], ['trash take', 'fair point'], ['get lost', 'take care'], ['so stupid', 'not quite right'], ['who cares', 'tell me more'], ['clown', 'friend'], ['pathetic', 'hard to watch']];
  const box = $('.ob-words'), words = PAIRS.concat(PAIRS).map(([h, k]) => { const el = document.createElement('span'); el.textContent = h; el.dataset.h = h; el.dataset.k = k; el.dataset.x = (Math.random() * 2 - 1).toFixed(3); el.dataset.y = (Math.random() * 2 - 1).toFixed(3); el.dataset.z = Math.random().toFixed(3); box.append(el); return el; });
  let soft = false;
  const turn = (on) => { if (on === soft) return; soft = on; words.forEach((el, i) => setTimeout(() => { el.classList.add('blur'); setTimeout(() => { el.textContent = on ? el.dataset.k : el.dataset.h; el.classList.toggle('kind', on); el.classList.remove('blur'); }, 300); }, still ? 0 : i * 45)); };

  const dots = $('.ob-dots');
  steps.forEach(() => dots.append(document.createElement('i')));
  const root = document.documentElement;
  const place = () => {
    pos += (target - pos) * (still ? 1 : 0.08);
    if (Math.abs(target - pos) < 0.0005) pos = target;
    const i = Math.floor(pos), f = pos - i, p = STORY[Math.min(i, last)] + ((STORY[Math.min(i + 1, last)] - STORY[Math.min(i, last)]) * f);
    window.__kindedP = p; window.__kindedTravel = pos; root.style.setProperty('--obp', p.toFixed(4));
    steps.forEach((s, k) => {
      const d = k - pos;
      if (d > 2.2 || d < -1.1) { s.style.visibility = 'hidden'; s.inert = true; s.setAttribute('aria-hidden','true'); return; }
      s.style.visibility = 'visible';
      let scale, op, blur;
      if (still) { scale = 1; op = Math.max(0, 1 - Math.abs(d) * 1.6); blur = 0; }
      else if (d >= 0) { scale = 1 / (1 + d * 1.4); op = Math.max(0, 1 - d * 0.85); blur = d * 5; }
      else { scale = 1 - d * 3; op = Math.max(0, 1 + d * 1.8); blur = -d * 8; }
      s.style.transform = `translate3d(0, ${(d * -4).toFixed(2)}vh, 0) scale(${scale.toFixed(4)})`;
      s.style.opacity = op.toFixed(3); s.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      s.inert = Math.abs(d) > 0.35; s.setAttribute('aria-hidden',String(s.inert));
    });
    words.forEach((el) => {
      const z = (parseFloat(el.dataset.z) + pos * 0.25) % 1;
      el.style.transform = `translate(-50%, -50%) translate(${(el.dataset.x * 46 * (0.4 + z)).toFixed(1)}vw, ${(el.dataset.y * 44 * (0.4 + z)).toFixed(1)}vh) scale(${(0.45 + z * z * 1.2).toFixed(2)})`;
      el.style.opacity = (Math.min(1, z * 4) * (1 - Math.max(0, z - 0.8) * 5) * 0.4 * Math.max(0, 1 - Math.max(0, pos - 3))).toFixed(2);
    });
    turn(pos > 1.5);
    const n = Math.round(pos);
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === n));
    $('#ob-back').disabled = n === 0;
    $('#ob-next').hidden = n >= last;
    dlg.classList.toggle('ob-day', p > 0.76);
    if (Math.abs(target - pos) < 0.02 && n !== announced) { announced = n; dlg.dataset.stage = steps[n].dataset.step; $('#journey-progress').textContent = 'Stage ' + (n+1) + ' of ' + steps.length + ': ' + (steps[n].querySelector('h1,h2')?.textContent || ''); if(n===NAME_STEP) $('#welcome-name').focus({preventScroll:true}); else if(n===last && document.activeElement===$('#ob-next')) $('.ob-go').focus({preventScroll:true}); dlg.dispatchEvent(new CustomEvent('kinded:journey-stage',{detail:{stage:steps[n].dataset.step}})); }
  };
  let lastFrame = 0;
  const frame = () => { lastFrame = performance.now(); if (dlg.open) place(); requestAnimationFrame(frame); };
  place();
  setInterval(() => { if (dlg.open && performance.now() - lastFrame > 1000 && Math.abs(target - pos) > 0.001) { pos = target; place(); } }, 400);
  requestAnimationFrame(frame);
  dlg.classList.add('journey');
  window.KindedJourney = {restore(data){if(!data||typeof data!=='object')return;const a=['adult','under18'].includes(data.age)?data.age:'';$('#age').value=a;$$('.ob-age button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.age===a)));$('#welcome-name').value=typeof data.name==='string'?data.name.slice(0,40):'';const n=steps.findIndex(x=>x.dataset.step===data.stage);pos=target=clamp(n<0?0:n);announced=-1;place();},snapshot(){return {stage:steps[Math.round(pos)]?.dataset.step||'hello',age:$('#age').value,name:$('#welcome-name').value.trim().slice(0,40)}}};
})();
