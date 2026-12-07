/* Practice: flashcards (Leitner), quizzes (MCQ + TITA), topic tests */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const C = FC.CONTENT;

  /* ---------- question bank ---------- */
  const QB = window.QUIZBANK;
  const BOOK = FC.BOOK;
  const BANK = [];
  FC.LS.forEach(l => (C.QUIZ[l.id] || []).forEach((q, i) => BANK.push(Object.assign({ id: l.id + ':' + i, lesson: l.id, act: l.act }, q))));
  const actName = a => a === 'final' || a === 'all' ? 'Everything' : (FC.ACTS.find(x => x.id === a) || {}).name;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcache = new Map();
  function gradeF(q, raw) { const key = q.id + '\u0001' + raw; if (q.rand || !gcache.has(key)) { const g = QB.grade(q, BOOK, raw); if (q.rand) return g; gcache.set(key, g); } return gcache.get(key); }
  function titaOK(q, raw) { return !!(raw && String(raw).trim() && gradeF(q, raw).ok); }
  function answerOf(q) { return q.t === 'mcq' ? q.opts[q.a] : QB.refF(q, BOOK); }
  const chips = h => h.replace(/⟦([^⟧¦]+)(?:¦([^⟧]*))?⟧/g, (m, a, v) => v === undefined ? `<span class="cellchip">${a}</span>` : `<span class="cellchip inp">${a}<em>${v}</em></span>`);
  const qText = q => chips(FC.codeify(q.sheet ? QB.text(q, BOOK, q.q) : q.q));
  const optText = (q, o) => q.sheet && o.indexOf('{') >= 0 ? QB.fill(q, BOOK, o) : o;
  const fmtPeek = v => { if (v === null || v === undefined || v === '') return ''; if (typeof v === 'number') return String(Number.isInteger(v) ? v : Math.round(v * 1e4) / 1e4); if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (XL.isErr(v)) return v.code; return String(v); };
  const short = s => s.length > 15 ? s.slice(0, 14) + '…' : s;

  /* a small window onto the sheet: headers, first rows, last row, input cells, answer cell */
  function sheetPeek(q, showAns) {
    const m = QB.mini(q); const lay = RT.layout(m, BOOK); const sh = lay.sh; const k = m.parts.length - 1;
    let env = null;
    try { env = RT.buildPrior(m, BOOK, m.inputs.map(i => i.value), m.parts.map((p, j) => j < k ? RT.refFormula(m, BOOK, j) : null), k, Math.random).env; } catch (e) { env = null; }
    const rowsN = (BOOK.sheets[sh] || []).length; const P = lay.parts[k];
    let C = lay.L; lay.parts.forEach((p, j) => { if (j < k || showAns) C = Math.max(C, p.c + p.w); }); if (lay.inputs.length) C = Math.max(C, lay.valc + 1);
    if (!C) C = 3;
    let rows = [];
    const lastNeeded = Math.max(rowsN - 1, lay.inputs.length, showAns ? P.r + Math.min(P.h, 3) - 1 : 0);
    if (lastNeeded <= 6) for (let r = 0; r <= Math.max(lastNeeded, 3); r++) rows.push(r);
    else { rows = [0, 1, 2, 3]; if (lay.inputs.length > 3) for (let r = 4; r <= lay.inputs.length; r++) rows.push(r); rows.push('gap'); rows.push(Math.max(rowsN - 1, P.r + P.h - 1)); }
    const val = (r, c) => { const key = sh + '!' + r + ',' + c; if (env && env.overlay.has(key)) return env.overlay.get(key); return BOOK.cell(sh, r, c, {}); };
    const cls = new Map();
    lay.inputs.forEach(i => { cls.set(i.r + ',' + i.lc, 'inl'); cls.set(i.r + ',' + i.vc, 'inv'); });
    lay.parts.forEach((p, j) => { if (j < k) for (let a = 0; a < p.h; a++) for (let b = 0; b < p.w; b++) cls.set((p.r + a) + ',' + (p.c + b), 'pre'); });
    let h = '<thead><tr><th class="corner"></th>';
    for (let c = 0; c < C; c++) h += `<th>${XL.numToCol(c)}</th>`;
    h += '</tr></thead><tbody>';
    rows.forEach(r => {
      if (r === 'gap') { h += `<tr class="gap"><td class="rn">⋮</td><td colspan="${C}"></td></tr>`; return; }
      h += `<tr><td class="rn">${r + 1}</td>`;
      for (let c = 0; c < C; c++) {
        let k2 = cls.get(r + ',' + c) || ''; let t;
        const inAns = showAns && r >= P.r && r < P.r + P.h && c >= P.c && c < P.c + P.w;
        if (inAns) { const first = r === P.r && c === P.c; k2 = first ? 'ans' : 'ansf'; t = first ? '?' : ''; }
        else if (showAns && r === P.r - 1 && c === P.c && P.r > 0) { k2 = 'hdr'; t = 'Answer'; }
        else { const v = val(r, c); t = fmtPeek(v); if (r === 0 && t) k2 += ' hdr'; if (typeof v === 'number') k2 += ' n'; }
        h += `<td class="${k2}"${t.length > 15 ? ` title="${esc(t)}"` : ''}>${esc(short(t))}</td>`;
      }
      h += '</tr>';
    });
    const range = rowsN > 1 ? `data in rows 2 to ${rowsN}` : 'empty sheet';
    const ansTxt = showAns ? (P.h * P.w > 1 ? `answer goes in ${P.anchor}${q.blk ? ' and spills' : ', filled down to ' + XL.numToCol(P.c) + (P.r + P.h)}` : `answer goes in ${P.anchor}`) : '';
    const inl = lay.inputs.length ? `<div class="peekin"><span class="wl">Input cells</span>${lay.inputs.map((x, j) => `<span class="pin1"><span class="cellchip inp">${x.rel}<em>${esc(/^\s|\s$/.test(String(m.inputs[j].value)) ? '"' + m.inputs[j].value + '"' : String(m.inputs[j].value))}</em></span>${esc(x.label)}</span>`).join('')}</div>` : '';
    return `<div class="peek"><div class="peekhead"><span class="sheetname">${esc(sh)}</span><span>${range}${ansTxt ? ' · ' + ansTxt : ''}</span></div>${inl}<div class="peekgrid" data-lenis-prevent><table>${h}</tbody></table></div></div>`;
  }
  FC.sheetPeek = sheetPeek;

  /* ---------- quiz component ---------- */
  // opts: { mode: 'learn'|'practice'|'test', onFinish(score,total,answers) }
  FC.quizComp = function (el, qs, opts) {
    opts = opts || {};
    const test = opts.mode === 'test';
    const ans = qs.map(() => null), res = qs.map(() => null), retry = qs.map(() => 0), shown = qs.map(() => false), hints = qs.map(() => 0), assisted = qs.map(() => false);
    const TU = FC.tutor;
    let i = 0;
    function draw() {
      const q = qs[i];
      const dots = qs.map((_, k) => `<span class="${k === i ? 'on' : test ? (ans[k] !== null ? 'ans' : '') : res[k] === true ? 'ok' : res[k] === false ? 'no' : ''}"></span>`).join('');
      const tag = q.t === 'mcq' ? 'Multiple choice' : 'Write the formula';
      let body = `<div class="qz"><div class="qtop2"><span>Question ${i + 1} of ${qs.length} · <span class="kindtag">${tag}</span>${q.lesson && opts.mode !== 'learn' ? ` · ${esc(FC.LBY[q.lesson].fn)}` : ''}</span><span class="qdots">${dots}</span></div>
        <div class="qq">${qText(q)}</div>`;
      if (q.sheet) body += sheetPeek(q, q.t === 'tita');
      if (q.t === 'mcq') body += `<div class="opts2">${q.opts.map((o, k) => { o = optText(q, o); return `<button class="opt2" data-k="${k}"><span class="key">${'ABCD'[k]}</span><span>${/^[=']|[(][A-Z]|\$/.test(o) ? `<code>${esc(o)}</code>` : esc(o)}</span></button>`; }).join('')}</div>`;
      else body += `<div class="fxbar"><span class="fxl">fx</span><div class="fxw"><pre class="fxh" aria-hidden="true"></pre><input id="ti" class="fxi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="=type your formula" aria-label="Your formula"></div><button class="btn amber" id="tisub">${test ? 'Save' : 'Check'}</button>${test ? '' : '<button class="btn ghost" id="thint" type="button">Hint</button>'}</div><div class="fxprev" id="fxprev" aria-live="polite"></div><ol class="hintlad" id="hl" hidden></ol>`;
      body += `<div id="exp"></div><div style="display:flex;justify-content:space-between;gap:10px;margin-top:22px;flex-wrap:wrap"><button class="btn" id="qprev" ${i ? '' : 'disabled'}>← Previous</button><button class="btn gold mag" id="qnext">${i < qs.length - 1 ? 'Next' : test ? 'Review & submit' : 'Finish'} <span class="arr">→</span></button></div></div>`;
      el.innerHTML = body;
      if (G && !RM) { G.from($('.qq', el), { y: 30, opacity: 0, duration: .7, ease: MO.EASE }); G.from($$('.peek, .opt2, .fxbar', el), { y: 24, opacity: 0, duration: .6, stagger: .06, ease: MO.EASE, delay: .1 }); }
      MO.magnetic(el);
      const done = res[i] !== null && !test;
      if (q.t === 'mcq') {
        $$('.opt2', el).forEach(b => { b.onclick = () => pick(+b.dataset.k); });
        if (ans[i] !== null) mark();
      } else {
        const inp = $('#ti', el), pre = $('.fxh', el), pv = $('#fxprev', el);
        let tmr = 0;
        const paint = () => { pre.innerHTML = (FC.hilite ? FC.hilite(inp.value) : esc(inp.value)) + ' '; pre.scrollLeft = inp.scrollLeft; };
        const prev = () => {
          const r = QB.preview(q, BOOK, inp.value);
          if (!r) { pv.innerHTML = ''; return; }
          if (r.err) { pv.innerHTML = `<span class="pe">${esc(r.err)}</span>`; return; }
          pv.innerHTML = `<span class="pl">${r.filled ? 'Filled down, returns' : 'Returns'}</span> <span class="pvv">${esc(RT.fmtVal(r.out))}</span>`;
        };
        inp.value = ans[i] || ''; paint(); if (inp.value) prev();
        inp.addEventListener('input', () => { paint(); clearTimeout(tmr); tmr = setTimeout(prev, 160); if (test) ans[i] = inp.value.trim() && inp.value.trim() !== '=' ? inp.value : null; });
        inp.addEventListener('scroll', paint); inp.addEventListener('keyup', paint); inp.addEventListener('click', paint);
        inp.addEventListener('focus', () => { if (!inp.value) { inp.value = '='; paint(); } });
        if (!done && MO.FINE && !opts.noFocus) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { } }, 60);
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#tisub', el).click(); } };
        $('#tisub', el).onclick = () => {
          const val = inp.value; if (!val.trim() || val.trim() === '=') return;
          if (test) { ans[i] = val; FC.toast('Saved'); return; }
          if (res[i] !== null && !retry[i]) return;
          const g = gradeF(q, val);
          if (res[i] === null) { ans[i] = val; res[i] = g.ok; record(q, g.ok, assisted[i]); }
          markF(g, val);
        };
        if (done) markF(gradeF(q, ans[i]), ans[i]);
        const hb = $('#thint', el), hl = $('#hl', el);
        const drawHints = () => { const H = TU.hints(q); hl.hidden = !hints[i]; hl.innerHTML = H.slice(0, hints[i]).map(h => `<li>${h}</li>`).join(''); if (hb) { hb.textContent = hints[i] >= 3 ? 'Show answer' : hints[i] ? 'Another hint' : 'Hint'; hb.hidden = res[i] !== null && !retry[i] && !(!res[i] && !shown[i]); } };
        if (hb) hb.onclick = () => {
          if (hints[i] >= 3) { shown[i] = true; if (res[i] === null) { res[i] = false; ans[i] = inp.value; record(q, false, true); } markF({ ok: false, msgs: [] }, inp.value); hb.hidden = true; return; }
          hints[i]++; if (res[i] === null) assisted[i] = true; drawHints();
          if (G && !RM) G.from(hl.lastElementChild, { y: 8, opacity: 0, duration: .3, ease: MO.EASE });
        };
        if (hints[i]) drawHints();
      }
      $('#qprev', el).onclick = () => { i--; draw(); };
      $('#qnext', el).onclick = () => { if (i < qs.length - 1) { i++; draw(); } else finish(); };
      el._key = e => { if (e.target.closest && e.target.closest('input, textarea')) return; const k = '1234abcdABCD'.indexOf(e.key); if (q.t === 'mcq' && k >= 0) pick(k % 4); if (e.key === 'ArrowRight' || e.key === 'Enter') $('#qnext', el).click(); };
    }
    function pick(k) {
      const q = qs[i]; if (k >= q.opts.length) return;
      if (!test && res[i] !== null) return;
      ans[i] = k;
      if (test) { $$('.opt2', el).forEach(b => b.classList.toggle('pick', +b.dataset.k === k)); return; }
      res[i] = k === q.a; record(q, res[i], false); mark();
    }
    function mark() {
      const q = qs[i]; const ok = res[i];
      if (test) { $$('.opt2', el).forEach(b => b.classList.toggle('pick', +b.dataset.k === ans[i])); return; }
      $$('.opt2', el).forEach(b => { const k = +b.dataset.k; b.classList.toggle('right', k === q.a); b.classList.toggle('wrong', k === ans[i] && !ok); b.disabled = true; });
      const ex = $('#exp', el);
      ex.innerHTML = `<div class="qexp ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${FC.codeify(q.why || '')}</div>`;
      if (G && !RM) G.from(ex.firstChild, { y: -8, opacity: 0, duration: .4 });
      if (ok) { const r = $$('.opt2', el)[q.a].getBoundingClientRect(); FC.burst(r.right - 30, r.top + r.height / 2, 26); }
      else if (G && !RM) G.fromTo($$('.opt2', el)[ans[i]], { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1.2,.3)' });
      $$('.qdots span', el)[i].className = ok ? 'ok' : 'no';
    }
    function markF(g, val) {
      const q = qs[i]; const first = res[i]; const inp = $('#ti', el); const ok = g.ok;
      const reveal = ok || retry[i] >= 1 || shown[i];
      inp.classList.remove('right', 'wrong'); inp.classList.add(ok ? 'right' : 'wrong');
      const msgs = (g.msgs || []).filter(m => m.t !== 'info' || ok).slice(0, 2).map(m => `<p class="m ${m.t}">${FC.codeify(m.m.replace(/^Not quite\.\s*/, ''))}</p>`).join('');
      const head = ok ? (first ? (assisted[i] ? 'Correct, with hints.' : 'Correct.') : 'Got it this time.') : shown[i] && !val ? 'Here is how it goes.' : 'Not quite.';
      const yours = !ok && val && val.trim() !== '=' ? TU.words(q, val) : '';
      const model = QB.refF(q, BOOK);
      const ex = $('#exp', el);
      ex.innerHTML = `<div class="qexp ${ok ? 'ok' : 'no'}"><b>${head}</b>${ok && first === false ? ' <span class="muted">The first attempt is what counts for the score.</span>' : ''}${ok && assisted[i] && first ? ' <span class="muted">It will come back once in your review queue.</span>' : ''}${msgs}
        ${yours ? `<p class="m words"><span class="wl">Yours, in words:</span> ${esc(yours)}</p>` : ''}
        ${reveal ? `<div class="model"><span class="wl">Model answer</span><code>${esc(model)}</code><p class="words">${esc(TU.words(q, model.replace(/\$/g, '')))}</p><span class="muted">${FC.codeify(q.why || '')}</span></div>` : ''}
        ${!ok && !reveal ? `<div class="qbtns"><button class="btn sm" id="tryag">Try again</button><button class="btn sm ghost" id="showa">Show answer</button></div>` : ''}</div>`;
      if (G && !RM) G.from(ex.firstChild, { y: -8, opacity: 0, duration: .4 });
      if (ok && first) { const r = inp.getBoundingClientRect(); FC.burst(r.right - 30, r.top + r.height / 2, 26); }
      else if (!ok && G && !RM) G.fromTo($('.fxbar', el), { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1.2,.3)' });
      $$('.qdots span', el)[i].className = res[i] ? 'ok' : 'no';
      inp.disabled = ok || reveal;
      const hbx = $('#thint', el); if (hbx && (ok || reveal)) hbx.hidden = true;
      const ta = $('#tryag', el), sa = $('#showa', el);
      if (ta) ta.onclick = () => { retry[i] = 1; inp.disabled = false; inp.classList.remove('wrong'); ex.innerHTML = ''; inp.focus(); };
      if (sa) sa.onclick = () => { shown[i] = true; markF(g, val); };
    }
    function record(q, ok, helped) { const S = FC.S; const clean = ok && !helped; if (!(q.id in S.qa)) { S.qa[q.id] = clean; if (clean) FC.addXP(q.t === 'tita' ? 8 : 5); } else if (opts.mode === 'review' && clean) FC.addXP(3); TU.onAnswer(q, ok, helped, opts.mode === 'review'); FC.save(); }
    function finish() {
      if (test) { qs.forEach((q, k) => { res[k] = ans[k] === null ? false : q.t === 'mcq' ? ans[k] === q.a : titaOK(q, ans[k]); }); }
      const score = res.filter(x => x === true).length;
      removeEventListener('keydown', kd);
      if (opts.onFinish) opts.onFinish(score, qs.length, { ans, res, qs });
      if (opts.mode === 'learn') { el.innerHTML = `<div class="qexp ${score === qs.length ? 'ok' : ''}"><b>${score} of ${qs.length} correct.</b> ${score === qs.length ? 'All correct. Press Next to move on.' : 'Review the ones you missed, then press Next.'} <button class="btn sm" id="again" style="margin-left:8px">Retry</button></div>`; $('#again', el).onclick = () => { ans.fill(null); res.fill(null); retry.fill(0); shown.fill(false); hints.fill(0); assisted.fill(false); i = 0; addEventListener('keydown', kd); draw(); }; }
    }
    const kd = e => el._key && document.body.contains(el) && el._key(e);
    addEventListener('keydown', kd); FC.onCleanup(() => removeEventListener('keydown', kd));
    draw();
    return { answers: ans, results: res, finish };
  };

  function reviewHTML(qs, ans, res) {
    return `<div class="review">${qs.map((q, k) => {
      const mine = ans[k] === null ? 'Not answered' : 'Your answer: ' + (q.t === 'mcq' ? `<code>${esc(optText(q, q.opts[ans[k]]))}</code>` : `<code>${esc(ans[k])}</code>`);
      const right = q.t === 'mcq' ? esc(optText(q, q.opts[q.a])) : esc(QB.refF(q, BOOK));
      return `<div class="${res[k] ? 'ok' : 'no'}"><b>${k + 1}. ${qText(q)}</b><br>${res[k] ? '<span style="color:var(--good)">Correct</span> · ' : `<span style="color:var(--bad)">${mine}</span><br>`}${q.t === 'mcq' ? 'Right answer' : 'Model answer'}: <span class="mono" style="color:var(--gold)">${right}</span>${q.why ? `<br><span class="muted">${FC.codeify(q.why)}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }

  /* ---------- flashcards ---------- */
  const CARDS = [];
  FC.LS.forEach(l => {
    const A = l.act, n = l.fn;
    CARDS.push({ id: l.id + ':what', act: A, q: l.combo || l.body ? n + ': the idea in one line?' : 'What does ' + n + ' do?', a: l.line, serif: 1 });
    if (l.syntax && !l.combo) CARDS.push({ id: l.id + ':syn', act: A, q: 'Write the syntax of ' + n, a: l.syntax });
    (l.args || []).forEach((g, i) => CARDS.push({ id: l.id + ':arg' + i, act: A, q: n + ': what is ' + g[0] + '?', a: g[1], serif: 1 }));
    (l.body || []).forEach((b, i) => CARDS.push({ id: l.id + ':body' + i, act: A, q: n + ' · ' + b[0], a: b[1], serif: 1 }));
    l.traps.forEach((t, i) => CARDS.push({ id: l.id + ':trap' + i, act: A, q: 'Spot the trap · ' + n + (l.traps.length > 1 ? ' #' + (i + 1) : ''), a: t, serif: 1 }));
    CARDS.push({ id: l.id + ':when', act: A, q: 'When do you reach for ' + n + '?', a: C.WHEN[l.id] || l.line, serif: 1 });
  });
  C.CARDS.forEach((c, i) => CARDS.push({ id: 'tip' + i, act: 'tips', q: c[0], a: c[1] }));
  const IV = [0, 3600e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5];
  const cst = id => FC.S.cards[id] || { b: 0, due: 0 };
  const deckCards = d => d === 'all' ? CARDS : d === 'due' ? CARDS.filter(c => cst(c.id).due <= Date.now() && FC.S.cards[c.id]) : CARDS.filter(c => c.act === d);
  const deckName = d => d === 'all' ? 'All flashcards' : d === 'due' ? 'Flashcards due today' : d === 'tips' ? 'Pro tips' : 'Act ' + d + ' flashcards';

  FC.views.flash = function (v, deck) {
    const all = deckCards(deck);
    let queue = shuffle(all.filter(c => cst(c.id).due <= Date.now())).sort((a, b) => cst(a.id).b - cst(b.id).b).slice(0, 25);
    if (!queue.length) queue = shuffle(all).slice(0, 15);
    let flipped = false, seen = 0, good = 0;
    v.innerHTML = `<div class="page"><div class="wrap narrow"><div class="pagehead compact" style="margin-bottom:10px"><h1 data-split="1">${esc(deckName(deck))}</h1></div>
      <div class="qtop2 mono rv" style="display:flex;justify-content:space-between;color:var(--muted);font-size:12px"><span id="fcn"></span><a href="#practice" style="color:var(--ink2)">All decks</a></div>
      <div class="fc-stage rv"><div class="fc" id="fc" data-cursor="Flip"><div class="face front"><span class="k" id="fk"></span><div class="q" id="fq"></div><span class="tap">Click or press Space to flip</span></div><div class="face back"><span class="k">Answer</span><div class="a" id="fa"></div></div></div></div>
      <div class="fc-ctl rv"><button class="btn again" id="b1">Again <kbd>1</kbd></button><button class="btn good" id="b2">Good <kbd>2</kbd></button><button class="btn" id="b3">Easy <kbd>3</kbd></button></div>
      <div class="boxes rv" id="boxes"></div><p class="muted rv" style="text-align:center;font-size:13px;margin-top:14px">Again brings the card back this session. Good and Easy push it further into the future (Leitner boxes). Swipe on touch screens.</p></div></div>`;
    const fc = $('#fc', v);
    function boxes() { const cnt = [0, 0, 0, 0, 0, 0]; all.forEach(c => cnt[Math.min(5, cst(c.id).b)]++); $('#boxes', v).innerHTML = cnt.map((n, i) => `<span>${i === 0 ? 'New / again' : 'Box ' + i}: ${n}</span>`).join(''); }
    function show() {
      if (!queue.length) { $('.fc-stage', v).innerHTML = `<div class="qres"><div class="score">${good}/${seen}</div><p class="muted">Deck done for now. Come back later for the cards that are due.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn gold" id="more">Another round</button><a class="btn" href="#practice">All decks</a></div></div>`; $$('.fc-ctl', v).forEach(e => e.hidden = true); $('#more', v).onclick = () => FC.render(); FC.burst(innerWidth / 2, innerHeight / 2, 60, true); return; }
      const c = queue[0]; flipped = false;
      $('#fk', v).textContent = (FC.LBY[c.id.split(':')[0]] || { fn: 'Pro tip' }).fn;
      $('#fq', v).textContent = c.q; const fa = $('#fa', v); fa.textContent = c.a; fa.className = 'a' + (c.serif ? ' serif' : '');
      $('#fcn', v).textContent = queue.length + ' left in this round';
      if (G && !RM) { G.set(fc, { rotationY: 0, x: 0, rotation: 0 }); G.fromTo(fc, { y: 40, opacity: 0, rotationX: -12 }, { y: 0, opacity: 1, rotationX: 0, duration: .7, ease: MO.EASE }); } else fc.style.transform = '';
      boxes();
    }
    function flip() { flipped = !flipped; if (G && !RM) G.to(fc, { rotationY: flipped ? 180 : 0, duration: .8, ease: 'expo.out' }); else fc.style.transform = flipped ? 'rotateY(180deg)' : ''; }
    function rate(r) {
      if (!queue.length) return; if (!flipped) { flip(); return; }
      const c = queue.shift(); const s = Object.assign({}, cst(c.id)); seen++;
      if (r === 0) { s.b = 0; s.due = Date.now(); queue.splice(Math.min(queue.length, 3), 0, c); }
      else { s.b = Math.min(5, s.b + r); s.due = Date.now() + IV[s.b]; good++; if (!FC.S.cards[c.id]) FC.addXP(2); }
      FC.S.cards[c.id] = s; FC.save();
      if (G && !RM) G.to(fc, { x: r === 0 ? -innerWidth * .6 : innerWidth * .6, rotation: r === 0 ? -14 : 14, opacity: 0, duration: .45, ease: 'power2.in', onComplete: show }); else show();
    }
    fc.onclick = () => { if (!drag.moved) flip(); };
    $('#b1', v).onclick = () => rate(0); $('#b2', v).onclick = () => rate(1); $('#b3', v).onclick = () => rate(2);
    const kd = e => { if (e.code === 'Space') { e.preventDefault(); flip(); } if (e.key === '1') rate(0); if (e.key === '2') rate(1); if (e.key === '3') rate(2); };
    addEventListener('keydown', kd); FC.onCleanup(() => removeEventListener('keydown', kd));
    const drag = { x0: 0, on: false, moved: false };
    fc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; drag.on = true; drag.moved = false; drag.x0 = e.clientX; });
    fc.addEventListener('pointermove', e => { if (!drag.on) return; const dx = e.clientX - drag.x0; if (Math.abs(dx) > 8) drag.moved = true; if (G) G.set(fc, { x: dx, rotation: dx / 30 }); });
    fc.addEventListener('pointerup', e => { if (!drag.on) return; drag.on = false; const dx = e.clientX - drag.x0; if (Math.abs(dx) > 90 && flipped) rate(dx > 0 ? 1 : 0); else if (G) G.to(fc, { x: 0, rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }); setTimeout(() => { drag.moved = false; }, 50); });
    show();
  };

  /* ---------- practice hub ---------- */
  FC.views.practice = function (v) {
    const due = deckCards('due').length;
    const bestT = id => (FC.S.tests[id] || {}).best;
    const actBank = a => BANK.filter(q => q.act === a).length;
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Practice</h1><p class="rv">Flashcards for recall, quizzes for understanding, tests to prove it. Most quiz questions give you a business task and you write the formula, as in the exam; it runs on the real workbook data and is checked for hard-coding.</p></div>
      ${(() => { const nx = FC.tutor.next(); const rd = FC.tutor.reviewDue().length; return `<div class="nextup rv"><h2>What to do next</h2><div class="nxlist">${nx.map(x => `<a class="nx" href="${x.h}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em>${esc(x.c)} →</em></a>`).join('')}</div><p class="muted" style="margin:14px 0 0">${rd ? rd + ' question' + (rd > 1 ? 's' : '') + ' in your review queue. ' : 'Your review queue is empty. '}Stuck on a formula? Try it in the <a href="#lab">Formula Lab</a>, which explains any formula in plain English.</p></div>`; })()}
      <div class="psec rv"><h2>For the pen-and-paper exam</h2><span class="muted">New questions every round</span></div>
      <div class="ptiles">
        <a class="ptile rv" href="#paper-out"><span class="k">Formulas on paper</span><h3>What does it return?</h3><p>A printed table and a formula. Work out the answer by hand, the way the paper asks.</p></a>
        <a class="ptile rv" href="#paper-write"><span class="k">Formulas on paper</span><h3>Write the formula</h3><p>A task on a printed table. Your formula is run on the table and on changed data, so hard-coding fails.</p></a>
        <a class="ptile rv" href="#analyse"><span class="k">Sessions 12 to 15</span><h3>Statistics and dashboards</h3><p>Standard deviation, standard error, correlation, regression, PivotTables. Numbers change every round.</p></a>
        <a class="ptile rv" href="#memo"><span class="k">Recall</span><h3>Memorise</h3><p>Syntax, answer sentences and procedures on spaced repetition.</p></a>
        <a class="ptile rv" href="#mock" style="border-color:var(--gold)"><span class="k">30 minutes</span><h3>Mock paper</h3><p>Both halves of the syllabus, timed, then two written answers to self-mark.</p></a>
      </div>
      <div class="psec rv"><h2>Flashcards</h2><span class="muted">${CARDS.length} cards · ${due} due now</span></div>
      <div class="ptiles">${[due ? `<a class="ptile rv" href="#flash-due" data-cursor="Review"><span class="k">Spaced repetition</span><h3>Due for review</h3><p>${due} cards whose review date has arrived.</p></a>` : '', ...FC.ACTS.map(a => `<a class="ptile rv" href="#flash-${a.id}" data-cursor="Flip"><span class="k">Act ${a.id}</span><h3>${esc(a.name)}</h3><p>${deckCards(a.id).length} cards</p><div class="meta"><span>${deckCards(a.id).filter(c => cst(c.id).b >= 2).length} learnt</span><span>→</span></div></a>`), `<a class="ptile rv" href="#flash-tips" data-cursor="Flip"><span class="k">Patterns</span><h3>Pro tips</h3><p>${deckCards('tips').length} exam patterns worth memorising.</p></a>`, `<a class="ptile rv" href="#flash-all" data-cursor="Flip"><span class="k">Everything</span><h3>Shuffle all</h3><p>${CARDS.length} cards, mixed.</p></a>`].join('')}</div>
      <div class="psec rv"><h2>Quizzes</h2><span class="muted">${BANK.length} questions · ${BANK.filter(q => q.t === 'tita').length} formula tasks · instant feedback</span></div>
      <div class="ptiles">${FC.ACTS.map(a => `<a class="ptile rv" href="#quiz-${a.id}" data-cursor="Quiz"><span class="k">Act ${a.id}</span><h3>${esc(a.name)}</h3><p>${actBank(a.id)} questions in the pool, 8 per round.</p><div class="meta"><span>${BANK.filter(q => q.act === a.id && FC.S.qa[q.id]).length} answered right</span><span>→</span></div></a>`).join('')}<a class="ptile rv" href="#quiz-all" data-cursor="Quiz"><span class="k">Mixed</span><h3>Everything</h3><p>12 random questions from all acts.</p></a></div>
      <div class="psec rv"><h2>Topic tests</h2><span class="muted">Timed. No feedback until you submit.</span></div>
      <div class="ptiles">${FC.ACTS.map(a => `<a class="ptile rv" href="#test-${a.id}" data-cursor="Start"><span class="k">Act ${a.id} test · 15 min</span><h3>${esc(a.name)}</h3><p>10 questions + 1 workbook task.</p><div class="meta"><span>${bestT(a.id) !== undefined ? 'Best ' + bestT(a.id) + '%' : 'Not taken'}</span><span>→</span></div></a>`).join('')}<a class="ptile rv" href="#test-final" data-cursor="Start" style="border-color:var(--gold)"><span class="k">Final exam · 45 min</span><h3>The final exam</h3><p>30 questions across all seven acts + 2 workbook tasks.</p><div class="meta"><span>${bestT('final') !== undefined ? 'Best ' + bestT('final') + '%' : 'Not taken'}</span><span>→</span></div></a></div>
      <div class="psec rv"><h2>Exam sprint</h2></div><a class="btn gold lg mag rv" href="#sprint">Run workbook questions against the clock →</a>
    </div></div>`;
  };

  /* ---------- quiz view ---------- */
  FC.views.quiz = function (v, a) {
    const L = FC.LBY[a];
    const review = a === 'review';
    let pool, n, title, sub;
    if (review) { const due = new Set(FC.tutor.reviewDue()); pool = BANK.filter(q => due.has(q.id)); n = Math.min(10, pool.length); title = 'Fix your mistakes'; sub = 'Questions you missed or needed hints for. Get one right twice and it leaves the queue.'; }
    else if (L) { pool = BANK.filter(q => q.lesson === a); n = pool.length; title = L.fn + ' quiz'; sub = 'Every question on ' + L.fn + ', in random order.'; }
    else { pool = a === 'all' ? BANK : BANK.filter(q => q.act === a); n = a === 'all' ? 12 : 8; title = a === 'all' ? 'Mixed quiz' : 'Act ' + a + ' quiz'; sub = a === 'all' ? '12 questions from all seven acts.' : esc(actName(a)) + '. 8 questions from a pool of ' + pool.length + '.'; }
    const qs = shuffle(pool).slice(0, n);
    v.innerHTML = `<div class="page"><div class="wrap narrow"><div class="pagehead compact"><h1 data-split="1">${esc(title)}</h1><p class="rv">${sub}</p></div><div id="qz"></div></div></div>`;
    if (!qs.length) { $('#qz', v).innerHTML = `<div class="empty"><p>${review ? 'Nothing to review right now. Mistakes land here as you practise, so this is good news.' : 'No questions here yet.'}</p><a class="btn gold" href="#practice">Back to practice</a></div>`; return; }
    FC.quizComp($('#qz', v), qs, { mode: review ? 'review' : 'practice', onFinish: (sc, tot, r) => {
      const pct = Math.round(sc / tot * 100);
      if (!review && !L) { FC.S.quiz[a] = Math.max(FC.S.quiz[a] || 0, pct); FC.save(); }
      const left = FC.tutor.reviewDue().length;
      $('#qz', v).innerHTML = `<div class="qres"><div class="score">${sc}/${tot}</div><p class="qsub">${pct >= 80 ? 'Strong round.' : pct >= 50 ? 'Getting there.' : 'Worth another go after a look at the lesson.'}${left ? ' ' + left + ' question' + (left > 1 ? 's' : '') + ' waiting in your review queue.' : ''}</p><div class="qresbtns"><button class="btn gold" id="again">Another round</button>${left && !review ? '<a class="btn" href="#quiz-review">Review mistakes</a>' : ''}${L ? `<a class="btn" href="#lesson-${L.id}">Back to the lesson</a>` : review ? '' : `<a class="btn" href="#test-${a === 'all' ? 'final' : a}">Take the test</a>`}<a class="btn ghost" href="#practice">Practice</a></div>${reviewHTML(r.qs, r.ans, r.res)}</div>`;
      $('#again', v).onclick = () => FC.render();
      if (pct >= 75) FC.burst(innerWidth / 2, innerHeight / 3, 70, true);
    } });
  };

  /* ---------- tests ---------- */
  FC.views.test = function (v, id) {
    const final = id === 'final';
    const a = final ? null : id;
    if (!final && !FC.ACTS.find(x => x.id === a)) { location.hash = '#practice'; return; }
    const nQ = final ? 30 : 10, mins = final ? 45 : 15, nF = final ? 2 : 1;
    const pool = final ? BANK : BANK.filter(q => q.act === a);
    const drillPool = final ? FC.QS.filter(q => q.lv !== 'F' && q.parts.length === 1) : FC.LS.filter(l => l.act === a).flatMap(l => l.drills).filter(d => d.parts.length === 1);
    v.innerHTML = `<div class="page"><div class="wrap narrow"><div class="pagehead"><h1 data-split="1">${final ? 'Final exam' : 'Act ' + a + ' test: ' + esc(actName(a))}</h1><p class="rv">${nQ} questions (scenario MCQs and write-the-formula tasks) plus ${nF} workbook task${nF > 1 ? 's' : ''}. ${mins} minutes. No feedback until you submit, just like the exam.</p></div>
      <div class="panel rv" style="max-width:560px"><h3>Rules</h3><ul class="checklist"><li>Use the navigator to jump between questions.</li><li>TITA: type the formula. It runs on the sheet shown and is graded by result, compulsory functions and hard-coding.</li><li>Workbook tasks count double.</li><li>When the clock hits zero, the test submits itself.</li></ul></div>
      <div class="rv" style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold lg mag" id="start">Start the clock <span class="arr">→</span></button><a class="btn lg" href="#practice">Back</a></div>
      ${FC.S.tests[id] ? `<p class="muted rv" style="margin-top:14px">Best so far: ${FC.S.tests[id].best}% · Last: ${FC.S.tests[id].last}%</p>` : ''}</div></div>`;
    $('#start', v).onclick = () => run();
    function run() {
      const qs = shuffle(pool).slice(0, nQ);
      const tasks = shuffle(drillPool).slice(0, nF);
      const prevT = {}; tasks.forEach(t => { prevT[t.n] = FC.S.q[String(t.n)] || null; delete FC.S.q[String(t.n)]; });
      const restore = () => tasks.forEach(t => { const p = prevT[t.n]; if (p && !FC.qDone(t)) FC.S.q[String(t.n)] = p; });
      const end = Date.now() + mins * 60e3;
      v.innerHTML = `<div class="page"><div class="sprintbar"><span class="lbl">${final ? 'Final exam' : 'Act ' + a + ' test'}</span><span class="tclock" id="tclk"></span><div class="navgrid" id="nav2">${qs.map((_, k) => `<button data-k="${k}">${k + 1}</button>`).join('')}${tasks.map((_, k) => `<button data-t="${k}">F${k + 1}</button>`).join('')}</div><button class="btn amber sm" id="sub">Submit</button></div><div class="wrap narrow" id="tbody"></div></div>`;
      const body = $('#tbody', v);
      let comp = null; let section = 'q', tIdx = 0;
      const qbox = document.createElement('div'); body.appendChild(qbox);
      const fbox = document.createElement('div'); fbox.hidden = true; body.appendChild(fbox);
      comp = FC.quizComp(qbox, qs, { mode: 'test', onFinish: () => { if (tasks.length) showTask(0); else confirmSubmit(); } });
      const nav = () => { $$('#nav2 button', v).forEach(b => { const k = b.dataset.k; b.classList.toggle('ans', k !== undefined ? comp.answers[+k] !== null : FC.qDone(tasks[+b.dataset.t])); b.classList.toggle('on', section === 'q' ? false : +b.dataset.t === tIdx); }); };
      const iv = setInterval(() => { const left = Math.max(0, Math.round((end - Date.now()) / 1000)); const ck = $('#tclk', v); if (!ck) return clearInterval(iv); ck.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); ck.classList.toggle('low', left < 60); nav(); if (left <= 0) { clearInterval(iv); submit(); } }, 500);
      FC.onCleanup(() => clearInterval(iv));
      $$('#nav2 button', v).forEach(b => b.onclick = () => { if (b.dataset.t !== undefined) return showTask(+b.dataset.t); section = 'q'; fbox.hidden = true; qbox.hidden = false; jumpQ(+b.dataset.k); });
      function jumpQ(k) { // re-draw the quiz at question k by simulating navigation
        const btnPrev = () => $('#qprev', qbox), btnNext = () => $('#qnext', qbox);
        const curText = $('.qtop2 span', qbox).textContent; const cur = parseInt(curText.split(' ')[1], 10) - 1;
        let c = cur; while (c < k) { const nb = btnNext(); if (!nb || /Review/.test(nb.textContent)) break; nb.click(); c++; } while (c > k) { btnPrev().click(); c--; }
      }
      function showTask(k) {
        section = 'f'; tIdx = k; qbox.hidden = true; fbox.hidden = false;
        const t = tasks[k];
        fbox.innerHTML = `<div class="kind lbl" style="margin-bottom:8px">Formula task ${k + 1} of ${tasks.length} · ${esc(t.drill ? FC.LBY[t.lesson].fn : 'Q' + t.n)} · ${esc(t.sheet)}</div><div id="tw"></div><div style="display:flex;justify-content:space-between;gap:10px;margin-top:20px;flex-wrap:wrap"><button class="btn" id="tb">← Back to questions</button><button class="btn gold" id="tn">${k < tasks.length - 1 ? 'Next task →' : 'Review & submit →'}</button></div>`;
        FC.workspace(t, $('#tw', fbox), { sprint: true });
        $('#tb', fbox).onclick = () => { section = 'q'; fbox.hidden = true; qbox.hidden = false; };
        $('#tn', fbox).onclick = () => { if (k < tasks.length - 1) showTask(k + 1); else confirmSubmit(); };
        MO.scrollTop(false);
      }
      let armed = false;
      function confirmSubmit() { const btn = $('#sub', v); if (!armed) { armed = true; btn.textContent = 'Confirm submit'; FC.toast('Press Confirm submit to finish'); setTimeout(() => { armed = false; if (btn) btn.textContent = 'Submit'; }, 4000); return; } submit(); }
      $('#sub', v).onclick = confirmSubmit;
      let submitted = false;
      function submit() {
        if (submitted) return; submitted = true; clearInterval(iv);
        const res = qs.map((q, k) => { const an = comp.answers[k]; return an === null ? false : q.t === 'mcq' ? an === q.a : titaOK(q, an); });
        const tOK = tasks.map(t => FC.qDone(t)); restore();
        const score = res.filter(Boolean).length + tOK.filter(Boolean).length * 2; const max = qs.length + tasks.length * 2;
        const pct = Math.round(score / max * 100);
        const rec = FC.S.tests[id] || { best: 0 }; rec.best = Math.max(rec.best || 0, pct); rec.last = pct; rec.at = Date.now(); FC.S.tests[id] = rec;
        FC.addXP(Math.round(pct / 100 * (final ? 150 : 60))); FC.save();
        const grade = pct >= 90 ? 'A' : pct >= 75 ? 'B' : pct >= 60 ? 'C' : pct >= 40 ? 'D' : 'F';
        v.innerHTML = `<div class="page"><div class="wrap narrow qres"><span class="lbl">${final ? 'Final exam' : 'Act ' + a + ' test'} · result</span><div class="score">${pct}%</div><p style="font-size:18px;color:var(--ink2)">Grade ${grade} · ${res.filter(Boolean).length}/${qs.length} questions · ${tOK.filter(Boolean).length}/${tasks.length} workbook tasks (worth 2 each)</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0"><button class="btn gold" id="retake">Retake</button>${final ? '<a class="btn" href="#sprint">Exam sprint</a>' : `<a class="btn" href="#quiz-${a}">Practise Act ${a}</a><a class="btn" href="#flash-${a}">Flashcards</a>`}<a class="btn ghost" href="#practice">Practice hub</a></div>
          <div class="panel" style="text-align:left"><h3>Workbook tasks</h3>${tasks.map((t, k) => `<p style="margin:6px 0">F${k + 1}: ${tOK[k] ? '<span style="color:var(--good)">Solved</span>' : '<span style="color:var(--bad)">Not solved</span>'} · solution <code class="mono" style="color:var(--gold)">${esc(RT.refFormula(t, FC.BOOK, 0))}</code></p>`).join('')}</div>
          ${reviewHTML(qs, comp.answers, res)}</div></div>`;
        $('#retake', v).onclick = () => FC.render();
        if (pct >= 75) { FC.burst(innerWidth / 2, innerHeight / 3, 100, true); }
        if (G && !RM) G.from($('.score', v), { scale: .6, opacity: 0, duration: 1, ease: 'expo.out' });
        MO.scrollTop(true);
      }
    }
  };
  FC.BANK = BANK; FC.CARDS = CARDS; FC.titaOK = titaOK; FC.answerOf = answerOf;
})();
