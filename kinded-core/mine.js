'use strict';
// Phrases the reader added with right-click "Submit to Kinder". Saved on this device only. Nothing is sent anywhere.
globalThis.KinderMine = {
  KEY: 'kinderMine', MAX: 300,
  // Kinder rules work on 1 to 4 plain words. Anything else is kept in the list but cannot be used yet.
  clean(text) {
    const key = String(text || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z]+/g, ' ').trim();
    return /^[a-z]+(?: [a-z]+){0,3}$/.test(key) ? key : null;
  },
  rule(entry) {
    const from = this.clean(entry.phrase), to = this.clean(entry.replacement);
    if (!entry.use || !from || !to || from === to) return null;
    return {id: 'mine-' + from.replaceAll(' ', '-'), shape: 'word', tier: 'insult', scope: 'sentence', expression: from, replacement: to, approved: false, when: {}, sense: 'PERSONAL',
      rationale: 'You added this phrase and chose its replacement yourself.', risk: 'Your own choice. Kinded has not reviewed it.',
      exclusions: ['Questions, if / unless sentences, not-sentences and reported speech', 'Any quotation mark or talk about wording anywhere in the comment', 'Any possible-harm word anywhere in the comment'], examples: []};
  },
  // Builds the engine with the reader's own phrases placed first. A phrase the engine refuses is skipped, never forced.
  async engine(catalog, list) {
    const make = extra => KinderTrial.createEngine({...catalog, rules: [...extra, ...catalog.rules]});
    const wanted = [], seen = new Set();
    for (const entry of Array.isArray(list) ? list : []) { const r = this.rule(entry); if (r && !seen.has(r.id)) { seen.add(r.id); wanted.push(r); } }
    let engine, used = wanted;
    try { engine = await make(wanted); }
    catch {
      used = [];
      for (const r of wanted) { try { await make([...used, r]); used.push(r); } catch { /* skipped */ } }
      engine = await make(used);
    }
    const decisions = {};
    for (const r of engine.catalog.rules) if (r.id.startsWith('mine-')) decisions[r.id] = {status: 'approved', fingerprint: r.fingerprint};
    return {engine, decisions, usedIds: used.map(r => r.id)};
  }
};
