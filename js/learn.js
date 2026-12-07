/* Lesson stepper + narrated lecture player */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const C = FC.CONTENT;

  /* ---------- line-art icons (viewBox 0 0 120 120) ---------- */
  const ICONS = {
    grid: '<rect x="14" y="14" width="92" height="92" rx="6"/><path d="M14 37h92M14 60h92M14 83h92M37 14v92M60 14v92M83 14v92"/><rect class="acc" x="60" y="37" width="23" height="23"/>',
    glue: '<rect x="14" y="44" width="34" height="30" rx="5"/><rect x="72" y="44" width="34" height="30" rx="5"/><path class="acc" d="M48 59h24M56 52l-8 7 8 7M64 52l8 7-8 7"/>',
    scale: '<path d="M60 18v80M30 98h60M22 40h76"/><path d="M22 40l-12 26h24zM98 40l-12 26h24z"/><circle class="acc" cx="60" cy="18" r="5"/>',
    lock: '<rect x="28" y="54" width="64" height="50" rx="8"/><path d="M40 54V40a20 20 0 0 1 40 0v14"/><circle class="acc" cx="60" cy="76" r="6"/><path class="acc" d="M60 82v10"/>',
    waterfall: '<rect x="20" y="14" width="30" height="20" rx="3"/><path class="acc" d="M35 34v14M35 48h50M85 48v12"/><rect x="70" y="60" width="30" height="16" rx="3"/><rect x="70" y="80" width="30" height="16" rx="3"/><rect x="70" y="100" width="30" height="12" rx="3"/>',
    broom: '<path d="M88 14L56 62"/><path d="M44 58l24 14-8 18c-10 10-34 12-44 8 4-10 14-34 28-40z"/><path class="acc" d="M30 100l10-16M40 102l8-14M22 94l12-16"/>',
    ruler: '<rect x="12" y="44" width="96" height="32" rx="4" transform="rotate(-20 60 60)"/><path class="acc" d="M28 66l-4-10M42 61l-3-7M56 56l-4-10M70 51l-3-7M84 46l-4-10"/>',
    scissors: '<circle cx="32" cy="86" r="12"/><circle cx="32" cy="38" r="12"/><path d="M42 80L104 40M42 44l62 40"/><path class="acc" d="M74 62h30" stroke-dasharray="4 6"/>',
    tag: '<path d="M18 22h44l42 42-40 40-46-46z"/><circle class="acc" cx="38" cy="42" r="7"/>',
    dice: '<rect x="20" y="20" width="80" height="80" rx="14"/><circle class="acc" cx="42" cy="42" r="5"/><circle class="acc" cx="78" cy="42" r="5"/><circle class="acc" cx="60" cy="60" r="5"/><circle class="acc" cx="42" cy="78" r="5"/><circle class="acc" cx="78" cy="78" r="5"/>',
    stairs: '<path d="M14 100h22V80h22V60h22V40h22V20h6"/><path class="acc" d="M24 92h0M46 72h0M68 52h0M90 32h0" stroke-width="7"/>',
    shelf: '<path d="M10 100h100M10 60h100"/><rect x="16" y="22" width="10" height="38"/><rect x="28" y="28" width="10" height="32"/><rect x="40" y="20" width="10" height="40"/><rect class="acc" x="52" y="24" width="12" height="36"/><rect x="66" y="30" width="10" height="30"/><rect x="16" y="66" width="12" height="34"/><rect x="30" y="70" width="10" height="30"/><rect x="42" y="64" width="10" height="36"/><path class="acc" d="M58 16v-4M58 12h28"/>',
    magnifier: '<circle cx="50" cy="50" r="30"/><path d="M72 72l30 30"/><path class="acc" d="M36 50h28M50 36v28"/>',
    pin: '<path d="M60 108s-32-34-32-58a32 32 0 0 1 64 0c0 24-32 58-32 58z"/><circle class="acc" cx="60" cy="50" r="11"/>',
    crosshair: '<rect x="14" y="14" width="92" height="92" rx="6"/><path class="acc" d="M14 60h92M60 14v92"/><circle cx="60" cy="60" r="12"/>',
    cards: '<rect x="14" y="30" width="28" height="64" rx="4"/><rect class="acc" x="46" y="22" width="28" height="64" rx="4"/><rect x="78" y="30" width="28" height="64" rx="4"/>',
    funnel: '<path d="M14 20h92L70 64v32l-20 10V64z"/><path class="acc" d="M30 34h60"/>',
    sigma: '<path d="M88 22H30l30 38-30 38h58"/><path class="acc" d="M88 22v10M88 98V88"/>',
    podium: '<path d="M10 100h100M44 100V44h32v56M14 100V66h30M76 100V76h30"/><path class="acc" d="M60 16l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/>',
    fork: '<path d="M60 108V60M60 60L26 24M60 60l34-36"/><circle class="acc" cx="26" cy="20" r="6"/><circle cx="94" cy="20" r="6"/>',
    chain: '<rect x="10" y="46" width="44" height="28" rx="14"/><rect class="acc" x="38" y="46" width="44" height="28" rx="14"/><rect x="66" y="46" width="44" height="28" rx="14"/>',
    link: '<path d="M50 70l20-20"/><path d="M44 56l-10 10a16 16 0 0 0 22 22l10-10"/><path class="acc" d="M76 64l10-10a16 16 0 0 0-22-22L54 42"/>',
    columns: '<rect x="14" y="14" width="22" height="92" rx="3"/><rect x="42" y="14" width="22" height="92" rx="3"/><rect class="acc" x="84" y="14" width="22" height="92" rx="3"/><path class="acc" d="M66 60h14M74 54l6 6-6 6"/>',
    shield: '<path d="M60 12l40 14v30c0 26-18 44-40 52-22-8-40-26-40-52V26z"/><path class="acc" d="M42 60l12 12 24-26"/>'
  };

  /* ---------- chunk model ---------- */
  function chunks(l) {
    const c = [{ k: 'lecture', label: 'Lecture' }];
    if (l.body) l.body.forEach((b, i) => c.push({ k: 'idea', i, label: b[0] }));
    if (l.syntax) { if (!l.body) c.push({ k: 'what', label: 'What it does' }); c.push({ k: 'recipe', label: 'The recipe' }); }
    if (l.demo) c.push({ k: 'watch', label: 'Watch it work' });
    if (l.example) c.push({ k: 'data', label: 'On your data' });
    c.push({ k: 'traps', label: 'Common mistakes' });
    if ((C.QUIZ[l.id] || []).length) c.push({ k: 'check', label: 'Quick check' });
    l.drills.forEach((d, i) => c.push({ k: 'drill', i, label: 'Drill ' + (i + 1) }));
    c.push({ k: 'wrap', label: 'Summary' });
    return c;
  }
  FC.chunkCount = l => chunks(l).length;

  /* ---------- lesson view ---------- */
  FC.views.lesson = function (v, id) {
    const l = FC.LBY[id]; const act = FC.ACTS.find(a => a.id === l.act);
    const inAct = FC.LS.filter(x => x.act === l.act); const sc = inAct.indexOf(l) + 1;
    const CH = chunks(l); const P = FC.lp(id);
    let at = Math.min(P.at || 0, CH.length - 1);
    let sub = 0; // sub-step within chunk (traps)
    let stopChunk = () => { };
    v.innerHTML = `<div class="lesson">
      <aside class="rail"><div class="act">Act ${l.act} · ${esc(act.name)} · Lesson ${sc}/${inAct.length}</div><h2>${esc(l.fn)}</h2>
        <ol>${CH.map((c, i) => `<li data-i="${i}"><button title="${esc(c.label)}"><span>${esc(c.label)}</span></button></li>`).join('')}</ol>
        <div class="rfoot"><a class="btn sm ghost" href="#learn">← All lessons</a><a class="btn sm ghost" href="#flash-${l.act}">Act ${l.act} flashcards</a><a class="btn sm ghost" href="#test-${l.act}">Act ${l.act} test</a></div></aside>
      <main class="chunkwrap"><div class="ltop"><span class="cnt" id="cnt"></span><span class="pbar"><i id="pb"></i></span><span class="cnt">${Math.round((FC.TIMING[id] || { dur: 0 }).dur)}s lecture</span></div>
        <div class="chunk" id="chunk"></div>
        <div class="lnav"><button class="btn" id="back">← Back</button><span class="hint">Use ← → keys</span><button class="btn gold mag" id="next">Next <span class="arr">→</span></button></div></main></div>`;
    const box = $('#chunk', v);
    $$('.rail li', v).forEach(li => $('button', li).onclick = () => show(+li.dataset.i, 1));
    $('#back', v).onclick = () => step(-1);
    $('#next', v).onclick = () => step(1);
    const kd = e => { if (e.target.closest && e.target.closest('textarea, input, select')) return; if (CH[at] && CH[at].k === 'check') return; if (document.querySelector('.modal, .wrapcard')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    addEventListener('keydown', kd); FC.onCleanup(() => { removeEventListener('keydown', kd); stopChunk(); });

    function step(d) {
      const c = CH[at];
      if (c.k === 'traps') { const n = l.traps.length; if (d > 0 && sub < n - 1) { sub++; return renderTrap(true); } if (d < 0 && sub > 0) { sub--; return renderTrap(true); } }
      const ni = at + d; if (ni < 0 || ni >= CH.length) { if (ni >= CH.length) { const nx = FC.LS[FC.LS.indexOf(l) + 1]; location.hash = nx ? '#lesson-' + nx.id : '#test-' + l.act; } return; }
      show(ni, d);
    }
    function updRail() {
      $$('.rail li', v).forEach((li, i) => { li.classList.toggle('on', i === at); li.classList.toggle('done', i < (P.max || 0) || P.done); });
      $('#cnt', v).textContent = String(at + 1).padStart(2, '0') + ' / ' + String(CH.length).padStart(2, '0');
      $('#pb', v).style.width = ((at + 1) / CH.length * 100) + '%';
      $('#back', v).disabled = at === 0;
      const last = at === CH.length - 1; const nx = FC.LS[FC.LS.indexOf(l) + 1];
      $('#next', v).innerHTML = last ? (nx ? 'Next lesson: ' + esc(nx.fn) : 'Take the Act ' + l.act + ' test') + ' <span class="arr">→</span>' : 'Next <span class="arr">→</span>';
      const on = $('.rail li.on', v); if (on && innerWidth <= 1100) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
    function show(i, dir) {
      stopChunk(); stopChunk = () => { };
      const go2 = () => {
        at = i; sub = dir < 0 && CH[i].k === 'traps' ? l.traps.length - 1 : 0;
        P.at = at; P.max = Math.max(P.max || 0, at); FC.save();
        box.innerHTML = ''; renderChunk(CH[at]); updRail();
        if (G && !RM) {
          const hs = $$('h1, .big', box);
          hs.forEach(h => MO.revealHeading(h, { delay: .05 }));
          G.from($$('.anim', box), { y: 40, opacity: 0, duration: .9, stagger: .07, ease: MO.EASE, delay: .15, clearProps: 'opacity,transform' });
        }
        if (dir) MO.scrollTop(false);
      };
      if (box.children.length && G && !RM) G.to(box, { opacity: 0, y: dir >= 0 ? -24 : 24, duration: .28, ease: 'power2.in', onComplete: () => { G.set(box, { opacity: 1, y: 0 }); go2(); } });
      else go2();
    }
    const kindLbl = t => `<div class="kind">${esc(t)}</div>`;
    function renderChunk(c) {
      if (c.k === 'lecture') {
        box.innerHTML = kindLbl('Lecture · ' + Math.round((FC.TIMING[id] || { dur: 0 }).dur) + ' seconds') + `<div class="player anim" id="pl"></div><p class="muted anim" style="margin-top:14px;font-size:14px">Turn your sound on. Captions are always shown. Prefer reading? Skip ahead with Next.</p>`;
        const pl = lecture($('#pl', box), l); stopChunk = pl.stop;
      } else if (c.k === 'idea') {
        const b = l.body[c.i];
        box.innerHTML = kindLbl('Idea ' + (c.i + 1) + ' of ' + l.body.length) + `<h1>${esc(b[0])}</h1><div class="conceptgrid"><p class="big">${esc(b[1])}</p><div class="anim">${ideaVisual(l, c.i)}</div></div>`;
        if (c.i === 0) box.insertAdjacentHTML('beforeend', `<div class="when anim"><b>WHEN</b><span>${esc(C.WHEN[l.id] || '')}</span></div>`);
        animIdea(box);
      } else if (c.k === 'what') {
        box.innerHTML = kindLbl('What it does') + `<h1>${esc(l.fn)}</h1><p class="big">${esc(l.line)}</p><div class="when anim"><b>USE IT FOR</b><span>${esc(C.WHEN[l.id] || '')}</span></div>${relatedQs(l)}`;
      } else if (c.k === 'recipe') {
        const m = /^([A-Z.+ ]+?)\((.*)\)$/.exec(l.syntax); const args = m ? m[2].split(/,\s*(?![^\[]*\])/) : [];
        box.innerHTML = kindLbl('The recipe') + `<h1>${esc(l.title)}</h1><div class="syntax anim">${m ? `<span class="fnm">${esc(m[1])}</span>(${args.map((a, i) => `<span class="chip ${/^\[/.test(a.trim()) ? 'oa' : ''}" data-i="${i}">${esc(a.trim())}</span>`).join(', ')})` : esc(l.syntax)}</div>
          <div class="argtour anim">${l.args.map((a, i) => `<div class="a" data-i="${i}"><code>${esc(a[0])}</code><span>${esc(a[1])}</span></div>`).join('')}</div><p class="muted anim" style="font-size:13px;margin-top:12px">Click any argument to focus it. Square brackets mean optional.</p>`;
        let k = 0; const N = l.args.length;
        const focus = i => { $$('.argtour .a', box).forEach(d => d.classList.toggle('on', +d.dataset.i === i)); $$('.syntax .chip', box).forEach(ch => ch.classList.toggle('on', +ch.dataset.i === i)); };
        $$('.syntax .chip, .argtour .a', box).forEach(el => el.onclick = () => { clearInterval(iv); focus(+el.dataset.i); });
        focus(0); const iv = setInterval(() => { k = (k + 1) % N; focus(k); }, 2200); stopChunk = () => clearInterval(iv);
      } else if (c.k === 'watch') {
        box.innerHTML = kindLbl('Watch it work') + `<h1>${esc(l.fn)}, in motion</h1><div class="screen anim"><div class="formula" id="dform"></div><div class="ctl"><button class="btn sm" id="rep">Replay</button></div><div class="stage" id="stage"></div><div class="subtitle" id="subt"></div></div>`;
        const play = () => FC_playDemo($('#stage', box), $('#subt', box), $('#dform', box), l);
        $('#rep', box).onclick = play; setTimeout(play, 500);
      } else if (c.k === 'data') {
        let r; try { r = XL.run(l.example.f, { book: FC.BOOK, sheet: l.example.sheet, row: 1, col: 40, rng: Math.random }); } catch (e) { r = XL.E['#VALUE!']; }
        box.innerHTML = kindLbl('On your data · ' + l.example.sheet) + `<h1>Try it on the workbook</h1><p class="big">${esc(l.example.f)} <span style="color:var(--gold)">→ ${esc(FC.fmtVal(r, 4))}</span></p><div class="panel anim"><h3>Watch excel evaluate it</h3><div id="stp"></div></div>`;
        const sp = FC.stepper($('#stp', box), l.example.f, { sheet: l.example.sheet, row: 1, col: 40 }, false); stopChunk = sp.stop;
      } else if (c.k === 'traps') { renderTrap(false); }
      else if (c.k === 'check') {
        box.innerHTML = kindLbl('Quick check') + `<h1>Check yourself</h1><div id="qz" class="anim"></div>`;
        FC.quizComp($('#qz', box), C.QUIZ[l.id].map((q, i) => Object.assign({ id: l.id + ':' + i }, q)), { mode: 'learn', onFinish: (sc, tot) => { FC.toast(sc + ' of ' + tot + ' correct'); } });
      } else if (c.k === 'drill') {
        const d = l.drills[c.i];
        box.innerHTML = kindLbl('Drill ' + (c.i + 1) + ' of ' + l.drills.length + ' · ' + d.sheet) + `<h1>Your turn</h1><div id="wsd" class="anim"></div>`;
        FC.workspace(d, $('#wsd', box), {});
      } else if (c.k === 'wrap') {
        const first = !P.done; P.done = true; FC.save();
        if (first) { FC.addXP(25); FC.checkBadges(); }
        const nx = FC.LS[FC.LS.indexOf(l) + 1]; const lastInAct = !nx || nx.act !== l.act;
        box.innerHTML = `<div class="wrapchunk">${kindLbl('Lesson complete')}<h1>Lesson complete</h1><p class="big">${esc(l.line)}</p>
          <div class="recap">${l.syntax ? `<div class="anim"><b>RECIPE</b><span class="mono">${esc(l.syntax)}</span></div>` : ''}<div class="anim"><b>USE IT FOR</b><span>${esc(C.WHEN[l.id] || '')}</span></div><div class="anim"><b>WATCH OUT</b><span>${esc(l.traps[0])}</span></div><div class="anim"><b>DRILLS</b><span>${l.drills.filter(FC.qDone).length} of ${l.drills.length} solved ${FC.stars(FC.lessonStars(l))}</span></div></div>
          <div class="anim" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${lastInAct ? `<a class="btn gold mag" href="#test-${l.act}">Take the Act ${l.act} test →</a>` : ''}<a class="btn mag" href="#flash-${l.act}">Review flashcards</a>${relatedQs(l, true)}</div></div>`;
        if (first) setTimeout(() => { const r = box.getBoundingClientRect(); FC.burst(innerWidth / 2, r.top + 80, 80, true); FC.xpFloat(innerWidth / 2 - 40, r.top + 60, '+25 XP'); }, 400);
      }
      MO.magnetic(box);
    }
    function renderTrap(anim) {
      const n = l.traps.length;
      const body = kindLbl('Common mistakes') + `<h1>Watch out</h1><div class="trapcard anim"><span class="stamp">TRAP ${sub + 1}</span><span class="no">${sub + 1} / ${n}</span><p>${esc(l.traps[sub])}</p><div class="tdots">${l.traps.map((_, i) => `<span class="${i <= sub ? 'on' : ''}"></span>`).join('')}</div></div><p class="muted anim" style="font-size:13px;margin-top:12px">${sub < n - 1 ? 'Next shows the next mistake.' : 'Next moves on.'}</p>`;
      if (anim && G && !RM) { const tc = $('.trapcard', box); G.to(tc, { x: -40, opacity: 0, duration: .25, onComplete: () => { box.innerHTML = body; G.from($('.trapcard', box), { x: 60, opacity: 0, duration: .6, ease: MO.EASE }); } }); }
      else box.innerHTML = body;
    }
    function relatedQs(l, inline) {
      const rel = FC.QS.filter(q => l.syntax && !l.combo && (q.req.includes(l.fn) || (l.id === 'indexmatch' && q.req.includes('INDEX') && q.req.includes('MATCH'))));
      if (!rel.length) return '';
      if (inline) return `<a class="btn mag" href="#q-${rel[0].n}">Try Q${rel[0].n} from the workbook</a>`;
      return `<div class="anim" style="margin-top:24px"><div class="lbl" style="margin-bottom:8px">In the workbook</div><div class="related">${rel.map(q => `<a class="qchip ${FC.qDone(q) ? 'done' : ''}" href="#q-${q.n}">Q${q.n}</a>`).join('')}</div></div>`;
    }
    show(at, 0);
  };

  // idea visuals: small animated diagrams for concept lessons
  function ideaVisual(l, i) {
    const key = l.id + ':' + i;
    const map = {
      'cells:0': `<div class="mgrid" style="grid-template-columns:repeat(4,auto)">${gridHTML([['', 'J', 'K', 'L'], ['1', 'Discount', 'Revenue', 'Cost'], ['2', '0.05', '115349', '82565.6'], ['3', '0.1', '28507.5', '21539']], [[2, 2]])}</div>`,
      'cells:1': codeCard('=K2-L2', '32783.4'), 'cells:2': codeCard('K2:K121', '120 cells'), 'cells:3': codeCard('=SUM(K2:K121)', '6,519,470.95'),
      'ops:0': codeCard('=(K2-L2)/K2', '0.284'), 'ops:1': codeCard('=C2&"-"&B2', 'West-Jan'), 'ops:2': codeCard('=K2>50000', 'TRUE'), 'ops:3': codeCard('"North"   50000   0.1', 'text · number · percent'),
      'dollar:0': codeCard('=K2*2  → fill down', '=K3*2, =K4*2 …'), 'dollar:1': codeCard('=K2*2 in row 2', 'row 3 reads =K3*2'), 'dollar:2': codeCard('$K$2   $K2   K$2', 'both · column · row'), 'dollar:3': codeCard('K2 → F4 → $K$2', 'press again: K$2, $K2'),
      'spill:0': codeCard('=H2:H121*I2:I121', '120 answers spill'), 'spill:1': codeCard('#SPILL!', 'something is in the way'), 'spill:2': codeCard('=SUM(Z2#)', 'the whole spill'), 'spill:3': codeCard("='Product Master'!D2", '1125')
    };
    if (map[key]) return map[key];
    const ic = ['chain', 'funnel', 'link', 'columns', 'podium', 'crosshair', 'scale', 'shield'][i % 8];
    return `<div class="sc-icon" style="grid-template-columns:1fr;justify-items:center"><svg viewBox="0 0 120 120" class="draw">${ICONS[ic]}</svg></div>`;
  }
  function gridHTML(rows, hl) { return rows.map((r, i) => r.map((c, j) => `<div class="${i === 0 || j === 0 ? 'h' : ''} ${hl.some(p => p[0] === i && p[1] === j) ? 'gl' : ''}">${esc(c)}</div>`).join('')).join(''); }
  function codeCard(f, r) { return `<div style="border:1px solid var(--line2);border-radius:18px;padding:28px;background:linear-gradient(160deg,#1E150E,#0B0705)"><div class="mono" style="font-size:clamp(16px,2vw,24px);color:var(--ink);word-break:break-all">${esc(f)}</div><div class="lbl" style="margin-top:18px">Result</div><div class="serif" style="font-size:clamp(30px,4vw,52px);color:var(--gold);line-height:1.1">${esc(r)}</div></div>`; }
  function animIdea(root) { if (!G || RM) return; drawSVG(root); }
  function drawSVG(root, dur) {
    if (!G || RM) return;
    $$('svg.draw *', root).forEach((p, i) => { if (!p.getTotalLength) return; let L; try { L = p.getTotalLength(); } catch (e) { return; } p.style.strokeDasharray = L; p.style.strokeDashoffset = L; G.to(p, { strokeDashoffset: 0, duration: dur || 1.4, delay: .1 + i * .08, ease: 'power2.inOut' }); });
  }

  /* ---------- demo runner (shared with lecture) ---------- */
  function FC_playDemo(stage, sub, form, l) { FC_demo.play(stage, sub, form, l); }
  const FC_demo = { tl: null, sp: null, play(stage, sub, form, l) {
    if (this.tl) { this.tl.kill(); this.tl = null; } if (this.sp) { this.sp.stop(); this.sp = null; }
    stage.innerHTML = ''; sub.textContent = '';
    const d = l.demo; if (!d) return null;
    const cap = t => { if (!G || RM) { sub.textContent = t; return; } G.to(sub, { opacity: 0, duration: .15, onComplete: () => { sub.textContent = t; G.to(sub, { opacity: 1, duration: .25 }); } }); };
    if (form) { form.textContent = FC.demoFormula(d, l); form.hidden = !form.textContent; }
    if (d.kind === 'eval') { const b = document.createElement('div'); b.style.width = '100%'; stage.appendChild(b); this.sp = FC.stepper(b, d.f, { sheet: d.sheet, row: 1, col: 40 }, true); sub.textContent = 'Excel evaluates it from the inside out'; return null; }
    const tl = G && !RM ? G.timeline() : null; this.tl = tl;
    const fn = FC.DEMO[d.kind]; if (fn) fn(stage, d, tl, cap, l);
    return tl;
  } };

  /* ---------- lecture player ---------- */
  function lecture(el, l, opt) {
    opt = opt || {};
    const scenes = opt.scenes || C.LEC[l.id] || []; const aid = opt.audio || l.id;
    const T0 = FC.TIMING[aid]; const T = T0 && T0.starts.length === scenes.length ? T0 : { starts: scenes.map((_, i) => i * 9), dur: scenes.length * 9 };
    const starts = T.starts; const total = T.dur;
    el.innerHTML = `<div class="bgfx"></div><div class="scene" id="scn"></div><div class="cc" id="cc"></div>
      <div class="ctrl"><button id="pp" aria-label="Play or pause">▶</button><div class="segs">${scenes.map((_, i) => `<span data-i="${i}"><i></i></span>`).join('')}</div><span class="tm" id="tm">0:00</span><button id="spd" title="Speed">1×</button><button id="ccb" title="Captions">CC</button><button id="rs" title="Restart">↺</button></div>
      <button class="bigplay" id="bp" data-cursor="Play"><span class="c"><svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" fill="#1B1008"/></svg></span><span class="t">Play lecture · ${Math.round(total)}s</span></button>`;
    const scn = $('#scn', el), cc = $('#cc', el), segs = $$('.segs span', el);
    const audio = new Audio(); audio.preload = 'auto';
    let useAudio = !!(T0 && T0.starts.length === scenes.length), clock = 0, last = 0, playing = false, cur = -1, raf = 0, sceneTL = null, sceneSP = null, speed = 1, showCC = true;
    if (useAudio) audio.src = 'audio/' + aid + '.mp3';
    audio.addEventListener('error', () => { if (!audio.src) return; useAudio = false; cc.textContent = 'Audio unavailable here. Captions only.'; });
    const now = () => useAudio ? audio.currentTime : clock;
    const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const sceneAt = t => { let i = 0; starts.forEach((s, k) => { if (t >= s - .05) i = k; }); return i; };
    const sceneEnd = i => (i + 1 < starts.length ? starts[i + 1] - .7 : total - .7);
    function caption(i, t) {
      if (!showCC) { cc.textContent = ''; return; }
      const say = scenes[i].say.replace(/\[\[[\d.]+\]\]/g, ' '); const sents = say.match(/[^]+?[.!?]+["')]*(?=\s|$)\s*|[^]+$/g) || [say];
      const s0 = starts[i], d = Math.max(.5, sceneEnd(i) - s0); const tot = sents.reduce((a, s) => a + s.length, 0);
      let acc = 0, k = 0; const frac = Math.max(0, (t - s0) / d) * tot;
      for (k = 0; k < sents.length; k++) { acc += sents[k].length; if (frac < acc) break; }
      const txt = sents[Math.min(k, sents.length - 1)].trim(); if (cc.textContent !== txt) { cc.textContent = txt; if (G && !RM) G.fromTo(cc, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35 }); }
    }
    function renderScene(i) {
      if (sceneTL) { sceneTL.kill(); sceneTL = null; } if (sceneSP) { sceneSP.stop(); sceneSP = null; }
      const s = scenes[i]; const dur = Math.max(2, sceneEnd(i) - starts[i]);
      let h = '';
      if (s.v === 'title') h = `<div class="sc-title"><div class="s">${esc(s.s || '')}</div><h3>${esc(s.h)}</h3></div>`;
      else if (s.v === 'icon') h = `<div class="sc-icon"><svg viewBox="0 0 120 120" class="draw">${ICONS[s.icon] || ICONS.grid}</svg><h4>${esc(s.h)}</h4></div>`;
      else if (s.v === 'formula') { let f = esc(s.f); s.marks.forEach((m, k) => { const e = esc(m[0]); const idx = f.indexOf(e); if (idx >= 0) f = f.slice(0, idx) + `<span data-k="${k}">${e}</span>` + f.slice(idx + e.length); }); h = `<div class="sc-formula"><div class="ff">${f}</div><div class="mk" id="mk"></div></div>`; }
      else if (s.v === 'points') h = `<div class="sc-points"><h4>${esc(s.h || '')}</h4><ul>${s.pts.map((p, k) => `<li data-n="0${k + 1}">${esc(p)}</li>`).join('')}</ul></div>`;
      else if (s.v === 'compare') h = `<div class="sc-compare"><div class="bad"><span class="mark">×</span><b>${esc(s.bl)}</b><code>${esc(s.bad)}</code></div><div class="good"><span class="mark">✓</span><b>${esc(s.gl)}</b><code>${esc(s.good)}</code></div></div>`;
      else if (s.v === 'demo' || s.v === 'eval') h = `<div class="sc-demo"><div class="stage" style="padding:0;min-height:0;width:100%;height:100%"></div><div class="subtitle"></div></div>`;
      else if (s.v === 'paper') h = `<div class="sc-paper"><div class="pp"><div class="pp-src">${esc(s.src)}</div><p class="pp-q">${esc(s.ask)}</p><div class="pp-ln"><span class="pp-f"></span><i class="pp-pen"></i></div><div class="pp-r"><span>Returns</span><b>${esc(s.r)}</b></div></div></div>`;
      else if (s.v === 'recall') { const A = s.fn ? s.args : null; h = `<div class="sc-recall"><div class="rc-top"><svg class="rc-ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="rc-p" cx="22" cy="22" r="19"/></svg><span>Say it before it appears</span></div>${A ? `<div class="rc-syn"><b>${esc(s.fn)}</b>(${A.map((a, k) => `<span class="rc-a" data-k="${k}"><i>${esc(a)}</i></span>`).join('<em>, </em>')})</div>` : `<p class="rc-q">${esc(s.q)}</p><div class="rc-ans"><i>${esc(s.a)}</i></div>`}</div>`; }
      else if (FC.SCENES && FC.SCENES[s.v]) h = '<div class="sc-x" id="scx"></div>';
      scn.innerHTML = h;
      const tl = G && !RM ? G.timeline() : null; sceneTL = tl;
      if (s.v === 'title' && tl) { const h3 = $('h3', scn); if (MO.has.split) { const sp = new SplitText(h3, { type: 'words,chars', mask: 'chars' }); tl.from(sp.chars, { yPercent: 115, duration: 1.1, stagger: .045, ease: MO.EASE }); } tl.from($('.s', scn), { opacity: 0, letterSpacing: '.8em', duration: 1.2, ease: MO.EASE }, 0); tl.to(h3, { scale: 1.06, duration: dur, ease: 'none' }, 0); }
      if (s.v === 'icon' && tl) { drawSVG(scn, 1.6); tl.from($('h4', scn), { x: 40, opacity: 0, duration: 1, ease: MO.EASE }, .3); tl.to($('svg', scn), { y: -8, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 1.5); }
      if (s.v === 'formula') { const sp = $$('.ff span', scn), mk = $('#mk', scn); const per = dur / (s.marks.length + .6); if (tl) tl.from($('.ff', scn), { opacity: 0, y: 20, duration: .7, ease: MO.EASE }); s.marks.forEach((m, k) => { const at = .5 + k * per; const f = () => { sp.forEach(x => x.classList.toggle('on', +x.dataset.k === k)); mk.textContent = m[1]; if (G && !RM) G.fromTo(mk, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 }); }; if (tl) tl.call(f, null, at); else if (k === 0) f(); }); }
      if (s.v === 'points') { const li = $$('li', scn); const per = Math.min(1.8, (dur - .6) / li.length); if (tl) li.forEach((x, k) => tl.from(x, { opacity: 0, x: -30, duration: .6, ease: MO.EASE }, .3 + k * per)); }
      if (s.v === 'compare' && tl) { tl.from($('.bad', scn), { x: -60, opacity: 0, duration: .8, ease: MO.EASE }).from($('.good', scn), { x: 60, opacity: 0, duration: .8, ease: MO.EASE }, Math.min(dur * .45, 3)).from($$('.mark', scn), { scale: 0, duration: .5, stagger: Math.min(dur * .45, 3), ease: 'back.out(3)' }, .5); }
      if (s.v === 'paper') {
        const f = $('.pp-f', scn), pen = $('.pp-pen', scn), r = $('.pp-r', scn); const txt = s.f; const n = txt.length;
        const t0 = Math.min(2.2, dur * .2), t1 = Math.max(t0 + 1.5, dur * .78);
        if (tl) { tl.from($('.pp', scn), { y: 30, opacity: 0, duration: .7, ease: MO.EASE }, 0); tl.from($('.pp-q', scn), { opacity: 0, duration: .6 }, .3); const o = { k: 0 }; tl.to(o, { k: n, duration: t1 - t0, ease: 'none', onUpdate: () => { f.textContent = txt.slice(0, Math.round(o.k)); } }, t0); tl.set(pen, { opacity: 0 }, t1 + .1); tl.from(r, { opacity: 0, y: 12, duration: .6, ease: MO.EASE }, t1 + .2); }
        else { f.textContent = txt; pen.style.opacity = 0; }
      }
      if (s.v === 'recall') {
        const p = $('.rc-p', scn); const L = 2 * Math.PI * 19; p.style.strokeDasharray = L; p.style.strokeDashoffset = 0;
        const parts = $$('.rc-a i, .rc-ans i', scn); const say = s.say; const k = say.indexOf('[['); const words = say.split(/\s+/).length;
        const tq = k > 0 ? Math.min(dur * .6, (say.slice(0, k).split(/\s+/).length / words) * dur * 1.05) : dur * .35;
        const wait = (parseFloat((/\[\[([\d.]+)\]\]/.exec(say) || [0, 3])[1]) || 3);
        if (tl) { tl.from($('.rc-top', scn), { opacity: 0, y: 10, duration: .5 }, 0); tl.fromTo(p, { strokeDashoffset: 0 }, { strokeDashoffset: L, duration: wait, ease: 'none' }, tq); parts.forEach((x, j) => tl.to(x, { opacity: 1, y: 0, duration: .45, ease: MO.EASE }, tq + wait + j * Math.min(.9, (dur - tq - wait - .5) / Math.max(1, parts.length)))); }
        else parts.forEach(x => { x.style.opacity = 1; x.style.transform = 'none'; });
      }
      if (FC.SCENES && FC.SCENES[s.v]) { const x = FC.SCENES[s.v]($('#scx', scn), s, tl, dur); if (x && x.stop) sceneSP = x; }
      if (s.v === 'demo') {
        const stage = $('.stage', scn), sub = $('.subtitle', scn);
        const dtl = FC_demo.play(stage, sub, null, s.d ? Object.assign({}, l, { demo: s.d }) : l);
        if (dtl && dtl.duration() > 0) { dtl.timeScale(Math.max(.6, Math.min(2.5, dtl.duration() / Math.max(2, dur - .5)))); }
        // fit
        requestAnimationFrame(() => { const inner = stage.firstElementChild; if (!inner) return; const sw = stage.clientWidth, sh = stage.clientHeight, iw = inner.scrollWidth, ih = inner.scrollHeight; const k = Math.min(1.25, sw / iw, sh / ih) * .95; if (isFinite(k) && k > 0) inner.style.transform = `scale(${k})`; });
      }
      if (s.v === 'eval') { const stage = $('.stage', scn); const b = document.createElement('div'); b.style.width = '100%'; stage.appendChild(b); sceneSP = FC.stepper(b, s.f, { sheet: s.sheet, row: 1, col: 40 }, false); paceSteps(b, dur); }
      if (tl) tl.fromTo(scn, { opacity: 0, filter: 'blur(12px)' }, { opacity: 1, filter: 'blur(0px)', duration: .7, ease: 'power2.out', clearProps: 'filter' }, 0); else { scn.style.filter = ''; scn.style.opacity = ''; }
    }
    function paceSteps(b, dur) {
      const n = parseInt(($('.cnt', b) || {}).textContent ? $('.cnt', b).textContent.split('/')[1] : '1', 10) || 1;
      const per = Math.max(.35, (dur - 1) / (n * 2 + 1));
      let k = 0; const nextBtn = $('.e-next', b);
      const iv = setInterval(() => { if (!playing) return; if (!nextBtn || k++ > n * 2) { clearInterval(iv); return; } nextBtn.click(); }, per * 1000 / speed);
      const old = sceneSP; sceneSP = { stop() { clearInterval(iv); old && old.stop(); } };
    }
    function tick() {
      if (!useAudio && playing) { const t = performance.now(); clock += (t - last) / 1000 * speed; last = t; if (clock >= total) { clock = total; end(); } }
      const t = now(); const i = sceneAt(t);
      if (i !== cur) { cur = i; renderScene(i); }
      caption(i, t);
      segs.forEach((sg, k) => { const a = starts[k], b = k + 1 < starts.length ? starts[k + 1] : total; const p = Math.max(0, Math.min(1, (t - a) / (b - a))); sg.firstChild.style.transform = `scaleX(${p})`; });
      $('#tm', el).textContent = fmt(t) + ' / ' + fmt(total);
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      $('#bp', el).hidden = true; playing = true; $('#pp', el).textContent = '❚❚';
      if (now() < .1) cur = -1;
      if (useAudio) { audio.playbackRate = speed; audio.play().catch(() => { useAudio = false; last = performance.now(); }); } else last = performance.now();
      if (sceneTL) sceneTL.play();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function pause() { playing = false; $('#pp', el).textContent = '▶'; if (useAudio) audio.pause(); if (sceneTL) sceneTL.pause(); }
    function end() { pause(); if (opt.onEnd) opt.onEnd(); else { const P = FC.lp(l.id); if (!P.watched) { P.watched = true; FC.save(); FC.addXP(10); } } cc.textContent = opt.endText || 'Lecture complete. Press Next.'; }
    audio.addEventListener('ended', end);
    function seek(t) { if (useAudio) { try { audio.currentTime = t; } catch (e) { } } else clock = t; cur = -1; tick(); }
    $('#bp', el).onclick = play;
    $('#pp', el).onclick = () => playing ? pause() : play();
    $('#rs', el).onclick = () => { seek(0); if (!playing) play(); };
    $('#spd', el).onclick = e => { speed = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : 1; e.target.textContent = speed + '×'; audio.playbackRate = speed; };
    $('#ccb', el).onclick = e => { showCC = !showCC; e.target.style.opacity = showCC ? 1 : .4; if (!showCC) cc.textContent = ''; };
    segs.forEach(sg => sg.onclick = () => { seek(starts[+sg.dataset.i] + .01); if (!playing) play(); });
    renderScene(0); cur = 0;
    caption(0, 0);
    return { stop() { pause(); cancelAnimationFrame(raf); audio.src = ''; if (sceneTL) sceneTL.kill(); if (sceneSP) sceneSP.stop(); } };
  }
  FC.lecture = lecture;
})();
