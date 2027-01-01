'use strict';
(()=>{
if(window.top!==window)return;
  const BRANDS = { paypal: ['paypal.com', 'paypal.me'], google: ['google.com', 'google.co.uk', 'googleusercontent.com', 'gstatic.com', 'youtube.com', 'gmail.com', 'blog.google'], apple: ['apple.com', 'icloud.com'], microsoft: ['microsoft.com', 'live.com', 'outlook.com', 'office.com', 'microsoftonline.com', 'bing.com'], amazon: ['amazon.com', 'amazon.co.uk', 'amazon.ca', 'amazon.de', 'aws.amazon.com', 'amazonaws.com'], facebook: ['facebook.com', 'fb.com', 'messenger.com'], instagram: ['instagram.com'], netflix: ['netflix.com'], chase: ['chase.com'], wellsfargo: ['wellsfargo.com'], bankofamerica: ['bankofamerica.com'], coinbase: ['coinbase.com'], binance: ['binance.com', 'binance.us'], steam: ['steampowered.com', 'steamcommunity.com'], roblox: ['roblox.com'], discord: ['discord.com', 'discord.gg', 'discordapp.com'], whatsapp: ['whatsapp.com'], tiktok: ['tiktok.com'], youtube: ['youtube.com', 'youtu.be'], linkedin: ['linkedin.com'], dropbox: ['dropbox.com'], docusign: ['docusign.com', 'docusign.net'], usps: ['usps.com'], fedex: ['fedex.com'], venmo: ['venmo.com'], cashapp: ['cash.app'], gmail: ['gmail.com', 'google.com'], outlook: ['outlook.com', 'live.com', 'microsoft.com'], icloud: ['icloud.com', 'apple.com'], irs: ['irs.gov'] };
  const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } } return d[b.length]; };
  const norm = (s) => s.replace(/0/g, 'o').replace(/[1|]/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w');
  function lookalike(host) {
    host = host.toLowerCase().replace(/^www\./, '');
    const labels = host.split('.'), names = labels.slice(0, -1);
    for (const [brand, official] of Object.entries(BRANDS)) {
      if (official.some((d) => host === d || host.endsWith('.' + d))) continue;
      for (const raw of names) {
        const lab = norm(raw), parts = lab.split('-');
        // the brand's own name on another country ending (amazon.fr, google.de) is fine; a disguised or one-letter-off name is not
        const near = brand.length >= 5 && ((lab === brand && raw !== brand) || lev(lab, brand) === 1);
        const dressed = parts.length > 1 && parts.includes(brand) && parts.some((p) => /^(login|secure|verify|account|support|update|signin|wallet|billing|help|service)$/.test(p));
        if (near || dressed) return { brand, official: official[0] };
      }
    }
    return null;
  }
let banner=null, dismissed=false;
async function update(p){if(!(await KindedKidPage.protected())&&p?.tools?.scamGuard===false){banner?.remove();banner=null;return}if(banner||dismissed)return;const hit=lookalike(location.hostname);if(!hit)return;const host=document.createElement('div');host.style.cssText='position:fixed;inset:12px 12px auto;z-index:2147483647;pointer-events:none';const root=host.attachShadow({mode:'closed'});const box=document.createElement('div');box.setAttribute('role','alert');box.style.cssText='pointer-events:auto;max-width:720px;margin:auto;padding:16px;background:#3a1414;color:#fff1e8;border:1px solid #ff8b7a;border-radius:12px;font:16px system-ui;display:flex;gap:12px;align-items:center';const text=document.createElement('span');text.textContent='Careful: this address looks like '+hit.brand+' but is not '+hit.official+'. Do not enter passwords or payment details here.';const b=document.createElement('button');b.type='button';b.textContent='I understand';b.onclick=()=>{dismissed=true;host.remove();banner=null};box.append(text,b);root.append(box);(document.documentElement||document.body).append(host);banner=host}
KindedPageData.get('prefs').then(d=>{if(document.documentElement)update(d.prefs);else document.addEventListener('DOMContentLoaded',()=>update(d.prefs),{once:true})});KindedPageData.onChange((c,a)=>{if(a==='local'&&c.prefs)update(c.prefs.newValue);if(a==='managed'||(a==='local'&&c.kindedManagedKidLatchV1))KindedPageData.get('prefs').then(d=>update(d.prefs))});
})();
