(() => {
  'use strict';
  const label = document.querySelector('#hole-label');
  if (!label || !document.querySelector('#sky') || top.location.origin !== location.origin) return;
  const key = 'kindedOrbitHidden';
  const form = document.createElement('form');
  form.id = 'kinded-orbit';
  form.hidden = true;
  form.setAttribute('role','search');
  form.innerHTML = '<i aria-hidden="true"></i><input aria-label="Search the web or enter an address" aria-describedby="orbit-tip" placeholder="Search the web or enter an address" autocomplete="off"><button aria-label="Search">→</button><span role="tooltip" id="orbit-tip">right click this to move it to the blackhole. right click the black hole to restore it.</span>';
  document.body.append(form);
  const input = form.querySelector('input');
  form.onsubmit = e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    const dest = /^https?:\/\//i.test(q) ? q :
      /^(localhost|[\w.-]+\.[a-z\d-]{2,})(:\d+)?([/?#]|$)/i.test(q) ? 'https://' + q :
      'https://sphereshiftlabs.com/start/?q=' + encodeURIComponent(q);
    top.location.href = dest;
  };
  function horizon() {
    const still = document.querySelector('.css-hole')?.getBoundingClientRect();
    if (document.body.classList.contains('nogpu') && still?.width)
      return [still.x+still.width/2,still.y+still.height/2,still.width*.28];
    const gap = label.getBoundingClientRect().top-innerHeight/2;
    return [innerWidth/2,innerHeight/2, gap>0 ? gap*.49 : innerHeight*.065];
  }
  let hidden = false, animation, progress = 0;
  function settle() {
    animation?.remove();
    animation = null;
    progress = Number(hidden);
    form.hidden = hidden;
    form.style.visibility = '';
    if (hidden) label.title = 'Right click the black hole to restore search';
    else label.removeAttribute('title');
  }
  KindedPageData.get(key).then(data => { hidden = !!data[key]; settle(); });
  function toggle(next) {
    hidden = next;
    KindedPageData.hideOrbit(hidden);
    if (animation) return;
    form.hidden = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !form.offsetWidth) {
      settle();
      if (!hidden) input.focus();
      return;
    }
    const rect = form.getBoundingClientRect();
    const texture = capture(rect.width);
    animation = document.createElement('canvas');
    animation.id = 'kinded-tides';
    const scale = Math.min(devicePixelRatio,1.5);
    animation.width = innerWidth*scale;
    animation.height = innerHeight*scale;
    const ctx = animation.getContext('2d');
    ctx.scale(scale,scale);
    document.body.append(animation);
    form.style.visibility = 'hidden';
    const canvas = animation;
    let last;
    function frame(time) {
      if (animation !== canvas) return;
      const delta = last == null ? 0 : (time-last)/1550;
      last = time;
      progress = clamp(progress+(hidden ? delta : -delta));
      draw(ctx,texture,rect,progress);
      if (progress !== Number(hidden)) return requestAnimationFrame(frame);
      settle();
      if (!hidden) input.focus({preventScroll:true});
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize',()=>{if(animation) settle()});
  function onHole(e) {
    const [x,y,r] = horizon();
    return label.contains(e.target) || Math.hypot(e.clientX-x,e.clientY-y) <= Math.max(36,r*1.25);
  }
  window.addEventListener('pointerdown',e=>{
    if(e.button===2 && (form.contains(e.target) || hidden && onHole(e))) e.stopImmediatePropagation();
  },true);
  window.addEventListener('contextmenu',e=>{
    if (!(hidden ? onHole(e) : form.contains(e.target))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toggle(!hidden);
  },true);
  window.addEventListener('keydown',e=>{
    if(e.altKey && e.shiftKey && e.code==='KeyS') {e.preventDefault();toggle(!hidden)}
  },true);

  // Rasterize only the search controls. The original input stays mounted throughout.
  function capture(w) {
    const tex = document.createElement('canvas');
    tex.width = w*2; tex.height = 108;
    const g = tex.getContext('2d');
    g.scale(2,2);
    const bg = g.createLinearGradient(0,0,0,54);
    bg.addColorStop(0,'#211c24'); bg.addColorStop(1,'#0b0b14');
    g.fillStyle=bg; g.strokeStyle='#dfb17c';
    g.beginPath();g.roundRect(.5,.5,w-1,53,27);g.fill();g.stroke();
    g.lineWidth=2;g.beginPath();g.arc(28,26,6.5,0,Math.PI*2);g.moveTo(33,31);g.lineTo(38,36);g.stroke();
    g.fillStyle='#ffd199';g.beginPath();g.arc(w-27,27,19,0,Math.PI*2);g.fill();
    g.fillStyle='#211420';g.font='23px "Segoe UI"';g.textBaseline='middle';g.fillText('→',w-39,26);
    g.beginPath();g.rect(50,0,w-110,54);g.clip();
    g.font=getComputedStyle(input).font;g.fillStyle=input.value?'#fff5ec':'#e1d7d1';
    g.fillText(input.value||input.placeholder,50-input.scrollLeft,26);
    return tex;
  }
  const clamp = x => Math.max(0,Math.min(1,x));
  // Material closer to the middle falls first. Trace the same orbits backwards
  // on return, including the dust, so every fragment has a place to land.
  function draw(g,tex,rect,t) {
    const [cx,cy,r] = horizon(), half = rect.width/2, height = rect.y+27-cy;
    const tau = 2*Math.PI, energy = Math.sin(Math.PI*t)**2;
    g.clearRect(0,0,innerWidth,innerHeight);
    g.save();g.translate(cx,cy);
    function orbit(u,delay=0) {
      const a = clamp((t-.36*u*u-delay)/.6);
      const p = a*a*(3-2*a);
      const turn = 5.8*p*p + .65*p;
      const x = u*half*(1-p), y = height*(1-p)+Math.sign(height)*r*.55*p;
      const c = Math.cos(turn), s = Math.sin(turn);
      return [c*x-s*y,s*x+c*y,p];
    }
    // A hot inner rim and a diffuse, inclined accretion disk.
    g.globalCompositeOperation='lighter';
    const halo=g.createRadialGradient(0,0,r*.78,0,0,r*2.5);
    for(const [stop,color] of [[0,'#ff964000'],[.12,'#fff5c5'],[.16,'#ff9d45aa'],[.33,'#ff642531'],[1,'#e6532300']]) halo.addColorStop(stop,color);
    g.globalAlpha=energy*.86;g.fillStyle=halo;g.fillRect(-3*r,-3*r,6*r,6*r);
    g.save();g.rotate(-.12);g.scale(1,.29);
    for(let i=0;i<56;i++) {
      const angle=i*2.4+t*(5+i%6);
      g.strokeStyle=i%4?'#ffac56':'#fffad8';g.globalAlpha=energy*(1-i/56)*.64;
      g.lineWidth=i%5===0?2.5:.8;
      g.beginPath();g.arc(0,0,r*(1.04+i*.039),angle,angle+.4+i%7*.21);g.stroke();
    }
    g.restore();
    g.globalCompositeOperation='source-over';
    // Warp narrow strips along the tangent of the stretched ribbon.
    const n=Math.ceil(half), step=1/n;
    for(let i=0;i<n;i++) {
      const u=2*i/n-1, [x,y,p]=orbit(u), [xx,yy]=orbit(u+step*2);
      if(p>=1) continue;
      const taper = 1 - Math.min(1,p*5)*Math.abs(u)**14;
      const w=Math.hypot(xx-x,yy-y)+.5, h=54*(1-p)**1.35*taper;
      g.save();g.translate(x,y);g.rotate(Math.atan2(yy-y,xx-x));
      g.globalAlpha=clamp((1-p)*4);
      g.drawImage(tex,i*tex.width/n,0,tex.width/n,108,0,-h/2,w,h);
      g.globalCompositeOperation='lighter';
      g.fillStyle=u<0?'#ff7025':'#569aff';
      g.globalAlpha=Math.sin(Math.PI*p)*.055*taper;
      for (const size of [12,24,38]) g.fillRect(0,-h/2-size,w,h+size*2);
      g.globalAlpha=Math.sin(Math.PI*p)*.78*taper;
      g.fillStyle=u<0?'#ff963e':'#91cfff';g.fillRect(0,-h/2,w,h);
      g.fillStyle='#fffbd9';g.fillRect(0,-h/2,w,1.5);g.fillRect(0,h/2,w,1.5);
      g.restore();
    }
    g.globalCompositeOperation='lighter';
    // Filaments peel away from the edges and wind around the shadow.
    for(let j=0;j<18;j++) {
      const side=j%2?1:-1;
      g.beginPath();
      for(let k=0;k<=90;k++) {
        const [x,y,p]=orbit(side*k/90,.066*Math.sin(j*5));
        const angle=6.45*p*p+j, offset=(1-p)*Math.min(1,p*9)*(24+j*1.6);
        g.lineTo(x+Math.cos(angle)*offset,y+Math.sin(angle)*offset);
      }
      g.globalAlpha=energy*.48;
      g.strokeStyle=side<0?'#ffbd68':'#95ceff';
      g.lineWidth=.8;
      g.stroke();
    }
    for(let i=1;i<=520;i++) {
      const u=2*((i*.618034)%1)-1, seed=Math.sin(i*78.9), lag=seed*.074;
      const [x,y,p]=orbit(u,lag);
      if(!p || p>=1) continue;
      const [bx,by]=orbit(u,lag+.004+(i%11)*.001);
      const spread=(1-p)*(26+Math.sin(p*Math.PI)*35);
      const dx=spread*Math.cos(i*41),dy=spread*seed;
      g.globalAlpha=Math.sin(Math.PI*p)**.65;
      g.lineWidth=.55+i%5*.32;
      g.strokeStyle=i%3===0?'#fffdda':u<0?'#ffac58':'#9bdaff';
      g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(bx+dx,by+dy);g.stroke();
      if(i%17===0) {
        g.fillStyle='#fff2c8';
        g.fillRect(x+dx-4,y+dy,8,.8);g.fillRect(x+dx,y+dy-3,.8,6);
      }
    }
    // Occlude the infalling material at the shadow.
    g.globalCompositeOperation='destination-out';g.globalAlpha=1;
    g.beginPath();g.arc(0,0,r*.92,0,tau);g.fillStyle='#000';g.fill();
    g.restore();
  }
})();
