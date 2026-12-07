/* Sessions 12-15 section: hub, module pages (lecture, notes, sir's questions, practice, tool),
   single-question pages, the PivotTable/dashboard builder, pen-and-paper drills and the mock paper. */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const ST = window.STATS; const GN = FC.GEN;
  const MBY = {}; ST.MODS.forEach(m => { MBY[m.id] = m; });
  const PBY = {}; ST.PAPER.forEach(p => { PBY[p.n] = p; });
  const S = () => FC.S;
  const st = () => { const s = S(); s.an = s.an || {}; s.an.lec = s.an.lec || {}; s.an.pq = s.an.pq || {}; return s.an; };
  const IN = GN.IN;

  /* ---------- progress ---------- */
  function modProgress(id) {
    const a = st(); const m = MBY[id]; const pq = m.pq.filter(n => a.pq[n] && a.pq[n].done).length;
    const tm = S().tm || {}; const keys = (GN.MODGEN[id] || []); let n = 0, ok = 0; Object.keys(tm).forEach(k => { if (keys.includes(k) || (k.startsWith('mcq:') && false)) { n += tm[k].n; ok += tm[k].ok; } });
    const pr = (a.mp && a.mp[id]) || { n: 0, ok: 0 };
    const score = (a.lec[id] ? .25 : 0) + .4 * (pq / m.pq.length) + .35 * Math.min(1, pr.n / 20) * (pr.n ? pr.ok / pr.n : 0);
    return { lec: !!a.lec[id], pq, pqn: m.pq.length, pn: pr.n, pok: pr.ok, score };
  }
  function bumpMod(id, ok) { const a = st(); a.mp = a.mp || {}; const p = a.mp[id] || (a.mp[id] = { n: 0, ok: 0 }); p.n++; if (ok) p.ok++; FC.save(); }

  /* ---------- notes renderer ---------- */
  function notesHTML(id) {
    return (ST.NOTES[id] || []).map(b => {
      if (b[0] === 'h') return `<h2 class="nh">${esc(b[1])}</h2>`;
      if (b[0] === 'p') return `<p>${b[1]}</p>`;
      if (b[0] === 'key') return `<p class="nkey">${b[1]}</p>`;
      if (b[0] === 'f') return `<p class="nf">${esc(b[1])}</p>`;
      if (b[0] === 'ex') return `<div class="nex">${b[1]}</div>`;
      if (b[0] === 'ul') return `<ul>${b[1].map(x => `<li>${x}</li>`).join('')}</ul>`;
      if (b[0] === 'ol') return `<ol>${b[1].map(x => `<li>${x}</li>`).join('')}</ol>`;
      if (b[0] === 'tbl') return `<div class="tw"><table class="ntb"><thead><tr>${b[1].map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r => `<tr>${r.map((c, j) => `<td${j && b[1].length > 2 && c ? ` data-l="${esc(b[1][j])}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      if (b[0] === 'fn') return `<div class="tw"><table class="ntb"><thead><tr><th>Function</th><th>Syntax</th><th>Gives</th></tr></thead><tbody>${(ST.FNS[b[1]] || []).map(r => `<tr><td><b>${esc(r[0])}</b></td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
      return '';
    }).join('');
  }

  /* ================= hub ================= */
  FC.views.analyse = function (v) {
    const a = st(); const done = ST.PAPER.filter(p => a.pq[p.n] && a.pq[p.n].done).length;
    v.innerHTML = `<div class="page"><div class="wrap">
      <div class="pagehead"><h1 data-split="1">Analysis and dashboards</h1><p class="rv">Sessions 12 to 15: describing data, correlation, regression, PivotTables, charts and dashboards. The paper is written by hand, so every module ends with sir's own questions, his solution key and a fuller model answer.</p></div>
      <ol class="modlist rv">${ST.MODS.map(m => { const p = modProgress(m.id); return `<li><a href="#an-${m.id}"><span class="ml-s">${esc(m.s)}</span><span class="ml-n">${esc(m.n)}</span><span class="ml-l">${esc(m.line)}</span><span class="ml-p"><i style="width:${Math.round(p.score * 100)}%"></i></span><span class="ml-m">${p.lec ? 'Lecture watched' : 'Not started'} · ${p.pq}/${p.pqn} of sir's questions</span></a></li>`; }).join('')}</ol>
      <div class="anrow rv">
        <div class="anblk"><h2>Sir's 30 questions</h2><p>${done} of 30 attempted. Write your answer, check the numbers, then compare with sir's solution key point by point.</p><div class="pqgrid">${ST.PAPER.map(p => `<a class="qchip ${a.pq[p.n] && a.pq[p.n].done ? 'done' : ''}" href="#pq-${p.n}" title="${esc(p.t)}">Q${p.n}</a>`).join('')}</div></div>
        <div class="anblk"><h2>Build a dashboard yourself</h2><p>A working PivotTable with a chart, a slicer, a state map and KPIs. Drag fields, change Sum to Count, add new data and see why Refresh matters.</p><a class="btn gold" href="#build">Open the builder</a></div>
        <div class="anblk"><h2>Mixed practice</h2><p>Fresh numbers every time: standard deviation, standard error, predictions, PivotTable totals, achievement, and the concept questions examiners repeat.</p><button class="btn gold" id="mix">Start 12 questions</button></div>
      </div>
      <div id="mixbox"></div></div></div>`;
    $('#mix', v).onclick = () => { const box = $('#mixbox', v); const run = () => FC.drill(box, GN.statItems(null, 12), { again: run, onAnswer: (it, ok) => bumpMod(it.mod, ok) }); run(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  };

  /* ================= module page ================= */
  const TABS = [['lecture', 'Lecture'], ['notes', 'Notes'], ['questions', "Sir's questions"], ['practice', 'Practice'], ['tool', 'Try it']];
  FC.views.an = function (v, arg) {
    const [id, tab0] = arg.split('-'); const m = MBY[id]; if (!m) { location.hash = '#analyse'; return; }
    const tab = TABS.find(t => t[0] === tab0) ? tab0 : 'lecture';
    const ix = ST.MODS.indexOf(m); const nx = ST.MODS[ix + 1], pv = ST.MODS[ix - 1];
    v.innerHTML = `<div class="page"><div class="wrap">
      <div class="qtop rv"><a class="btn ghost sm" href="#analyse">← Analysis</a><div style="display:flex;gap:6px">${pv ? `<a class="btn sm anprev" href="#an-${pv.id}">← ${esc(pv.n)}</a>` : ''}${nx ? `<a class="btn sm" href="#an-${nx.id}">${esc(nx.n)} →</a>` : ''}</div></div>
      <div class="pagehead"><h1 data-split="1">${esc(m.n)}</h1><p class="rv">${esc(m.s)}. ${esc(m.line)}</p></div>
      <nav class="antabs rv" aria-label="Module sections">${TABS.map(t => `<a href="#an-${id}-${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}</a>`).join('')}</nav>
      <div id="anb" class="anb"></div></div></div>`;
    const b = $('#anb', v);
    if (tab === 'lecture') {
      const dur = (FC.TIMING['st-' + id] || {}).dur;
      b.innerHTML = `<div class="player" id="pl"></div><p class="muted" style="margin-top:14px;font-size:14px">${dur ? Math.round(dur / 60 * 10) / 10 + ' minutes. ' : ''}Sound on. Captions are always shown. The lecture pauses for you at each memory check.</p><div class="annext"><a class="btn gold" href="#an-${id}-notes">Read the notes →</a><a class="btn" href="#an-${id}-questions">Sir's questions</a></div>`;
      const pl = FC.lecture($('#pl', b), { id: 'st-' + id }, { scenes: ST.LEC[id], audio: 'st-' + id, onEnd: () => { const a = st(); if (!a.lec[id]) { a.lec[id] = 1; FC.save(); FC.addXP(15); } }, endText: 'Lecture complete. The notes are next.' });
      FC.onCleanup(pl.stop);
    } else if (tab === 'notes') {
      b.innerHTML = `<article class="notes-a">${notesHTML(id)}</article><div class="annext"><a class="btn gold" href="#an-${id}-questions">Sir's questions →</a><a class="btn" href="#an-${id}-practice">Practice</a></div>`;
    } else if (tab === 'questions') {
      const a = st();
      b.innerHTML = `<p class="lead">From sir's Sessions 12-15 practice bank. Write each answer as you would on the paper before opening sir's answer.</p><div class="pqlist">${m.pq.map(n => { const p = PBY[n]; const s = a.pq[n] || {}; return `<a class="pqi ${s.done ? 'done' : ''}" href="#pq-${n}"><span class="pqn">Q${n}</span><span class="pqt"><b>${esc(p.t)}</b><span>${esc(p.q)}</span></span><span class="pqs">${s.done ? (s.pts !== undefined ? s.pts + '/' + p.pts.length + ' points' : 'Done') : 'Not tried'}</span></a>`; }).join('')}</div>`;
    } else if (tab === 'practice') {
      const pr = modProgress(id);
      b.innerHTML = `<p class="lead">${pr.pn ? `${pr.pok} of ${pr.pn} correct so far. ` : ''}New numbers every round. Each answer comes with the working.</p><div id="drb"></div>`;
      const run = () => FC.drill($('#drb', b), GN.statItems(id, 10), { again: run, onAnswer: (it, ok) => bumpMod(id, ok) }); run();
    } else if (tab === 'tool') { TOOLS[id](b); }
  };

  /* ================= single question (sir's paper) ================= */
  FC.views.pq = function (v, n) {
    const p = PBY[n]; if (!p) { location.hash = '#analyse'; return; }
    const a = st(); const s = a.pq[n] || (a.pq[n] = {});
    const m = MBY[p.mod];
    v.innerHTML = `<div class="page"><div class="wrap pqw">
      <div class="qtop rv"><a class="btn ghost sm" href="#an-${p.mod}-questions">← ${esc(m.n)}</a><div style="display:flex;gap:6px">${PBY[n - 1] ? `<a class="btn sm" href="#pq-${n - 1}">← Q${n - 1}</a>` : ''}${PBY[n + 1] ? `<a class="btn sm" href="#pq-${n + 1}">Q${n + 1} →</a>` : ''}</div></div>
      <div class="pqh rv"><span class="qno">Q${n}</span><h1>${esc(p.t)}</h1></div>
      <p class="pqq rv">${esc(p.q)}</p>
      ${p.tbl ? `<div class="rv">${GN.tbl(p.tbl.h, p.tbl.r)}</div>` : ''}
      ${p.nums ? `<div class="pqnums rv"><h2>The numbers</h2>${p.nums.map((x, k) => `<div class="pqnum"><label for="pn${k}">${esc(x[0])}</label><input id="pn${k}" data-k="${k}" inputmode="decimal" autocomplete="off" value="${esc((s.nums && s.nums[k]) || '')}"><span class="pqmark" id="pm${k}"></span></div>`).join('')}<button class="btn gold" id="pqc">Check numbers</button></div>` : ''}
      <div class="pqwrite rv"><h2>Your written answer</h2><textarea id="pqt" rows="7" placeholder="Write it the way you would on the answer sheet. It is saved in this browser.">${esc(s.txt || '')}</textarea></div>
      <div class="rv"><button class="btn ${p.nums ? '' : 'gold'}" id="pqr">${s.done ? "Show sir's answer again" : "Show sir's answer"}</button></div>
      <div id="pqa" hidden></div></div></div>`;
    const ta = $('#pqt', v); let tt = 0; ta.oninput = () => { clearTimeout(tt); tt = setTimeout(() => { s.txt = ta.value; FC.save(); }, 300); };
    if (p.nums) {
      const chk = () => { s.nums = s.nums || {}; let all = true; p.nums.forEach((x, k) => { const inp = $('#pn' + k, v); s.nums[k] = inp.value; const val = +String(inp.value).replace(/[₹,%\s]/g, '').replace(/[−–]/g, '-'); const ok = inp.value.trim() !== '' && Math.abs(val - x[1]) <= x[2]; const mk = $('#pm' + k, v); mk.textContent = inp.value.trim() === '' ? '' : ok ? 'Correct' : 'Check: ' + IN(x[1]); mk.className = 'pqmark ' + (ok ? 'ok' : 'no'); if (!ok) all = false; }); FC.save(); if (all) FC.toast('All numbers correct'); };
      $('#pqc', v).onclick = chk; $$('.pqnum input', v).forEach(i => i.onkeydown = e => { if (e.key === 'Enter') chk(); });
    }
    const show = () => {
      const box = $('#pqa', v); box.hidden = false; const ticks = s.ticks || [];
      const sk = typeof SIRPAPER !== 'undefined' && SIRPAPER[n];
      box.innerHTML = `${sk ? `<div class="pqsir"><h2>Sir's solution key</h2><p class="muted">His answer, word for word. This is the version he marks against.</p>${sk.h}</div>` : ''}<div class="pqmodel"><h2>${sk ? 'Fuller model answer' : 'Model answer'}</h2>${sk ? '<p class="muted">Same answer with the working and reasons spelled out, so you can write a longer version if marks allow.</p>' : ''}${p.ans}</div><div class="pqpts"><h2>What a marker looks for</h2><p class="muted">Tick each point your answer covered.</p>${p.pts.map((x, k) => `<label class="pqpt"><input type="checkbox" data-k="${k}" ${ticks.includes(k) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}<p class="pqsc" id="pqsc"></p></div>
        <div class="annext">${PBY[n + 1] ? `<a class="btn gold" href="#pq-${n + 1}">Next question →</a>` : '<a class="btn gold" href="#analyse">Back to Analysis</a>'}<a class="btn" href="#an-${p.mod}-notes">Notes for this topic</a></div>`;
      const upd = () => { const t = $$('.pqpt input', box).filter(c => c.checked).map(c => +c.dataset.k); s.ticks = t; s.pts = t.length; FC.save(); $('#pqsc', box).textContent = `${t.length} of ${p.pts.length} points covered.` + (t.length === p.pts.length ? ' Full marks on structure.' : ''); };
      $$('.pqpt input', box).forEach(c => c.onchange = upd); upd();
      if (!s.done) { s.done = 1; FC.save(); FC.addXP(10); }
      if (G && !RM) G.from(box.children, { y: 20, opacity: 0, stagger: .08, duration: .5, ease: MO.EASE });
      box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    };
    $('#pqr', v).onclick = show;
  };

  /* ================= tools ================= */
  const TOOLS = {};
  TOOLS.desc = function (b) {
    b.innerHTML = `<div class="tool"><h2>Describe any numbers</h2><p class="muted">Type or paste values separated by commas or spaces. Every step is shown the way you would write it.</p><textarea id="dv" rows="2">10, 12, 14, 16, 18</textarea><div id="dout"></div></div>`;
    const ta = $('#dv', b), out = $('#dout', b);
    const calc = () => {
      const v = ta.value.split(/[\s,;]+/).map(x => +x.replace(/[₹]/g, '')).filter(x => x !== '' && isFinite(x)); if (v.length < 2) { out.innerHTML = '<p class="muted">Enter at least two numbers.</p>'; return; }
      const n = v.length, sum = v.reduce((a, c) => a + c, 0), m = sum / n, s = v.slice().sort((a, c) => a - c), med = n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const mx = Math.max(...Object.values(cnt)); const modes = mx > 1 ? Object.keys(cnt).filter(k => cnt[k] === mx) : [];
      const dv = v.map(x => x - m), sq = dv.map(d => d * d), ss = sq.reduce((a, c) => a + c, 0), vs = ss / (n - 1), sd = Math.sqrt(vs), se = sd / Math.sqrt(n), psd = Math.sqrt(ss / n);
      const r = x => Math.round(x * 1000) / 1000;
      out.innerHTML = `<div class="dgrid"><div>${GN.tbl(['x', 'x − mean', '(x − mean)²'], v.map((x, i) => [x, r(dv[i]), r(sq[i])]).concat([['Σ ' + r(sum), 0, r(ss)]]))}</div>
        <div class="dwork"><p>n = <b>${n}</b></p><p>Mean = ${r(sum)} ÷ ${n} = <b>${r(m)}</b></p><p>Sorted: ${s.join(', ')}<br>Median = <b>${r(med)}</b></p><p>Mode = <b>${modes.length ? modes.join(', ') : 'none (no repeats)'}</b></p><p>Range = ${s[n - 1]} − ${s[0]} = <b>${r(s[n - 1] - s[0])}</b></p><p>Sample variance = ${r(ss)} ÷ ${n - 1} = <b>${r(vs)}</b></p><p>Sample SD = √${r(vs)} = <b>${r(sd)}</b> <span class="muted">(population SD ${r(psd)})</span></p><p>Standard error = ${r(sd)} ÷ √${n} = <b>${r(se)}</b></p><p>CV = ${r(sd)} ÷ ${r(m)} = <b>${r(sd / m * 100)}%</b></p><p class="muted">${Math.abs(m - med) < 1e-9 ? 'Mean = median: no sign of skew.' : m > med ? 'Mean above median: suggests a right (positive) skew.' : 'Mean below median: suggests a left (negative) skew.'}</p>
        <p class="muted">Excel: =AVERAGE, =MEDIAN, =MODE.SNGL, =STDEV.S, =STDEV.S(r)/SQRT(COUNT(r))</p></div></div>`;
    };
    ta.oninput = calc; calc();
  };
  TOOLS.corr = function (b) {
    b.innerHTML = `<div class="tool"><h2>Guess the correlation</h2><p class="muted">Look at the cloud, pick r. Ten rounds train your eye faster than any definition.</p><div class="gr"><div id="gsc" class="gsc"></div><div class="gopt" id="gop"></div></div><p id="gfb" class="gfb"></p><h2 style="margin-top:36px">Move r yourself</h2><input type="range" id="rs" min="-100" max="100" value="60" aria-label="Correlation"><div id="rsc" class="gsc"></div></div>`;
    let score = 0, round = 0;
    const draw = (el, r) => { FC.SCENES.scatter(el, { r: [r], xl: 'X', yl: 'Y' }, null, 4); };
    const next = () => {
      round++; const opts = [-.9, -.6, -.3, 0, .3, .6, .9]; const r = opts[Math.floor(Math.random() * opts.length)]; draw($('#gsc', b), r); $('.rbig', b) && ($('#gsc .rbig', b).textContent = 'r = ?');
      const fl = $('#gsc .fitl', b); if (fl) fl.style.opacity = 0;
      const choices = [r]; while (choices.length < 4) { const c = opts[Math.floor(Math.random() * opts.length)]; if (!choices.includes(c)) choices.push(c); } choices.sort((x, y) => x - y);
      $('#gop', b).innerHTML = choices.map(c => `<button class="btn" data-r="${c}">${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c).toFixed(1)}</button>`).join('');
      $$('#gop button', b).forEach(x => x.onclick = () => { const ok = +x.dataset.r === r; if (ok) score++; $('#gfb', b).innerHTML = `${ok ? 'Right.' : 'It was ' + (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(1) + '.'} ${score} of ${round}. <button class="btn sm" id="gn">Next</button>`; $('#gsc .rbig', b).textContent = 'r = ' + (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(2); if (fl) fl.style.opacity = .8; $$('#gop button', b).forEach(y => y.disabled = true); $('#gn', b).onclick = next; });
    };
    next();
    const rs = $('#rs', b); const upd = () => draw($('#rsc', b), rs.value / 100); rs.oninput = upd; upd();
  };
  TOOLS.reg = function (b) {
    const Q = [['R Square', 'r2', 'How much of the variation does the model explain?'], ['Adjusted R Square', 'adj', 'Which number would you use to compare this model with one that has 5 predictors?'], ['Observations', 'obs', 'How many data points were used?'], ['Significance F', 'sigf', 'Which number tests the model as a whole?'], ['Intercept coefficient', 'ic', 'What are predicted sales when advertising is zero?'], ['Advertising coefficient', 'ac', 'How much do sales change per extra unit of advertising?'], ['Advertising p-value', 'ap', 'Which number tells you whether advertising is significant?']];
    b.innerHTML = `<div class="tool"><h2>Predict, with the working</h2><div class="rgform"><label>Intercept a <input id="ra" value="20"></label><label>Slope b <input id="rb" value="4"></label><label>X value <input id="rx" value="10"></label><label>X is measured in <select id="ru"><option value="1">units as given</option><option value="100">hundreds</option><option value="1000">thousands</option></select></label></div><p class="rgw" id="rgw"></p>
      <h2 style="margin-top:36px">Read the output</h2><p class="muted">Click the number that answers the question.</p><p class="rgq" id="rgq"></p><div class="rgout" id="rgo"></div><p class="gfb" id="rgf"></p></div>`;
    const calc = () => { const a = +$('#ra', b).value, bb = +$('#rb', b).value, x = +$('#rx', b).value, u = +$('#ru', b).value; if ([a, bb, x].some(z => !isFinite(z))) return; const xx = x / u; $('#rgw', b).innerHTML = (u > 1 ? `${IN(x)} ÷ ${u} = ${IN(xx)} (X is in ${u === 100 ? 'hundreds' : 'thousands'}).<br>` : '') + `Ŷ = ${a} + ${bb} × ${IN(xx)} = ${a} + ${IN(Math.round(bb * xx * 1000) / 1000)} = <b>${IN(Math.round((a + bb * xx) * 1000) / 1000)}</b>`; };
    $$('.rgform input, .rgform select', b).forEach(i => i.oninput = calc); calc();
    const o = $('#rgo', b); FC.SCENES.regout(o, {}, null, 4);
    const map = { r2: ['.b1 tr:nth-child(2) td:last-child'], adj: ['.b1 tr:nth-child(3) td:last-child'], obs: ['.b1 tr:nth-child(5) td:last-child'], sigf: ['.b2 tr:nth-child(2) td:last-child'], ic: ['.b3 tr:nth-child(2) td:nth-child(2)'], ac: ['.b3 tr:nth-child(3) td:nth-child(2)'], ap: ['.b3 tr:nth-child(3) td:nth-child(5)'] };
    let k = 0, sc = 0; const ask = () => { const q = Q[k % Q.length]; $('#rgq', b).textContent = q[2]; $$('td', o).forEach(td => td.classList.remove('pick', 'right', 'wrong')); };
    $$('td', o).forEach(td => { td.classList.add('clk'); td.onclick = () => { const q = Q[k % Q.length]; const want = $(map[q[1]][0], o); const ok = td === want; td.classList.add(ok ? 'right' : 'wrong'); want.classList.add('right'); if (ok) sc++; $('#rgf', b).innerHTML = `${ok ? 'Right' : 'That one is ' + esc(q[0])}. ${sc} of ${k + 1}. <button class="btn sm" id="rgn">Next</button>`; $('#rgn', b).onclick = () => { k++; $('#rgf', b).textContent = ''; ask(); }; }; });
    ask(); requestAnimationFrame(() => { const inner = o.firstElementChild; if (inner) inner.style.transform = 'none'; });
  };
  const Q24 = [['North', 'Pen', 5000], ['South', 'Notebook', 8000], ['North', 'Notebook', 12000], ['East', 'Pen', 6000], ['South', 'Pen', 4000], ['East', 'Notebook', 10000]].map(r => ({ Region: r[0], Product: r[1], Sales: r[2] }));
  TOOLS.pivot = function (b) { b.innerHTML = '<div class="tool"><h2>Build sir’s Q24 PivotTable</h2><p class="muted">Put Region in Rows, Product in Columns and Sales in Values. Then switch Sum to Count and see what changes.</p><div id="pvb"></div><p style="margin-top:20px"><a class="btn" href="#build">Bigger dataset, with charts and a map →</a></p></div>'; builder($('#pvb', b), { data: Q24, fields: ['Region', 'Product', 'Sales'], nums: ['Sales'], init: { rows: [], cols: [], vals: [], agg: 'Sum' }, compact: true }); };
  TOOLS.charts = function (b) { b.innerHTML = '<div class="tool"><h2>Slicers, charts and a map, live</h2><p class="muted">Click a Category on the slicer: the PivotTable, the column chart, the map and the KPIs all follow, because they share one data source.</p><div id="pvb"></div></div>'; builder($('#pvb', b), retail()); };
  TOOLS.dash = function (b) {
    const R = [['North', 80, 100], ['South', 120, 100], ['East', 90, 100], ['West', 110, 100]];
    b.innerHTML = `<div class="tool"><h2>Actual against target</h2><p class="muted">Change any number. Achievement, the best region, the biggest shortfall and the chart update.</p><div class="tw"><table class="ntb tgt"><thead><tr><th>Region</th><th>Actual</th><th>Target</th><th>Achievement</th><th>Gap</th></tr></thead><tbody>${R.map((r, i) => `<tr><td>${r[0]}</td><td><input data-i="${i}" data-c="1" value="${r[1]}"></td><td><input data-i="${i}" data-c="2" value="${r[2]}"></td><td class="ach"></td><td class="gap"></td></tr>`).join('')}</tbody></table></div><p id="tsum" class="rgw"></p><div id="tch" class="gsc"></div><p style="margin-top:20px"><a class="btn gold" href="#build">Open the full dashboard builder →</a></p></div>`;
    const upd = () => { $$('.tgt input', b).forEach(i => { const v = +i.value; if (isFinite(v)) R[+i.dataset.i][+i.dataset.c] = v; }); const tr = $$('.tgt tbody tr', b); const pct = R.map(r => r[2] ? r[1] / r[2] * 100 : 0); R.forEach((r, i) => { $('.ach', tr[i]).textContent = Math.round(pct[i] * 10) / 10 + '%'; const g = r[1] - r[2]; $('.gap', tr[i]).textContent = (g > 0 ? '+' : '') + g; }); const bi = pct.indexOf(Math.max(...pct)); const gaps = R.map(r => r[1] - r[2]); const wi = gaps.indexOf(Math.min(...gaps)); const ta = R.reduce((a, r) => a + r[1], 0), tt = R.reduce((a, r) => a + r[2], 0); $('#tsum', b).innerHTML = `Best: <b>${R[bi][0]}</b> (${Math.round(pct[bi] * 10) / 10}%). Largest shortfall: <b>${gaps[wi] < 0 ? R[wi][0] + ' (' + gaps[wi] + ')' : 'none, every region met target'}</b>. Overall: ${ta} ÷ ${tt} = <b>${Math.round(ta / tt * 1000) / 10}%</b>.`; $('#tch', b).innerHTML = FC.barsSVG(R.map(r => r[0]), [['Actual', R.map(r => r[1])], ['Target', R.map(r => r[2])]]); };
    $$('.tgt input', b).forEach(i => i.oninput = upd); upd();
  };

  /* ================= PivotTable / dashboard builder ================= */
  function retail() {
    const r = GN.rngOf(2026); const STATES = ['Maharashtra', 'Gujarat', 'Karnataka', 'Rajasthan', 'Punjab', 'Delhi'], CATS = ['Electronics', 'Clothing', 'Grocery'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const W = { Maharashtra: 1.6, Gujarat: 1.25, Karnataka: 1.1, Rajasthan: .8, Punjab: .65, Delhi: 1.15 }, P = { Electronics: 2400, Clothing: 900, Grocery: 300 };
    const data = []; for (let i = 0; i < 180; i++) { const s = STATES[Math.floor(r() * 6)], c = CATS[Math.floor(r() * 3)], m = MONTHS[Math.floor(r() * 6)]; const u = Math.max(1, Math.round((8 + r() * 40) * W[s])); data.push({ Month: m, State: s, Category: c, Units: u, Revenue: Math.round(u * P[c] * (.85 + r() * .3)) }); }
    return { data, fields: ['Month', 'State', 'Category', 'Units', 'Revenue'], nums: ['Units', 'Revenue'], init: { rows: ['State'], cols: ['Category'], vals: ['Revenue'], agg: 'Sum' }, slicer: 'Category', map: 'State', kpi: true, order: { Month: MONTHS } };
  }
  FC.views.build = function (v) {
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Dashboard builder</h1><p class="rv">180 sales transactions across six states and three categories. Build the PivotTable, then watch the chart, map and KPIs follow your slicer. This is what sir's Q30 asks you to design.</p></div><div id="pvb" class="rv"></div></div></div>`;
    builder($('#pvb', v), retail());
  };
  function builder(el, cfg) {
    const live = cfg.data.map(r => Object.assign({}, r)); let cache = live.map(r => Object.assign({}, r));
    const L = { rows: cfg.init.rows.slice(), cols: cfg.init.cols.slice(), vals: cfg.init.vals.slice(), filt: [], agg: cfg.init.agg }; let sel = null; let stale = false;
    const AREAS = [['filt', 'Filters'], ['cols', 'Columns'], ['rows', 'Rows'], ['vals', 'Values']];
    const ord = (f, a) => cfg.order && cfg.order[f] ? a.sort((x, y) => cfg.order[f].indexOf(x) - cfg.order[f].indexOf(y)) : a.sort();
    el.innerHTML = `<div class="pvbld ${cfg.compact ? 'compact' : ''}">
      <div class="pv-side"><div class="pv-fl"><b>PivotTable Fields</b><p class="muted">Pick a field, then an area.</p><div id="pfl"></div></div><div class="pv-areas" id="par"></div>
        <label class="pv-agg">Summarise Values by <select id="pag">${['Sum', 'Count', 'Average', 'Max', 'Min'].map(a => `<option ${a === L.agg ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
        ${cfg.compact ? '' : `<div class="pv-src"><b>Source data</b><p class="muted">${live.length} rows</p><button class="btn sm" id="padd">Add 12 new transactions</button><button class="btn sm gold" id="pref">Refresh</button></div>`}</div>
      <div class="pv-main">${cfg.kpi ? '<div class="pv-kpi" id="pk"></div>' : ''}${cfg.slicer ? `<div class="pv-sl" id="psl"></div>` : ''}<div class="pv-warn" id="pw" hidden>The source data changed. This PivotTable still shows the old numbers from its cache. Press Refresh.</div><div class="pv-tab tw" id="ptb"></div>${cfg.compact ? '' : '<div class="pv-charts"><div class="pv-ch" id="pch"></div><div class="pv-mp" id="pmp"></div></div>'}</div></div>`;
    let slice = null, fval = '';
    const flt = rows => rows.filter(r => (!slice || r[cfg.slicer] === slice) && (!L.filt[0] || !fval || String(r[L.filt[0]]) === fval));
    function agg(list) { const f = L.vals[0]; if (!f) return null; let xs = list.map(r => r[f]); if (L.agg === 'Count') return xs.length; xs = xs.filter(x => typeof x === 'number'); if (!xs.length) return L.agg === 'Sum' ? 0 : null; if (L.agg === 'Sum') return xs.reduce((a, c) => a + c, 0); if (L.agg === 'Average') return xs.reduce((a, c) => a + c, 0) / xs.length; if (L.agg === 'Max') return Math.max(...xs); return Math.min(...xs); }
    const f0 = v => v === null || v === undefined ? '' : IN(Math.round(v * 100) / 100);
    function draw() {
      $('#pfl', el).innerHTML = cfg.fields.map(f => { const used = AREAS.some(a => L[a[0]].includes(f)); return `<button class="fchip ${used ? 'used' : ''} ${sel === f ? 'sel' : ''}" data-f="${f}">${f}${used ? ' ✓' : ''}</button>`; }).join('');
      $('#par', el).innerHTML = AREAS.map(a => `<div class="pv-area ${sel ? 'can' : ''}" data-a="${a[0]}"><small>${a[1]}</small>${L[a[0]].map(f => `<span class="ach on">${a[0] === 'vals' ? L.agg + ' of ' + f : f}<i data-a="${a[0]}" data-f="${f}" title="Remove">×</i></span>`).join('') || '<span class="pv-empty">empty</span>'}</div>`).join('');
      $$('#pfl .fchip', el).forEach(b => b.onclick = () => { sel = sel === b.dataset.f ? null : b.dataset.f; draw(); });
      $$('#par .pv-area', el).forEach(a => a.onclick = e => { if (e.target.tagName === 'I') { const k = e.target.dataset.a; L[k] = L[k].filter(x => x !== e.target.dataset.f); draw(); return; } if (!sel) return; AREAS.forEach(x => { L[x[0]] = L[x[0]].filter(f => f !== sel); }); const k = a.dataset.a; if (k === 'vals' || k === 'rows' || k === 'cols') L[k] = [sel].concat(k === 'vals' ? [] : L[k]).slice(0, 1); else L[k] = [sel]; if (k === 'vals' && !cfg.nums.includes(sel)) { L.agg = 'Count'; $('#pag', el).value = 'Count'; } sel = null; draw(); });
      $('#pw', el).hidden = !stale;
      const D = flt(cache); const rf = L.rows[0], cf = L.cols[0];
      const rv = rf ? ord(rf, Array.from(new Set(D.map(r => r[rf])))) : [null]; const cv = cf ? ord(cf, Array.from(new Set(D.map(r => r[cf])))) : [null];
      const cell = (a, c) => agg(D.filter(r => (a === null || r[rf] === a) && (c === null || r[cf] === c)));
      let h;
      if (!L.vals.length) h = `<p class="muted pv-hint">${!rf && !cf ? 'Empty PivotTable. Start with Rows: pick a field like ' + (cfg.fields[1] || cfg.fields[0]) + ', then click the Rows box.' : 'Now add a number to Values.'}</p>`;
      else h = `<table class="pvt big"><thead><tr><th>${L.agg} of ${L.vals[0]}</th>${cf ? cv.map(c => `<th>${esc(c)}</th>`).join('') + '<th class="gt">Grand Total</th>' : ''}</tr></thead><tbody>${rv.map(a => `<tr><th>${rf ? esc(a) : 'Total'}</th>${cf ? cv.map(c => `<td>${f0(cell(a, c))}</td>`).join('') + `<td class="gt">${f0(cell(a, null))}</td>` : `<td>${f0(cell(a, null))}</td>`}</tr>`).join('')}</tbody>${rf ? `<tfoot><tr><th>Grand Total</th>${cf ? cv.map(c => `<td class="gt">${f0(cell(null, c))}</td>`).join('') : ''}<td class="gt corner">${f0(cell(null, null))}</td></tr></tfoot>` : ''}</table>`;
      if (L.filt[0]) { const fv = ord(L.filt[0], Array.from(new Set(cache.map(r => r[L.filt[0]])))); h = `<label class="pv-ff">${esc(L.filt[0])} <select id="pff"><option value="">(All)</option>${fv.map(x => `<option ${String(x) === fval ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` + h; } else fval = '';
      $('#ptb', el).innerHTML = h;
      const pff = $('#pff', el); if (pff) pff.onchange = e => { fval = e.target.value; draw(); };
      if (cfg.slicer) $('#psl', el).innerHTML = `<div class="slc"><div class="slh">${cfg.slicer}<button title="Clear filter" id="pclr">Clear</button></div>${ord(cfg.slicer, Array.from(new Set(cache.map(r => r[cfg.slicer])))).map(x => `<button class="sb ${!slice || slice === x ? 'on' : ''}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
      if (cfg.slicer) { $$('#psl .sb', el).forEach(b => b.onclick = () => { slice = slice === b.dataset.v ? null : b.dataset.v; draw(); }); $('#pclr', el).onclick = () => { slice = null; draw(); }; }
      if (cfg.kpi) { const rev = D.reduce((a, r) => a + r.Revenue, 0), un = D.reduce((a, r) => a + r.Units, 0); $('#pk', el).innerHTML = [['Total revenue', '₹' + IN(Math.round(rev))], ['Units sold', IN(un)], ['Avg price per unit', '₹' + IN(Math.round(rev / Math.max(1, un)))], ['Transactions', IN(D.length)]].map(k => `<div class="kp"><small>${k[0]}</small><b>${k[1]}</b></div>`).join(''); }
      const ch = $('#pch', el);
      if (ch) { if (rf && L.vals.length) { const series = cf ? cv.slice(0, 4).map(c => [c, rv.map(a => cell(a, c) || 0)]) : [[L.agg + ' of ' + L.vals[0], rv.map(a => cell(a, null) || 0)]]; ch.innerHTML = `<small>PivotChart: clustered column</small>` + FC.barsSVG(rv.map(String), series); } else ch.innerHTML = '<small>PivotChart</small><p class="muted">Add a Rows field and a Values field to draw the chart.</p>'; }
      const mp = $('#pmp', el);
      if (mp && cfg.map) { const sts = Array.from(new Set(cache.map(r => r[cfg.map]))); const val = sts.map(s => D.filter(r => r[cfg.map] === s).reduce((a, r) => a + r.Revenue, 0)); const lo = Math.min(...val), hi = Math.max(...val); const col = v => { const t = hi > lo ? (v - lo) / (hi - lo) : .5; const a = [244, 217, 160], b2 = [122, 46, 26]; return `rgb(${a.map((x, i) => Math.round(x + (b2[i] - x) * t)).join(',')})`; };
        const POS = { Punjab: [1, 0], Delhi: [2, .6], Rajasthan: [.8, 1.3], Gujarat: [.2, 2.2], Maharashtra: [1.2, 2.9], Karnataka: [1, 3.9] };
        mp.innerHTML = `<small>Filled Map sketch: revenue by state${slice ? ' (' + esc(slice) + ')' : ''}</small><svg class="an-svg" viewBox="0 0 420 370">${sts.map((s, i) => { const p = POS[s] || [i, 0]; const cx = 70 + p[0] * 100, cy = 48 + p[1] * 72; const d = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + k * Math.PI / 3; return (cx + 40 * Math.cos(a)).toFixed(1) + ',' + (cy + 40 * Math.sin(a)).toFixed(1); }).join(' '); const dark = hi > lo && (val[i] - lo) / (hi - lo) > .5; return `<g><polygon points="${d}" fill="${col(val[i])}"/><text x="${cx}" y="${cy - 3}" class="ab" fill="${dark ? '#F4D9A0' : '#2A160C'}">${s.slice(0, 3).toUpperCase()}</text><text x="${cx}" y="${cy + 14}" class="vv" fill="${dark ? '#F4D9A0' : '#2A160C'}">${(val[i] / 100000).toFixed(1)}L</text></g>`; }).join('')}<text x="330" y="355" class="tk">darker = higher</text></svg>`; }
    }
    $('#pag', el).onchange = e => { L.agg = e.target.value; draw(); };
    const add = $('#padd', el); if (add) add.onclick = () => { const r = GN.rngOf(Date.now() & 0xffff); const base = cfg.data; for (let i = 0; i < 12; i++) { const x = Object.assign({}, base[Math.floor(r() * base.length)]); x.Units = Math.round(x.Units * (1.5 + r())); x.Revenue = Math.round(x.Revenue * (1.5 + r())); live.push(x); } stale = true; $('.pv-src p', el).textContent = live.length + ' rows'; draw(); FC.toast('12 rows added to the source data'); };
    const ref = $('#pref', el); if (ref) ref.onclick = () => { cache = live.map(r => Object.assign({}, r)); const was = stale; stale = false; draw(); FC.toast(was ? 'Refreshed: the PivotTable now reads the new data' : 'Already up to date'); };
    draw();
  }
  FC.pivotBuilder = builder;

  /* ================= formulas on paper ================= */
  FC.views.paper = function (v, kind) {
    const K = [['', 'Mixed'], ['out', 'What does it return?'], ['write', 'Write the formula']]; const k = K.find(x => x[0] === kind) ? kind : '';
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Formulas on paper</h1><p class="rv">The exam gives you a printed table and no computer. Two skills: working out what a formula returns by hand, and writing a formula that would work. Every set is new.</p></div>
      <nav class="antabs rv">${K.map(x => `<a href="#paper${x[0] ? '-' + x[0] : ''}" class="${x[0] === k ? 'on' : ''}">${x[1]}</a>`).join('')}</nav><div id="ppb" class="rv"></div></div></div>`;
    const run = () => FC.drill($('#ppb', v), GN.paperItems(10, 0, k), { again: run }); run();
  };

  /* ================= mock paper ================= */
  FC.views.mock = function (v) {
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Mock paper</h1><p class="rv">Thirty minutes, both halves of the syllabus. Part A is marked for you. Part B is two written questions from sir's bank that you mark against the model answer.</p></div><div class="mockintro rv"><ul><li>Part A: 8 formula questions on printed tables, 8 numeric statistics questions, 6 concept questions.</li><li>Part B: 2 written answers, about 5 minutes each.</li><li>A timer runs. No going back, like the real paper.</li></ul><button class="btn gold" id="mgo">Start the mock</button></div><div id="mb"></div></div></div>`;
    $('#mgo', v).onclick = () => {
      $('.mockintro', v).remove(); const r = GN.rngOf(Date.now() & 0xffffff);
      const A = GN.paperItems(8, r() * 1e9 | 0).concat(Object.keys(GN.MODGEN).flatMap(m => GN.MODGEN[m].map(t => [m, t])).sort(() => r() - .5).slice(0, 8).map(x => GN.GEN[x[1]](r)));
      const C = ST.MCQ.slice().sort(() => r() - .5).slice(0, 6).map(m => { const o = m[2].slice().sort(() => r() - .5); return { tpl: 'mcq', mod: m[0], t: 'mcq', q: m[1], opts: o, a: o.indexOf(m[2][m[3]]), why: m[4] }; });
      const items = A.concat(C);
      const t0 = Date.now();
      FC.drill($('#mb', v), items, { timer: true, onFinish: (sc, tot) => {
        const B = ST.PAPER.filter(p => !p.nums || p.nums.length < 2).sort(() => r() - .5).slice(0, 2);
        const box = document.createElement('div'); box.className = 'mockb'; box.innerHTML = `<h2>Part B: written</h2><p class="muted">Part A: ${sc} of ${tot} in ${Math.round((Date.now() - t0) / 60000)} minutes. Now answer these on paper or in the boxes, then open each model answer and tick the points you covered.</p>${B.map(p => `<a class="pqi" href="#pq-${p.n}"><span class="pqn">Q${p.n}</span><span class="pqt"><b>${esc(p.t)}</b><span>${esc(p.q)}</span></span><span class="pqs">Open →</span></a>`).join('')}`;
        $('#mb', v).appendChild(box);
        const m = S().mocks || (S().mocks = []); m.push({ at: Date.now(), sc, tot }); FC.save();
      } });
    };
  };

  /* expose for practice hub / home */
  FC.AN = { modProgress, MBY, PBY, notesHTML, retail };
})();
