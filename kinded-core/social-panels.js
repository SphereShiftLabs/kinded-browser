'use strict';
// Kinded social panels (Electron Nov 19, 2026; ported to the Chromium side panel in J137 Pass 09, Nov 28): sign in, page rooms, messages, Chaos checkboxes, family, website account + tag,
// Kinded-only view, opt-in hiding, quiet hours and translate. Every send is checked by the Kinded service before delivery.
(() => {
  const K = () => window.KindedUI;
  const S = (data) => K().invoke('social', data);
  const TITLES = { spaces: 'Rooms for this page', messages: 'Messages', chaos: 'Your boundaries', family: 'Family protection', account: 'Your Kinded account' };
  let openRoom = null, openThread = null;

  const closedNote = (r) => { K().locked(r.why || 'Kinded social isn\u2019t open yet.'); return true; };
  function outcome(r, box, retry) {
    const { node, button } = K();
    box.replaceChildren();
    if (r.status === 'sent' || r.status === 'requested') { box.append(node('p', r.status === 'requested' ? 'Sent as a message request. They decide whether to accept.' : 'Sent.', 'result')); return true; }
    box.append(node('p', r.why || r.error || 'Not sent.', 'result'));
    if (r.help) box.append(node('p', r.help, 'locked'));
    if (r.kinder) box.append(node('p', 'A kinder way to say it (it will be checked again):'), node('blockquote', r.kinder), button('Use this version', () => retry(r.kinder), 'secondary'));
    return false;
  }
  function composer(placeholder, sendFn) {
    const { node, button } = K();
    const wrap = node('div', undefined, 'composer'), ta = node('textarea'), out = node('div');
    ta.maxLength = 2000; ta.placeholder = placeholder; ta.setAttribute('aria-label', placeholder);
    const go = async (text) => { ta.value = text; send.disabled = true; try { const r = await sendFn(text); if (outcome(r, out, go)) ta.value = ''; } finally { send.disabled = false; } };
    const send = button('Send', () => ta.value.trim() ? go(ta.value) : null, 'primary');
    wrap.append(ta, send, node('small', 'Only text for now. Kinded checks every message before anyone sees it.'), out);
    return wrap;
  }
  function msgRow(m, who, mine, actions) {
    const { node, button } = K();
    const row = node('div', undefined, 'entry msg' + (mine ? ' mine' : ''));
    row.append(node('strong', mine ? 'You' : (who?.name || 'Kinded user') + (who?.label ? ' \u00B7 ' + who.label : '')), node('p', m.text), node('small', new Date(m.at).toLocaleString() + (m.edited ? ' \u00B7 edited' : '')));
    if (!mine) row.append(button('Report', () => actions.report(m), 'text-btn'), button('Block', () => actions.block(m), 'text-btn'));
    return row;
  }
  async function reportFlow(where, m) {
    const reason = prompt('What\u2019s wrong? Type one: abuse, threat-to-me, threat-to-someone, help, spam, underage, other', 'abuse');
    if (!reason) return;
    const r = await S({ do: 'report', ...where, id: m.id, reason: reason.trim(), block: confirm('Also block this person?') });
    K().toast(r.help || (r.error ? r.error : 'Report received. A person will look at it.'));
  }

  async function signIn(content) {
    const { node, button, heading, paragraph, toast } = K();
    heading('Create a Kinded account for comments.');
    paragraph('This beta is for people who turned 18 before January 1 this year. We check your birth year and then discard it. Choose a name that does not identify you.');
    const name = node('input'); name.placeholder = 'Kinded name (3\u201320 letters)'; name.maxLength = 20;
    const year = node('input'); year.type = 'number'; year.placeholder = 'Year you were born'; year.min = 1900; year.max = new Date().getUTCFullYear()-19;
    content.append(node('label', 'Kinded name'), name, node('label', 'Birth year'), year);
    content.append(button('Create my Kinded account', async () => {
      const r = await S({ do: 'signup', name: name.value, birthYear: Number(year.value) });
      if (r.status === 'closed') { toast(r.why); return; }
      if (r.error) { toast(r.error); return; }
      toast('Welcome to Kinded, ' + r.account.name + '.'); K().refresh();
    }, 'primary'));
    K().locked('Rooms and messages are closed. To mark your own comments, turn on marking in Settings. Marking sends fingerprints of the page, text and detected display name.');
  }

  async function spaces(content) {
    const { node, button, heading, paragraph, toast, state } = K();
    const tab = state().tabs.find((t) => t.id === state().active);
    if (!tab || !/^https?:/.test(tab.url)) { heading('A room beside every page.'); paragraph('Open a web page, then come back here to see its rooms.'); return; }
    if (openRoom) return room(content);
    heading('A room beside every page.');
    paragraph('Visiting a page stays private. Kinded only learns this page\u2019s address when you press a room button below.');
    const look = button('Show this page\u2019s rooms', async () => {
      const r = await S({ do: 'rooms' });
      if (r.status === 'closed') return closedNote(r);
      if (r.error) { toast(r.error); if (r.signin) K().refresh(); return; }
      look.remove();
      const card = node('div', undefined, 'badge-card');
      card.append(node('strong', 'Shared room'), node('small', r.shared.members + (r.shared.members === 1 ? ' person' : ' people') + ' joined'), node('small', r.shared.audience));
      card.append(button(r.shared.joined ? 'Open' : 'Join this room', async () => {
        if (!r.shared.joined) { const j = await S({ do: 'join' }); if (j.error) return toast(j.error); }
        openRoom = r.shared.id; K().refresh();
      }, 'secondary'));
      content.append(card);
      content.append(node('h4', 'Invite-only rooms'));
      if (!r.inviteRooms.length) paragraph('None for this page yet.');
      for (const ir of r.inviteRooms) {
        const c = node('div', undefined, 'badge-card'); c.append(node('strong', ir.title), node('small', ir.members + ' members \u00B7 only members can read it'));
        if (ir.invited) c.append(button('Accept invite', async () => { await S({ do: 'invite-answer', room: ir.id, accept: true }); openRoom = ir.id; K().refresh(); }, 'secondary'), button('No thanks', async () => { await S({ do: 'invite-answer', room: ir.id, accept: false }); K().refresh(); }, 'text-btn'));
        else c.append(button('Open', () => { openRoom = ir.id; K().refresh(); }, 'secondary'));
        content.append(c);
      }
      if (r.canCreate) {
        const title = node('input'); title.placeholder = 'Room name'; title.maxLength = 40;
        content.append(title, button('Make an invite-only room', async () => { const c = await S({ do: 'create-room', title: title.value || 'Private room' }); if (c.error) return toast(c.error); openRoom = c.room; K().refresh(); }, 'secondary'));
      } else K().locked(r.createWhy);
    }, 'primary');
    content.append(look);
  }
  async function room(content) {
    const { node, button, heading, paragraph, toast } = K();
    const r = await S({ do: 'room', room: openRoom });
    if (r.error) { toast(r.error); openRoom = null; return K().refresh(); }
    heading(r.title || 'Shared room'); paragraph(r.audience + ' ' + r.members + (r.members === 1 ? ' member.' : ' members.'));
    content.append(button('\u2190 All rooms', () => { openRoom = null; K().refresh(); }, 'text-btn'));
    if (r.kind === 'invite') {
      const who = node('input'); who.placeholder = 'Invite by Kinded name';
      content.append(who, button('Invite', async () => { const x = await S({ do: 'invite', room: r.room, name: who.value }); toast(x.error || 'Invite sent.'); }, 'secondary'));
    }
    const list = node('div'); if (!r.msgs.length) list.append(node('p', 'Be the first to say something kind.'));
    for (const m of r.msgs) list.append(msgRow(m, r.people[m.from], m.from === K().state().social.account?.id, {
      report: (x) => reportFlow({ room: r.room }, x), block: async (x) => { await S({ do: 'block', who: x.from }); K().refresh(); } }));
    content.append(list, composer('Write to the room', async (text) => { const x = await S({ do: 'post', room: r.room, text }); if (x.status === 'sent') setTimeout(() => K().refresh(), 300); return x; }));
    content.append(button('Leave room', async () => { await S({ do: 'leave', room: r.room }); openRoom = null; K().refresh(); }, 'text-btn'));
  }

  async function messages(content) {
    const { node, button, heading, paragraph, toast } = K();
    if (openThread) return thread(content);
    const r = await S({ do: 'inbox' });
    if (r.status === 'closed') return closedNote(r);
    if (r.error) { toast(r.error); return; }
    heading('Only what you said yes to.');
    const who = node('input'); who.placeholder = 'Kinded name';
    content.append(node('label', 'New message to'), who);
    content.append(composer('Your message', (text) => S({ do: 'send', toName: who.value, text })));
    if (r.requests.length) { content.append(node('h4', 'Message requests')); for (const q of r.requests) { const c = node('div', undefined, 'entry'); c.append(node('strong', q.with.name), node('p', q.last.text), button('Accept', async () => { await S({ do: 'request', from: q.with.id, accept: true }); K().refresh(); }, 'secondary'), button('Decline', async () => { await S({ do: 'request', from: q.with.id, accept: false }); K().refresh(); }, 'text-btn'), button('Report', () => reportFlow({ thread: q.thread }, q.last), 'text-btn')); content.append(c); } }
    if (r.invites.length) { content.append(node('h4', 'Room invites')); for (const iv of r.invites) { const c = node('div', undefined, 'entry'); c.append(node('strong', iv.title + ' \u00B7 from ' + (iv.from?.name || '?')), node('small', iv.page), button('Accept', async () => { await S({ do: 'invite-answer', room: iv.room, accept: true }); K().refresh(); }, 'secondary'), button('No thanks', async () => { await S({ do: 'invite-answer', room: iv.room, accept: false }); K().refresh(); }, 'text-btn')); content.append(c); } }
    content.append(node('h4', 'Conversations'));
    if (!r.threads.length) paragraph('No conversations yet.');
    for (const t of r.threads) content.append(button(t.with.name + ' \u2014 ' + t.last.text.slice(0, 60), () => { openThread = t.thread; K().refresh(); }, 'secondary'));
    if (r.quiet?.on) K().locked(`Quiet hours ${r.quiet.from}:00\u2013${r.quiet.to}:00: no unread count during those hours.`);
  }
  async function thread(content) {
    const { node, button, heading, toast } = K();
    const r = await S({ do: 'thread', thread: openThread });
    if (r.error) { toast(r.error); openThread = null; return K().refresh(); }
    const myId = K().state().social.account?.id, other = openThread.split('-').find((x) => x !== myId);
    heading('Conversation'); content.append(button('\u2190 Messages', () => { openThread = null; K().refresh(); }, 'text-btn'));
    for (const m of r.msgs) content.append(msgRow(m, null, m.from === myId, { report: (x) => reportFlow({ thread: openThread }, x), block: async () => { await S({ do: 'block', who: other }); openThread = null; K().refresh(); } }));
    content.append(composer('Reply', async (text) => { const x = await S({ do: 'send', to: other, text }); if (x.status === 'sent') setTimeout(() => K().refresh(), 300); return x; }));
  }

  // The Chaos checkboxes, now real. Everything starts OFF; walls can't be ticked away.
  const BOX = { showLabel: 'Show my label on sites I pick', findable: 'Let people find me by name', online: 'Show when I\u2019m online', receipts: 'Read receipts', requests: 'Message requests (a separate box until I say yes)', liveChat: 'Live chats', groupInvites: 'Room invites', follows: 'Follow requests' };
  const TOPIC = { adult: '18+ content', strongLanguage: 'Strong language', debate: 'Heated debate / politics', religion: 'Religion', hardNews: 'Hard news', spoilers: 'Spoilers' };
  const FORMAT = { text: 'Text', links: 'Links', images: 'Images', gifs: 'GIFs / stickers', video: 'Videos', voice: 'Voice notes', files: 'Files' };
  async function chaos(content) {
    const { node, heading, paragraph, toggle, toast, state } = K();
    const st = state(), acct = st.social.account, sp = st.social.prefs;
    heading('Nothing reaches you unless you say yes.');
    content.append(node('h4', 'On websites (this device only)'));
    toggle('Tap to see originals', st.prefs.peek, (v) => K().run('settings', { peek: v }), 'Works now.');
    if (st.social.mobile) K().locked('Hiding flagged people and Kinded-only view work in the desktop Kinded Browser for now.');
    else {
    toggle('Hide people the network has flagged', sp.hideFlagged, (v) => S({ do: 'prefs', prefs: { hideFlagged: v } }), 'Off by default. Flags are for insults, threats or harassment reported by several people, never opinions. No public label. Reddit for now.');
    toggle('Only show comments from Kinded people', sp.kindedOnly, (v) => S({ do: 'prefs', prefs: { kindedOnly: v } }), 'On any site where Kinded can find the comments. Show everyone is always on the bar above them.' + (sp.kindedOff.length ? ' Showing everyone on: ' + sp.kindedOff.join(', ') + ' (change in Kinded settings).' : ''));
    }
    if (!acct) { paragraph('Sign in to Kinded to set who can reach you.'); return; }
    const s = acct.settings, locks = new Set(acct.locks || []);
    const save = async (patch) => { const r = await S({ do: 'settings', settings: patch }); if (r.error) toast(r.error); };
    if (acct.minor) K().locked('Under-18 account: adults you don\u2019t know can never message or invite you. 18+ content stays off.' + (locks.size ? ' Some boxes are set by your family.' : ''));
    content.append(node('h4', 'Who can reach me'));
    const sel = node('select'); for (const [v, l] of [['nobody', 'Nobody'], ['first', 'People I messaged first'], ['anyone', 'Anyone']]) { const o = node('option', l); o.value = v; o.selected = s.messagesFrom === v; sel.append(o); }
    sel.disabled = locks.has('messagesFrom'); sel.onchange = () => save({ messagesFrom: sel.value });
    content.append(node('label', 'Messages from'), sel);
    for (const [k, l] of Object.entries(BOX)) toggle(l, s[k], (v) => save({ [k]: v }), locks.has(k) ? 'Set by your family.' : undefined, locks.has(k));
    content.append(node('h4', 'What can come through'));
    for (const [k, l] of Object.entries(FORMAT)) toggle(l, s.formats[k], (v) => save({ formats: { [k]: v } }), k === 'text' ? undefined : 'Locked until Kinded\u2019s safety check covers it.', k !== 'text');
    content.append(node('h4', 'Topics I\u2019m OK with'));
    for (const [k, l] of Object.entries(TOPIC)) toggle(l, s.topics[k], (v) => save({ topics: { [k]: v } }), k === 'adult' ? acct.walls.adultTopicWhy : locks.has('topics.' + k) ? 'Set by your family.' : undefined, k === 'adult' || locks.has('topics.' + k));
    content.append(node('h4', 'Quiet hours'));
    const canQuiet = st.me?.unlocked?.quietHours || st.me?.unlocked?.all;
    const from = node('input'), to = node('input'); from.type = to.type = 'number'; from.min = to.min = 0; from.max = to.max = 23; from.value = sp.quiet.from; to.value = sp.quiet.to;
    toggle('Quiet hours (no unread count)', sp.quiet.on, (v) => S({ do: 'prefs', prefs: { quiet: { on: v, from: +from.value, to: +to.value } } }), canQuiet ? 'From / to hour below.' : 'Unlocks with the Guardian badge or Kinded Pro.', !canQuiet);
    if (canQuiet) { from.onchange = to.onchange = () => S({ do: 'prefs', prefs: { quiet: { on: sp.quiet.on, from: +from.value, to: +to.value } } }); content.append(node('label', 'From hour'), from, node('label', 'To hour'), to); }
  }

  async function account(content) {
    const { node, button, heading, paragraph, toast, state } = K();
    const acct = state().social.account;
    heading('Hello, ' + acct.name + '.');
    const label = node('input'); label.placeholder = 'Your label (2\u201330 characters)'; label.value = acct.label || ''; label.maxLength = 30;
    const canLabel = state().me?.unlocked?.labels || state().me?.unlocked?.all;
    content.append(node('label', 'Living label'), label, button('Save label', async () => { const r = await S({ do: 'label', label: label.value }); toast(r.error || 'Label saved. Turn on \u201CShow my label\u201D in Boundaries to show it.'); }, 'secondary'));
    if (!canLabel) K().locked('Showing a label on sites unlocks with the Helper badge or Kinded Pro. You can still set one.');
    content.append(node('h4', 'Your Reddit account'));
    const site = acct.sites?.['reddit.com'];
    if (!site) {
      const n = node('input'); n.placeholder = 'Reddit username';
      content.append(n, button('Link my Reddit account', async () => { const r = await S({ do: 'site-start', site: 'reddit.com', name: n.value }); if (r.error) return toast(r.error); alert(r.how); K().refresh(); }, 'secondary'));
      paragraph('Linking lets other Kinded users see the Kinded tag on your comments, if you choose. It\u2019s off until you turn it on.');
    } else if (!site.verified) {
      paragraph(`Put ${site.code} in your Reddit profile\u2019s \u201CAbout\u201D box, save it, then press Check.`);
      content.append(button('Check', async () => { const r = await S({ do: 'site-verify', site: 'reddit.com' }); toast(r.error || 'Verified: u/' + r.name + ' is yours.'); K().refresh(); }, 'primary'));
      content.append(button('Cancel', async () => { await S({ do: 'site-tag', site: 'reddit.com', disconnect: true }); K().refresh(); }, 'text-btn'));
    } else {
      paragraph('Linked: u/' + site.name + ' (checked with Reddit).');
      K().toggle('Tag my past comments on this site', site.tag, async (v) => { const r = await S({ do: 'site-tag', site: 'reddit.com', tag: v }); toast(r.error || (v ? 'Your comments now show the Kinded tag to Kinded users, including older ones.' : 'Tag removed.')); }, 'Off by default. Shows a small Kinded tag next to your name for other Kinded users. Turn it off any time.');
      content.append(button('Disconnect Reddit account', async () => { if (confirm('Disconnect and remove your Kinded tags?')) { await S({ do: 'site-tag', site: 'reddit.com', disconnect: true }); K().refresh(); } }, 'text-btn'));
      content.append(button('Appeal a flag on my account', async () => { const note = prompt('Tell the reviewer what happened (optional)'); const r = await S({ do: 'appeal', site: 'reddit.com', note: note || '' }); toast(r.error || r.note); }, 'text-btn'));
    }
    if (!state().social.mobile) {
    content.append(node('h4', 'Translate'));
    const canTranslate = state().me?.unlocked?.all;
    const lang = node('select'); for (const [v, l] of [['en', 'English'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'], ['zh-CN', 'Chinese'], ['ar', 'Arabic'], ['hi', 'Hindi']]) { const o = node('option', l); o.value = v; lang.append(o); }
    content.append(lang, button('Translate this page', async () => { if (confirm('This sends the page\u2019s address to Google Translate and opens it in a new tab. Continue?')) await K().run('translate', { lang: lang.value }); }, 'secondary'));
    if (!canTranslate) paragraph('Free for now in the beta; becomes a Bridge badge / Pro feature later.');
    }
    content.append(button('Family protection \u2192', () => K().open('family'), 'secondary'), button('Sign out', async () => { await S({ do: 'signout' }); K().refresh(); }, 'text-btn'));
  }

  async function family(content) {
    const { node, button, heading, paragraph, toast, state } = K();
    const acct = state().social.account;
    heading('Keep the young ones safe.');
    if (acct.minor) {
      paragraph('Ask your parent or guardian for a family code. They\u2019ll be able to set your boundaries, and they count as someone you know.');
      const c = node('input'); c.placeholder = 'Family code'; content.append(c, button('Join my family', async () => { const r = await S({ do: 'family', op: 'join', code: c.value }); toast(r.error || 'Family linked.'); K().refresh(); }, 'primary'));
      return;
    }
    content.append(button('Make a family code (24 hours)', async () => { const r = await S({ do: 'family', op: 'code' }); if (r.error) return toast(r.error); alert('Family code: ' + r.code + '\nOn your child\u2019s Kinded account: Account \u2192 Family protection \u2192 enter this code.'); }, 'primary'));
    const v = await S({ do: 'family', op: 'view' });
    if (v.error) return;
    if (!v.children.length) paragraph('No children linked yet.');
    for (const k of v.children) {
      const card = node('div', undefined, 'badge-card');
      card.append(node('strong', k.name + (k.minor ? ' (under 18)' : '')), node('small', 'Knows: ' + (k.contacts.map((c) => c.name).join(', ') || 'nobody yet')));
      const sel = node('select'); for (const [val, l] of [['nobody', 'Nobody can message'], ['first', 'Only people they messaged first']]) { const o = node('option', l); o.value = val; o.selected = k.settings.messagesFrom === val; sel.append(o); }
      card.append(sel, button('Set and lock', async () => { const r = await S({ do: 'family', op: 'lock', child: k.id, settings: { messagesFrom: sel.value, requests: false, groupInvites: false, findable: false }, locks: ['messagesFrom', 'requests', 'groupInvites', 'findable'] }); toast(r.error || 'Locked. They can\u2019t loosen these.'); }, 'secondary'));
      content.append(card);
    }
  }

  window.KindedSocial = {
    titles: TITLES,
    async panel(which, content) {
      if (!TITLES[which]) return false;
      const st = K().state();
      if (which === 'chaos') { await chaos(content); return true; }
      if (!st.social.signedIn) { await signIn(content); return true; }
      if (which === 'spaces') await spaces(content);
      else if (which === 'messages') await messages(content);
      else if (which === 'account') await account(content);
      else if (which === 'family') await family(content);
      return true;
    },
  };
})();
