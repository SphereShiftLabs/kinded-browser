'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=__dirname,dir=process.env.KINDED_SHIELD_OUTPUT_DIR||path.join(root,'kinded-core','shield-data'),sources=process.env.KINDED_SHIELD_SOURCE_DIR||path.join(root,'evidence-private','shield-source');
const shared=fs.readFileSync(path.join(root,'../shared/clean.cjs'),'utf8');
const src=shared.slice(shared.indexOf('const CATEGORIES'),shared.indexOf('const SETS'));
const data=new Function(src+';return {CATEGORIES,LABELS,WORDS,BRANDS,ALWAYS_OK}')();
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const domain=s=>s.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/i.test(s)&&!(/^\d+\.\d+\.\d+\.\d+$/.test(s));
const escaped=s=>s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
const audit={sources:[],rulesets:[]};
for(const cat of data.CATEGORIES){
 const file=path.join(sources,cat+'-nl.txt');let hosts=[...(data.BRANDS[cat]||[])],raw=null;
 if(fs.existsSync(file)){raw=fs.readFileSync(file);const t=raw.toString('utf8');for(const h of t.split(/\r?\n/)){const v=h.trim().toLowerCase();if(domain(v))hosts.push(v)}audit.sources.push({cat,url:'https://raw.githubusercontent.com/blocklistproject/Lists/master/alt-version/'+cat+'-nl.txt',sha256:sha(raw),license:'MIT (list header); repository Unlicense',attribution:'The Block List Project',modified:t.match(/^# Last modified: (.*)$/m)?.[1]})}
 hosts=[...new Set(hosts)].filter(domain).filter(h=>!data.ALWAYS_OK.some(d=>h===d||h.endsWith('.'+d))).sort();
 const rules=[],redirect={type:'redirect',redirect:{extensionPath:'/blocked.html?cat='+cat}},cond={resourceTypes:['main_frame','sub_frame'],excludedRequestDomains:data.ALWAYS_OK};
 for(let i=0;i<hosts.length;i+=1000)rules.push({id:rules.length+1,priority:100,action:redirect,condition:{...cond,requestDomains:hosts.slice(i,i+1000)}});
 for(const word of data.WORDS[cat]){const re='^https?://([^/?#@]*[.0-9-])?'+escaped(word)+'([.0-9-][^/?#@]*)?([/:?#]|$)';rules.push({id:rules.length+1,priority:100,action:redirect,condition:{...cond,regexFilter:re}})}
 const name='clean-'+cat+'.json',b=Buffer.from(JSON.stringify(rules));fs.writeFileSync(path.join(dir,name),b);
 audit.rulesets.push({id:'clean_'+cat,path:'shield-data/'+name,domains:hosts.length,rules:rules.length,sha256:sha(b)});
}
fs.writeFileSync(path.join(dir,'clean-categories.js'),'globalThis.KindedCleanCategories='+JSON.stringify({categories:data.CATEGORIES,labels:data.LABELS})+';\n');
fs.writeFileSync(path.join(dir,'clean-provenance.json'),JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify(audit,null,2));
