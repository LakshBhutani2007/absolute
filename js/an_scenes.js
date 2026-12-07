/* Motion scenes for the Sessions 12-15 lectures. Each renderer gets (el, scene, timeline|null, seconds)
   and must also draw a correct still frame when the timeline is null (reduced motion). */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const E = MO.EASE;
  const NS = 'http://www.w3.org/2000/svg';
  const fmt = (v, d) => { if (typeof v !== 'number') return String(v); const r = d === undefined ? (Math.abs(v) >= 100 ? 0 : 2) : d; return v.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: r }); };
  const at = (tl, t, fn) => { if (tl) tl.call(fn, null, Math.max(0, t)); };
  function fit(el, max) {
    if (el.firstElementChild && el.firstElementChild.classList.contains('an-fit')) el = el.firstElementChild;
    const inner = el.firstElementChild; if (!inner) return;
    const go = () => { inner.style.transform = ''; const cw = el.clientWidth, ch = el.clientHeight, iw = inner.offsetWidth, ih = inner.offsetHeight; if (!iw || !ih) return; const k = Math.min(max || 1.7, cw / iw, ch / ih) * .96; inner.style.transform = `scale(${k})`; };
    requestAnimationFrame(go);
  }
  function svg(vb, cls) { return `<svg class="an-svg ${cls || ''}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">`; }
  const count = (tl, node, from, to, t, d, dec) => { if (!tl) { node.textContent = fmt(to, dec); return; } const o = { v: from }; tl.to(o, { v: to, duration: d, ease: 'power2.out', onUpdate: () => { node.textContent = fmt(o.v, dec); } }, t); };
  // deterministic normal pairs
  function zs(n, seed) { let a = seed || 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; const out = []; for (let i = 0; i < n; i++) { const u = Math.max(1e-9, r()), v = r(); out.push([Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v), Math.sqrt(-2 * Math.log(u)) * Math.sin(2 * Math.PI * v)]); } return out; }

  const SC = {};

  /* ---------- dot plot: mean and median ---------- */
  SC.dots = function (el, s, tl, dur) {
    const vals = s.vals.slice(); const mv = s.move;
    const hi = Math.max(...vals, mv ? mv[1] : 0); const lo = 0; const top = Math.ceil(hi * 1.12 / 10) * 10;
    const W = 800, x = v => 50 + (v - lo) / (top - lo) * 700;
    const mean = a => a.reduce((p, c) => p + c, 0) / a.length; const med = a => { const b = a.slice().sort((p, q) => p - q); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
    let ticks = ''; for (let t = 0; t <= top; t += top > 60 ? 10 : 5) ticks += `<line x1="${x(t)}" x2="${x(t)}" y1="196" y2="204" class="ax"/><text x="${x(t)}" y="226" class="tk">${t}</text>`;
    el.innerHTML = svg('0 0 800 300') + `<line x1="40" x2="770" y1="200" y2="200" class="ax"/>${ticks}
      ${vals.map((v, i) => `<g class="dot" data-i="${i}" transform="translate(${x(v)},170)"><circle r="15"/><text y="5">${v}</text></g>`).join('')}
      <g class="mk mean" transform="translate(${x(mean(vals))},0)"><line y1="60" y2="150"/><path d="M-8 150 L8 150 L0 162z"/><text y="44" class="ml">Mean <tspan class="mv">${fmt(mean(vals))}</tspan></text></g>
      <g class="mk med" transform="translate(${x(med(vals))},0)"><line y1="248" y2="226" /><text y="276" class="ml">Median <tspan class="mv">${fmt(med(vals))}</tspan></text></g></svg>`;
    const dots = $$('.dot', el), mk = $('.mk.mean', el), md = $('.mk.med', el);
    if (!tl) { if (mv) { dots[mv[0]].setAttribute('transform', `translate(${x(mv[1])},170)`); $('text', dots[mv[0]]).textContent = mv[1]; const nv = vals.slice(); nv[mv[0]] = mv[1]; mk.setAttribute('transform', `translate(${x(mean(nv))},0)`); $('.mv', mk).textContent = fmt(mean(nv)); } return; }
    tl.from(dots, { y: -40, opacity: 0, duration: .5, stagger: .18, ease: E }, .2);
    tl.from(mk, { opacity: 0, duration: .5 }, dur * .3);
    tl.from(md, { opacity: 0, duration: .5 }, dur * .55);
    if (mv) {
      const d = dots[mv[0]]; const nv = vals.slice(); nv[mv[0]] = mv[1]; const t0 = dur * .32;
      tl.set([mk, md], { opacity: 1 }, 0);
      const o = { v: vals[mv[0]] };
      tl.to(o, { v: mv[1], duration: 2.2, ease: 'power2.inOut', onUpdate: () => { d.setAttribute('transform', `translate(${x(o.v)},170)`); $('text', d).textContent = Math.round(o.v); const cur = vals.slice(); cur[mv[0]] = o.v; mk.setAttribute('transform', `translate(${x(mean(cur))},0)`); $('.mv', mk).textContent = fmt(mean(cur), 1); } }, t0);
      at(tl, t0 + 2.4, () => md.classList.add('pulse'));
    }
  };

  /* ---------- two spreads, same mean ---------- */
  SC.spread = function (el, s, tl, dur) {
    const rows = [s.a, s.b]; const lo = 0, hi = 200; const x = v => 60 + (v - lo) / (hi - lo) * 680;
    const curve = (m, sd, y0, h) => { let d = ''; for (let i = 0; i <= 120; i++) { const v = lo + (hi - lo) * i / 120; const f = Math.exp(-.5 * ((v - m) / sd) ** 2); d += (i ? 'L' : 'M') + x(v).toFixed(1) + ' ' + (y0 - f * h * (10 / sd)).toFixed(1); } return d; };
    const Z = zs(14, 11);
    el.innerHTML = svg('0 0 800 330') + rows.map((r, k) => { const y0 = 140 + k * 160; return `<g class="row r${k}"><text x="20" y="${y0 - 90}" class="rl">${esc(r[2])}<tspan dx="10" class="rs">SD ${r[1]}</tspan></text>
      <line x1="40" x2="770" y1="${y0}" y2="${y0}" class="ax"/><path class="crv" d="${curve(r[0], r[1], y0, 95)}"/>
      ${Z.map(z => `<circle class="pt" cx="${x(Math.max(8, Math.min(192, r[0] + z[0] * r[1]))).toFixed(1)}" cy="${y0 - 8}" r="4"/>`).join('')}
      <g class="br"><line x1="${x(r[0] - r[1])}" x2="${x(r[0] + r[1])}" y1="${y0 + 18}" y2="${y0 + 18}"/><line x1="${x(r[0] - r[1])}" x2="${x(r[0] - r[1])}" y1="${y0 + 12}" y2="${y0 + 24}"/><line x1="${x(r[0] + r[1])}" x2="${x(r[0] + r[1])}" y1="${y0 + 12}" y2="${y0 + 24}"/></g>
      <line class="mline" x1="${x(r[0])}" x2="${x(r[0])}" y1="${y0 - 105}" y2="${y0}"/><text class="tk" x="${x(r[0])}" y="${y0 + 42}">mean ${r[0]}</text></g>`; }).join('') + '</svg>';
    if (!tl) return;
    $$('.crv', el).forEach((p, k) => { const L = p.getTotalLength(); tl.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, .3 + k * dur * .25); });
    $$('.row', el).forEach((g, k) => { tl.from($$('.pt', g), { opacity: 0, scale: 0, transformOrigin: 'center', duration: .3, stagger: .05 }, .6 + k * dur * .25); tl.from($('.br', g), { opacity: 0, duration: .5 }, 1.6 + k * dur * .25); tl.from($('.rl', g), { opacity: 0, x: -20, duration: .5 }, .2 + k * dur * .25); });
  };

  /* ---------- standard deviation by hand ---------- */
  SC.sdtab = function (el, s, tl, dur) {
    const v = s.vals; const n = v.length; const m = v.reduce((a, b) => a + b, 0) / n; const dv = v.map(x => x - m); const sq = dv.map(d => d * d); const ss = sq.reduce((a, b) => a + b, 0); const vr = ss / (n - 1); const sd = Math.sqrt(vr);
    const sg = d => d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : '0';
    el.innerHTML = `<div class="an-fit"><div class="sdt"><table><thead><tr><th>x</th><th>x − ${fmt(m)}</th><th>(x − ${fmt(m)})²</th></tr></thead><tbody>${v.map((x, i) => `<tr><td>${x}</td><td class="c2">${sg(dv[i])}</td><td class="c3">${sq[i]}</td></tr>`).join('')}</tbody><tfoot><tr><td>Σ ${v.reduce((a, b) => a + b, 0)}</td><td class="c2">0</td><td class="c3">${ss}</td></tr></tfoot></table>
      <div class="sdw"><p class="w1">Mean = ${v.reduce((a, b) => a + b, 0)} ÷ ${n} = <b>${fmt(m)}</b></p><p class="w2">Variance = ${ss} ÷ (${n} − 1) = <b>${fmt(vr)}</b></p><p class="w3">SD = √${fmt(vr)} = <b>${sd.toFixed(3)}</b></p></div></div></div>`;
    fit(el);
    if (!tl) return;
    const c2 = $$('.c2', el), c3 = $$('.c3', el);
    tl.from($$('tbody tr td:first-child', el), { opacity: 0, x: -14, stagger: .12, duration: .4 }, .2);
    tl.from($('.w1', el), { opacity: 0, y: 10, duration: .5 }, dur * .12);
    tl.from(c2, { opacity: 0, x: -10, stagger: .25, duration: .35 }, dur * .22);
    tl.from(c3, { opacity: 0, x: -10, stagger: .25, duration: .35 }, dur * .42);
    tl.from($('tfoot', el), { opacity: 0, duration: .5 }, dur * .6);
    tl.from($('.w2', el), { opacity: 0, y: 10, duration: .5 }, dur * .7);
    tl.from($('.w3', el), { opacity: 0, y: 10, duration: .5 }, dur * .84);
  };

  /* ---------- skewness: one curve, three shapes ---------- */
  SC.skew = function (el, s, tl, dur) {
    const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
    const N = 160, lo = -4, hi = 4; const X = i => lo + (hi - lo) * i / N; const px = v => 60 + (v - lo) / (hi - lo) * 680;
    function shape(a) { const ys = []; for (let i = 0; i <= N; i++) { const z = X(i); ys.push(Math.exp(-z * z / 2) * (1 + erf(a * z / Math.SQRT2))); } const mx = Math.max(...ys); let tot = 0, mean = 0; ys.forEach((y, i) => { tot += y; mean += y * X(i); }); mean /= tot; let acc = 0, med = 0; for (let i = 0; i <= N; i++) { acc += ys[i]; if (acc >= tot / 2) { med = X(i); break; } } const mode = X(ys.indexOf(mx)); return { d: ys.map((y, i) => (i ? 'L' : 'M') + px(X(i)).toFixed(1) + ' ' + (250 - y / mx * 190).toFixed(1)).join(''), mean, med, mode }; }
    el.innerHTML = svg('0 0 800 330') + `<line x1="40" x2="770" y1="250" y2="250" class="ax"/><path class="crv big" d=""/>
      <g class="sk mean"><line y1="40" y2="250"/><text y="285">Mean</text></g><g class="sk med"><line y1="60" y2="250"/><text y="306">Median</text></g>
      <text x="400" y="30" class="sklab"></text></svg>`;
    const path = $('.crv', el), gm = $('.sk.mean', el), gd = $('.sk.med', el), lab = $('.sklab', el);
    const put = a => { const r = shape(a); path.setAttribute('d', r.d); gm.setAttribute('transform', `translate(${px(r.mean)},0)`); gd.setAttribute('transform', `translate(${px(r.med)},0)`); };
    const label = t => { lab.textContent = t; if (G && !RM) G.fromTo(lab, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4 }); };
    put(0); label('Symmetric: mean = median');
    if (!tl) { put(5); lab.textContent = 'Positive skew: long right tail, mean above median'; return; }
    const o = { a: 0 };
    tl.to(o, { a: 6, duration: 2, ease: 'power2.inOut', onUpdate: () => put(o.a) }, dur * .08);
    at(tl, dur * .08 + 1, () => label('Positive skew: long right tail, mean above median'));
    tl.to(o, { a: -6, duration: 2.4, ease: 'power2.inOut', onUpdate: () => put(o.a) }, dur * .5);
    at(tl, dur * .5 + 1.2, () => label('Negative skew: long left tail, mean below median'));
  };

  /* ---------- scatter with correlation r (morphs between values) ---------- */
  function scatterBase(el, xl, yl) {
    el.innerHTML = svg('0 0 800 340') + `<line x1="90" x2="760" y1="290" y2="290" class="ax"/><line x1="90" x2="90" y1="30" y2="290" class="ax"/>
      <text x="425" y="325" class="axl">${esc(xl)}</text><text x="40" y="160" class="axl" transform="rotate(-90 40 160)">${esc(yl)}</text>
      <g class="pts"></g><line class="fitl" x1="0" y1="0" x2="0" y2="0"/><text x="740" y="64" class="rbig" text-anchor="end"></text></svg>`;
  }
  SC.scatter = function (el, s, tl, dur) {
    const n = 30, Z = zs(n, 5); // standardise z1, make z2 orthogonal so sample r equals target
    const m1 = Z.reduce((a, z) => a + z[0], 0) / n, m2 = Z.reduce((a, z) => a + z[1], 0) / n;
    let a = Z.map(z => z[0] - m1), b = Z.map(z => z[1] - m2);
    const dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0); const sa = Math.sqrt(dot(a, a) / n); a = a.map(v => v / sa);
    const pr = dot(b, a) / dot(a, a); b = b.map((v, i) => v - pr * a[i]); const sb = Math.sqrt(dot(b, b) / n); b = b.map(v => v / sb);
    scatterBase(el, s.xl || 'Advertising', s.yl || 'Sales');
    const g = $('.pts', el), rb = $('.rbig', el), fl = $('.fitl', el);
    g.innerHTML = a.map(() => '<circle r="7"/>').join(''); const cs = $$('circle', g);
    const px = v => 425 + v * 105, py = v => 160 - v * 52;
    const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)); const put = r => { const k = Math.sqrt(Math.max(0, 1 - r * r)); cs.forEach((c, i) => { c.setAttribute('cx', cl(px(a[i]), 100, 750).toFixed(1)); c.setAttribute('cy', cl(py(r * a[i] + k * b[i]), 40, 280).toFixed(1)); }); rb.textContent = 'r = ' + (r > 0.005 ? '+' : r < -0.005 ? '−' : '') + Math.abs(r).toFixed(2); fl.setAttribute('x1', px(-2.6)); fl.setAttribute('x2', px(2.6)); fl.setAttribute('y1', py(-2.6 * r)); fl.setAttribute('y2', py(2.6 * r)); fl.style.opacity = Math.abs(r) > .15 ? .8 : 0; };
    const seq = s.r; put(seq[0]);
    if (!tl) return;
    tl.from(cs, { opacity: 0, scale: 0, transformOrigin: 'center', duration: .35, stagger: .03 }, .2);
    tl.from(fl, { opacity: 0, duration: .6 }, 1.4); tl.from(rb, { opacity: 0, duration: .5 }, 1.2);
    if (seq.length > 1) { const o = { r: seq[0] }; const step = (dur - 2) / seq.length; seq.slice(1).forEach((r, k) => tl.to(o, { r, duration: Math.min(1.6, step * .7), ease: 'power2.inOut', onUpdate: () => put(o.r) }, 1.5 + (k + 1) * step - step * .6)); }
  };
  SC.line = function (el, s, tl, dur) {
    scatterBase(el, 'Advertising (₹ thousand)', 'Sales (₹ thousand)');
    const xs = s.xs, ys = s.ys; const px = v => 120 + (v - 5) / 30 * 610, py = v => 280 - (v - 80) / 120 * 240;
    $('.pts', el).innerHTML = xs.map((x, i) => `<circle r="9" cx="${px(x)}" cy="${py(ys[i])}"/><text class="tk" x="${px(x)}" y="${py(ys[i]) - 18}">(${x}, ${ys[i]})</text>`).join('');
    const fl = $('.fitl', el); fl.setAttribute('x1', px(7)); fl.setAttribute('y1', py(60 + 4 * 7)); fl.setAttribute('x2', px(33)); fl.setAttribute('y2', py(60 + 4 * 33)); fl.style.opacity = .9;
    const rb = $('.rbig', el); rb.textContent = 'r = +1';
    if (!tl) return;
    tl.from($$('.pts circle', el), { opacity: 0, scale: 0, transformOrigin: 'center', stagger: .35, duration: .4 }, .3);
    tl.from($$('.pts text', el), { opacity: 0, stagger: .35, duration: .4 }, .4);
    const L = 700; tl.fromTo(fl, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.4 }, dur * .45);
    tl.from(rb, { opacity: 0, scale: .8, duration: .6 }, dur * .55);
  };

  /* ---------- correlation matrix ---------- */
  SC.matrix = function (el, s, tl, dur) {
    const V = s.vars, M = s.m; const f = v => v === 1 ? '1.00' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
    el.innerHTML = `<div class="an-fit"><div><table class="cmx"><thead><tr><th></th>${V.map(v => `<th>${esc(v)}</th>`).join('')}</tr></thead><tbody>${V.map((r, i) => `<tr><th>${esc(r)}</th>${V.map((c, j) => `<td data-i="${i}" data-j="${j}" class="${i === j ? 'dg' : j > i ? 'up' : ''}">${f(M[i][j])}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="cmx-note"></p></div></div>`;
    fit(el);
    const note = $('.cmx-note', el); const cell = (i, j) => $(`td[data-i="${i}"][data-j="${j}"]`, el);
    if (!tl) return;
    tl.from($$('td', el), { opacity: 0, scale: .8, duration: .35, stagger: .05 }, .2);
    at(tl, dur * .12, () => { $$('.dg', el).forEach(c => c.classList.add('on')); note.textContent = 'Diagonal: each variable with itself'; });
    const step = (dur * .7) / s.seq.length;
    s.seq.forEach(([i, j], k) => at(tl, dur * .25 + k * step, () => { $$('td.on, th.on', el).forEach(c => c.classList.remove('on')); [cell(i, j), cell(j, i)].forEach(c => c && c.classList.add('on')); $$('tbody th', el)[i].classList.add('on'); $$('thead th', el)[j + 1].classList.add('on'); note.textContent = V[i] + ' with ' + V[j] + ': ' + f(M[i][j]); }));
  };

  /* ---------- Excel dialogs ---------- */
  const DLG = {
    desc: { path: ['Data', 'Data Analysis', 'Descriptive Statistics'], title: 'Descriptive Statistics', rows: [['in', 'Input Range:', '$B$1:$B$51'], ['rad', 'Grouped By:', ['Columns', 'Rows'], 0], ['chk', 'Labels in First Row', 1], ['sep', 'Output options'], ['rad', '', ['Output Range: $D$1', 'New Worksheet Ply', 'New Workbook'], 0], ['chk', 'Summary statistics', 1], ['chk', 'Confidence Level for Mean: 95%', 0]] },
    corr: { path: ['Data', 'Data Analysis', 'Correlation'], title: 'Correlation', rows: [['in', 'Input Range:', '$B$1:$D$31'], ['rad', 'Grouped By:', ['Columns', 'Rows'], 0], ['chk', 'Labels in First Row', 1], ['sep', 'Output options'], ['rad', '', ['Output Range: $F$1', 'New Worksheet Ply', 'New Workbook'], 0]] },
    reg: { path: ['Data', 'Data Analysis', 'Regression'], title: 'Regression', rows: [['in', 'Input Y Range:', '$C$1:$C$41'], ['in', 'Input X Range:', '$B$1:$B$41'], ['chk', 'Labels', 1], ['chk', 'Confidence Level: 95%', 0], ['sep', 'Output options'], ['rad', '', ['Output Range: $E$1', 'New Worksheet Ply', 'New Workbook'], 0], ['chk', 'Residuals', 0], ['chk', 'Line Fit Plots', 0]] },
    pivot: { path: ['Insert', 'PivotTable'], title: 'Create PivotTable', rows: [['in', 'Table/Range:', 'Sheet1!$A$1:$C$7'], ['sep', 'Where should the PivotTable be placed?'], ['rad', '', ['New Worksheet', 'Existing Worksheet'], 0]], fields: true },
    conn: { path: ['Slicer', 'Report Connections'], title: 'Report Connections (Product)', rows: [['chk', 'PivotTable1  ·  Sales by Region', 1], ['chk', 'PivotTable2  ·  Sales by Product', 1], ['chk', 'PivotTable3  ·  Monthly Sales', 1]] }
  };
  SC.dialog = function (el, s, tl, dur) {
    const D = DLG[s.d];
    let rows = D.rows.map((r, k) => {
      if (r[0] === 'in') return `<div class="dl-r" data-k="${k}"><label>${esc(r[1])}</label><span class="dl-in" data-v="${esc(r[2])}"></span><i class="dl-ref"></i></div>`;
      if (r[0] === 'rad') return `<div class="dl-r" data-k="${k}">${r[1] ? `<label>${esc(r[1])}</label>` : ''}<div class="dl-opts">${r[2].map((o, j) => `<span class="dl-rad ${j === r[3] ? 'want' : ''}"><i></i>${esc(o)}</span>`).join('')}</div></div>`;
      if (r[0] === 'chk') return `<div class="dl-r" data-k="${k}"><span class="dl-chk ${r[2] ? 'want' : ''}"><i></i>${esc(r[1])}</span></div>`;
      return `<div class="dl-sep">${esc(r[1])}</div>`;
    }).join('');
    const fields = D.fields ? `<div class="dl-fields"><div class="dl-fl"><b>PivotTable Fields</b>${['Region', 'Product', 'Sales'].map(f => `<span class="fchip" data-f="${f}">${f}</span>`).join('')}</div><div class="dl-areas">${[['Filters', ''], ['Columns', 'Product'], ['Rows', 'Region'], ['Values', 'Sum of Sales']].map(a => `<div class="dl-area"><small>${a[0]}</small><span class="ach" data-a="${a[0]}">${a[1]}</span></div>`).join('')}</div></div>` : '';
    el.innerHTML = `<div class="an-fit"><div class="dlgwrap"><div class="dl-path">${D.path.map((p, i) => `<span>${esc(p)}</span>`).join('<em>›</em>')}</div><div class="dlg"><div class="dl-t">${esc(D.title)}<span>?</span><span>×</span></div><div class="dl-b"><div class="dl-main">${rows}</div><div class="dl-btns"><span class="dl-ok">OK</span><span>Cancel</span><span>Help</span></div></div></div>${fields}</div></div>`;
    fit(el);
    const ins = $$('.dl-in', el), rads = $$('.dl-rad.want', el), chks = $$('.dl-chk.want', el), ps = $$('.dl-path span', el);
    if (!tl) { ins.forEach(i => i.textContent = i.dataset.v); rads.forEach(r => r.classList.add('on')); chks.forEach(c => c.classList.add('on')); if (D.fields) $$('.ach', el).forEach(a => a.classList.add('on')); return; }
    ps.forEach((p, i) => at(tl, .2 + i * .6, () => { ps.forEach(x => x.classList.remove('on')); p.classList.add('on'); }));
    tl.from($('.dlg', el), { opacity: 0, y: 20, scale: .97, duration: .5, ease: E }, .2 + ps.length * .6);
    const items = []; $$('.dl-r', el).forEach(r => { $$('.dl-in', r).forEach(x => items.push(['in', x])); $$('.dl-rad.want', r).forEach(x => items.push(['on', x])); $$('.dl-chk.want', r).forEach(x => items.push(['on', x])); });
    const t0 = .8 + ps.length * .6, span = Math.max(2, (D.fields ? dur * .55 : dur * .82) - t0); const st = span / Math.max(1, items.length);
    items.forEach(([k, x], i) => {
      const t = t0 + i * st;
      at(tl, t, () => { $$('.dl-r.dl-cur', el).forEach(r => r.classList.remove('dl-cur')); const r = x.closest('.dl-r'); if (r) r.classList.add('dl-cur'); });
      if (k === 'in') { const v = x.dataset.v; const o = { n: 0 }; tl.to(o, { n: v.length, duration: Math.min(1.2, st * .8), ease: 'none', onUpdate: () => { x.textContent = v.slice(0, Math.round(o.n)); } }, t); }
      else at(tl, t + .2, () => x.classList.add('on'));
    });
    const tok = t0 + span + .1;
    at(tl, tok, () => { $$('.dl-r.dl-cur', el).forEach(r => r.classList.remove('dl-cur')); $('.dl-ok', el).classList.add('press'); });
    if (D.fields) {
      tl.to($('.dlg', el), { opacity: .25, duration: .4 }, tok + .5);
      tl.from($('.dl-fields', el), { opacity: 0, x: 30, duration: .5 }, tok + .6);
      const order = ['Rows', 'Columns', 'Values']; const st2 = (dur - tok - 1.5) / 3;
      order.forEach((a, i) => at(tl, tok + 1.2 + i * st2, () => { const ach = $(`.ach[data-a="${a}"]`, el); ach.classList.add('on'); const f = a === 'Rows' ? 'Region' : a === 'Columns' ? 'Product' : 'Sales'; const fc = $(`.fchip[data-f="${f}"]`, el); fc.classList.add('used'); if (G && !RM) G.from(ach, { y: -18, opacity: 0, duration: .45, ease: E }); }));
    }
  };

  /* ---------- ToolPak descriptive output ---------- */
  SC.dsout = function (el, s, tl, dur) {
    const R = [['Mean', '50', 'Average'], ['Standard Error', '2', 'Precision of the mean: SD ÷ √n'], ['Median', '42', 'Middle value'], ['Mode', '38', 'Most frequent'], ['Standard Deviation', '12', 'Typical distance from the mean'], ['Sample Variance', '144', 'SD squared'], ['Kurtosis', '0.85', 'Tails vs normal (0)'], ['Skewness', '1.12', '> 0: long right tail'], ['Range', '60', 'Max − min'], ['Minimum', '25', ''], ['Maximum', '85', ''], ['Sum', '1800', ''], ['Count', '36', 'n']];
    el.innerHTML = `<div class="an-fit"><div class="dso"><table><thead><tr><th colspan="2">Monthly Sales</th></tr></thead><tbody>${R.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="why">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>`;
    fit(el);
    if (!tl) return;
    const trs = $$('tbody tr', el); tl.from(trs, { opacity: 0, y: 8, stagger: .08, duration: .3 }, .2);
    const st = (dur - 2) / trs.length; trs.forEach((tr, i) => at(tl, 1.5 + i * st, () => { trs.forEach(x => x.classList.remove('on')); tr.classList.add('on'); }));
  };

  /* ---------- regression line ---------- */
  SC.regline = function (el, s, tl, dur) {
    const a = s.a, b = s.b; const X0 = 0, X1 = 12, Y0 = 0, Y1 = 72; const px = v => 100 + (v - X0) / (X1 - X0) * 640, py = v => 290 - (v - Y0) / (Y1 - Y0) * 250;
    const Z = zs(14, 21); const pts = Z.map((z, i) => { const x = 1 + (i * 0.75) % 10.5; return [x, a + b * x + z[0] * 4.5]; });
    let ticks = ''; for (let t = 0; t <= 12; t += 2) ticks += `<text class="tk" x="${px(t)}" y="312">${t}</text>`; for (let t = 0; t <= 70; t += 20) ticks += `<text class="tk" x="82" y="${py(t) + 5}" text-anchor="end">${t}</text>`;
    el.innerHTML = svg('0 0 800 340') + `<line x1="100" x2="760" y1="290" y2="290" class="ax"/><line x1="100" x2="100" y1="30" y2="290" class="ax"/>${ticks}
      <text x="430" y="336" class="axl">Advertising (₹ lakh)</text><text x="34" y="160" class="axl" transform="rotate(-90 34 160)">Sales (₹ lakh)</text>
      <g class="pts">${pts.map(p => `<circle r="6" cx="${px(p[0])}" cy="${py(p[1])}"/>`).join('')}</g>
      <line class="fitl" x1="${px(0)}" y1="${py(a)}" x2="${px(12)}" y2="${py(a + b * 12)}"/>
      <text x="440" y="56" class="eq">Ŷ = ${a} + ${b}X</text>
      <g class="ph int"><circle r="10" cx="${px(0)}" cy="${py(a)}"/><text x="${px(0) + 18}" y="${py(a) + 30}" class="pl">a = ${a} at X = 0</text></g>
      <g class="ph slope"><path d="M${px(5)} ${py(a + b * 5)} H${px(6)} V${py(a + b * 6)}"/><text x="${px(5.5)}" y="${py(a + b * 5) + 22}" class="pl">+1</text><text x="${px(6) + 10}" y="${py(a + b * 5.5) + 5}" class="pl" text-anchor="start">+${b}</text></g>
      <g class="ph pred"><path d="M${px(s.x || 10)} 290 V${py(a + b * (s.x || 10))} H100"/><circle r="9" cx="${px(s.x || 10)}" cy="${py(a + b * (s.x || 10))}"/><text x="${px(s.x || 10) - 12}" y="${py(a + b * (s.x || 10)) - 16}" class="pl" text-anchor="end">${a} + ${b} × ${s.x || 10} = ${a + b * (s.x || 10)}</text></g></svg>`;
    const ph = s.phase; $$('.ph', el).forEach(g => g.style.opacity = g.classList.contains(ph) ? 1 : 0);
    if (!tl) return;
    tl.from($$('.pts circle', el), { opacity: 0, scale: 0, transformOrigin: 'center', stagger: .04, duration: .3 }, .1);
    const fl = $('.fitl', el); const L = 700; tl.fromTo(fl, { strokeDasharray: L, strokeDashoffset: ph === 'eq' ? L : 0 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, .5);
    tl.from($('.eq', el), { opacity: 0, y: 10, duration: .6 }, ph === 'eq' ? dur * .25 : .2);
    const g = $('.ph.' + ph, el); if (g) { tl.from(g, { opacity: 0, duration: .6 }, dur * .3); const p = $('path', g); if (p) { const L2 = p.getTotalLength(); tl.fromTo(p, { strokeDasharray: L2, strokeDashoffset: L2 }, { strokeDashoffset: 0, duration: 1.2 }, dur * .3); } }
  };

  /* ---------- regression output (three blocks) ---------- */
  SC.regout = function (el, s, tl, dur) {
    el.innerHTML = `<div class="an-fit"><div class="rgo">
      <div class="blk b1"><b>Regression Statistics</b><table><tr><td>Multiple R</td><td>0.866</td></tr><tr><td>R Square</td><td>0.750</td></tr><tr><td>Adjusted R Square</td><td>0.741</td></tr><tr><td>Standard Error</td><td>5.92</td></tr><tr><td>Observations</td><td>30</td></tr></table></div>
      <div class="blk b2"><b>ANOVA</b><table><tr><th></th><th>df</th><th>SS</th><th>MS</th><th>F</th><th>Significance F</th></tr><tr><td>Regression</td><td>1</td><td>2940</td><td>2940</td><td>84.0</td><td>6.1E-10</td></tr><tr><td>Residual</td><td>28</td><td>980</td><td>35</td><td></td><td></td></tr><tr><td>Total</td><td>29</td><td>3920</td><td></td><td></td><td></td></tr></table></div>
      <div class="blk b3"><table><tr><th></th><th>Coefficients</th><th>Standard Error</th><th>t Stat</th><th>P-value</th></tr><tr><td>Intercept</td><td>15.00</td><td>4.20</td><td>3.57</td><td>0.0013</td></tr><tr><td>Advertising</td><td>3.50</td><td>0.38</td><td>9.17</td><td>6.1E-10</td></tr></table></div></div></div>`;
    fit(el);
    if (!tl) return;
    const bs = $$('.blk', el); tl.from(bs, { opacity: 0, y: 14, stagger: .2, duration: .5 }, .2);
    const t = [dur * .1, dur * .5, dur * .7]; bs.forEach((b, i) => at(tl, t[i], () => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); }));
  };

  /* ---------- R Square meter ---------- */
  SC.meter = function (el, s, tl, dur) {
    const v = s.val;
    el.innerHTML = `<div class="an-fit"><div class="mtr"><div class="mt-n"><span class="mt-v">0</span>%</div><div class="mt-l">${esc(s.label)} = ${v}</div><div class="mt-bar"><i class="mt-e"></i></div><div class="mt-k"><span><b class="ke"></b>Explained by the model</span><span><b class="ku"></b>Everything else</span></div></div></div>`;
    fit(el);
    const e = $('.mt-e', el), n = $('.mt-v', el);
    if (!tl) { e.style.transform = `scaleX(${v})`; n.textContent = Math.round(v * 100); return; }
    tl.fromTo(e, { scaleX: 0 }, { scaleX: v, duration: 2, ease: 'power2.out' }, dur * .15);
    count(tl, n, 0, v * 100, dur * .15, 2, 0);
  };

  /* ---------- p-values against 0.05 ---------- */
  SC.pvals = function (el, s, tl, dur) {
    const mx = .1; const px = p => 230 + Math.min(p, mx) / mx * 520;
    el.innerHTML = svg('0 0 800 300') + `<line x1="${px(.05)}" x2="${px(.05)}" y1="30" y2="250" class="thr"/><text x="${px(.05)}" y="22" class="tk">0.05</text>
      ${s.rows.map((r, i) => { const y = 70 + i * 70; const sig = r[2] < .05; return `<g class="pv ${sig ? 'sig' : 'ns'}"><text x="20" y="${y + 6}" class="rl2">${esc(r[0])} <tspan class="cf">(${r[1]})</tspan></text><rect x="230" y="${y - 16}" width="${px(r[2]) - 230}" height="32" rx="4"/><text x="${px(r[2]) + 12}" y="${y + 6}" class="pvt">p = ${r[2].toFixed(3)} · ${sig ? 'significant' : 'not significant at 5%'}</text></g>`; }).join('')}
      <line x1="230" x2="760" y1="270" y2="270" class="ax"/><text x="230" y="292" class="tk">0</text><text x="${px(.1)}" y="292" class="tk">0.10</text></svg>`;
    if (!tl) return;
    const gs = $$('.pv', el); tl.from($('.thr', el), { opacity: 0, duration: .5 }, .3);
    gs.forEach((g, i) => { const t = dur * (.2 + i * .22); tl.from($('rect', g), { scaleX: 0, transformOrigin: 'left center', duration: .9, ease: E }, t); tl.from($$('text', g), { opacity: 0, duration: .4 }, t + .2); });
  };

  /* ---------- PivotTable build ---------- */
  function pivotCalc(data, filt) { const R = ['East', 'North', 'South'], C = ['Notebook', 'Pen']; const m = {}; R.forEach(r => C.forEach(c => { m[r + '|' + c] = 0; })); data.forEach(d => { if (!filt || filt === d[1]) m[d[0] + '|' + d[1]] += d[2]; }); return { R, C: filt ? [filt] : C, m }; }
  function pivotHTML(data, filt) {
    const p = pivotCalc(data, filt); const rt = r => p.C.reduce((a, c) => a + p.m[r + '|' + c], 0); const ct = c => p.R.reduce((a, r) => a + p.m[r + '|' + c], 0);
    return `<table class="pvt"><thead><tr><th>Sum of Sales</th>${p.C.map(c => `<th>${c}</th>`).join('')}<th class="gt">Grand Total</th></tr></thead><tbody>${p.R.map(r => `<tr><th>${r}</th>${p.C.map(c => `<td data-k="${r}|${c}" data-v="${p.m[r + '|' + c]}">${p.m[r + '|' + c] ? fmt(p.m[r + '|' + c]) : ''}</td>`).join('')}<td class="gt rt" data-v="${rt(r)}">${fmt(rt(r))}</td></tr>`).join('')}</tbody><tfoot><tr><th>Grand Total</th>${p.C.map(c => `<td class="gt ct" data-v="${ct(c)}">${fmt(ct(c))}</td>`).join('')}<td class="gt corner" data-v="${p.C.reduce((a, c) => a + ct(c), 0)}">${fmt(p.C.reduce((a, c) => a + ct(c), 0))}</td></tr></tfoot></table>`;
  }
  SC.pivot = function (el, s, tl, dur) {
    const D = s.data;
    el.innerHTML = `<div class="an-fit"><div class="pvw"><table class="src"><thead><tr><th>Region</th><th>Product</th><th>Sales</th></tr></thead><tbody>${D.map((d, i) => `<tr data-i="${i}"><td>${d[0]}</td><td>${d[1]}</td><td>${fmt(d[2])}</td></tr>`).join('')}</tbody></table>
      <div class="pva"><div class="pvf"><span data-a="r">Rows: Region</span><span data-a="c">Columns: Product</span><span data-a="v">Values: Sum of Sales</span></div>${pivotHTML(D)}</div></div></div>`;
    fit(el);
    const tds = $$('.pvt tbody td:not(.gt)', el), gts = $$('.pvt .gt', el), chips = $$('.pvf span', el), rows = $$('.src tbody tr', el);
    if (s.phase === 'build') {
      gts.forEach(g => g.style.opacity = 0); tds.forEach(t => { t.dataset.f = t.textContent; t.textContent = ''; });
      if (!tl) { gts.forEach(g => g.style.opacity = 1); tds.forEach(t => t.textContent = t.dataset.f); chips.forEach(c => c.classList.add('on')); return; }
      chips.forEach((c, i) => at(tl, .4 + i * Math.min(1.6, dur * .1), () => c.classList.add('on')));
      const t0 = Math.min(dur * .35, 5.5), st = (dur * .9 - t0) / D.length;
      D.forEach((d, i) => { const t = t0 + i * st; at(tl, t, () => { rows.forEach(r => r.classList.remove('on')); rows[i].classList.add('on'); const td = $(`.pvt td[data-k="${d[0]}|${d[1]}"]`, el); td.textContent = fmt(d[2]); td.classList.add('flash'); setTimeout(() => td.classList.remove('flash'), 700); }); });
      at(tl, dur * .92, () => rows.forEach(r => r.classList.remove('on')));
    } else {
      if (!tl) return;
      gts.forEach(g => { g.dataset.f = g.textContent; g.textContent = ''; });
      chips.forEach(c => c.classList.add('on'));
      const groups = [$$('.rt', el), $$('.ct', el), $$('.corner', el)]; const t = [dur * .12, dur * .45, dur * .78];
      groups.forEach((gs, k) => gs.forEach((g, j) => { const o = { v: 0 }; at(tl, t[k], () => g.classList.add('hot')); tl.to(o, { v: +g.dataset.v, duration: 1.2, ease: 'power2.out', onUpdate: () => { g.textContent = fmt(o.v, 0); } }, t[k] + j * .25); }));
    }
  };

  /* ---------- column chart ---------- */
  function barsSVG(cats, series, opt) {
    opt = opt || {}; const mx = Math.max(...series.flatMap(s => s[1])) * 1.15; const W = 800, H = 300, x0 = 90, y0 = 260, ph = 220; const gw = (W - x0 - 30) / cats.length; const ns = series.length; const bw = Math.min(70, gw * .7 / ns);
    let h = svg('0 0 800 320') + `<line x1="${x0}" x2="${W - 20}" y1="${y0}" y2="${y0}" class="ax"/>`;
    cats.forEach((c, i) => { const cx = x0 + gw * (i + .5); h += `<text class="tk" x="${cx}" y="${y0 + 26}">${esc(c)}</text>`; series.forEach((s, k) => { const v = s[1][i]; const bh = v / mx * ph; const bx = cx - ns * bw / 2 + k * bw; h += `<g class="bar s${k}" data-c="${i}"><rect x="${bx + 2}" y="${y0 - bh}" width="${bw - 4}" height="${bh}" rx="3"/>${cats.length * ns <= 10 ? `<text class="bv" x="${bx + bw / 2}" y="${y0 - bh - 8}">${fmt(v)}</text>` : ''}</g>`; }); });
    if (ns > 1) h += series.map((s, k) => `<g class="lg s${k}"><rect x="${x0 + k * 140}" y="6" width="14" height="14" rx="2"/><text x="${x0 + 22 + k * 140}" y="18">${esc(s[0])}</text></g>`).join('');
    else h += `<text class="axl" x="30" y="150" transform="rotate(-90 30 150)">${esc(series[0][0])}</text>`;
    return h + '</svg>';
  }
  SC.bars = function (el, s, tl, dur) {
    el.innerHTML = barsSVG(s.cats, s.series);
    if (!tl) return;
    const bs = $$('.bar rect', el); tl.from(bs, { scaleY: 0, transformOrigin: '50% 100%', duration: .8, stagger: .12, ease: E }, .3);
    tl.from($$('.bv', el), { opacity: 0, duration: .4, stagger: .12 }, .9);
    if (s.series.length > 1) { const groups = s.cats.map((_, i) => $$(`.bar[data-c="${i}"]`, el)); const st = (dur * .6) / s.cats.length; groups.forEach((g, i) => at(tl, dur * .25 + i * st, () => { $$('.bar.on', el).forEach(b => b.classList.remove('on')); g.forEach(b => b.classList.add('on')); })); at(tl, dur * .9, () => $$('.bar.on', el).forEach(b => b.classList.remove('on'))); }
  };

  /* ---------- slicer filtering a pivot and its chart ---------- */
  SC.slicer = function (el, s, tl, dur) {
    const D = s.data;
    el.innerHTML = `<div class="an-fit"><div class="slw"><div class="slc"><div class="slh">Product<span>⊘</span></div><span class="sb on" data-p="Notebook">Notebook</span><span class="sb on" data-p="Pen">Pen</span></div><div class="slp"></div><div class="slch"></div></div></div>`;
    const P = $('.slp', el), CH = $('.slch', el), bs = $$('.sb', el);
    const draw = f => { P.innerHTML = pivotHTML(D, f); const p = pivotCalc(D, f); const tot = p.R.map(r => p.C.reduce((a, c) => a + p.m[r + '|' + c], 0)); CH.innerHTML = barsSVG(p.R, [['Sum of Sales', tot]]); bs.forEach(b => b.classList.toggle('on', !f || b.dataset.p === f)); if (G && !RM) { G.from($$('.bar rect', CH), { scaleY: 0, transformOrigin: '50% 100%', duration: .6, stagger: .08, ease: E }); G.from($$('.pvt td', P), { opacity: 0, duration: .3, stagger: .02 }); } fit(el); };
    draw(null);
    if (!tl) return;
    at(tl, dur * .3, () => { bs[0].classList.add('press'); draw('Notebook'); });
    at(tl, dur * .62, () => { bs[1].classList.add('press'); draw('Pen'); });
    at(tl, dur * .85, () => draw(null));
  };

  /* ---------- filled map (tile sketch) ---------- */
  SC.map = function (el, s, tl, dur) {
    const S = [['PB', 'Punjab', 45, 2, 0], ['RJ', 'Rajasthan', 60, 1.5, 1], ['GJ', 'Gujarat', 90, 1, 2], ['MH', 'Maharashtra', 120, 2, 3], ['KA', 'Karnataka', 75, 1.5, 4]];
    const lo = 45, hi = 120; const col = v => { const t = (v - lo) / (hi - lo); const a = [244, 217, 160], b = [122, 46, 26]; return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`; };
    const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');
    el.innerHTML = svg('0 0 800 340') + S.map(t => { const cx = 200 + t[3] * 92, cy = 50 + t[4] * 62; return `<g class="tile" data-v="${t[2]}"><polygon points="${hex(cx, cy, 44)}" fill="${col(t[2])}"/><text x="${cx}" y="${cy - 2}" class="ab" fill="${t[2] > 80 ? '#F4D9A0' : '#2A160C'}">${t[0]}</text><text x="${cx}" y="${cy + 18}" class="vv" fill="${t[2] > 80 ? '#F4D9A0' : '#2A160C'}">${t[2]}</text></g>`; }).join('') +
      `<g class="lgd"><defs><linearGradient id="mg"><stop offset="0" stop-color="${col(lo)}"/><stop offset="1" stop-color="${col(hi)}"/></linearGradient></defs><rect x="520" y="250" width="220" height="14" rx="3" fill="url(#mg)"/><text x="520" y="285" class="tk" text-anchor="start">45</text><text x="740" y="285" class="tk" text-anchor="end">120</text><text x="630" y="240" class="tk">Sales (₹ lakh): darker = higher</text></g>
      <g class="names">${S.map(t => `<text x="540" y="${48 + t[4] * 34}" class="nm" text-anchor="start">${t[0]} ${esc(t[1])}</text>`).join('')}</g></svg>`;
    if (!tl) return;
    const tiles = $$('.tile', el); tl.from(tiles, { opacity: 0, scale: .6, transformOrigin: 'center', duration: .5, stagger: .15, ease: E }, .3);
    tl.from($('.lgd', el), { opacity: 0, duration: .5 }, dur * .35); tl.from($$('.nm', el), { opacity: 0, x: 10, stagger: .08, duration: .3 }, .8);
    at(tl, dur * .55, () => tiles.find(t => t.dataset.v === '120').classList.add('hot'));
    at(tl, dur * .72, () => { tiles.forEach(t => t.classList.remove('hot')); tiles.find(t => t.dataset.v === '45').classList.add('hot'); });
  };

  /* ---------- KPI tiles ---------- */
  SC.kpi = function (el, s, tl, dur) {
    el.innerHTML = `<div class="an-fit"><div class="kpis">${s.tiles.map(t => `<div class="kp"><small>${esc(t[0])}</small><b>${esc(t[1])}</b></div>`).join('')}</div></div>`;
    fit(el);
    if (!tl) return; const ks = $$('.kp', el); const st = (dur * .75) / ks.length;
    ks.forEach((k, i) => tl.from(k, { opacity: 0, y: 24, duration: .6, ease: E }, .3 + i * st));
  };

  /* ---------- dashboard assembly ---------- */
  SC.dash = function (el, s, tl, dur) {
    el.innerHTML = `<div class="an-fit"><div class="dsh"><div class="d-k">${['Revenue ₹400 L', 'Units 18,240', 'Avg price ₹2,193', 'Target 100%'].map(k => `<span>${k}</span>`).join('')}</div><div class="d-s"><b>Category</b><span class="on">All</span><span>Electronics</span><span>Clothing</span><span>Grocery</span></div><div class="d-c"><small>South beat target by 20%</small>${barsSVG(['N', 'S', 'E', 'W'], [['Actual', [80, 120, 90, 110]], ['Target', [100, 100, 100, 100]]])}</div><div class="d-m"><small>Revenue by state</small><div class="mt">${[3, 2, 4, 1, 2, 3].map(v => `<i class="l${v}"></i>`).join('')}</div></div></div></div>`;
    fit(el);
    if (!tl) return;
    tl.from($('.d-k', el), { y: -30, opacity: 0, duration: .7, ease: E }, dur * .1);
    tl.from($('.d-c', el), { y: 30, opacity: 0, duration: .7, ease: E }, dur * .25);
    tl.from($('.d-m', el), { x: 30, opacity: 0, duration: .7, ease: E }, dur * .38);
    tl.from($('.d-s', el), { x: -30, opacity: 0, duration: .7, ease: E }, dur * .5);
    tl.from($('.d-c small', el), { opacity: 0, duration: .6 }, dur * .7);
  };

  FC.SCENES = SC;
  FC.pivotHTML = pivotHTML; FC.pivotCalc = pivotCalc; FC.barsSVG = barsSVG; FC.anFit = fit;
})();
