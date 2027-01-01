(function attachKinderTrial(root) {
  'use strict';
  const VERSION = '0.4.0-candidate';
  const MAX_LENGTH = 32768, MAX_TOKENS = 2048;
  const SHAPES = new Set(['word', 'command', 'emphasis']);
  const TIERS = new Set(['expletive', 'crude', 'insult']);
  const SCOPES = new Set(['message', 'sentence']);
  const SET_KEYS = ['prev', 'prev2', 'prev3', 'next', 'next2'];
  const NOT_KEYS = ['notPrev', 'notPrev2', 'notNext', 'notNext2'];
  const OFFSET = {prev: -1, prev2: -2, prev3: -3, next: 0, next2: 1, notPrev: -1, notPrev2: -2, notNext: 0, notNext2: 1};
  const OTHER_KEYS = new Set(['negBefore', 'anyBefore', 'nextCap', 'question']);
  const EMPHASIS_BLOCK = new Set(['not', 'no', 'never', 'nor', 'neither', 'nobody', 'nothing', 'hardly', 'barely', 'if', 'unless']);
  const QUOTE_CHARS = new Set(['"', '“', '”', '‘', '«', '»', '`']);
  const APOSTROPHES = new Set(["'", '’']);
  const CONTRACTION_END = new Set(['t', 's', 'm', 're', 've', 'll', 'd']);
  const clone = x => JSON.parse(JSON.stringify(x));
  const stable = x => Array.isArray(x) ? '[' + x.map(stable).join(',') + ']' :
    x && typeof x === 'object' ? '{' + Object.keys(x).sort().map(k => JSON.stringify(k)+':'+stable(x[k])).join(',') + '}' : JSON.stringify(x);
  function freeze(x) { Object.freeze(x); for(const v of Object.values(x))if(v&&typeof v==='object'&&!Object.isFrozen(v))freeze(v); return x; }
  async function digest(x) {
    const data = new TextEncoder().encode(stable(x));
    const bytes = await root.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
  }
  const isLetter = c => (c>=65&&c<=90)||(c>=97&&c<=122);
  const isDigit = c => c>=48&&c<=57;
  const isSpace = ch => ch===' '||ch==='\t'||ch==='\n'||ch==='\r'||ch==='\f'||ch==='\v'||ch===' '||/\s/u.test(ch);
  // One pass, one token per letter-run or single other character. Linear in the text length.
  function tokenize(text) {
    const tokens = [];
    for(let i=0;i<text.length;) {
      const start=i;
      if(isSpace(text[i])) { i++; continue; }
      if(isLetter(text.charCodeAt(i))) { i++; while(i<text.length && isLetter(text.charCodeAt(i)))i++; }
      else i++;
      const raw=text.slice(start,i);
      tokens.push({start,end:i,raw,word:raw.toLowerCase(),letters:isLetter(raw.charCodeAt(0))});
      if(tokens.length>MAX_TOKENS)return {tokens:[],limited:true};
    }
    return {tokens,limited:false};
  }
  // Sentences end at . ! ? followed by whitespace or the end, or at a line break. One pass.
  function sentences(tokens,text) {
    const out=[]; let current=[];
    const close=(term,irregular,question)=>{ if(current.length||term)out.push({tokens:current,term,irregular,question}); current=[]; };
    for(let i=0;i<tokens.length;i++) {
      const tok=tokens[i], next=tokens[i+1];
      const isTerm=tok.raw==='.'||tok.raw==='!'||tok.raw==='?';
      if(isTerm) {
        let j=i; while(tokens[j+1]&&tokens[j+1].start===tokens[j].end&&/^[.!?]$/.test(tokens[j+1].raw))j++;
        const last=tokens[j], after=text[last.end];
        if(after===undefined||isSpace(after)) { close(tok,j>i,text.slice(tok.start,last.end).includes('?')); i=j; continue; }
        for(let k=i;k<=j;k++)current.push(tokens[k]); i=j; continue;
      }
      current.push(tok);
      if(next&&/[\r\n]/.test(text.slice(tok.end,next.start)))close(null,false,false);
    }
    close(null,false,false);
    return out;
  }
  function caseLike(original,replacement) {
    if(original===original.toUpperCase()&&/[A-Z]/.test(original))return replacement.toUpperCase();
    if(/^[A-Z][a-z]*$/.test(original))return replacement[0].toUpperCase()+replacement.slice(1);
    return replacement;
  }
  function overlaps(a,b){return a.start<b.end&&b.start<a.end;}
  function unchanged(text,reason,extra={}) {
    return {version:VERSION,status:'unchanged',original:text,text,edits:[],reason,
      integrity:{outsideEditsUnchanged:true,authorizedPlan:true},
      semanticJudgment:'not_evaluated',dangerAssessment:'not_performed',...extra};
  }
  function checkRanges(ranges,length) {
    return Array.isArray(ranges)&&ranges.length<=256&&ranges.every(r=>
      r&&Number.isInteger(r.start)&&Number.isInteger(r.end)&&r.start>=0&&r.end>r.start&&r.end<=length);
  }
  // A quotation mark, or talk about wording, means a swap could make the comment false.
  function talksAboutWording(tokens,text,wording) {
    for(const tok of tokens) {
      if(tok.letters) { if(wording.has(tok.word))return true; continue; }
      if(QUOTE_CHARS.has(tok.raw))return true;
      if(APOSTROPHES.has(tok.raw)) {
        if(isLetter(text.charCodeAt(tok.start-1)))continue;            // you're, idiots', fuckin'
        if(isLetter(text.charCodeAt(tok.end))&&tok.start>0&&isSpace(text[tok.start-1])) {   // "don 't" as some sites split it
          let j=tok.end; while(j<text.length&&isLetter(text.charCodeAt(j)))j++;
          if(CONTRACTION_END.has(text.slice(tok.end,j).toLowerCase()))continue;
        }
        return true;
      }
    }
    return false;
  }
  function edit(text,start,end,after,rule,anchor) {
    return {start,end,before:text.slice(start,end),after,ruleId:rule.id,fingerprint:rule.fingerprint,anchor:anchor===undefined?start:anchor};
  }
  // Whole-sentence shapes kept from rounds one and two: exact commands, and "bloody" before a listed adjective.
  function matchTemplate(sentence,text,lookup,wholeMessage) {
    const t=sentence.tokens;
    if(!t.length||sentence.irregular||sentence.question)return null;
    const usable=rule=>rule&&(rule.scope==='sentence'||wholeMessage)?rule:null;
    const find=(shape,expression)=>usable(lookup.get(shape+'|'+expression));
    if(t.length<=4&&t.every(x=>x.letters)) {
      const rule=find('command',t.map(x=>x.word).join(' '));
      if(rule) {
        const next=rule.replacement.split(' ');
        let after;
        if(next.length===t.length)after=t.map((x,i)=>caseLike(x.raw,next[i])+(i<t.length-1?text.slice(x.end,t[i+1].start):'')).join('');
        else {
          const caps=t.every(x=>x.raw===x.raw.toUpperCase());
          after=caps?rule.replacement.toUpperCase():caseLike(t[0].raw,next[0])+rule.replacement.slice(next[0].length);
        }
        return edit(text,t[0].start,t[t.length-1].end,after,rule);
      }
    }
    for(let b=1;b<=3&&b+2<t.length;b++) {
      let k=-1;
      if(['is','was','are','were'].includes(t[b].word))k=b+1;
      else if(APOSTROPHES.has(t[b].raw)&&t[b+1]&&['s','re'].includes(t[b+1].word)&&t[b-1].end===t[b].start&&t[b].end===t[b+1].start)k=b+2;
      if(k<0)continue;
      if(!t.slice(0,b).every(x=>x.letters&&!EMPHASIS_BLOCK.has(x.word)))break;
      const rule=t[k]&&t[k].letters?find('emphasis',t[k].word):null;
      const adjective=t[k+1];
      if(rule&&adjective&&adjective.letters&&rule.adjectives.includes(adjective.word)&&(k+2===t.length||(t[k+2].raw===','&&k+3<t.length)))
        return edit(text,t[k].start,t[k].end,caseLike(t[k].raw,rule.replacement),rule);
      break;
    }
    return null;
  }
  async function createEngine(inputCatalog) {
    const catalog=clone(inputCatalog);
    const implementationFingerprint=await digest(attachKinderTrial.toString());
    if(catalog.version!=='0.4.0'||!Array.isArray(catalog.rules)||catalog.rules.length>1500)throw Error('Invalid catalog');
    const wordList=x=>Array.isArray(x)&&x.every(w=>typeof w==='string'&&w.length>0&&w.length<=24);
    if(!catalog.sets||typeof catalog.sets!=='object'||!Object.values(catalog.sets).every(wordList))throw Error('Invalid word sets');
    const G=catalog.guards;
    if(!G||!['wording','reported','harm','negation','conditional'].every(k=>wordList(G[k])))throw Error('Invalid guards');
    const guards={wording:new Set(G.wording),reported:new Set(G.reported),harm:new Set(G.harm),negation:new Set(G.negation),conditional:new Set(G.conditional)};
    if(G.literalContext!==undefined&&!wordList(G.literalContext))throw Error('Invalid literal context guard');
    const literalContext=new Set(G.literalContext||[]);
    const contextFingerprint=await digest({sets:catalog.sets,guards:catalog.guards});
    const expand=(list,stack=[])=>{
      if(!wordList(list))throw Error('Invalid condition list');
      const out=new Set();
      for(const w of list) { if(w[0]==='@') { const name=w.slice(1), s=catalog.sets[name]; if(!s)throw Error('Unknown word set '+w); if(stack.includes(name)||stack.length>24)throw Error('Cyclic word set '+w); for(const x of expand(s,[...stack,name]))out.add(x); } else out.add(w); }
      return out;
    };
    const seen=new Set(), lookup=new Map(), families=new Map(), definitions=new Map();
    for(const rule of catalog.rules) {
      if(!rule||typeof rule.id!=='string'||!/^[-a-z0-9]{1,70}$/.test(rule.id)||seen.has(rule.id))throw Error('Invalid rule identity');
      seen.add(rule.id);
      if(!SHAPES.has(rule.shape)||typeof rule.expression!=='string'||!/^[a-z]+(?: [a-z]+){0,3}$/.test(rule.expression))throw Error('Invalid rule '+rule.id);
      if(rule.shape==='word') {
        if(rule.abstain!==undefined&&rule.abstain!==true)throw Error('Invalid abstain flag');
        const when=rule.when||{};
        for(const key of Object.keys(when))if(!SET_KEYS.includes(key)&&!NOT_KEYS.includes(key)&&!OTHER_KEYS.has(key))throw Error('Unknown condition '+key);
        const compiled={sets:[],nots:[]};
        for(const key of SET_KEYS)if(when[key])compiled.sets.push([OFFSET[key],expand(when[key])]);
        for(const key of NOT_KEYS)if(when[key])compiled.nots.push([OFFSET[key],expand(when[key])]);
        if(when.negBefore!==undefined) { if(!Number.isInteger(when.negBefore)||when.negBefore<1||when.negBefore>8)throw Error('Invalid negBefore'); compiled.negBefore=when.negBefore; }
        if(when.anyBefore!==undefined) { const a=when.anyBefore; if(!a||!Number.isInteger(a.window)||a.window<1||a.window>8)throw Error('Invalid anyBefore'); compiled.anyBefore={set:expand(a.words),window:a.window}; }
        if(when.nextCap!==undefined) { if(typeof when.nextCap!=='boolean')throw Error('Invalid nextCap'); compiled.nextCap=when.nextCap; }
        if(when.question!==undefined) { if(typeof when.question!=='boolean')throw Error('Invalid question'); compiled.question=when.question; }
        definitions.set(rule.id,compiled);
        const first=rule.expression.split(' ')[0];
        if(!families.has(first))families.set(first,[]);
        families.get(first).push(rule);
      } else {
        if(!SCOPES.has(rule.scope))throw Error('Invalid scope');
        const key=rule.shape+'|'+rule.expression;
        if(lookup.has(key))throw Error('Duplicate shape and expression');
        lookup.set(key,rule);
        if(rule.shape==='emphasis'&&(!Array.isArray(rule.adjectives)||!rule.adjectives.length||!rule.adjectives.every(a=>/^[a-z]+$/.test(a))))throw Error('Explicit adjective list required');
      }
      if(rule.abstain) { if(rule.replacement!==undefined||typeof rule.why!=='string'||!rule.why)throw Error('Abstain rule needs a reason and no replacement'); continue; }
      if(typeof rule.approved!=='boolean'||typeof rule.replacement!=='string'||!/^[a-z]+(?: [a-z]+){0,3}$/.test(rule.replacement)||rule.expression===rule.replacement)throw Error('Invalid substitution');
      if(rule.shape==='word'&&!TIERS.has(rule.tier))throw Error('Invalid tier');
      if(!Array.isArray(rule.exclusions)||!Array.isArray(rule.examples)||!rule.rationale||!rule.risk)throw Error('Review evidence required');
    }
    // An approval covers the rule, the engine code, the shared word lists and guards, and every
    // other rule for the same word (their order decides which one fires).
    const snapshots=new Map([...families].map(([first,list])=>[first,clone(list)]));
    for(const rule of catalog.rules) {
      if(rule.abstain)continue;
      const family=rule.shape==='word'?snapshots.get(rule.expression.split(' ')[0]):[];
      rule.fingerprint=await digest({definition:clone(rule),implementationFingerprint,contextFingerprint,family});
    }
    freeze(catalog);
    for(const rule of catalog.rules)if(rule.shape==='word') { const c=definitions.get(rule.id); c.words=rule.expression.split(' '); c.out=rule.abstain?null:rule.replacement.split(' '); }
    const word=(ctx,i)=>i<0?'^':i>=ctx.length?'$':ctx[i].letters?ctx[i].word:ctx[i].raw;
    const has=(set,ctx,i)=>set.has(word(ctx,i))||(i>=0&&i<ctx.length&&!ctx[i].letters&&!isDigit(ctx[i].raw.charCodeAt(0))&&set.has('#p'));
    function conditions(c,ctx,i,sentence) {
      const k=c.words.length;
      for(const [offset,set] of c.sets)if(!has(set,ctx,offset<0?i+offset:i+k+offset))return false;
      for(const [offset,set] of c.nots)if(has(set,ctx,offset<0?i+offset:i+k+offset))return false;
      if(c.negBefore) { let found=false; for(let j=i-1;j>=0&&j>=i-c.negBefore;j--)if(ctx[j].letters&&guards.negation.has(ctx[j].word))found=true; if(!found)return false; }
      if(c.anyBefore) { let found=false; for(let j=i-1;j>=0&&j>=i-c.anyBefore.window;j--)if(ctx[j].letters&&c.anyBefore.set.has(ctx[j].word))found=true; if(!found)return false; }
      if(c.nextCap!==undefined) { const n=ctx[i+k]; if((!!n&&n.letters&&/^[A-Z][a-z]/.test(n.raw))!==c.nextCap)return false; }
      if(c.question!==undefined&&sentence.question!==c.question)return false;
      return true;
    }
    // Word-level pass. The first rule for a word whose neighbourhood matches decides; an abstain rule means hands off.
    function matchWords(sentence,text,blocked,reported,out) {
      const ctx=sentence.tokens.filter(x=>!APOSTROPHES.has(x.raw));
      let firstNegation=Infinity, conditional=false;
      ctx.forEach((x,i)=>{ if(!x.letters)return; if(i<firstNegation&&guards.negation.has(x.word))firstNegation=i; if(guards.conditional.has(x.word))conditional=true; });
      for(let i=0;i<ctx.length;) {
        const tok=ctx[i]; let used=1;
        // Do not interpret part of an identifier, handle, tag, number or non-English word.
        if(tok.letters&&(/[\p{L}\p{N}_@#]/u.test(text[tok.start-1]||'')||/[\p{L}\p{N}_]/u.test(text[tok.end]||''))) { i++; continue; }
        const family=tok.letters?families.get(tok.word):null;
        if(family)for(const rule of family) {
          const c=definitions.get(rule.id), k=c.words.length;
          if(k>1) { let ok=i+k<=ctx.length; for(let j=1;ok&&j<k;j++)ok=ctx[i+j].letters&&ctx[i+j].word===c.words[j]; if(!ok)continue; }
          if(blocked&&overlaps({start:tok.start,end:ctx[i+k-1].end},blocked))break;
          if(!conditions(c,ctx,i,sentence))continue;
          if(rule.abstain)break;
          if(rule.tier==='insult'&&(sentence.question||conditional||firstNegation<i||reported))continue;
          const matched=ctx.slice(i,i+k);
          let after;
          if(c.out.length===k)after=matched.map((x,j)=>caseLike(x.raw,c.out[j])+(j<k-1?text.slice(x.end,matched[j+1].start):'')).join('');
          else {
            const caps=matched.every(x=>x.raw===x.raw.toUpperCase())&&(k>1||matched[0].raw.length>1);
            after=caps?rule.replacement.toUpperCase():caseLike(matched[0].raw,c.out[0])+rule.replacement.slice(c.out[0].length);
          }
          let start=tok.start;
          // "an idiot" -> "a fool": the article is part of the recorded edit, with its spacing kept.
          const article=ctx[i-1];
          if(article&&article.letters&&(article.word==='a'||article.word==='an')) {
            const wanted=/^[aeiou]/.test(c.out[0])?'an':'a';
            if(article.word!==wanted) { start=article.start; after=caseLike(article.raw,wanted)+text.slice(article.end,tok.start)+after; }
          }
          out.push(edit(text,start,matched[k-1].end,after,rule,tok.start)); used=k; break;
        }
        i+=used;
      }
    }
    function prepare(text,options={}) {
      if(typeof text!=='string')throw TypeError('Text must be a string');
      if(text.length>MAX_LENGTH)return {result:unchanged(text,'length-limit',{status:'not_analyzed'})};
      if(options.context&&String(options.context).trim())return {result:unchanged(text,'separate-context-not-supported')};
      let ranges=options.protectedRanges||[];
      if(!checkRanges(ranges,text.length))return {result:unchanged(text,'invalid-protected-ranges',{status:'not_analyzed'})};
      const parsed=tokenize(text);
      if(parsed.limited)return {result:unchanged(text,'token-limit',{status:'not_analyzed'})};
      // Bound token work before looking for URLs; skip the email scan entirely when there is no @.
      const automatic=[...text.matchAll(/(?:https?:\/\/|www\.)[^\s<>"`]+/gi),...(text.includes('@')?[...text.matchAll(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)]:[])].map(m=>({start:m.index,end:m.index+m[0].length}));
      ranges=[...ranges,...automatic];
      if(parsed.tokens.some(x=>x.letters&&literalContext.has(x.word)))return {result:unchanged(text,'literal-context-untouched')};
      const mode=options.mode||'approved';
      if(!['approved','candidate'].includes(mode))throw Error('Invalid mode');
      const list=sentences(parsed.tokens,text), wholeMessage=list.length===1;
      const reported=parsed.tokens.some(x=>x.letters&&guards.reported.has(x.word));
      const matched=[];
      for(const sentence of list) {
        const template=matchTemplate(sentence,text,lookup,wholeMessage);
        if(template)matched.push(template);
        matchWords(sentence,text,template,reported,matched);
      }
      for(let i=matched.length-1;i>=0;i--)if(automatic.some(range=>overlaps(matched[i],range)))matched.splice(i,1);
      matched.sort((a,b)=>a.start-b.start);
      if(!matched.length)return {result:unchanged(text,'no-supported-construction')};
      if(talksAboutWording(parsed.tokens,text,guards.wording))return {result:unchanged(text,'comment-discusses-wording',{matchedRuleId:matched[0].ruleId})};
      // Not threat detection. If a word that could signal harm is present, the whole comment is left exactly as written.
      if(parsed.tokens.some(x=>x.letters&&guards.harm.has(x.word)))return {result:unchanged(text,'possible-harm-untouched',{matchedRuleId:matched[0].ruleId})};
      if(matched.some(e=>ranges.some(range=>overlaps(e,range))))return {result:unchanged(text,'protected-span',{matchedRuleId:matched[0].ruleId})};
      const edits=[], blocked=[];
      for(const e of matched) {
        const decision=options.decisions?.[e.ruleId];
        // Catalog flags alone never stand in for the owner's fingerprint-bound review.
        const approved=decision?.status==='approved'&&decision.fingerprint===e.fingerprint;
        if(mode==='approved'&&!approved)blocked.push(e.ruleId); else edits.push(e);
      }
      if(!edits.length)return {result:unchanged(text,'rule-not-approved',{matchedRuleId:blocked[0],unapprovedRuleIds:blocked})};
      return {edits,blocked,mode};
    }
    function apply(text,edits) {
      let output='', cursor=0;
      for(const e of edits) { output+=text.slice(cursor,e.start)+e.after; cursor=e.end; }
      return output+text.slice(cursor);
    }
    function verifyPlan(text,edits,options={}) {
      try {
        const planned=prepare(text,options);
        if(planned.result||!Array.isArray(edits)||stable(edits)!==stable(planned.edits))return {ok:false,reason:'unauthorized-plan'};
        let cursor=0;
        for(const e of edits) {
          if(e.start<cursor||!e.after||e.after===e.before||text.slice(e.start,e.end)!==e.before)return {ok:false,reason:'invalid-edit'};
          cursor=e.end;
        }
        const output=apply(text,edits);
        // Walk both strings and confirm every stretch outside a recorded edit is identical.
        let a=0,b=0;
        for(const e of edits) {
          if(output.slice(b,b+(e.start-a))!==text.slice(a,e.start))return {ok:false,reason:'outside-edit-changed'};
          b+=e.start-a;
          if(output.slice(b,b+e.after.length)!==e.after)return {ok:false,reason:'outside-edit-changed'};
          b+=e.after.length;a=e.end;
        }
        if(output.slice(b)!==text.slice(a))return {ok:false,reason:'outside-edit-changed'};
        return {ok:true,text:output,outsideEditsUnchanged:true};
      } catch {return {ok:false,reason:'invalid-plan'};}
    }
    const byId=new Map(catalog.rules.map(r=>[r.id,r]));
    function analyze(text,options={}) {
      const planned=prepare(text,options);if(planned.result)return planned.result;
      const checked=verifyPlan(text,planned.edits,options);
      if(!checked.ok)return unchanged(text,'integrity-failed',{integrity:{outsideEditsUnchanged:false,authorizedPlan:false}});
      const rules=[...new Set(planned.edits.map(e=>e.ruleId))].map(id=>byId.get(id));
      return {version:VERSION,status:planned.mode==='candidate'?'candidate':'softened',original:text,text:checked.text,
        edits:planned.edits,reason:'supported-construction',unapprovedRuleIds:planned.blocked,
        optionalProfanityOnly:rules.every(r=>r.shape==='emphasis'||r.tier==='expletive'||(r.tier==='crude'&&r.sense!=='PERSON')),
        integrity:{outsideEditsUnchanged:true,authorizedPlan:true},
        semanticJudgment:'not_evaluated',dangerAssessment:'not_performed',risk:[...new Set(rules.map(r=>r.risk))].join(' ')};
    }
    return Object.freeze({version:VERSION,catalog,analyze,verifyPlan,implementationFingerprint,contextFingerprint,
      limits:Object.freeze({maxLength:MAX_LENGTH,maxTokens:MAX_TOKENS}),catalogFingerprint:await digest(catalog)});
  }
  const api={VERSION,createEngine,digest,stable,tokenize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.KinderTrial=Object.freeze(api);
})(globalThis);

