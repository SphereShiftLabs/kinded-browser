'use strict';
const $ = id => document.getElementById(id);
KindedDraft.read('t',1200).then(t=>{$('draft').value=t}).catch(()=>{});
const say = (text, good) => { $('result').textContent = text; $('result').className = good ? 'good' : 'bad'; };
(async () => {
  try {
    const me = await Kinded.call('me');
    if (!me.unlocked?.voice) { $('voice').disabled = true; $('voice-note').textContent = '(earn First Light or get Pro to choose)'; }
  } catch { $('voice').disabled = true; }
})();
$('go').addEventListener('click', async () => {
  const text = $('draft').value.trim(); if (!text) return say('Type or paste what you want to say.');
  $('go').disabled = true; say('Thinking…', true);
  try {
    const r = await Kinded.call('kinder', {text, voice: $('voice').value});
    if (r.status === 'ok') { $('out').value = r.text; $('copy').disabled = false; say(r.left === null ? 'Done.' : `Done. ${r.left} left today.`, true); }
    else say(r.why || r.error || 'Not available right now.');
  } catch { say('Couldn’t reach Kinded. Try again.'); }
  finally { $('go').disabled = false; }
});
$('copy').addEventListener('click', async () => { await navigator.clipboard.writeText($('out').value); say('Copied. Paste it where you were writing.', true); });
