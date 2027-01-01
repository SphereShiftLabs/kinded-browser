'use strict';
(()=>{
 if(window.top!==window||globalThis.KindedPageTools)return;
 let cfg={quiet:false,brake:false,brakeMinutes:20,coolOff:true,swaps:[]};
  const ui = (() => { let root; return () => { if (root) return root; const host = document.createElement('kinded-ui'); host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none'; (document.body || document.documentElement).append(host); root = host.attachShadow({ mode: 'closed' }); const st = document.createElement('style'); st.textContent = CSS; root.append(st); return root; }; })();
  const CSS = `*{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
.scrim{position:fixed;inset:0;background:rgba(6,9,16,.55);display:grid;place-items:center;pointer-events:auto;backdrop-filter:blur(4px)}
.card{width:min(520px,calc(100vw - 32px));background:#141a24;color:#f6efe2;border:1px solid rgba(255,230,190,.25);border-radius:18px;padding:22px 24px;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.card h2{font:400 28px Georgia,serif;margin:0 0 10px}.card p{margin:8px 0;line-height:1.6;color:#d9cfbf}
.k{font:italic 20px Georgia,serif;color:#ffe2a8;background:rgba(255,201,120,.08);border-radius:10px;padding:10px 12px}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
button{border:1px solid rgba(255,230,190,.3);background:rgba(255,255,255,.06);color:#f6efe2;border-radius:10px;padding:10px 14px;font-size:14px;cursor:pointer}
button.go{background:linear-gradient(135deg,#ffd58a,#ff9f68);color:#2a1606;border:0}
.banner{position:fixed;left:50%;top:12px;transform:translateX(-50%);width:min(720px,calc(100vw - 24px));background:#3a1414;color:#fff1e8;border:1px solid #ff8b7a;border-radius:14px;padding:12px 16px;display:flex;gap:12px;align-items:center;pointer-events:auto;box-shadow:0 12px 40px rgba(0,0,0,.4)}
.banner b{color:#ffd0c4}.banner button{margin-left:auto}
.breath{width:140px;height:140px;margin:16px auto;border-radius:50%;background:radial-gradient(circle,#ffe2a8,#ff9f68 60%,transparent 70%);animation:b 8s ease-in-out infinite}
@keyframes b{0%,100%{transform:scale(.6);opacity:.6}50%{transform:scale(1);opacity:1}}
.reader{position:fixed;inset:0;background:#fbf6ee;color:#2a2620;overflow:auto;pointer-events:auto;padding:56px 16px 80px}
.reader article{max-width:680px;margin:0 auto;font:20px/1.75 Georgia,serif}.reader h1{font:400 38px/1.2 Georgia,serif;margin:0 0 24px}
.reader .x{position:fixed;top:14px;right:16px;color:#2a2620;border-color:rgba(0,0,0,.15);background:#fff}
@media (prefers-reduced-motion:reduce){.breath{animation:none}}`;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const modal = (build) => { const r = ui(), scrim = el('div', 'scrim'), card = el('div', 'card'); scrim.append(card); r.append(scrim); const before=document.activeElement;const close=()=>{scrim.remove();if(before?.isConnected)before.focus()};card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Kinded check-in');build(card,close);card.querySelector('button')?.focus();scrim.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.key==='Tab'){const bs=[...card.querySelectorAll('button:not([disabled])')];if(!bs.length)return;const i=bs.indexOf(r.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===bs.length-1)){e.preventDefault();bs[e.shiftKey?bs.length-1:0].focus()}}});return close; };

  // ---- Quiet mode: hide comment sections on any site ----
  const QUIET = '#comments,.comments,.comment-list,.comments-area,.commentlist,#comment-section,#disqus_thread,ytd-comments,ytd-comments#comments,shreddit-comment-tree,[data-testid="comments"],.fb-comments,section[aria-label*="omment"],div[id^="comments"],[class*="CommentsSection"],[class*="comments-section"]';
  let quietStyle;
  const applyQuiet = () => {
    if (cfg.quiet && !quietStyle) { quietStyle = document.createElement('style'); quietStyle.dataset.kinded = 'quiet'; quietStyle.textContent = `${QUIET}{display:none!important}`; (document.head || document.documentElement).append(quietStyle); }
    if (!cfg.quiet && quietStyle) { quietStyle.remove(); quietStyle = null; }
  };


  let scrolled=0,lastScroll=0,closeBrake=null,breathTimer=null;
  function resetBrake(){scrolled=0;lastScroll=0;clearTimeout(breathTimer);if(closeBrake){const close=closeBrake;closeBrake=null;close()}}
  function scrollAt(now){
    if(!cfg.brake||document.hidden){lastScroll=0;return}
    if(lastScroll&&now>=lastScroll&&now-lastScroll<5000)scrolled+=now-lastScroll;
    lastScroll=now;
    if(!closeBrake&&scrolled>=cfg.brakeMinutes*60000){
      closeBrake=modal((card,close)=>{
        card.append(el('h2','','Still choosing this?'),el('p','', 'You have been scrolling for about '+cfg.brakeMinutes+' minutes. A check-in, not a block.'));
        const row=el('div','row');row.append(btn('Take a breath',()=>{card.replaceChildren(el('h2','','Breathe in. And out.'),el('div','breath'),btn('Keep going',resetBrake));card.querySelector('button')?.focus();breathTimer=setTimeout(resetBrake,30000)},'go'),btn('Keep going',resetBrake));card.append(row);
        card.addEventListener('keydown',e=>{if(e.key==='Escape')resetBrake()});
      })
    }
  }
  addEventListener('scroll',()=>scrollAt(Date.now()),{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{lastScroll=0});
  const HARSH = new Set('idiot idiots moron morons stupid dumb dumbass loser losers pathetic trash garbage clown clowns retard retarded shut stfu gtfo fuck fucking fucker fuckers shit shitty bullshit bitch bitches asshole assholes bastard bastards cunt dick dickhead jerk scum worthless ugly disgusting hate kys'.split(' '));

  // Local, advisory interception: only ordinary text editors, never password/payment fields.
  let cooling=null,bypass=null;
  const eligible=f=>f instanceof HTMLElement&&(f instanceof HTMLTextAreaElement||f.isContentEditable||(f instanceof HTMLInputElement&&f.type==='text'))&&!f.closest('[data-sensitive], [autocomplete*="cc-"], [autocomplete*="password"], [autocomplete="one-time-code"]')&&!f.readOnly&&!f.disabled;
  const textOf=f=>String(f.value!==undefined?f.value:f.innerText||'');
  const sensitive=f=>/password|passcode|credit.card|card.number|security.code|social.security|one.time.code/i.test([f.name,f.id,f.getAttribute('aria-label'),f.getAttribute('autocomplete')].join(' '));
  const harsh=t=>t.toLowerCase().split(/[^a-z']+/).some(w=>HARSH.has(w))||cfg.swaps.some(s=>typeof s?.from==='string'&&s.from.length>3&&t.toLowerCase().includes(s.from.toLowerCase()));
  function setText(f,v){if(f.value!==undefined){const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f),'value');if(d?.set)d.set.call(f,v);else f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))}else{f.focus();const sel=getSelection(),range=document.createRange();range.selectNodeContents(f);sel.removeAllRanges();sel.addRange(range);document.execCommand('insertText',false,v)}}
  function finishCooling(){if(!cooling)return;const c=cooling;cooling=null;clearInterval(c.timer);c.close();if(c.field.isConnected)c.field.focus()}
  function coolOff(field,e){
   if(!cfg.coolOff||!eligible(field)||sensitive(field))return;
   if(cooling){e.preventDefault();e.stopImmediatePropagation();return}
   const t=textOf(field).trim();if(!t||!harsh(t))return;
   if(bypass?.field===field&&bypass.text===t&&Date.now()<bypass.until){const allowed=bypass;if(e.type==='keydown')setTimeout(()=>{if(bypass===allowed)bypass=null},0);else bypass=null;return}
   e.preventDefault();e.stopImmediatePropagation();resetBrake();
   const suggestion=globalThis.KindedSwaps?.suggest(t,1)?.[0];const c={field,timer:null,close:null};cooling=c;
   c.close=modal((card,close)=>{
     card.append(el('h2','','A breath before you send?'),el('p','','These words might land harder than you mean.'));
     if(suggestion&&suggestion!==t)card.append(el('p','','A kinder way to say it:'),el('p','k',suggestion));
     let left=10;const count=el('p','','Take 10 seconds?');card.append(count);
     const row=el('div','row');if(suggestion&&suggestion!==t)row.append(btn('Use the kinder words',()=>{if(field.isConnected&&textOf(field).trim()===t)setText(field,suggestion);finishCooling()},'go'));
     row.append(btn('Send it as is',()=>{bypass={field,text:t,until:Date.now()+60000};finishCooling()}),btn('Not now',finishCooling));card.append(row,el('p','','Press send again yourself. Kinded never sends the message.'));
     c.timer=setInterval(()=>{left--;count.textContent=left>0?'Take '+left+' seconds?':'Ready when you are.';if(left<=0)clearInterval(c.timer)},1000);
     card.addEventListener('keydown',e=>{if(e.key==='Escape')finishCooling()});
   });
  }
  addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.isTrusted)coolOff(e.target,e)},true);
  addEventListener('submit',e=>{if(!e.isTrusted)return;const field=e.target?.querySelector?.('textarea,[contenteditable="true"],input[type="text"]');if(field)coolOff(field,e)},true);
  // Handle generic SPA send buttons without guessing a site's comment DOM.
  addEventListener('click',e=>{if(!e.isTrusted)return;const b=e.target?.closest?.('button,[role="button"],input[type="submit"]');if(!b||b.form)return;const label=(b.getAttribute('aria-label')||b.textContent||b.value||'').trim();if(!/^(send|post|reply|submit|comment)$/i.test(label))return;const scope=b.closest('[role="form"],form,section,article')||b.parentElement?.parentElement;if(!scope)return;const fields=[...scope.querySelectorAll('textarea,[contenteditable="true"],input[type="text"]')].filter(f=>eligible(f)&&!sensitive(f)&&textOf(f).trim());if(fields.length===1)coolOff(fields[0],e)},true);
  function selected(){const f=document.activeElement;if(eligible(f)&&!sensitive(f)&&typeof f.selectionStart==='number'){return String(f.value||'').slice(f.selectionStart,f.selectionEnd).trim().slice(0,1200)}return String(getSelection()||'').trim().slice(0,1200)}
  chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type==='kinded-tool-selection'&&s.id===chrome.runtime.id)reply({text:selected()})});
  // ---- Reader view ----
  function reader() {
    const r = ui(); if (r.querySelector('.reader')) return true;
    const cand = [...document.querySelectorAll('article, main, [role="main"], .post, .entry-content, #content')];if(!cand.length)cand.push(document.body);
    let best = document.body, score = 0;
    for (const c of cand) { const n = [...c.querySelectorAll('p')].filter(p=>!p.closest('nav,aside,footer,form,[hidden],[aria-hidden="true"]')).reduce((a,p)=>a+p.innerText.length,0); if (n > score) { score = n; best = c; } }
    const box = el('div', 'reader'), art = el('article');
    art.append(el('h1', '', document.title));
    for (const p of best.querySelectorAll('h2, h3, p, li, blockquote')) { if(p.closest('nav,aside,footer,form,[hidden],[aria-hidden="true"]')||p.querySelector('p,li,blockquote'))continue;const t = p.innerText.trim(); if (t.length > 1) art.append(el(/^H[23]$/.test(p.tagName) ? 'h2' : 'p', '', t)); }
    const before=document.activeElement;const close=()=>{box.remove();if(before?.isConnected)before.focus()};const x=btn('Close reader',close,'x');box.setAttribute('role','dialog');box.setAttribute('aria-label','Reader view');box.setAttribute('aria-modal','true');box.append(x,art);r.append(box);x.focus();box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}});return true;
  }

  // ---- Kind card: a share card from the words you selected ----
  function kindCard() {
    const text = selected().slice(0,280);
    if (!text) { modal((card, close) => { card.append(el('h2', '', 'Select something kind first'), el('p', '', 'Highlight a sentence on the page, then choose Kind card again.')); const row = el('div', 'row'); row.append(btn('OK', close, 'go')); card.append(row); }); return; }
    const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 630); gr.addColorStop(0, '#0b1220'); gr.addColorStop(.6, '#4a3a34'); gr.addColorStop(1, '#e09a5c'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 630);
    const sun = g.createRadialGradient(600, 700, 0, 600, 700, 420); sun.addColorStop(0, 'rgba(255,236,190,.9)'); sun.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sun; g.fillRect(0, 0, 1200, 630);
    g.fillStyle = '#fff3da'; g.textAlign = 'center'; let size = 52; g.font = `italic ${size}px Georgia`;
    const lines = []; const wrap = () => { lines.length = 0; let line = ''; for (const w of ('“' + text + '”').split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 1000 && line) { lines.push(line); line = w; } else line = t; } lines.push(line); };
    wrap(); while (lines.length * size * 1.3 > 400 && size > 26) { size -= 4; g.font = `italic ${size}px Georgia`; wrap(); }
    lines.forEach((l, i) => g.fillText(l, 600, 315 - (lines.length - 1) * size * .65 + i * size * 1.3, 1080));
    g.font = '22px system-ui'; g.fillStyle = 'rgba(255,243,218,.75)'; g.fillText(location.hostname.replace(/^www\./, '') + '  ·  shared with Kinded', 600, 590);
    modal((card,close)=>{card.append(el('h2','','Your Kind card'),el('p','','Preview your selected words. Save the PNG to share it yourself.'));c.style.cssText='width:100%;height:auto;border-radius:8px';c.setAttribute('aria-label','Kind card preview');card.append(c);const row=el('div','row');row.append(btn('Save PNG',()=>c.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='kind-card.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)},'image/png'),'go'),btn('Close',close));card.append(row)});return true;
  }

  chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type!=='kinded-tool-run'||s.id!==chrome.runtime.id)return;if(m.name==='reader'){reader();reply({ok:true})}else if(m.name==='kindCard'){kindCard();reply({ok:true})}});
  function configure(p){const t=p?.tools||{};cfg.coolOff=t.coolOff!==false;if(!cfg.coolOff)finishCooling();cfg.quiet=t.quiet===true;cfg.brake=t.brake===true;cfg.brakeMinutes=Number.isInteger(t.brakeMinutes)&&t.brakeMinutes>=1&&t.brakeMinutes<=120?t.brakeMinutes:20;applyQuiet();if(!cfg.brake)resetBrake()}
  KindedPageData.get(['prefs','kindedList']).then(d=>{cfg.swaps=Array.isArray(d.kindedList?.swaps)?d.kindedList.swaps.slice(0,20000):[];configure(d.prefs)}).catch(()=>{});
  KindedPageData.onChange((c,a)=>{if(a==='local'){if(c.prefs)configure(c.prefs.newValue);if(c.kindedList)cfg.swaps=Array.isArray(c.kindedList.newValue?.swaps)?c.kindedList.newValue.swaps.slice(0,20000):[]}});
  globalThis.KindedPageTools={scrollAt,resetBrake};
})();
