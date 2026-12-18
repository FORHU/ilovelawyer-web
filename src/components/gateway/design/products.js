// The product cards (Intake, Case Map, Legal Terminal): the row that opens a card on hover or click,
// the phones' moving screens, the photos the phone screens and monitors are laid onto, the Case Map's
// dots and the closing band's drift. From the design prototype's scripts.
/** @param {ReturnType<import("./runtime").createRuntime>} rt */
export function startProducts(rt) {
  const { t } = rt;
  const { IntersectionObserver, MutationObserver, ResizeObserver } = rt.observers;
  // products row: click or hover a tile to open it; it also moves on by itself until someone touches it
  (()=>{const sec=document.getElementById('products');if(!sec||!sec.classList.contains('prx'))return;
   const cards=[...sec.querySelectorAll('.pr-card')],strip=[...sec.querySelectorAll('.pr-strip b')];
   const wide=()=>matchMedia('(min-width:821px)').matches;let cur=1,auto=0,touched=false,hov=0;
   function open(i){cur=i;cards.forEach((c,k)=>c.classList.toggle('on',k===i));strip.forEach(b=>b.classList.toggle('on',+b.dataset.go===i));
    cards.forEach((c,k)=>{const v=c.querySelector('.pr-vid');if(v&&k!==i){v.pause();v.classList.remove('play');const p=c.querySelector('.pr-play');p&&p.classList.remove('hide')}})}
   function stop(){touched=true;clearInterval(auto)}
   cards.forEach((c,i)=>{
    rt.on(c,'click',e=>{if(e.target.closest('button,a'))return;if(wide()){stop();open(i)}});
    rt.on(c,'mouseenter',()=>{if(!wide()||c.classList.contains('on'))return;clearTimeout(hov);hov=rt.later(()=>{stop();open(i)},260)});
    rt.on(c,'mouseleave',()=>clearTimeout(hov));
    rt.on(c,'keydown',e=>{if(e.key==='Enter'||e.key===' '){if(e.target===c){e.preventDefault();stop();open(i)}}});
    const p=c.querySelector('.pr-play'),v=c.querySelector('.pr-vid');
    if(p&&v)rt.on(p,'click',()=>{stop();v.preload='auto';v.classList.add('play');p.classList.add('hide');v.play().catch(()=>{})});
   });
   strip.forEach(b=>rt.on(b,'click',()=>{stop();open(+b.dataset.go)}));
   const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
   new IntersectionObserver(es=>es.forEach(e=>{clearInterval(auto);if(e.isIntersecting&&!touched&&!reduce&&wide())auto=rt.every(()=>{if(sec.dataset.lock)return;const k=cards[cur]&&cards[cur].dataset.k;sec._tk=(sec._tk||0)+1;if(k==='casemap'&&sec._tk<2)return;sec._tk=0;open((cur+1)%cards.length)},6000)}),{threshold:.4}).observe(sec);
   open(1);
  })();
  // phone: swipe between the product cards; the Intake / Case Map / Legal Terminal tabs jump to their card
  (()=>{const sec=document.getElementById('products');if(!sec)return;const row=sec.querySelector('.pr-row');if(!row)return;
   const cards=[...sec.querySelectorAll('.pr-card')],strip=[...sec.querySelectorAll('.pr-strip b')];
   const mob=()=>matchMedia('(max-width:820px)').matches;
   const sp=sec.querySelector('.pr-strip');const mark=i=>{cards.forEach((c,k)=>c.classList.toggle('on',k===i));strip.forEach(b=>b.classList.toggle('on',+b.dataset.go===i));if(sp)sp.style.setProperty('--i',i)};
   rt.onStop(()=>{if(sp)sp.style.removeProperty('--i')});
   const to=(i,smooth)=>{const c=cards[i];if(!c)return;row.scrollTo({left:c.offsetLeft-row.offsetLeft-(row.clientWidth-c.offsetWidth)/2,behavior:smooth?'smooth':'auto'});mark(i)};
   strip.forEach(b=>rt.on(b,'click',()=>{if(mob())to(+b.dataset.go,true)}));
   let q=0;rt.on(row,'scroll',()=>{if(!mob()||q)return;q=rt.raf(()=>{q=0;const mid=row.getBoundingClientRect().left+row.clientWidth/2;let best=0,d=1e9;
    cards.forEach((c,k)=>{const b=c.getBoundingClientRect(),x=Math.abs(b.left+b.width/2-mid);if(x<d){d=x;best=k}});mark(best);dispatchEvent(new Event('scroll'))})},{passive:true});
   rt.shared.prTo=i=>{if(mob())to(i,false)};
   rt.onStop(()=>{rt.shared.prTo=null});
   const init=()=>{const i=Math.max(0,cards.findIndex(c=>c.classList.contains('on')));if(sp)sp.style.setProperty('--i',i);if(mob())to(i,false)};
   rt.later(init,300);rt.on(window,'resize',init);
  })();
  // links marked data-pr open that product card
  rt.on(document,'click',e=>{const a=e.target.closest('[data-pr]');if(!a||a.dataset.go)return;const c=document.querySelectorAll('#products .pr-card')[+a.dataset.pr];if(c)rt.later(()=>c.click(),60)});
  // moving UI inside the open card's phone: items appear one by one, then the loop starts again
  (()=>{const sec=document.getElementById('products');if(!sec)return;
   const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;let seen=false,timers=[],cur=null;
   function play(card){timers.forEach(clearTimeout);timers=[];sec.querySelectorAll('[data-t]').forEach(x=>x.classList.remove('in'));
    sec.querySelectorAll('.pr-vid').forEach(v=>{if(!v.closest('.pr-card').classList.contains('on')||!seen)v.pause()});
    if(!card||!seen)return;
    const v=card.querySelector('.pr-vid');if(v){v.preload='auto';v.play().catch(()=>{})}
    const items=[...card.querySelectorAll('[data-t]')];if(!items.length)return;
    if(reduce){items.forEach(x=>x.classList.add('in'));return}
    let end=0;items.forEach(x=>{const t=+x.dataset.t;end=Math.max(end,t);timers.push(rt.later(()=>x.classList.add('in'),t))});
    timers.push(rt.later(()=>{card.classList.add('rs');items.forEach(x=>x.classList.remove('in'));rt.later(()=>card.classList.remove('rs'),60);timers.push(rt.later(()=>play(card),700))},end+3200));
   }
   const check=()=>{const c=sec.querySelector('.pr-card.on'),mob=matchMedia('(max-width:820px)').matches;
    if(mob){if(cur!=='mob'){cur='mob';timers.forEach(clearTimeout);timers=[]}mobCheck();return}
    if(c!==cur){cur=c;play(c)}};
   // phones: every card is open and stacked, so each one plays its own screen while it is on screen
   function loopM(card){(card._t||[]).forEach(clearTimeout);card._t=[];const items=[...card.querySelectorAll('[data-t]')];if(!items.length)return;
    if(reduce){items.forEach(x=>x.classList.add('in'));return}
    items.forEach(x=>x.classList.remove('in'));let end=0;
    items.forEach(x=>{const tt=+x.dataset.t;end=Math.max(end,tt);card._t.push(rt.later(()=>x.classList.add('in'),tt))});
    card._t.push(rt.later(()=>{card.classList.add('rs');items.forEach(x=>x.classList.remove('in'));rt.later(()=>card.classList.remove('rs'),60);card._t.push(rt.later(()=>loopM(card),700))},end+3200))}
   function mobCheck(){if(!matchMedia('(max-width:820px)').matches)return;
    sec.querySelectorAll('.pr-card').forEach(c=>{const b=c.getBoundingClientRect(),on=b.bottom>0&&b.top<innerHeight&&b.right>40&&b.left<innerWidth-40;
     if(on&&!c._run){c._run=1;loopM(c)}else if(!on&&c._run){c._run=0;(c._t||[]).forEach(clearTimeout);c._t=[]}})}
   rt.on(window,'scroll',mobCheck,{passive:true});
   new MutationObserver(check).observe(sec,{subtree:true,attributes:true,attributeFilter:['class']});
   new IntersectionObserver(es=>es.forEach(e=>{const was=seen;seen=e.isIntersecting;if(seen!==was){cur=null;check();if(!seen)play(null)}}),{threshold:.25}).observe(sec);
   rt.on(window,'resize',()=>{cur=null;check()});
  })();
  // real photos: fit each photo like background-size:cover, then lay the phone screen or the four monitors onto it
  (()=>{const solve=(A,b)=>{const n=b.length;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];
     for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
    const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i]}return x};
   const homog=(w,h,q)=>{const s=[0,0,w,0,w,h,0,h],A=[],b=[];for(let i=0;i<4;i++){const x=s[2*i],y=s[2*i+1],X=q[2*i],Y=q[2*i+1];
     A.push([x,y,1,0,0,0,-x*X,-y*X]);b.push(X);A.push([0,0,0,x,y,1,-x*Y,-y*Y]);b.push(Y)}
    const k=solve(A,b);return `matrix3d(${k[0]},${k[3]},0,${k[6]},${k[1]},${k[4]},0,${k[7]},0,0,1,0,${k[2]},${k[5]},0,1)`};
   function fit(m){const W=m.clientWidth,H=m.clientHeight;if(!W||!H)return;const iw=+m.dataset.iw,ih=+m.dataset.ih;let s=Math.max(W/iw,H/ih);
    const sc=m.dataset.scr&&m.dataset.scr.split(',').map(Number),fc=m.dataset.focus?m.dataset.focus.split(',').map(Number):sc?[sc[0]+sc[2]/2,sc[1]+sc[3]/2]:[iw/2,ih/2];
    if(sc)s=Math.min(.86*H/sc[3],.8*W/sc[2]);   // phone sized to the frame; a wide frame shows the photo with soft blurred sides   // zoom in so the phone screen fills most of the frame
    if(m.dataset.fill){const f=m.dataset.fill.split(',').map(Number);s=Math.max(s,Math.min(.97*W/(f[2]-f[1]),f[4]?.94*H/(f[4]-f[3]):9))}   // all four monitors in view   // monitors fill the width
    if(m.dataset.whole)s=Math.max(W/iw,H/ih,Math.min(W/1480,H/830));   // keep the whole scene in frame: window, monitors, lawyer, desk
    const cl=(v,a,b)=>Math.min(Math.max(a,b),Math.max(Math.min(a,b),v)),ox=cl(W/2-fc[0]*s,0,W-iw*s),oy=cl(H/2-fc[1]*s,0,H-ih*s);m.classList.toggle('narrow',iw*s<W-1);m.classList.toggle('short',ih*s<H-1);
    const im=m.querySelector('.ph-img');im.style.width=iw*s+'px';im.style.height=ih*s+'px';im.style.transform=`translate(${ox}px,${oy}px)`;
    const pp=m.querySelector('.pp.tp');if(pp&&sc){const DW=232,k=sc[2]*s/DW;pp.style.setProperty('width',DW+'px','important');pp.style.height=DW*sc[3]/sc[2]+'px';
     pp.style.transform=`translate(${ox+sc[0]*s}px,${oy+sc[1]*s}px) scale(${k})`;pp.querySelector('.pp-scr').style.borderRadius=sc[4]*s/k+'px';
     if(m.dataset.pq){const q=m.dataset.pq.split(',').map((v,i)=>+v*s+(i%2?oy:ox)),D=(a,b)=>Math.hypot(q[2*b]-q[2*a],q[2*b+1]-q[2*a+1]),qw=(D(0,1)+D(3,2))/2,qh=(D(0,3)+D(1,2))/2,PH=Math.round(DW*qh/qw);
      pp.style.height=PH+'px';pp.style.transform=homog(DW,PH,q);pp.querySelector('.pp-scr').style.borderRadius=sc[4]*DW/(sc[2])+'px'}}
    if(m.querySelector('.lt-live')&&rt.shared.ltPlace)rt.raf(()=>rt.shared.ltPlace());
    m.querySelectorAll('.mon').forEach(d=>{const q=d.dataset.q.split(',').map((v,i)=>+v*s+(i%2?oy:ox)),w=800,h=Math.round(800/+d.dataset.a);
     d.style.width=w+'px';d.style.height=h+'px';d.style.transform=homog(w,h,q);
     d.querySelectorAll('i').forEach((l,j)=>{if(l._a)return;const [rx,ry,rw]=l.dataset.r.split(',').map(Number),ar=+d.dataset.a,rh=Math.min(1000,rw/ar),bs=1600/rw*100;
      const pos=(x,y)=>`${rw>=1600?0:Math.min(100,Math.max(0,x/(1600-rw)*100))}% ${rh>=1000?0:Math.min(100,Math.max(0,y/(1000-rh)*100))}%`;
      l.style.backgroundSize=bs+'% auto';l.style.backgroundPosition=pos(rx,ry);
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches)l._a=l.animate([{backgroundPosition:pos(rx,ry)},{backgroundPosition:pos(rx+60,ry+50)}],{duration:9000+j*2000,iterations:Infinity,direction:'alternate',easing:'ease-in-out',delay:-j*3000})})})}
   const ms=[...document.querySelectorAll('.pr-media.ph')];const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));
   ms.forEach(m=>{ro.observe(m);const im=m.querySelector('.ph-img');if(im&&!im.complete)rt.on(im,'load',()=>fit(m));fit(m)});
  })();
  // Case Map phone: the same map as the prototype. 47 coloured item dots (plus their small page dots) start as one ball,
  // split into date groups, then the camera zooms into "This week" and its dots grow into the cards.
  (function(){
   const scr=document.querySelector('.tn');if(!scr)return;
   const world=scr.querySelector('.tn-world'),mode=scr.querySelector('.tn-mode'),cards=[...scr.querySelectorAll('.tn-grid .tn-c')];
   const W=232,GA=2.39996,SC=[116,300],Z=4;
   const CL=[['Before Sep',44,238],['September',116,238],['October',188,238],['November',44,346],['Earlier in Dec',116,346],['This week · 8',188,346]];
   const TW=5,WC=[CL[TW][1],CL[TW][2]];
   // statuses for the 6 cards: deposit, move-out, glance | photo dates, reply, next date
   const cst=['seen','new','pack','need','need','new'];
   const pool=['seen','seen','seen','new','new','need','pack','seen','miss','new','seen','pack','seen','new','need','seen','miss','seen','new','seen','pack','seen','new','seen','miss','seen','need','new','seen','seen','new','pack','seen','new','seen','seen','need','seen','new','miss','seen'];
   const items=[];
   cards.forEach((c,i)=>items.push({st:cst[i],g:TW,card:c}));
   pool.forEach((st,i)=>items.push({st,g:i%5}));
   const dots=[];
   items.forEach((it,i)=>{const n=it.card?3:2+(i%3);for(let k=0;k<n;k++)dots.push({sub:1,par:it});dots.push({it});});
   // sphere positions
   const R=86;const sh=dots.map((d,i)=>i).sort((a,b)=>((a*7919)%101)-((b*7919)%101));
   sh.forEach((di,j)=>{const r=R*Math.sqrt((j+.5)/dots.length),a=j*GA;dots[di].a=[SC[0]+r*Math.cos(a),SC[1]+r*Math.sin(a)]});
   // date-group positions
   const per={};dots.forEach(d=>{const g=(d.it||d.par).g;(per[g]=per[g]||[]).push(d)});
   Object.keys(per).forEach(g=>{const L=per[g],c=CL[g];L.forEach((d,j)=>{const r=(g==TW?27:24)*Math.sqrt((j+.5)/L.length),a=j*GA;d.b=[c[1]+r*Math.cos(a),c[2]+r*Math.sin(a)];d.dl=((j*37)%11)/11*.3})});
   // elements
   const el=dots.map(d=>{const e=document.createElement('i');e.className=d.sub?'sub':'it '+d.it.st;world.appendChild(e);d.e=e;return e});
   const lab=CL.map((c,i)=>{const b=document.createElement('b');b.textContent=t(c[0]);if(i===TW)b.className='now';world.appendChild(b);return b});
   const ev=document.createElement('b');ev.innerHTML=t('Everything in your case · 47');world.appendChild(ev);
   let S=[116,290],cardC=[];
   function measure(){cardC=cards.map(c=>[c.offsetLeft+c.offsetWidth/2,c.offsetTop+c.offsetHeight/2]);
    const mx=cardC.reduce((s,p)=>s+p[0],0)/cardC.length,my=cardC.reduce((s,p)=>s+p[1],0)/cardC.length;S=[mx,my];
    // the "This week" item dots sit exactly where their cards will be after the zoom
    dots.forEach(d=>{if(d.it&&d.it.card){const k=cards.indexOf(d.it.card);d.b=[WC[0]+(cardC[k][0]-S[0])/Z,WC[1]+(cardC[k][1]-S[1])/Z]}});}
   const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>cl((t-a)/(b-a),0,1),io=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,eo=x=>1-Math.pow(1-x,3);
   const L=13.2;
   function frame(t){
    // phase values: g = grouping 0..1, k = zoom 0..1
    let g,k;
    if(t<9.6){g=seg(t,1.3,2.7);k=seg(t,3.3,4.9)}else{k=1-seg(t,9.6,11.1);g=1-seg(t,11.1,12.5)}
    const ke=io(k),z=Math.pow(Z,ke),P=[SC[0]+(S[0]-SC[0])*ke,SC[1]+(S[1]-SC[1])*ke],Q=[SC[0]+(WC[0]-SC[0])*ke,SC[1]+(WC[1]-SC[1])*ke];
    const cam=(x,y)=>[P[0]+(x-Q[0])*z,P[1]+(y-Q[1])*z];
    const p=cl((z-1.8)/(Z-1.8)*1.25,0,1);
    scr.style.setProperty('--p',p);
    dots.forEach(d=>{const ge=io(cl((g-d.dl)/(1-.3),0,1));
     const br=1+(1-g)*.025*Math.sin(t*1.6),ax=SC[0]+(d.a[0]-SC[0])*br,ay=SC[1]+(d.a[1]-SC[1])*br,x=ax+(d.b[0]-ax)*ge,y=ay+(d.b[1]-ay)*ge,[sx,sy]=cam(x,y);
     const tw=(d.it||d.par).g===TW,card=d.it&&d.it.card;
     let o=1,sc=1;
     if(card){o=1-p;sc=1+p*1.5}else if(tw){o=1-p*.7}else{o=1-ke*.25}
     d.e.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) scale(${sc.toFixed(2)})`;d.e.style.opacity=o.toFixed(2)});
    lab.forEach((b,i)=>{const c=CL[i],[sx,sy]=cam(c[1],c[2]-(i===TW?36:33));b.style.transform=`translate(${sx}px,${sy}px) translate(-50%,0)`;b.style.opacity=(seg(g,.55,1)*(1-seg(ke,.15,.5))).toFixed(2)});
    const [ex,ey]=cam(SC[0],SC[1]-R-16);ev.style.transform=`translate(${ex}px,${ey}px) translate(-50%,0)`;ev.style.opacity=(1-seg(g,0,.35)).toFixed(2);
    cards.forEach((c,i)=>{const [dx,dy]=cardC[i],it=dots.find(d=>d.it&&d.it.card===c),[sx,sy]=cam(it.b[0],it.b[1]),q=eo(cl(p*1.1-i*.03,0,1));
     c.style.opacity=q.toFixed(2);c.style.transform=`translate(${(sx-dx).toFixed(1)}px,${(sy-dy).toFixed(1)}px) scale(${(.55+.45*q).toFixed(3)})`;c.style.filter=q<1?`blur(${((1-q)*5).toFixed(1)}px)`:'none'});
    mode.textContent=rt.t(g>.05||k>0?'By date':'All together');scr.classList.toggle('today',k>.5);
   }
   let raf=0,t0=0,vis=false;
   const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
   function loop(ts){if(!t0)t0=ts;frame(((ts-t0)/1000)%L);raf=rt.raf(loop)}
   function sync(){const on=vis&&scr.closest('.pr-card').classList.contains('on')||vis&&!matchMedia('(min-width:821px)').matches;
    if(rm){measure();frame(6);return}
    if(on&&!raf){measure();t0=0;raf=rt.raf(loop)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}}
   new IntersectionObserver(es=>{vis=es[0].isIntersecting;sync()},{threshold:.2}).observe(scr);
   new MutationObserver(sync).observe(scr.closest('.pr-card'),{attributes:true,attributeFilter:['class']});
   rt.on(window,'resize',()=>{measure()});
   measure();frame(0);
  })();

  // closing band parallax: the photo drifts slower than the page as it scrolls past
  (()=>{const b=document.querySelector('.close2');if(!b)return;
   const L=document.createElement('div');L.className='cpx';b.prepend(L);rt.onStop(()=>L.remove());
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   let q=0;const f=()=>{q=0;const r=b.getBoundingClientRect(),vh=innerHeight;if(r.bottom<0||r.top>vh)return;
    const p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));L.style.transform=`translate3d(0,${((p-.5)*0.14*r.height).toFixed(1)}px,0)`};
   rt.on(window,'scroll',f,{passive:true});rt.on(window,'resize',f);f()})();
}
