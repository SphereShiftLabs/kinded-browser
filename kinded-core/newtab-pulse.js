'use strict';
// Kinded Pulse on the new tab (J137 Pass 08, plan 5f): public pages where 5+ different Kinded people marked comments in the
// last hour. Only pages people chose to share. Shows nothing if Kinded social is closed or unreachable.
(async () => {
  const base = 'https://sphereshiftlabs.com/api/kinded/';
  let j;
  try {
    const r = await fetch(base + '?a=social&list=pulse', { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(9000) });
    j = await r.json();
  } catch { j=null; }
  if (!Array.isArray(j?.pages)) {
 const a=document.createElement('a');a.href='live.html';a.textContent=j?.status==='closed'?'Kinded Pulse · Explore SphereShift Labs and comment settings':'Kinded Pulse · Public activity unavailable · Check status';a.style.cssText='display:block;text-align:center;color:inherit;padding:16px';document.querySelector('.dashboard')?.after(a);return;
 }
  const sec = document.createElement('section'); sec.id = 'kinded-pulse'; sec.setAttribute('aria-label', 'Kinded Pulse');
  sec.style.cssText = 'max-width:1050px;margin:18px auto;padding:14px 30px;font:14px/1.45 system-ui,sans-serif;color:#292b3d';
  const h = document.createElement('h2'); h.textContent = 'Kinded Pulse \u00B7 where Kinded people are talking now'; h.style.cssText = 'font-size:17px;margin:0 0 8px'; sec.append(h);
  if (!j.pages.length) { const p = document.createElement('p'); p.textContent = 'Quiet right now. A page shows here when 5 or more Kinded people comment there within an hour.'; p.style.color = '#5f5967'; sec.append(p); }
  else {
    const ol = document.createElement('ol'); ol.style.cssText = 'margin:0;padding-left:20px';
    for (const it of j.pages.slice(0, 20)) {
      let u; try { u = new URL(it.page); } catch { continue; } if (Number(it.people)<5 || !Number.isInteger(it.people) || u.username || u.password || u.search || u.hash || u.protocol !== 'https:') continue;
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = u.href; a.rel = 'noopener noreferrer'; a.textContent = u.hostname.replace(/^www\./, '') + (u.pathname === '/' ? '' : u.pathname);
      const n = document.createElement('small'); n.textContent = ' \u00B7 ' + Number(it.people) + ' Kinded people'; n.style.color = '#5f5967';
      li.append(a, n); ol.append(li);
    }
    sec.append(ol);
  }
  (document.querySelector('.dashboard') || document.querySelector('main') || document.body).after(sec);
})();
