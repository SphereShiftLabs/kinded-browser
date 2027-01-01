const fs=require('fs');
function edit(f,a,b){let t=fs.readFileSync(f,'utf8');if(!t.includes(a))throw Error(f+' '+a);fs.writeFileSync(f,t.replace(a,b))}
edit('manifest.json','"0.6.13"','"0.6.14"');
edit('manifest.json','"homepage": "https://sphereshiftlabs.com/orbits/",','');
edit('worker.js',"if(details.reason==='install' && !d.kindedJourneyV1?.completed)","if(details.reason==='install' && !d.kindedJourneyV1?.completed && !(await chrome.storage.local.get('solarStarted')).solarStarted)");
edit('worker.js',"kinded=welcome'});","kinded=welcome'}); await chrome.storage.local.set({solarStarted:true});");
edit('newtab.html','<div class="home-links">','<div class="home-links"><a href="live.html" style="color:#ffda86;font-weight:800">Kinded Live</a><a href="live.html#mine">My Kinded</a><a href="https://sphereshiftlabs.com/NameOurHome/?onboarding=1&amp;kinded=welcome">Replay solar demo</a>');
edit('lightbar-items.js',"    { id: 'dashboard'", "    { id: 'live', icon: '◉', label: 'Kinded Live', def:true, kind: 'run' },\n    { id: 'mine', icon: '◎', label: 'My Kinded', kind: 'run' },\n    { id: 'dashboard'");
edit('lightbar-settings.js',"'dashboard',","'dashboard','live','mine',");
for(const f of ['sidecar.js','spaces-worker.js'])edit(f,'const urls={',"const urls={live:chrome.runtime.getURL('live.html'),mine:chrome.runtime.getURL('live.html#mine'),");
edit('social-worker.js',"['social.html', 'options.html']","['social.html', 'options.html','live.html']");
edit('social-worker.js',"const d = await get(['socialToken', 'socialAccount', 'socialSeen']);","if(['live','availability'].includes(act)&&await kid())return {status:'closed'}; const d = await get(['socialToken', 'socialAccount', 'socialSeen']);");
edit('newtab-pulse.js',"if (!Array.isArray(j?.pages)) return;","if (!Array.isArray(j?.pages)) return;");
edit('newtab-pulse.js',"catch { return; }","catch { j=null; }");
edit('newtab-pulse.js',"if (!Array.isArray(j?.pages)) return;",`if (!Array.isArray(j?.pages)) {
 const a=document.createElement('a');a.href='live.html';a.textContent='Kinded Live · Public activity unavailable · Check status';a.style.cssText='display:block;text-align:center;color:inherit;padding:16px';document.querySelector('.dashboard')?.after(a);return;
 }`);
edit('newtab-pulse.js',"if (u.protocol !== 'https:')","if (Number(it.people)<5 || !Number.isInteger(it.people) || u.username || u.password || u.search || u.hash || u.protocol !== 'https:')");
edit('view-page.js','if (el.children.length < 3) continue;',`const min=el.matches('[role="feed"][aria-label*="comment" i], [itemprop="commentList"], #comments, .comments, .comment-list, [data-testid="comments"]') ? 1 : 3;
      if (el.children.length < min) continue;`);
edit('view-page.js','g.length < 3','g.length < min');edit('view-page.js','good.length >= 3','good.length >= min');
