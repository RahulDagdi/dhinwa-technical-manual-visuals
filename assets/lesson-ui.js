/* Dhinwa lesson player — UI layer: motion + 3D (desktop and mobile). Leaves the player logic untouched. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const G=window.gsap;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  const stage=$('#stage'), controls=$('.controls');

  /* ---------- small markup touches ---------- */
  $$('.heads h1').forEach(h=>{
    if(h.querySelector('.w'))return;
    const words=h.textContent.trim().split(/\s+/);
    h.innerHTML=words.map((w,i)=>'<span class="w'+(i===words.length-1?' gold':'')+'">'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(' ');
  });
  $$('.l-sub').forEach(p=>{const m=p.textContent.match(/^(Lesson \d+ of \d+),\s*(.+)$/);
    if(m)p.innerHTML=m[1]+'<span class="sep">|</span>'+m[2];});
  const nr=$('#nr');
  if(nr&&!nr.querySelector('.spk')){const t=nr.textContent.trim();
    nr.innerHTML='<svg class="spk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="wv" d="M16.5 8.5a5 5 0 0 1 0 7"/><path class="wv" d="M19 6a8.5 8.5 0 0 1 0 12"/></svg><span class="lbl">'+t+'</span>';}
  const mh=$('#manualTitle');
  if(mh&&!mh.querySelector('.bk'))mh.insertAdjacentHTML('afterbegin','<svg class="bk" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M4 10c7-3 13-3 20 2v28c-7-5-13-5-20-2z"/><path d="M44 10c-7-3-13-3-20 2v28c7-5 13-5 20-2z"/><path d="M9 17c4-1 7-1 10 1M9 23c4-1 7-1 10 1M29 18c3-2 6-2 10-1M29 24c3-2 6-2 10-1" stroke-width="2.4"/></svg>');

  /* keep the Play overlay and end card above the control bar, whatever its height */
  function fitOverlay(){if(!stage||!controls)return;stage.style.setProperty('--cb',(controls.offsetHeight)+'px');}
  fitOverlay();addEventListener('resize',fitOverlay);
  if(window.ResizeObserver&&controls)new ResizeObserver(fitOverlay).observe(controls);

  if(reduce||!G)return;

  /* ---------- page entrance ---------- */
  const visHead=()=>$('.heads hgroup:not([hidden])');
  function headIn(h,delay){if(!h)return;
    G.fromTo($$('.l-code,.l-sub',h),{opacity:0,y:14},{opacity:1,y:0,duration:.7,ease:'power3.out',stagger:.15,delay:delay});
    G.fromTo($$('h1 .w',h),{opacity:0,y:40,rotateX:-75},{opacity:1,y:0,rotateX:0,duration:.9,ease:'power3.out',stagger:.07,delay:delay+.05,clearProps:'transform'});}
  function rowsIn(delay){const ol=$('.mtext:not([hidden])');if(!ol)return;
    G.fromTo($$('li',ol),{opacity:0,y:26,rotateX:-30,transformPerspective:800,transformOrigin:'50% 0%'},
      {opacity:1,y:0,rotateX:0,duration:.75,ease:'power3.out',stagger:.05,delay:delay,clearProps:'opacity,transform'});}
  const big=innerWidth>900;
  const tl=G.timeline({defaults:{ease:'power3.out'}});
  if(big){
    tl.fromTo('.side',{x:-40,opacity:0},{x:0,opacity:1,duration:.8,clearProps:'transform,opacity'},0)
      .fromTo('.side-top,.side-nav a',{opacity:0,y:-12},{opacity:1,y:0,duration:.6,stagger:.08},.15)
      .fromTo('.ls',{opacity:0,x:-30,rotateY:-35,transformPerspective:700,transformOrigin:'0% 50%'},{opacity:1,x:0,rotateY:0,duration:.7,stagger:.045,clearProps:'transform,opacity'},.25);
  }
  headIn(visHead(),.15);
  tl.fromTo(stage,{opacity:0,y:60,rotateX:18,scale:.96},{opacity:1,y:0,rotateX:0,scale:1,duration:1.1,clearProps:'opacity,y,scale,rotateX,transform'},.3);
  tl.fromTo($$('.controls>*,.cg>*'),{opacity:0,y:12},{opacity:1,y:0,duration:.5,stagger:.03,clearProps:'opacity,transform'},.9);
  G.fromTo('.manual',{opacity:0,y:40},{opacity:1,y:0,duration:.9,delay:.6,ease:'power3.out',clearProps:'opacity,transform'});
  rowsIn(.8);

  /* ---------- lesson change: 3D swap of stage, header and manual ---------- */
  let last=visHead();
  new MutationObserver(()=>{const h=visHead();if(!h||h===last)return;last=h;
    headIn(h,0);
    G.fromTo(stage,{rotateY:-14,rotateX:6,opacity:.35,scale:.95,transformPerspective:1400},
      {rotateY:0,rotateX:0,opacity:1,scale:1,duration:.85,ease:'power3.out',clearProps:'opacity,scale,rotateY,rotateX,transform'});
    rowsIn(.15);
    const on=$('.ls.on .ls-no');if(on)G.fromTo(on,{rotateY:-180},{rotateY:0,duration:.8,ease:'back.out(1.6)',clearProps:'transform'});
  }).observe($('.heads'),{attributes:true,subtree:true,attributeFilter:['hidden']});

  /* ---------- 3D tilt of the player card ---------- */
  const inFs=()=>stage.classList.contains('fs')||document.fullscreenElement===stage||document.webkitFullscreenElement===stage;
  function setT(rx,ry,mx,my){stage.style.setProperty('--rx',rx.toFixed(2)+'deg');stage.style.setProperty('--ry',ry.toFixed(2)+'deg');
    if(mx!=null){stage.style.setProperty('--mx',mx+'%');stage.style.setProperty('--my',my+'%');}}
  if(fine){let raf=0;
    stage.addEventListener('pointermove',e=>{if(inFs())return;const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{stage.classList.add('tilt');stage.style.setProperty('--mx',x*100+'%');stage.style.setProperty('--my',y*100+'%');});});
    stage.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);stage.classList.remove('tilt');});
  }else{
    /* touch: the card leans gently as it scrolls through the screen, and toward the finger on touch */
    let tick=false;const lean=()=>{if(inFs())return;const r=stage.getBoundingClientRect(),c=(r.top+r.height/2)/innerHeight-.5;
      setT(Math.max(-1,Math.min(1,c*2))*5,0);tick=false;};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(lean);}},{passive:true});lean();
    stage.addEventListener('touchstart',e=>{if(inFs()||e.target.closest('.controls'))return;const t=e.touches[0],r=stage.getBoundingClientRect();
      const x=(t.clientX-r.left)/r.width,y=(t.clientY-r.top)/r.height;stage.classList.add('tilt');stage.style.setProperty('--mx',x*100+'%');stage.style.setProperty('--my',y*100+'%');},{passive:true});
    stage.addEventListener('touchend',()=>{stage.classList.remove('tilt');lean();},{passive:true});
  }

  /* ---------- manual rows: light 3D follow on hover ---------- */
  if(fine)$$('.mtext>li:not(.mh)').forEach(li=>{
    li.addEventListener('pointermove',e=>{const r=li.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
      li.style.transform='perspective(900px) translateY(-2px) rotateY('+((x-.5)*3).toFixed(2)+'deg)';});
    li.addEventListener('pointerleave',()=>{li.style.transform='';});
  });

  /* ---------- sidebar items: press feedback ---------- */
  $$('.ls-btn,.side-nav a').forEach(b=>b.addEventListener('pointerdown',()=>G.fromTo(b,{scale:.97},{scale:1,duration:.4,ease:'back.out(3)',clearProps:'transform'})));
})();
