'use strict';
(() => {
  const $ = id => document.getElementById(id), el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const FEATURES = [
    ['voice', 'Your voice', 'Choose how “Say it kinder” sounds: gentle, plain, warm or funny.'],
    ['helperUnlimited', 'Write helper, unlimited', '“Say it kinder” as often as you like (free: 3 a day).'],
    ['stats', 'Weight lifted, full stats', 'Which sites and which days Kinded lifted the most.'],
    ['labels', 'Living labels', 'Colours and flair for your Kinded label (arrives with labels).'],
    ['quietHours', 'Quiet hours', 'Schedules for Kinded-only view and message pauses (arrives with messaging).'],
    ['rooms', 'Kinded rooms', 'Invite-only rooms on top of any page (coming).'],
    ['translate', 'Translate', 'Kinded messages in any language (coming).'],
  ];
  async function render() {
    const s = await Kinded.settings();
    $('k-on').checked = s.on; $('k-peek').checked = s.peek;
    const d = await chrome.storage.local.get(['kindedStats', 'kindedDays']), stats = d.kindedStats || {total: 0, days: {}, sites: {}}, steady = (d.kindedDays || []).length >= 30;
    $('k-total').textContent = stats.total.toLocaleString();
    let me = null; try { me = await Kinded.call('me'); } catch {}
    const u = me?.unlocked || {}, b = me?.badges || {};
    const earned = {...b, steady};
    const open = {...u, stats: u.all || steady};
    // Badges
    const box = $('k-badges'); box.replaceChildren();
    for (const badge of Kinded.BADGES) {
      const card = el('div', undefined, 'badge' + (earned[badge.id] ? ' earned' : ''));
      card.append(el('strong', (earned[badge.id] ? '★ ' : '☆ ') + badge.name), el('small', badge.how), el('small', 'Unlocks: ' + badge.gives));
      box.append(card);
    }
    if (b.counts) box.append(el('p', `Your swaps live now: ${b.counts.liveSwaps} (${b.counts.settledSwaps} past 30 days). Reports confirmed: ${b.counts.confirmedReports}. Days using Kinded: ${(d.kindedDays || []).length}.`, 'fine'));
    // Pro
    $('k-pro-state').textContent = !me ? 'Couldn’t reach Kinded right now.' : u.pro ? 'You have Pro. Thank you for supporting Kinded.' : u.all ? 'You earned everything with the Builder badge.' : 'Earn features with badges, or get them all now.';
    $('k-buy').hidden = !!u.all;
    const fbox = $('k-features'); fbox.replaceChildren();
    for (const [key, name, what] of FEATURES) {
      const card = el('div', undefined, 'badge' + (open[key] ? ' earned' : ''));
      card.append(el('strong', (open[key] ? '✓ ' : '🔒 ') + name), el('small', what)); fbox.append(card);
    }
    // Full stats
    const det = $('k-detail'); det.replaceChildren();
    if (open.stats) {
      const sites = Object.entries(stats.sites).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const days = Object.entries(stats.days).sort().slice(-14);
      if (sites.length) det.append(el('p', 'Most lifted: ' + sites.map(([k, v]) => `${k} (${v})`).join(', '), 'fine'));
      if (days.length) det.append(el('p', 'Last days: ' + days.map(([k, v]) => `${k.slice(5)}: ${v}`).join(' · '), 'fine'));
    } else det.append(el('p', 'Full stats unlock with the Steady badge or Pro.', 'fine'));
    $('k-id').textContent = 'Your install ID (random, not linked to you): ' + await Kinded.uid();
  }
  const save = async (e) => {const key=e.target.id==='k-on'?'on':'peek';try{const r=await chrome.runtime.sendMessage({type:'kinded-prefs',op:'patch',patch:{[key]:e.target.checked}});if(!r?.ok)throw Error(r?.error||'Could not save switch');}catch(e){const s=await Kinded.settings();$('k-on').checked=s.on;$('k-peek').checked=s.peek;$('k-pro-state').textContent=e.message}};
  $('k-on').addEventListener('change', save); $('k-peek').addEventListener('change', save);
  chrome.storage.onChanged.addListener((c,a)=>{if(a==='local'&&c.kinded){$('k-on').checked=c.kinded.newValue?.on!==false;$('k-peek').checked=c.kinded.newValue?.peek===true}});
  $('k-buy').addEventListener('click', async () => chrome.tabs.create({url: Kinded.SITE + 'pro/?u=' + await Kinded.uid()}));
  $('k-refresh').addEventListener('click', render);
  render();
})();
