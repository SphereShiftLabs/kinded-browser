'use strict';
(() => {
  const SELECTORS = ['shreddit-comment [slot="comment"]','[id^="comment-rtjson-content-"]','.thing.comment .usertext-body .md','.Comment .RichTextJSON-root','[data-testid="comment-content"]'];
  const SELECTOR = SELECTORS.join(','), records = new Map(), pending = new Set();
  const excluded = 'script,style,noscript,input,textarea,select,button,[contenteditable="true"],[role="textbox"]';
  const protectedSelector = 'a,code,pre,blockquote,kbd,samp,svg,math';
  const blocks = new Set(['P','DIV','LI','UL','OL','BR','BLOCKQUOTE','PRE']);
  let engine, settings = {enabled:false,decisions:{}}, scheduled=false, observer, failed=false, mineDecisions={};
  let root = document.documentElement;
  const markReady = () => {root ||= document.documentElement;root?.setAttribute('data-kinder-ready','true');};
  const watchdog = setTimeout(() => {failed=true;markReady();root?.removeAttribute('data-kinder-enabled');}, 1800);
  function extract(target) {
    let text=''; const nodes=[],protectedRanges=[];
    const newline=()=>{if(text&&!text.endsWith('\n'))text+='\n';};
    function walk(node,protectedText) {
      if(node.nodeType===Node.TEXT_NODE) {
        const start=text.length;text+=node.data;nodes.push({node,start,end:text.length});
        if(protectedText&&node.data.length)protectedRanges.push({start,end:text.length});return;
      }
      if(node.nodeType!==Node.ELEMENT_NODE||node.matches(excluded))return;
      const block=blocks.has(node.tagName);if(block)newline();
      const protect=protectedText||node.matches(protectedSelector);
      for(const child of node.childNodes)walk(child,protect);
      if(block)newline();
    }
    walk(target,false);return {text,nodes,protectedRanges};
  }
  function checked(target){target.setAttribute('data-kinder-checked','true');for(const child of target.querySelectorAll(SELECTOR))child.setAttribute('data-kinder-checked','true');}
  function restore(target) {
    const record=records.get(target);if(!record)return;
    for(const part of record.parts)if(part.node.isConnected&&part.node.data===part.applied)part.node.data=part.original;
    records.delete(target);
  }
  function processTarget(target) {
    if(!target.isConnected){records.delete(target);return;}
    if(target.closest(excluded)){checked(target);return;}
    const prior=records.get(target);
    if(prior&&prior.parts.every(p=>p.node.isConnected&&p.node.data===p.applied)&&extract(target).text===prior.renderedText){checked(target);return;}
    restore(target);
    if(!settings.enabled||failed){checked(target);return;}
    const original=extract(target);
    if(original.nodes.length>500||original.protectedRanges.length>256){checked(target);return;}
    const result=engine.analyze(original.text,{mode:'approved',decisions:{...(settings.decisions||{}),...mineDecisions},protectedRanges:original.protectedRanges});
    if(result.edits.length) {
      const values=new Map(original.nodes.map(p=>[p.node,p.node.data]));
      for(const edit of [...result.edits].reverse()) {
        const affected=original.nodes.filter(p=>p.start<edit.end&&p.end>edit.start);
        if(!affected.length)throw Error('Unmapped edit');
        for(let i=affected.length-1;i>=0;i--) {
          const part=affected[i],value=values.get(part.node),a=Math.max(0,edit.start-part.start),b=Math.min(part.end-part.start,edit.end-part.start);
          values.set(part.node,value.slice(0,a)+(i===0?edit.after:'')+value.slice(b));
        }
      }
      const parts=original.nodes.map(p=>({node:p.node,original:p.node.data,applied:values.get(p.node)}));
      for(const p of parts)p.node.data=p.applied;
      // Check the rendered text against the engine's verified plan; roll back if DOM mapping changed it.
      const renderedText=extract(target).text;
      if(renderedText!==result.text){for(const p of parts)p.node.data=p.original;}
      else records.set(target,{parts,renderedText});
    }
    checked(target);
  }
  function observe(){observer.observe(document,{subtree:true,childList:true,characterData:true});}
  function flush() {
    scheduled=false;observer.disconnect();
    try {
      let count=0;
      for(const target of pending){pending.delete(target);processTarget(target);if(++count>=40)break;}
      for(const target of records.keys())if(!target.isConnected)records.delete(target);
    } catch {
      failed=true;root?.removeAttribute('data-kinder-enabled');for(const target of records.keys())restore(target);
    } finally {markReady();observe();}
    if(pending.size){scheduled=true;requestAnimationFrame(flush);}
  }
  function queue(target) {
    if(!target||target.nodeType!==Node.ELEMENT_NODE)return;
    let parent=target.parentElement?.closest(SELECTOR);while(parent){target=parent;parent=target.parentElement?.closest(SELECTOR);}
    pending.add(target);target.removeAttribute('data-kinder-checked');
    if(!scheduled){scheduled=true;queueMicrotask(flush);}
  }
  function discover(node) {
    if(!node)return;
    const element=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;if(!element)return;
    const nearest=element.closest(SELECTOR);if(nearest)queue(nearest);
    if(element.matches(SELECTOR))queue(element);
    for(const target of element.querySelectorAll(SELECTOR))queue(target);
  }
  async function applySettings(next) {
    root ||= document.documentElement;
    settings=next&&typeof next==='object'?next:{enabled:false,decisions:{}};
    observer.disconnect();
    for(const target of records.keys())restore(target);
    root?.toggleAttribute('data-kinder-enabled',!!settings.enabled&&!failed);
    observe();discover(document.body||root);markReady();
  }
  (async()=>{
    const loadMine=async()=>{const data=await KindedPageData.get(KinderMine.KEY),built=await KinderMine.engine(KinderBetaCatalog,data[KinderMine.KEY]);engine=built.engine;mineDecisions=built.decisions;};
    await loadMine();
    observer=new MutationObserver(changes=>{
      for(const change of changes){discover(change.target);for(const node of change.addedNodes||[])discover(node);}
    });
    clearTimeout(watchdog);failed=false;
    const state=await KindedPageData.get('kinderBeta');await applySettings(state.kinderBeta);
    KindedPageData.onChange((changes,area)=>{if(area!=='local')return;if(changes[KinderMine.KEY])loadMine().then(()=>applySettings(settings)).catch(()=>{});else if(changes.kinderBeta)applySettings(changes.kinderBeta.newValue);});
    document.addEventListener('DOMContentLoaded',()=>discover(document.body),{once:true});
  })().catch(()=>{clearTimeout(watchdog);failed=true;markReady();root?.removeAttribute('data-kinder-enabled');});
})();
