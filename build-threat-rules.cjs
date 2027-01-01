'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const out=process.env.KINDED_SHIELD_OUTPUT_DIR||path.join(__dirname,'kinded-core','shield-data'),src=process.env.KINDED_SHIELD_SOURCE_DIR||path.join(__dirname,'evidence-private','shield-source');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const official=['sphereshiftlabs.com','wikipedia.org','google.com','bing.com','duckduckgo.com','youtube.com','github.com'];
const domain=s=>s.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/i.test(s)&&!(/^\d+\.\d+\.\d+\.\d+$/.test(s));
const meta={sources:[],rulesets:[]},malwareParts=[];
for(const cat of ['phishing','malware','scam']){
 const b=fs.readFileSync(path.join(src,cat+'-nl.txt')),t=b.toString('utf8'),hosts=new Set();
 for(const raw of t.split(/\r?\n/)){const h=raw.trim().toLowerCase();if(domain(h)&&!official.some(d=>h===d||h.endsWith('.'+d)))hosts.add(h)}
 const a=[...hosts].sort(),rules=[];
 for(let i=0;i<a.length;i+=1000)rules.push({id:rules.length+1,priority:200,action:{type:'redirect',redirect:{extensionPath:'/blocked.html?cat=threat'}},condition:{resourceTypes:['main_frame','sub_frame'],requestDomains:a.slice(i,i+1000)}});
 // Block subresource traffic too; main/sub frame requests receive the explanatory screen.
 for(let i=0;i<a.length;i+=1000)rules.push({id:rules.length+1,priority:200,action:{type:'block'},condition:{resourceTypes:['script','image','stylesheet','object','xmlhttprequest','media','font','ping','websocket','other'],requestDomains:a.slice(i,i+1000)}});
 if(cat==='malware'){meta.malwareDomains=a.length;for(let i=0;i<rules.length;i+=1000){const part=rules.slice(i,i+1000),name='threat-malware-'+(i/1000+1)+'.json',body=Buffer.from(JSON.stringify(part));fs.writeFileSync(path.join(out,name),body);malwareParts.push({id:'threat_malware_'+(i/1000+1),path:'shield-data/'+name,rules:part.length,sha256:sha(body)})}}
 meta.sources.push({cat,url:'https://raw.githubusercontent.com/blocklistproject/Lists/master/alt-version/'+cat+'-nl.txt',sha256:sha(b),license:'MIT (list header); repository Unlicense',attribution:'The Block List Project',modified:t.match(/^# Last modified: (.*)$/m)?.[1]});
 if(cat!=='malware'){const file='threat-'+cat+'.json',body=Buffer.from(JSON.stringify(rules));fs.writeFileSync(path.join(out,file),body);meta.rulesets.push({id:'threat_'+cat,path:'shield-data/'+file,domains:a.length,rules:rules.length,sha256:sha(body)})}
}
const google=['google.com','google.co.uk','google.ca','google.de','google.fr','google.co.in','google.com.au','google.co.jp','google.es','google.it','google.com.br','google.com.mx','google.nl','google.co.nz','google.ch','google.se','google.pl','google.co.za','google.com.sg','google.com.hk','google.co.kr','google.com.tw','google.com.tr','google.ie','google.be','google.at','google.dk','google.no','google.fi','google.pt','google.gr','google.cz','google.ro','google.hu','google.co.id','google.com.ar','google.cl','google.com.co','google.com.pe','google.ae','google.com.sa','google.co.il','google.com.eg','google.com.ng','google.com.pk','google.com.bd','google.com.ua','google.ru'];
const safe=[];
for(const [domains,pattern,key,value] of [[google,'/search','safe','active'],[['bing.com'],'/search','adlt','strict'],[['duckduckgo.com'],'','kp','1']]){
 const condition={requestDomains:domains,resourceTypes:['main_frame','sub_frame'],regexFilter:'^https?://[^/?#]+'+(pattern||'/')+(pattern?'([?#]|$)':'[^#]*[?&]q=')};
 // Identical redirect is ignored by Chromium, so the transform cannot loop once the correct value is present.
 safe.push({id:safe.length+1,priority:80,action:{type:'redirect',redirect:{transform:{queryTransform:{addOrReplaceParams:[{key,value}]}}}},condition});
}
safe.push({id:safe.length+1,priority:80,action:{type:'modifyHeaders',requestHeaders:[{header:'YouTube-Restrict',operation:'set',value:'Strict'}]},condition:{requestDomains:['youtube.com','youtube-nocookie.com','youtube.googleapis.com','youtubei.googleapis.com'],resourceTypes:['main_frame','sub_frame','xmlhttprequest','script','other']}});
const sb=Buffer.from(JSON.stringify(safe));fs.writeFileSync(path.join(out,'safe-search.json'),sb);meta.rulesets.push({id:'safe_search',path:'shield-data/safe-search.json',rules:safe.length,sha256:sha(sb)});meta.rulesets.push(...malwareParts);fs.writeFileSync(path.join(out,'threat-provenance.json'),JSON.stringify(meta,null,2)+'\n');console.log(JSON.stringify(meta,null,2));
