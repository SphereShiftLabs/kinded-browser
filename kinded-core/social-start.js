'use strict';
// Backup & import tab, tab buttons, and start-up (J137 Pass 09).
(() => {
  const { node, button, toast, heading, paragraph, locked, rpc } = window.KindedUI;
  const pick = () => new Promise((res) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.id = 'kinded-file'; i.hidden = true;
    i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return res(null); if(f.size>8388608){toast('Choose a file smaller than 8 MB.');return res(null);} try { res(JSON.parse(await f.text())); } catch { toast('That file isn\u2019t readable.'); res(null); } };
    document.body.append(i); i.click();
  });
  window.KindedBackup = async (content) => {
    heading('Your Kinded, saved by you.');
    paragraph('Your encrypted backup contains your sign-in, signing key, comment fingerprints and settings. Choose a unique passphrase of at least 12 characters. Keep it separately. Kinded cannot recover it. After a restore, turn comment marking back on in Settings if you want to use it.');
    const pass=node('input');pass.type='password';pass.autocomplete='off';pass.maxLength=512;
    pass.placeholder='Backup passphrase';pass.setAttribute('aria-label',pass.placeholder);
    const repeat=pass.cloneNode();repeat.placeholder='Repeat for download';repeat.setAttribute('aria-label',repeat.placeholder);
    content.append(pass,repeat);
    content.append(button('Download my private backup', async () => {
      if(pass.value!==repeat.value)throw Error('The passphrases do not match.');
      const passphrase=pass.value;pass.value=repeat.value='';
      const b = await rpc({ op: 'backup',passphrase }), url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' }));
      const a = node('a'); a.href = url; a.download = 'kinded-backup-' + b.at.slice(0, 10) + '.json'; document.body.append(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
      toast('Backup saved to your downloads.');
    }, 'primary'));
    content.append(button('Restore from a backup file', async () => {
      const b = await pick(); if (!b) return;
      if(b.v===1 && !confirm('This older file is unencrypted and can replace your sign-in. Restore only a file you created yourself. Continue?'))return;
      const passphrase=pass.value;pass.value=repeat.value='';
      const r = await rpc({ op: 'restore', backup: b,passphrase,legacyConfirmed:b.v===1 }); toast('Restored ' + r.restored.length + ' items.'); window.KindedShell.show('backup');
    }, 'secondary'));
    content.append(node('h4', 'Bring over the older Kinded Browser'));
    paragraph('One time, only if you want: choose the file kinded-profile.json from the older Kinded Browser folder (in %APPDATA%, folder "Kinded Browser" or "Kinded Platform Preview"). Kinded takes only your Kinded ID (keeps Pro and badges), your Kinded sign-in, boundaries, quiet hours and swap settings. Never cookies, passwords or history.');
    content.append(button('Choose kinded-profile.json\u2026', async () => {
      const p = await pick(); if (!p) return;
      if (!confirm('Import your Kinded ID, sign-in and Kinded settings from this file? Nothing else is read.')) return;
      const r = await rpc({ op: 'import-electron', profile: p, confirmed: true });
      toast('Imported: ' + (r.took.join(', ') || 'nothing usable')); window.KindedShell.show('backup');
    }, 'secondary'));
    locked('Settings sync between devices isn\u2019t built yet. Use a backup file to move to another computer.');
  };
  for (const b of document.querySelectorAll('#tabs button')) b.onclick = () => window.KindedShell.show(b.dataset.p);
  const want = new URLSearchParams(location.search).get('panel');
  window.KindedShell.show(['spaces', 'messages', 'chaos', 'account', 'family', 'backup'].includes(want) ? want : 'spaces');
})();
