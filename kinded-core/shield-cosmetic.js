'use strict';
(()=>{
 if(window.top!==window)return;let style=null,selectors=null,enabled=true;
 async function update(){if(!enabled){style?.remove();style=null;return}
 if(!selectors)selectors=globalThis.KindedCosmeticSelectors||[];
 if(!enabled||style)return;const css=[];for(const s of selectors){try{document.querySelector(s);css.push(s+'{display:none!important}')}catch{}}
 style=document.createElement('style');style.dataset.kinded='ads';style.textContent=css.join('\n');if(document.documentElement)(document.head||document.documentElement).append(style);else {style=null;document.addEventListener('DOMContentLoaded',()=>update().catch(()=>{}),{once:true})}}
 async function apply(p){enabled=await KindedKidPage.protected()||p?.tools?.adblock!==false;update().catch(()=>{})}
 KindedPageData.get('prefs').then(d=>apply(d.prefs));KindedPageData.onChange((c,a)=>{if(a==='local'&&c.prefs)apply(c.prefs.newValue);if(a==='managed'||(a==='local'&&c.kindedManagedKidLatchV1))KindedPageData.get('prefs').then(d=>apply(d.prefs))});
})();
