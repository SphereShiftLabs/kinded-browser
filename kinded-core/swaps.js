// Kinded swap list (Nov 17, 2026). No AI: a plain list of harsh words and phrases with kinder ones.
// suggest(text) fills "Your kinder version" before you send it. You can always edit or replace it.
// Every suggestion is pre-checked against the same word list and length rule the server uses,
// so what Kinded suggests should pass the code locks (review still decides).
(function(g){
'use strict';
// Longer phrases are matched first. Options are tried in order; the first that passes the checks is shown first.
const LIST={
  // whole phrases
  'shut up':['please stop','please be quiet'],
  'shut the fuck up':['please stop','please be quiet'],
  'fuck off':['please go away','leave me alone'],
  'fuck you':['i am upset with you','i disagree with you'],
  'screw you':['i am upset with you','i disagree with you'],
  'go to hell':['please go away','leave me alone'],
  'piss off':['please go away','leave me alone'],
  'get lost':['please go away'],
  'what the fuck':['what on earth','what'],
  'what the hell':['what on earth','what'],
  'who the fuck':['who on earth'],
  'why the fuck':['why on earth'],
  'how the fuck':['how on earth'],
  'the fuck':['on earth'],
  'the hell':['on earth'],
  'give a shit':['care'],
  'give a fuck':['care'],
  'dont give a shit':['dont care'],
  'dont give a fuck':['dont care'],
  'full of shit':['wrong','mistaken'],
  'piece of shit':['bad one','mess'],
  'piece of crap':['bad one','mess'],
  'no shit':['obviously','of course'],
  'holy shit':['wow','oh wow'],
  'oh shit':['oh no'],
  'bull shit':['nonsense','not true'],
  'are an idiot':['are wrong','are mistaken'],
  'is an idiot':['is wrong','is mistaken'],
  'youre an idiot':['youre wrong','youre mistaken'],
  'you idiot':['you are wrong','you are mistaken'],
  'you moron':['you are wrong','you are mistaken'],
  'you suck':['you are not good at this','i disagree with you'],
  'that sucks':['thats too bad','that is too bad'],
  'sucks so bad':['is really bad','is very bad'],
  'sucks so much':['is really bad','is very bad'],
  'sucks ass':['is bad','is not good'],
  'kill yourself':[], // harm text is never swapped
  // single words
  'sucks':['is bad','is weak','is not good'],
  'suck':['are bad','are not good'],
  'sucked':['was bad','was not good'],
  'stupid':['silly','unwise'],
  'stupidest':['silliest','worst'],
  'stupidity':['silliness','mistakes'],
  'dumb':['silly','unwise'],
  'dumbest':['silliest','worst'],
  'idiot':['person','someone'],
  'idiots':['people'],
  'idiotic':['silly','unwise'],
  'moron':['person'],
  'morons':['people'],
  'moronic':['silly','unwise'],
  'imbecile':['person'],
  'cretin':['person'],
  'dunce':['person'],
  'loser':['person'],
  'losers':['people'],
  'jackass':['person'],
  'asshole':['rude person','person'],
  'assholes':['rude people','people'],
  'arsehole':['rude person','person'],
  'bastard':['rude person','person'],
  'bastards':['rude people','people'],
  'dickhead':['rude person'],
  'douchebag':['rude person'],
  'douche':['rude person'],
  'prick':['rude person'],
  'scumbag':['bad person'],
  'scum':['bad people'],
  'pathetic':['sad','weak'],
  'worthless':['not useful','useless'],
  'garbage':['bad','weak'],
  'trash':['bad','weak'],
  'disgusting':['awful','unpleasant'],
  'ignorant':['uninformed','mistaken'],
  'ignorance':['lack of knowledge'],
  'shitty':['bad','weak'],
  'crappy':['bad','weak'],
  'crap':['stuff','nonsense'],
  'bullshit':['nonsense','not true'],
  'bullcrap':['nonsense'],
  'horseshit':['nonsense'],
  'shit':['stuff','mess'],
  'fucking':['really',''],
  'fuckin':['really',''],
  'freaking':['really',''],
  'goddamn':['really',''],
  'damn':['really',''],
  'damned':[''],
  'bloody':['really',''],
  'fucked':['broken','ruined'],
  'wtf':['what','wow'],
  'stfu':['please stop'],
  'gtfo':['please go away'],
  'ffs':['oh no','come on'],
  'lame':['weak','boring'],
  'hate':['dislike','really dislike'],
  'hated':['did not like'],
  'hates':['does not like'],
  'hating':['disliking'],
  'ugly':['plain','not pretty'],
  'weirdo':['odd person'],
  'troll':['person'],
  'trolls':['people'],
  'clown':['person'],
  'clowns':['people'],
};
const MAX_WORDS=4;
const norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const words=s=>norm(s).split(' ').filter(Boolean);
const key=s=>words(s).join(' ');
const TABLE=new Map(Object.entries(LIST).map(([k,v])=>[key(k),v]));
// Same length rule as the server (kinded-core.js): one word may become 2; otherwise about the same length.
const limit=n=>n===1?2:Math.min(Math.ceil(n*1.3),n+5);
function kindWords(){return g.KINDED_KIND_WORDS||(typeof require==='function'?require('./kind-words.js'):null);}
// Why a rewrite would be refused, or '' when it passes the word and length checks.
function problem(from,to){
  const fw=words(from),tw=words(to),kind=kindWords();
  if(!tw.length)return 'empty';
  if(norm(from)===norm(to))return 'same';
  if(tw.length>limit(fw.length))return 'long';
  if(!/^[A-Za-z ,.'’!?\-;:"()]+$/.test(to.trim()))return 'symbols';
  if(kind&&tw.some(w=>!kind.has(w)))return 'words';
  if(kind?.groups&&tw.some(w=>kind.groups.has(w)&&!fw.includes(w)))return 'group';
  if(kind?.harsh&&fw.length<3&&!fw.some(w=>kind.harsh.has(w)))return 'short';
  return '';
}
// Split into word tokens that keep their place in the original text.
function tokens(text){const out=[];const re=/[A-Za-z’']+/g;let m;while((m=re.exec(text)))out.push({raw:m[0],w:norm(m[0]),start:m.index,end:m.index+m[0].length});return out.filter(t=>t.w);}
function matches(text){
  const t=tokens(text),found=[];
  for(let i=0;i<t.length;){
    let hit=null;
    for(let n=Math.min(MAX_WORDS,t.length-i);n>=1;n--){const k=t.slice(i,i+n).map(x=>x.w).join(' ');if(TABLE.has(k)){hit={start:t[i].start,end:t[i+n-1].end,raw:text.slice(t[i].start,t[i+n-1].end),options:TABLE.get(k)};i+=n;break;}}
    if(hit)found.push(hit);else i++;
  }
  return found;
}
function apply(text,found,pick){
  let out='',at=0;
  found.forEach((f,ix)=>{let rep=f.options[Math.min(pick[ix],f.options.length-1)];if(/^[A-Z]/.test(f.raw)&&rep)rep=rep[0].toUpperCase()+rep.slice(1);if(/^[A-Z]{2,}$/.test(f.raw)&&f.raw.length<=4)rep=rep.charAt(0).toUpperCase()+rep.slice(1);out+=text.slice(at,f.start)+rep;at=f.end;});
  out+=text.slice(at);
  // tidy spaces left by removed words, and a lone "i" becomes "I"
  return out.replace(/\s+([,.!?;:])/g,'$1').replace(/\s{2,}/g,' ').replace(/\bi\b/g,'I').replace(/\b([Aa]) (?=[aeiouAEIOU])/g,'$1n ').trim();
}
// Returns up to `max` kinder versions that pass the checks. Empty list = no idea yet; the person writes their own.
function suggest(text,max=3){
  text=String(text||'').normalize('NFKC').replace(/\s+/g,' ').trim();
  const found=matches(text);
  if(!found.length||found.some(f=>!f.options.length))return [];
  const depth=Math.max(...found.map(f=>f.options.length)),out=[];
  for(let d=0;d<depth&&out.length<max;d++){
    // first try every match on option d; then mix (each match falls back to its own first option)
    for(const pick of [found.map(()=>d),...found.map((_,ix)=>found.map((__,j)=>j===ix?d:0))]){
      const s=apply(text,found,pick);
      if(!problem(text,s)&&!out.includes(s))out.push(s);
      if(out.length>=max)break;
    }
  }
  return out;
}
const api={suggest,problem,LIST,limit};
if(typeof module!=='undefined')module.exports=api;else g.KindedSwaps=api;
})(typeof globalThis!=='undefined'?globalThis:this);
