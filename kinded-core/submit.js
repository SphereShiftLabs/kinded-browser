'use strict';
const $ = id => document.getElementById(id);
let last='';function fill(){const from=$('from').value.trim(),list=KindedSwaps.suggest(from),to=$('to'),ideas=$('swap-ideas');ideas.replaceChildren();if(to.value.trim()&&to.value!==last)return;to.value=last=list[0]||'';$('swap-note').textContent=list.length?'Local suggestions — edit freely.':from?'No local suggestion; write your own.':'';for(const v of list.slice(1)){const b=document.createElement('button');b.type='button';b.textContent=v;b.onclick=()=>{to.value=last=v};ideas.append(b)}}
$('from').addEventListener('input',fill);KindedDraft.read('p',400).then(t=>{$('from').value=t;fill()}).catch(()=>{});
$('to').focus();
const say = (text, good) => { $('result').textContent = text; $('result').className = good ? 'good' : 'bad'; };
$('send').addEventListener('click', async () => {
  const from = $('from').value.trim(), to = $('to').value.trim();
  if (!from) return say('Type the original phrase first.');
  if (!to) return say('Type the kinder version first.');
  $('send').disabled = true; say('Checking…', true);
  try {
    const r = await Kinded.call('submit', {from, to});
    const text = {live: 'Accepted! It reaches every Kinded user within minutes. Thank you.', pending: r.why, exists: r.why, thanks: 'Thank you! Your swap was sent.'}[r.status] || r.why || r.error || 'Not accepted.';
    say(text, ['live', 'pending', 'exists', 'thanks'].includes(r.status));
    if (r.status === 'live') chrome.runtime.sendMessage({type: 'kinded-sync-now'}).catch(() => {});
    if (r.status !== 'no') setTimeout(() => window.close(), 4000);
  } catch { say('Couldn’t reach Kinded. Check your connection and try again.'); }
  finally { $('send').disabled = false; }
});
// Keep the old personal list working: saves on this device only.
$('mine').addEventListener('click', async () => {
  const from=$('from').value.trim();if(!from)return say('Type the original phrase first.');const to = $('to').value.trim(), d = await chrome.storage.local.get(KinderMine.KEY), list = d[KinderMine.KEY] || [];
  if (!list.some(e => e.phrase.toLowerCase() === from.toLowerCase())) list.unshift({phrase: from, replacement: to, use: !!to, at: new Date().toISOString()});
  await chrome.storage.local.set({[KinderMine.KEY]: list});
  say('Saved to your own list (Reddit only for now). Only you see it.', true);
});
