/* Tutor: mastery model, next-best-step, mistake review queue, hint ladder, and the Formula Lab. */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const BOOK = FC.BOOK, QB = window.QUIZBANK, XP = window.XPLAIN;
  const T = {};

  /* ---------------- mastery ---------------- */
  const S = () => { const s = FC.S; if (!s.miss) s.miss = {}; return s; };
  function mastery(l) {
    const st = S();
    const parts = [];
    parts.push([FC.lessonPct(l), 0.25]);
    const items = FC.BANK.filter(q => q.lesson === l.id);
    let right = 0, answered = 0;
    items.forEach(q => { if (q.id in st.qa) { answered++; if (st.qa[q.id]) right++; } });
    if (items.length) parts.push([right / items.length, 0.35]);
    if (l.drills.length) parts.push([l.drills.filter(FC.qDone).length / l.drills.length, 0.2]);
    const cards = FC.CARDS.filter(c => c.id.indexOf(l.id + ':') === 0);
    if (cards.length) parts.push([cards.reduce((a, c) => a + Math.min(3, (st.cards[c.id] || { b: 0 }).b), 0) / (cards.length * 3), 0.1]);
    const wb = FC.QS.filter(q => q.req.includes(l.fn));
    if (wb.length) parts.push([wb.filter(FC.qDone).length / wb.length, 0.1]);
    const tw = parts.reduce((a, p) => a + p[1], 0);
    const score = Math.round(100 * parts.reduce((a, p) => a + p[0] * p[1], 0) / tw);
    const started = FC.lessonPct(l) > 0 || answered > 0;
    const label = !started && score === 0 ? 'Not started' : score < 35 ? 'Started' : score < 65 ? 'Practising' : score < 85 ? 'Strong' : 'Mastered';
    return { score, started, wrong: answered - right, answered, label, level: !started && score === 0 ? 0 : score < 35 ? 1 : score < 65 ? 2 : score < 85 ? 3 : 4 };
  }
  T.mastery = mastery;
  T.overall = () => { const ms = FC.LS.map(mastery); return Math.round(ms.reduce((a, m) => a + m.score, 0) / ms.length); };

  /* ---------------- review queue ---------------- */
  T.reviewDue = () => { const st = S(); const now = Date.now(); return Object.keys(st.miss).filter(id => st.miss[id].due <= now && FC.BANK.some(q => q.id === id)); };
  T.onAnswer = function (q, ok, assisted, review) {
    const st = S(); const now = Date.now(); const m = st.miss[q.id];
    if (!ok || assisted) st.miss[q.id] = { b: 0, due: review ? now + 10 * 60e3 : now };
    else if (m) { m.b++; if (m.b >= 2) delete st.miss[q.id]; else m.due = now + 864e5; }
    FC.save();
  };

  /* ---------------- next best step ---------------- */
  T.next = function () {
    const st = S(); const out = [];
    const inprog = FC.LS.find(l => { const p = st.lp[l.id]; return p && !p.done && p.max > 0; });
    if (inprog) out.push({ t: 'Finish ' + inprog.fn, d: 'You stopped part-way through this lesson.', h: '#lesson-' + inprog.id, c: 'Resume lesson' });
    const due = T.reviewDue().length;
    if (due) out.push({ t: 'Fix ' + due + ' mistake' + (due > 1 ? 's' : ''), d: 'Questions you missed or needed hints for, back for another try.', h: '#quiz-review', c: 'Start review' });
    const cardsDue = FC.CARDS.filter(c => st.cards[c.id] && st.cards[c.id].due <= Date.now()).length;
    if (cardsDue) out.push({ t: cardsDue + ' flashcards due', d: 'Spaced repetition works best when you clear them on the day.', h: '#flash-due', c: 'Review cards' });
    const weak = FC.LS.map(l => [l, mastery(l)]).filter(([l, m]) => m.started && m.score < 60 && FC.BANK.some(q => q.lesson === l.id)).sort((a, b) => a[1].score - b[1].score)[0];
    if (weak) out.push({ t: 'Strengthen ' + weak[0].fn, d: 'Mastery ' + weak[1].score + '%. A short round on just this function.', h: '#quiz-' + weak[0].id, c: 'Practise ' + weak[0].fn });
    const fresh = FC.LS.find(l => FC.lessonPct(l) === 0);
    if (fresh) out.push({ t: (FC.LS.indexOf(fresh) === 0 ? 'Start with ' : 'Next: ') + fresh.fn, d: fresh.title + '. About ' + Math.max(1, Math.round(((FC.TIMING[fresh.id] || { dur: 45 }).dur + 240) / 60)) + ' minutes.', h: '#lesson-' + fresh.id, c: 'Open lesson' });
    const ready = FC.QS.find(q => !FC.qDone(q) && q.req.every(f => { const id = FC.FN_LESSON[f]; return !id || FC.lessonDone(FC.LBY[id]); }));
    if (ready && FC.LS.some(FC.lessonDone)) out.push({ t: 'Workbook Q' + ready.n, d: ready.wb, h: '#q-' + ready.n, c: 'Solve Q' + ready.n });
    return out.slice(0, 3);
  };

  /* ---------------- hints ---------------- */
  T.labels = function (q) {
    const m = QB.mini(q); const lay = RT.layout(m, BOOK); const labels = {};
    lay.inputs.forEach((x, j) => { labels[x.rel] = m.inputs[j].label; });
    lay.parts.forEach((p, j) => { if (j < lay.parts.length - 1) labels[p.range] = (m.parts[j].head || 'helper') + ' helper column'; });
    return labels;
  };
  T.hints = function (q) {
    const f = QB.refF(q, BOOK).replace(/\$/g, '');
    const fns = XP.fnOrder(f).filter(n => !['TRUE', 'FALSE'].includes(n));
    const need = (q.need || []).filter(n => !fns.includes(n));
    const h1 = fns.length ? 'Reach for ' + fns.concat(need).map(n => '<code>' + esc(n) + '</code>').join(fns.length > 1 ? ', then ' : '') + (fns.length > 1 ? ' (outermost first).' : '.') : 'No function needed: it is arithmetic on cell references.';
    const h2 = 'Shape of the answer: <code>' + esc(XP.skeleton(f)) + '</code>';
    const refs = XP.refsIn(f, BOOK, q.sheet, T.labels(q));
    const lab = T.labels(q);
    const h3 = refs.length ? 'The pieces: ' + refs.map(r => lab[r.ref] ? '<code>' + esc(r.ref) + '</code> holds the ' + esc(lab[r.ref]) + ' input' : '<code>' + esc(r.ref) + '</code> is ' + esc(r.name.replace(/\s*\([^)]*\)$/, '').replace(/^the /, ''))).join('; ') + '.' : 'Use plain values: there are no cell references in the answer.';
    return [h1, h2, h3];
  };
  T.words = function (q, formula) {
    try { const e = XP.explain(formula, BOOK, q.sheet || 'Blank', T.labels(q)); return e.error ? '' : e.text; } catch (e) { return ''; }
  };

  /* ---------------- Formula Lab ---------------- */
  const LABEX = {
    'Sales Transactions': ['=SUMIFS(K2:K121,C2:C121,"North")', '=COUNTIFS(C2:C121,"West",K2:K121,">50000")', '=AVERAGEIF(D2:D121,"Furniture",K2:K121)', '=SUMPRODUCT(H2:H121,I2:I121)', '=MAX(K2:K121)-MIN(K2:K121)'],
    'Product Master': ['=VLOOKUP("P017",A2:H31,4,FALSE)', '=XLOOKUP("Item 05",C2:C31,A2:A31)', '=AVERAGEIFS(D2:D31,B2:B31,"Clothing")', '=LEFT(A2:A31,3)'],
    'Employee Master': ['=INDEX(A2:H31,MATCH("E010",A2:A31,0),MATCH("Salary",A1:H1,0))', '=PERCENTRANK.INC(E2:E31,76)', '=COUNTIFS(C2:C31,"Sales",E2:E31,">85")', '=AVERAGE(INDEX(A2:H31,0,MATCH("Experience",A1:H1,0)))'],
    'Customer Master': ['=COUNTA(UNIQUE(C2:C61))', '=LEN(TRIM(B2))', '=XLOOKUP("C099",A2:A61,B2:B61,"Not Found")'],
    'Monthly Matrix': ['=INDEX(B2:G5,MATCH("West",A2:A5,0),MATCH("Jun",B1:G1,0))', '=SUM(B2:G2)', '=MATCH("Apr",B1:G1,0)'],
    'Messy Imports': ['=UPPER(TRIM(B2:B9))', '=TEXTSPLIT(C2,",")', '=PROPER(TRIM(A2:A9))'],
    'Blank': ['=SEQUENCE(10,1,1001)', '=RANDBETWEEN(1,10)', '=SEQUENCE(4,3,101)'],
    'Store Sales': ['=PERCENTRANK.INC(C2:C25,C11)', '=AVERAGEIF(B2:B25,"North",C2:C25)'],
    'Delivery Log': ['=AVERAGEIFS(D2:D121,B2:B121,"Courier A",C2:C121,"Delhi")', '=COUNTIF(E2:E121,">0")'],
    'Subject Marks': ['=SUMPRODUCT(B2:B6,C2:C6)/SUM(C2:C6)']
  };
  const HL = 6;
  function refColors(ast, sheet) {
    const order = []; const keyOf = n => (n.sheet ? (BOOK.resolveSheet(n.sheet) || n.sheet) + '!' : '') + XL.refText(Object.assign({}, n, { sheet: null })).replace(/\$/g, '').toUpperCase();
    XL.walk(ast, n => { if (n.t === 'ref') { const k = keyOf(n); if (!order.some(o => o.k === k)) order.push({ k, n }); } });
    return order.map((o, i) => ({ n: o.n, ci: i % HL, sheet: o.n.sheet ? (BOOK.resolveSheet(o.n.sheet) || o.n.sheet) : sheet }));
  }
  function fmtBig(v) {
    if (v === null || v === undefined) return '0';
    if (XL.isErr(v)) return v.code;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') return Math.abs(v) >= 1000 ? (Math.round(v * 100) / 100).toLocaleString('en-IN') : String(Math.round(v * 10000) / 10000);
    return String(v);
  }
  T.lab = function (el, opts) {
    opts = opts || {};
    let sheet = opts.sheet || 'Sales Transactions';
    const compact = !!opts.compact;
    const tabs = ['Sales Transactions', 'Product Master', 'Employee Master', 'Customer Master', 'Monthly Matrix', 'Store Sales', 'Delivery Log', 'Messy Imports', 'Subject Marks', 'Blank'];
    el.innerHTML = `<div class="lab ${compact ? 'compact' : ''}">
      ${compact ? '' : `<div class="labtabs" role="tablist" aria-label="Sheet">${tabs.map(t => `<button role="tab" data-s="${esc(t)}" class="${t === sheet ? 'on' : ''}">${esc(t)}</button>`).join('')}<select aria-label="Other sheets"><option value="">More sheets</option>${BOOK.order.filter(s => !tabs.includes(s)).map(s => `<option>${esc(s)}</option>`).join('')}</select></div>`}
      <div class="labbar"><span class="fxl" aria-hidden="true">fx</span><div class="fxw"><pre class="fxh" aria-hidden="true"></pre><input class="fxi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Formula" placeholder="=type a formula, or click a column letter"></div></div>
      <div class="labout" aria-live="polite"><div class="labres"><span class="lr-v"></span><span class="lr-s"></span></div><p class="labwords"></p><div class="labsteps"></div></div>
      <div class="labgrid" data-lenis-prevent><table></table></div>
      <p class="labex"></p>
    </div>`;
    const inp = $('.fxi', el), pre = $('.fxh', el), table = $('table', el), resV = $('.lr-v', el), resS = $('.lr-s', el), words = $('.labwords', el), stepsBox = $('.labsteps', el), ex = $('.labex', el);
    let cells = new Map(), lit = [], R = 0, C = 0, Lc = 0, dataRows = 0;
    function drawGrid() {
      const rows = BOOK.sheets[sheet] || [];
      dataRows = rows.length; Lc = RT.sheetCols(BOOK, sheet);
      R = compact ? Math.min(opts.rows || 9, Math.max(rows.length, 6)) : Math.max(rows.length + 2, 14);
      C = compact ? Math.min(opts.cols || 11, Math.max(Lc, 5)) : Math.max(Lc + 2, 8);
      let h = '<thead><tr><th class="corner"></th>';
      for (let c = 0; c < C; c++) h += `<th data-c="${c}" title="Click to insert the ${esc(String(BOOK.cell(sheet, 0, c, {}) || XL.numToCol(c)))} column">${XL.numToCol(c)}</th>`;
      h += '</tr></thead><tbody>';
      for (let r = 0; r < R; r++) {
        h += `<tr><td class="rn">${r + 1}</td>`;
        for (let c = 0; c < C; c++) {
          const v = BOOK.cell(sheet, r, c, {}); const t = v === null || v === undefined ? '' : XL.isErr(v) ? v.code : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4)) : String(v);
          h += `<td data-k="${r},${c}" class="${r === 0 && t ? 'hd' : ''}${typeof v === 'number' ? ' n' : ''}">${esc(t.length > 18 ? t.slice(0, 17) + '…' : t)}</td>`;
        }
        h += '</tr>';
      }
      table.innerHTML = h + '</tbody>';
      cells = new Map(); $$('td[data-k]', table).forEach(td => cells.set(td.dataset.k, td)); lit = [];
      const exs = LABEX[sheet] || [];
      ex.innerHTML = exs.length ? 'Try ' + exs.map(f => `<a href="#" data-f="${esc(f)}">${esc(f)}</a>`).join(' ') : '';
      $$('a[data-f]', ex).forEach(a => a.onclick = e => { e.preventDefault(); stopAuto(); inp.value = a.dataset.f; update(); inp.focus(); });
    }
    function clearLit() { lit.forEach(td => { td.className = td.className.replace(/\s?hl\d/g, ''); }); lit = []; }
    function paint() { pre.innerHTML = FC.hilite(inp.value) + ' '; pre.scrollLeft = inp.scrollLeft; }
    function update() {
      paint(); clearLit(); stepsBox.innerHTML = '';
      const f = inp.value.trim();
      if (!f || f === '=') { resV.textContent = ''; resS.textContent = ''; words.textContent = compact ? '' : 'Type a formula. Ranges you reference light up in the grid.'; el.classList.remove('err'); return; }
      let ast; try { ast = XL.parse(f); } catch (e) { resV.textContent = ''; resS.textContent = e.message; words.textContent = ''; el.classList.add('err'); return; }
      el.classList.remove('err');
      refColors(ast, sheet).forEach(({ n, ci, sheet: sh }) => {
        if (sh !== sheet) return;
        const a = n.a, b = n.b || n.a;
        const r1 = a.r === null ? 1 : Math.min(a.r, b.r === null ? a.r : b.r), r2 = a.r === null ? dataRows - 1 : Math.max(a.r, b.r === null ? a.r : b.r);
        const c1 = Math.min(a.c, b.c), c2 = Math.max(a.c, b.c);
        for (let r = r1; r <= Math.min(r2, R - 1); r++) for (let c = c1; c <= Math.min(c2, C - 1); c++) { const td = cells.get(r + ',' + c); if (td) { td.className += ' hl' + ci; lit.push(td); } }
      });
      let v; try { v = XL.run(ast, { book: BOOK, sheet, row: 1, col: Lc + 3, rng: Math.random }); } catch (e) { v = XL.E['#VALUE!']; }
      if (v instanceof XL.Mat) {
        const shown = v.d.slice(0, compact ? 3 : 6).map(r => r.slice(0, 4).map(fmtBig).join('   ')).join('\n');
        resV.textContent = shown + (v.rows > (compact ? 3 : 6) ? '\n…' : '');
        resS.textContent = 'Spills ' + v.rows + ' row' + (v.rows > 1 ? 's' : '') + (v.cols > 1 ? ' × ' + v.cols + ' columns' : '');
        resV.classList.add('arr');
      } else {
        resV.classList.remove('arr');
        resV.textContent = fmtBig(v);
        resS.textContent = XL.isErr(v) ? RT.explainErr(v.code, ast) : typeof v === 'string' ? 'Text' : typeof v === 'boolean' ? 'Logical' : '';
      }
      const e = XP.explain(ast, BOOK, sheet, {});
      words.textContent = e.text || '';
      if (!compact && e.steps && e.steps.length) stepsBox.innerHTML = `<button class="btn sm" type="button">Watch Excel evaluate it</button><ol>${e.steps.map(s => `<li><code>${esc(s.f.replace(/^=/, ''))}</code> ${esc(s.d)}</li>`).join('')}</ol>`;
      const sb = $('button', stepsBox); if (sb) sb.onclick = () => FC.openSteps(f, { sheet, row: 1, col: Lc + 3 });
    }
    function insertAtCaret(t) {
      stopAuto();
      let v = inp.value; if (!v) v = '=';
      const s = inp.selectionStart != null && document.activeElement === inp ? inp.selectionStart : v.length, e2 = inp.selectionEnd != null && document.activeElement === inp ? inp.selectionEnd : v.length;
      inp.value = v.slice(0, s) + t + v.slice(e2); const p = s + t.length; inp.focus(); inp.setSelectionRange(p, p); update();
    }
    table.addEventListener('mousedown', e => {
      const th = e.target.closest('th[data-c]'); if (th) { e.preventDefault(); const c = +th.dataset.c; const col = XL.numToCol(c); insertAtCaret(dataRows > 1 ? col + '2:' + col + dataRows : col + '1'); return; }
      const td = e.target.closest('td[data-k]'); if (td) { e.preventDefault(); const [r, c] = td.dataset.k.split(',').map(Number); insertAtCaret(XL.numToCol(c) + (r + 1)); }
    });
    let tmr = 0; inp.addEventListener('input', () => { stopAuto(); paint(); clearTimeout(tmr); tmr = setTimeout(update, 90); });
    ['scroll', 'keyup', 'click'].forEach(ev => inp.addEventListener(ev, paint));
    inp.addEventListener('focus', () => { stopAuto(); if (!inp.value) { inp.value = '='; paint(); } });
    if (!compact) {
      $$('.labtabs button', el).forEach(b => b.onclick = () => { sheet = b.dataset.s; $$('.labtabs button', el).forEach(x => x.classList.toggle('on', x === b)); drawGrid(); update(); });
      $('.labtabs select', el).onchange = e => { if (!e.target.value) return; sheet = e.target.value; $$('.labtabs button', el).forEach(x => x.classList.remove('on')); drawGrid(); update(); };
    }
    // signature move: the page types its own first formula
    let auto = null;
    function stopAuto() { if (auto) { clearTimeout(auto); auto = null; el.classList.remove('typing'); } }
    function autoType(f) {
      if (RM || !opts.autoplay) { inp.value = f; update(); return; }
      let i = 1; el.classList.add('typing'); inp.value = '';
      const step = () => { inp.value = f.slice(0, i); paint(); if (/[),]$/.test(inp.value) || i === f.length) update(); i++; if (i <= f.length) auto = setTimeout(step, 38 + Math.random() * 40); else { auto = null; el.classList.remove('typing'); update(); } };
      auto = setTimeout(step, opts.delay || 600);
    }
    drawGrid();
    if (opts.formula) autoType(opts.formula); else update();
    FC.onCleanup(stopAuto);
    return { set(f) { stopAuto(); inp.value = f; update(); } };
  };

  /* ---------------- mastery grid (the course as a spreadsheet) ---------------- */
  T.grid = function (el, opts) {
    opts = opts || {};
    const acts = FC.ACTS;
    el.innerHTML = `<div class="mgridx" role="table" aria-label="Your mastery of each function">${acts.map(a => {
      const ls = FC.LS.filter(l => l.act === a.id);
      return `<div class="mrow" role="row"><div class="mact" role="rowheader"><b>${esc(a.id)}</b><span>${esc(a.name)}</span></div>${ls.map(l => { const m = mastery(l); return `<a role="cell" class="mcell lv${m.level}" href="#lesson-${l.id}" title="${esc(l.fn)}: ${m.label}${m.started ? ' · ' + m.score + '%' : ''}"><span class="mfn">${esc(l.fn)}</span><span class="mpc">${m.started ? m.score + '%' : ''}</span></a>`; }).join('')}</div>`;
    }).join('')}</div>`;
  };

  FC.tutor = T;
})();
