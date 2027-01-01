'use strict';
function validateList(data) {
  if (!data || !Array.isArray(data.swaps) || data.swaps.length > 20000) throw new Error('Invalid community list');
  const swaps = data.swaps.filter(s=>s && typeof s.id==='string' && s.id.length<=100 && typeof s.from==='string' && typeof s.to==='string' && s.from.trim().length>=3 && s.from.length<=400 && s.to.length<=600).map(({id,from,to,article})=>({id,from,to,...(article===true?{article:true}:{})}));
  return {swaps, updated: String(data.updated || '').slice(0,80), at: Date.now()};
}

if(typeof module!=='undefined')module.exports=validateList;
