/* Motion layer: smooth scroll, cursor, magnetic buttons, WebGL hero, preloader, curtain transitions, text reveals, marquee, tilt. */
var MO = (function () {
  'use strict';
  const G = window.gsap || null;
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const has = { st: !!(G && window.ScrollTrigger), split: !!(G && window.SplitText) };
  if (G && has.st) G.registerPlugin(ScrollTrigger);
  if (G && has.split) G.registerPlugin(SplitText);
  if (G && window.CustomEase) { G.registerPlugin(CustomEase); CustomEase.create('film', 'M0,0 C0.23,1 0.32,1 1,1'); }
  const EASE = (G && window.CustomEase) ? 'film' : 'expo.out';
  let lenis = null;
  const killers = [];

  /* ---------- smooth scroll ---------- */
  function smooth() {
    return; // native scrolling: always smooth, never fights the trackpad
    if (RM || !window.Lenis || !G) return;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    if (has.st) lenis.on('scroll', ScrollTrigger.update);
    G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
    let last = 0; const top = document.getElementById('top');
    lenis.on('scroll', e => { const y = e.scroll; if (top) { top.classList.toggle('solid', y > 30); top.classList.toggle('hid', y > 300 && y > last && !document.body.classList.contains('no-hide')); } last = y; });
  }
  function scrollTop(imm) { if (lenis) lenis.scrollTo(0, { immediate: !!imm }); else window.scrollTo(0, 0); }
  function scrollTo(el) { if (lenis) lenis.scrollTo(el, { offset: -90 }); else el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function onNativeScroll() { const top = document.getElementById('top'); let last = 0; addEventListener('scroll', () => { const y = scrollY; top.classList.toggle('solid', y > 30); top.classList.toggle('hid', y > 300 && y > last); last = y; }, { passive: true }); }

  /* ---------- cursor ---------- */
  function cursor() {
    return; // native cursor: always smooth, no lag
    if (!FINE || RM || !G) return;
    const dot = document.createElement('div'); dot.className = 'cur';
    const ring = document.createElement('div'); ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
    document.body.append(dot, ring); document.body.classList.add('has-cursor');
    const xd = G.quickTo(dot, 'x', { duration: .12, ease: 'power3' }), yd = G.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    const xr = G.quickTo(ring, 'x', { duration: .5, ease: 'power3' }), yr = G.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    let pend = false, mx = 0, my = 0;
    const recheck = () => { pend = false; const t = document.elementFromPoint(mx, my); if (!t) return; const lab = t.closest && t.closest('[data-cursor]'); if (!lab && ring.classList.contains('big')) { ring.classList.remove('big'); ring.querySelector('span').textContent = ''; } };
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; xd(mx); yd(my); xr(mx); yr(my); if (!pend) { pend = true; setTimeout(recheck, 120); } });
    addEventListener('click', () => setTimeout(recheck, 60), true);
    document.addEventListener('mouseover', e => {
      const t = e.target;
      const lab = t.closest && t.closest('[data-cursor]');
      const typing = t.closest && t.closest('textarea, input, select, table.grid, .gridwrap');
      ring.classList.toggle('big', !!lab); ring.querySelector('span').textContent = lab ? lab.dataset.cursor : '';
      ring.classList.toggle('hide', !!typing); dot.classList.toggle('hide', !!typing);
      if (!lab && t.closest && t.closest('a, button')) G.to(ring, { scale: 1.45, duration: .3 }); else G.to(ring, { scale: 1, duration: .3 });
    });
    document.addEventListener('mouseleave', () => { G.to([dot, ring], { opacity: 0, duration: .2 }); });
    document.addEventListener('mouseenter', () => { G.to([dot, ring], { opacity: 1, duration: .2 }); });
  }
  /* ---------- magnetic + tilt + spotlight ---------- */
  function magnetic(root) {
    if (!FINE || RM || !G) return;
    (root || document).querySelectorAll('.mag').forEach(el => {
      if (el._mag) return; el._mag = 1;
      const s = +(el.dataset.mag || .35);
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); G.to(el, { x: (e.clientX - r.left - r.width / 2) * s, y: (e.clientY - r.top - r.height / 2) * s, duration: .5, ease: 'power3.out' }); });
      el.addEventListener('mouseleave', () => G.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.35)' }));
    });
  }
  function spotlight(root) {
    (root || document).querySelectorAll('.tile, .ptile').forEach(el => {
      if (el._sp) return; el._sp = 1;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
        if (G && FINE && !RM && el.classList.contains('tile')) G.to(el, { rotationY: (x / r.width - .5) * 8, rotationX: -(y / r.height - .5) * 8, transformPerspective: 900, duration: .6, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', () => { if (G && el.classList.contains('tile')) G.to(el, { rotationY: 0, rotationX: 0, duration: .9, ease: 'power3.out' }); });
    });
  }

  /* ---------- text reveals ---------- */
  function splitLines(el) {
    if (!has.split || RM) return null;
    const s = new SplitText(el, { type: 'lines,words', linesClass: 'split-line', mask: 'lines' });
    return s;
  }
  function revealHeading(el, opt) {
    opt = opt || {};
    if (!G || RM) return;
    if (has.split) {
      const s = new SplitText(el, { type: opt.chars ? 'chars,lines' : 'lines,words', mask: 'lines' });
      const targets = opt.chars ? s.chars : s.words;
      G.from(targets, { yPercent: 105, duration: .9, stagger: opt.chars ? .025 : .045, ease: EASE, delay: opt.delay || 0, scrollTrigger: opt.scroll && has.st ? { trigger: el, start: 'top 88%', once: true } : undefined });
    } else G.from(el, { y: 30, opacity: 0, duration: 1, ease: EASE, delay: opt.delay || 0 });
  }
  function reveals(root) {
    if (!G || RM) return;
    root.querySelectorAll('[data-split]').forEach(el => revealHeading(el, { scroll: el.dataset.split === 'scroll', chars: el.dataset.chars === '1', delay: +(el.dataset.delay || 0) }));
    const rv = root.querySelectorAll('.rv');
    const grp = new Map();
    rv.forEach(el => { const s = el.closest('section, .pagehead, footer') || root; const k = grp.get(s) || 0; grp.set(s, k + 1); el.dataset.d = Math.min(k, 6) * 0.07; });
    rv.forEach((el, i) => {
      const inView = el.getBoundingClientRect().top < innerHeight;
      if (has.st && !inView) G.from(el, { y: 24, opacity: 0, duration: .8, ease: EASE, delay: (el.dataset.d || 0) * 1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      else G.from(el, { y: 20, opacity: 0, duration: .7, ease: EASE, delay: .05 + Math.min(i, 8) * .07 });
    });
  }

  /* ---------- marquee ---------- */
  function marquee(el, dir) {
    if (!G) return;
    const inner = el.querySelector('.mq');
    inner.innerHTML += inner.innerHTML; // duplicate
    let x = 0, v = dir * 0.6, boost = 0;
    const w = () => inner.scrollWidth / 2;
    const tick = () => { x += (v + boost * dir); boost *= .92; const W = w(); if (x <= -W) x += W; if (x > 0) x -= W; inner.style.transform = `translate3d(${x}px,0,0) skewX(${-boost * dir * .6}deg)`; };
    G.ticker.add(tick); killers.push(() => G.ticker.remove(tick));
    if (lenis) { const h = e => { boost = Math.max(-18, Math.min(18, e.velocity * 0.9)); }; lenis.on('scroll', h); killers.push(() => lenis.off && lenis.off('scroll', h)); }
  }

  /* ---------- WebGL hero ---------- */
  const FRAG = `precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float sc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r; vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
 vec2 mo=(m-.5)*vec2(r.x/r.y,1.);
 float d=length(p-mo);
 p.y+=sc*.35;
 vec2 q=vec2(fbm(p*1.5+t*.045),fbm(p*1.5+vec2(5.2,1.3)-t*.04));
 vec2 w=vec2(fbm(p*1.3+3.*q+vec2(1.7,9.2)+t*.055),fbm(p*1.3+3.*q+vec2(8.3,2.8)-t*.05));
 w+=.35*exp(-d*2.6)*vec2(sin(t*.7+p.y*3.),cos(t*.7+p.x*3.));
 float f=fbm(p*1.15+3.6*w);
 vec3 c1=vec3(.031,.02,.016), c2=vec3(.357,.275,.196), c3=vec3(.784,.475,.173), c4=vec3(.957,.851,.627), cw=vec3(.42,.10,.17);
 float ridge=pow(1.-abs(sin((f*5.+t*.12)*3.14159)),7.);
 vec3 col=mix(c1,c2*.75,smoothstep(.25,.72,f));
 col=mix(col,cw,smoothstep(.35,.62,q.x)*smoothstep(.2,.55,f)*.75);
 col=mix(col,c3,smoothstep(.58,.98,f)*.8);
 col+=c4*ridge*.22*smoothstep(.45,.9,f);
 col+=c4*.18*exp(-d*3.5);
 float beam=smoothstep(.0,1.,1.-abs(uv.x*.7+uv.y*.5-1.05)*2.2)*.12;
 col+=c4*beam*(.7+.3*sin(t*.6));
 col*=smoothstep(1.35,.3,length((uv-.5)*vec2(1.1,1.3)));
 col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.05;
 gl_FragColor=vec4(col,1.);
}`;
  function shader(canvas) {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), m: gl.getUniformLocation(pr, 'm'), sc: gl.getUniformLocation(pr, 'sc') };
    const scale = Math.min(1, (window.devicePixelRatio || 1)) * (innerWidth > 1600 ? .5 : .65);
    const size = () => { canvas.width = Math.max(2, canvas.clientWidth * scale); canvas.height = Math.max(2, canvas.clientHeight * scale); gl.viewport(0, 0, canvas.width, canvas.height); };
    size(); addEventListener('resize', size);
    const mouse = { x: .5, y: .55, tx: .5, ty: .55 };
    const mm = e => { const r = canvas.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = 1 - (e.clientY - r.top) / r.height; };
    addEventListener('mousemove', mm);
    let vis = true, alive = true, t0 = performance.now(), scy = 0;
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }); io.observe(canvas);
    function loop() {
      if (!alive || !vis || document.hidden) return;
      mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
      scy = Math.min(1, scrollY / innerHeight);
      gl.uniform2f(U.r, canvas.width, canvas.height); gl.uniform1f(U.t, RM ? 10 : (performance.now() - t0) / 1000); gl.uniform2f(U.m, mouse.x, mouse.y); gl.uniform1f(U.sc, scy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!RM) requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(loop); });
    const kill = () => { alive = false; io.disconnect(); removeEventListener('mousemove', mm); removeEventListener('resize', size); };
    killers.push(kill);
    return kill;
  }

  /* ---------- preloader ---------- */
  function preloader() {
    let seen = false; try { seen = sessionStorage.getItem('fc-pre') === '1'; } catch (e) { }
    return Promise.resolve(); // no preloader: content first
    if (seen || RM || !G) return Promise.resolve();
    try { sessionStorage.setItem('fc-pre', '1'); } catch (e) { }
    return new Promise(res => {
      const el = document.createElement('div'); el.id = 'pre';
      const cells = Array.from({ length: 48 }, () => '<i></i>').join('');
      el.innerHTML = `<div class="pwine"></div><div class="pin"><div class="ptop"><span class="cap">Recalculating</span><div class="pgrid">${cells}</div></div><div class="pt"><span class="pd">$</span><span class="pw">Absolute</span></div><div class="row"><span class="cap">An Excel trainer · made by Laksh Bhutani</span><span class="num">000</span></div><div class="bar"></div></div>`;
      document.body.appendChild(el);
      const num = el.querySelector('.num'), o = { v: 0 }, gc = el.querySelectorAll('.pgrid i');
      const tl = G.timeline();
      if (has.split) { const s = new SplitText(el.querySelector('.pw'), { type: 'chars', mask: 'chars' }); tl.from(s.chars, { yPercent: 120, duration: 1, stagger: .05, ease: EASE }, .1); }
      tl.from(el.querySelector('.pd'), { scale: 0, rotation: -140, duration: 1.1, ease: 'expo.out' }, .35);
      let lit = 0;
      tl.to(o, { v: 100, duration: 1.9, ease: 'power2.inOut', onUpdate: () => { num.textContent = String(Math.round(o.v)).padStart(3, '0'); const n = Math.round(o.v / 100 * gc.length); while (lit < n) { gc[lit].className = Math.random() < .25 ? 'w' : 'g'; lit++; } } }, 0)
        .to(el.querySelector('.bar'), { scaleX: 1, duration: 1.9, ease: 'power2.inOut' }, 0)
        .to(el.querySelector('.pin'), { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 2.05)
        .to(el.querySelector('.pwine'), { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 2.2)
        .call(() => { el.remove(); res(); }, null, 3.05);
    });
  }

  /* ---------- curtain transition (two layers: burgundy, then espresso) ---------- */
  let curtain = null, clabel = null, busy = false;
  const D0 = 'M0 100 V100 Q50 100 100 100 V100 Z', D1 = 'M0 100 V50 Q50 0 100 50 V100 Z', D2 = 'M0 100 V0 Q50 0 100 0 V100 Z';
  const E0 = 'M0 0 V100 Q50 100 100 100 V0 Z', E1 = 'M0 0 V50 Q50 100 100 50 V0 Z', E2 = 'M0 0 V0 Q50 0 100 0 V0 Z';
  function ensureCurtain() {
    if (curtain) return;
    curtain = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    curtain.setAttribute('class', 'curtain'); curtain.setAttribute('viewBox', '0 0 100 100'); curtain.setAttribute('preserveAspectRatio', 'none');
    curtain.innerHTML = `<path class="w" d="${D0}"/><path class="k" d="${D0}"/>`;
    document.body.appendChild(curtain);
    clabel = document.createElement('div'); clabel.className = 'curtain-label'; document.body.appendChild(clabel);
  }
  function curtainSwap(label, swap, quick) {
    if (!G || RM) { swap(); return Promise.resolve(); }
    if (quick) {
      const v = document.getElementById('view');
      return new Promise(res => { G.to(v, { opacity: 0, duration: .12, ease: 'power1.out', onComplete: () => { swap(); G.fromTo(v, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .32, ease: EASE, clearProps: 'transform,opacity' }); res(); } }); });
    }
    ensureCurtain(); busy = true;
    const [pw, pk] = curtain.querySelectorAll('path');
    clabel.innerHTML = label ? `<span>${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>` : '';
    return new Promise(res => {
      const tl = G.timeline({ onComplete: () => { busy = false; res(); } });
      tl.set([pw, pk], { attr: { d: D0 } })
        .to(pw, { attr: { d: D1 }, duration: .34, ease: 'power3.in' }, 0)
        .to(pw, { attr: { d: D2 }, duration: .2, ease: 'power2.out' }, .34)
        .to(pk, { attr: { d: D1 }, duration: .34, ease: 'power3.in' }, .1)
        .to(pk, { attr: { d: D2 }, duration: .2, ease: 'power2.out' }, .44)
        .fromTo(clabel, { opacity: 0 }, { opacity: 1, duration: .2 }, .42)
        .fromTo(clabel.querySelector('span') || clabel, { yPercent: 110 }, { yPercent: 0, duration: .5, ease: EASE }, .42)
        .call(() => { swap(); }, null, .66)
        .to(clabel, { opacity: 0, y: -30, duration: .3, ease: 'power2.in' }, .82)
        .set(clabel, { y: 0 }, 1.15)
        .set([pw, pk], { attr: { d: E0 } }, .86)
        .to(pk, { attr: { d: E1 }, duration: .3, ease: 'power2.in' }, .88)
        .to(pk, { attr: { d: E2 }, duration: .45, ease: 'power3.out' }, 1.18)
        .to(pw, { attr: { d: E1 }, duration: .3, ease: 'power2.in' }, .96)
        .to(pw, { attr: { d: E2 }, duration: .45, ease: 'power3.out' }, 1.26);
    });
  }

  /* ---------- scroll progress ---------- */
  function progress() {
    const bar = document.createElement('div'); bar.id = 'sprog'; document.body.appendChild(bar);
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; const p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0; bar.style.transform = `scaleX(${p})`; };
    if (lenis) lenis.on('scroll', upd); else addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd); upd();
    return upd;
  }

  function refresh() { if (has.st) ScrollTrigger.refresh(); }
  function killAll() { killers.splice(0).forEach(f => { try { f(); } catch (e) { } }); if (has.st) ScrollTrigger.getAll().forEach(s => s.kill()); }

  return { G, RM, FINE, has, EASE, smooth, cursor, magnetic, spotlight, reveals, revealHeading, splitLines, marquee, shader, preloader, curtainSwap, progress, scrollTop, scrollTo, refresh, killAll, get lenis() { return lenis; }, onNativeScroll, killers };
})();
