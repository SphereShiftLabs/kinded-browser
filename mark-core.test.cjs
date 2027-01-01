// J137 Pass 07: text tidying + fingerprint tests (CHROMIUM-BUILD-PLAN 5c asks for 30 tricky pairs). Run: node mark-core.test.cjs
'use strict';
require('./kinded-core/mark-core.js');
const M = globalThis.KindedMarks;
let pass = 0, fail = 0;
const ok = (name, c) => { if (c) pass++; else { fail++; console.log('FAIL', name); } };
const base = 'I really think the second plan is better for everyone here';
const SAME = [
  ['emoji added', base, base + ' \u{1F642}'],
  ['emoji inside', 'Great point \u{1F44D} thanks for sharing it', 'Great point thanks for sharing it'],
  ['flag emoji', 'Go team, what a game tonight \u{1F1FA}\u{1F1F8}', 'Go team, what a game tonight'],
  ['skin tone emoji', 'Love this so much \u{1F44D}\u{1F3FD} really', 'Love this so much really'],
  ['Kinded line em dash', base + '\n\u2014 Kinded User', base],
  ['Kinded line en dash', base + ' \u2013 Kinded User', base],
  ['Kinded line hyphen', base + ' - Kinded User', base],
  ['Kinded line double hyphen', base + ' -- kinded user', base],
  ['Kinded line plus emoji', base + ' \u{1F600}\n\u2014 Kinded User', base],
  ['upper case', base.toUpperCase(), base],
  ['extra spaces', base.replace(/ /g, '   '), base],
  ['newlines', base.replace(/ the /, '\nthe\n'), base],
  ['curly single quotes', 'It\u2019s not what I\u2018d expect at all, honestly', "It's not what I'd expect at all, honestly"],
  ['curly double quotes', 'She said \u201Cbe kind\u201D and meant it every time', 'She said "be kind" and meant it every time'],
  ['zero width space', 'Thanks\u200B for\u200D the help\uFEFF earlier today', 'Thanks for the help earlier today'],
  ['soft hyphen', 'Wonder\u00ADful explanation of the whole thing', 'Wonderful explanation of the whole thing'],
  ['full width letters', '\uFF28\uFF45\uFF4C\uFF4C\uFF4F friends, nice to meet you all', 'Hello friends, nice to meet you all'],
  ['ligature', 'This is e\uFB03cient and very well written', 'This is efficient and very well written'],
  ['(edited) tag', base + ' (edited)', base],
  ['edited word tag', base + ' Edited', base],
  ['read more', base + ' Read more', base],
  ['show less', base + '\nShow less', base],
  ['see more', base + ' ... See more', base],
  ['ellipsis character', base + '\u2026', base],
  ['truncated long', 'The new library opening downtown has made such a difference for kids in our neighborhood who need a quiet place to study after school every day', 'The new library opening downtown has made such a difference for kids in our neighborhood who need a quiet place to study after school'],
  ['one word typo fixed', 'The meeting is moved to thursday at the community center near the park', 'The meeting is moved to Thursday at the community centre near the park'],
  ['punctuation added', 'thanks so much for the advice it really helped me today', 'Thanks so much for the advice, it really helped me today!'],
  ['NBSP', 'Nice\u00A0work on the garden this spring everyone', 'Nice work on the garden this spring everyone'],
  ['tabs', 'Nice\twork on the garden this spring everyone', 'Nice work on the garden this spring everyone'],
  ['trailing spaces and line', '  ' + base + '  \n\n\u2014 Kinded User  ', base],
];
const DIFF = [
  ['different comment', 'I really think the first plan is worse for everyone here and here', base],
  ['short different', 'yes', 'no'],
  ['negation flipped long', 'I do not agree with this idea about the park at all and never will', 'I totally agree with this lovely idea about the park and always will'],
  ['half the text', base, 'I really think'],
  ['unrelated', 'Cats are wonderful companions for quiet apartments', base],
];
for (const [n, a, b] of SAME) ok('same: ' + n, M.sameComment(M.normalize(a), M.normalize(b)));
for (const [n, a, b] of DIFF) ok('different: ' + n, !M.sameComment(M.normalize(a), M.normalize(b)));
ok('30 tricky pairs present', SAME.length === 30);

// Pages
const C = M.canonicalPage;
ok('tracking params dropped', C('https://www.example.com/news/story-1?utm_source=x&fbclid=y') === 'https://example.com/news/story-1');
ok('content params kept', C('https://www.youtube.com/watch?v=abc123&t=42s&si=zz') === 'https://youtube.com/watch?v=abc123');
ok('param order does not matter', C('https://news.ycombinator.com/item?id=1&p=2') === C('https://news.ycombinator.com/item?p=2&id=1'));
ok('trailing slash and hash ignored', C('https://example.com/a/b/#comments') === C('https://example.com/a/b'));
ok('mobile host same page', C('https://m.example.com/a') === C('https://example.com/a'));
ok('reddit comment permalink folds to post', C('https://www.reddit.com/r/aww/comments/abc12/cute_dog/def34/') === C('https://old.reddit.com/r/aww/comments/abc12/cute_dog/'));
ok('non-web refused', C('chrome://settings') === '' && C('not a url') === '');

(async () => {
  const f1 = await M.fingerprint('https://example.com/post?utm_source=a', base + ' \u{1F642}\n\u2014 Kinded User', 'Joe');
  const f2 = await M.fingerprint('https://www.example.com/post', base, '@joe');
  ok('fingerprint stable across tidy and page noise', f1.pageHash === f2.pageHash && f1.textHash === f2.textHash && f1.simhash === f2.simhash && f1.nameHash === f2.nameHash);
  ok('fingerprint shapes', /^[0-9a-f]{64}$/.test(f1.pageHash) && /^[0-9a-f]{64}$/.test(f1.textHash) && /^[0-9a-f]{16}$/.test(f1.simhash) && /^[0-9a-f]{16}$/.test(f1.nameHash));
  ok('fingerprint holds no text', !JSON.stringify(f1).toLowerCase().includes('plan'));
  const f3 = await M.fingerprint('https://example.com/other', base, 'Joe');
  ok('same text on another page is another mark', f3.textHash !== f1.textHash);
  ok('no name gives empty name hash', (await M.fingerprint('https://example.com/post', base, '')).nameHash === '');
  ok('empty text gives no fingerprint', (await M.fingerprint('https://example.com/post', ' \u{1F642} ', 'x')) === null);
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
