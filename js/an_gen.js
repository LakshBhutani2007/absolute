/* Question generators and the drill runner.
   - Sessions 12-15: numeric (type the answer), concept MCQs, step ordering, cloze frames.
   - Formulas on paper: "what does this return?" and "write the formula" on small printed tables,
     graded by the formula engine (and re-checked on altered data so hard-coded answers fail). */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const ST = window.STATS;

  /* ---------- helpers ---------- */
  function rngOf(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuf = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const n2 = (v, d) => { const k = Math.pow(10, d === undefined ? 2 : d); return Math.round(v * k) / k; };
  const IN = v => typeof v === 'number' ? v.toLocaleString('en-IN', { maximumFractionDigits: 3 }) : String(v);
  const mean = a => a.reduce((p, c) => p + c, 0) / a.length;
  const median = a => { const b = a.slice().sort((p, q) => p - q); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const tbl = (h, rows, opt) => `<div class="ptab"><table>${opt && opt.letters ? `<thead><tr><th class="rn"></th>${h.map((_, i) => `<th class="cl">${XL.numToCol(i)}</th>`).join('')}</tr></thead>` : ''}<tbody>${opt && opt.letters ? `<tr><td class="rn">1</td>${h.map(x => `<td class="hd">${esc(x)}</td>`).join('')}</tr>` : `<tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr>`}${rows.map((r, i) => `<tr>${opt && opt.letters ? `<td class="rn">${i + 2}</td>` : ''}${r.map(c => `<td class="${typeof c === 'number' ? 'n' : ''}">${esc(typeof c === 'number' ? IN(c) : c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const mcq = (tpl, mod, q, opts, a, why, extra) => Object.assign({ tpl, mod, t: 'mcq', q, opts, a, why }, extra || {});
  const num = (tpl, mod, q, a, why, extra) => Object.assign({ tpl, mod, t: 'num', q, a, why, tol: 0.011 }, extra || {});
  function mcqShuffled(r, tpl, mod, q, right, wrongs, why, extra) { const o = shuf(r, [right].concat(wrongs)); return mcq(tpl, mod, q, o, o.indexOf(right), why, extra); }

  const STR = r => { const a = Math.abs(r); return a >= .7 ? 'strong' : a >= .4 ? 'moderate' : a >= .1 ? 'weak' : 'negligible'; };
  const VARS = [['advertising spend', 'sales'], ['training hours', 'productivity'], ['price', 'units sold'], ['delivery delay', 'customer rating'], ['footfall', 'revenue'], ['temperature', 'cold-drink sales'], ['study hours', 'exam score'], ['machine age', 'output per hour'], ['discount %', 'order volume'], ['absenteeism', 'productivity']];

  /* ================= Sessions 12-15 generators ================= */
  const GEN = {
    'd-centre': r => { const n = pick(r, [5, 6, 7]); const v = Array.from({ length: n }, () => ri(r, 8, 40)); if (r() < .6) v[ri(r, 0, n - 1)] = ri(r, 60, 95); const which = pick(r, ['mean', 'median', 'range']); const s = v.slice().sort((p, q) => p - q);
      const a = which === 'mean' ? n2(mean(v)) : which === 'median' ? median(v) : Math.max(...v) - Math.min(...v);
      const w = which === 'mean' ? `Sum ${v.reduce((p, c) => p + c, 0)} ÷ ${n} = ${IN(n2(mean(v)))}` : which === 'median' ? `Sorted: ${s.join(', ')}. ${n % 2 ? 'Middle value' : 'Average of the two middle values'} = ${IN(a)}` : `${Math.max(...v)} − ${Math.min(...v)} = ${a}`;
      return num('d-centre', 'desc', `Daily sales (₹ thousand): <b>${v.join(', ')}</b>. Find the <b>${which}</b>.`, a, w); },
    'd-mode': r => { const base = Array.from({ length: 6 }, () => ri(r, 2, 9)); const m = ri(r, 2, 9); base.push(m, m, m); const v = shuf(r, base); const cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const top = Object.entries(cnt).sort((p, q) => q[1] - p[1]); if (top[1] && top[1][1] === top[0][1]) return GEN['d-mode'](r);
      return num('d-mode', 'desc', `Customer ratings: <b>${v.join(', ')}</b>. Find the <b>mode</b>.`, +top[0][0], `${top[0][0]} appears ${top[0][1]} times, more than any other value.`); },
    'd-sd': r => { const m = ri(r, 10, 40), dvs = pick(r, [[-4, -2, 0, 2, 4], [-3, -1, 0, 1, 3], [-6, -2, 0, 3, 5], [-5, -1, 1, 2, 3], [-2, -2, 0, 1, 3]]); const v = shuf(r, dvs.map(d => m + d)); const ss = dvs.reduce((p, d) => p + d * d, 0); const ask = pick(r, ['variance', 'sd', 'psd']);
      const a = ask === 'variance' ? n2(ss / 4) : ask === 'sd' ? n2(Math.sqrt(ss / 4), 3) : n2(Math.sqrt(ss / 5), 3);
      const lab = ask === 'variance' ? 'sample variance' : ask === 'sd' ? 'sample standard deviation (3 decimals)' : 'population standard deviation (3 decimals)';
      return num('d-sd', 'desc', `Monthly sales of five stores (₹ lakh): <b>${v.join(', ')}</b>. Find the <b>${lab}</b>.`, a, `Mean = ${m}. Deviations: ${v.map(x => x - m).join(', ')}. Squares sum to ${ss}. ${ask === 'psd' ? `Population variance = ${ss} ÷ 5 = ${n2(ss / 5)}; SD = √${n2(ss / 5)} = ${a}.` : `Sample variance = ${ss} ÷ 4 = ${n2(ss / 4)}${ask === 'sd' ? `; SD = √${n2(ss / 4)} = ${a}` : ''}.`}`, { tol: ask === 'variance' ? .011 : .006 }); },
    'd-se': r => { const n = pick(r, [16, 25, 36, 49, 64, 81, 100, 144, 400]); const sd = ri(r, 2, 30) * pick(r, [1, 10, 20]); const a = n2(sd / Math.sqrt(n));
      return num('d-se', 'desc', `A sample of <b>${n}</b> customers has a standard deviation of <b>₹${IN(sd)}</b>. Find the <b>standard error</b> of the mean.`, a, `SE = s ÷ √n = ${IN(sd)} ÷ ${Math.sqrt(n)} = ${IN(a)}.`); },
    'd-n': r => { const k = pick(r, [4, 5, 6, 8, 10]); const se = ri(r, 2, 9); const sd = se * k;
      return num('d-n', 'desc', `The ToolPak reports Standard Deviation <b>${sd}</b> and Standard Error <b>${se}</b>. How many observations are there?`, k * k, `SE = s ÷ √n, so √n = ${sd} ÷ ${se} = ${k} and n = ${k * k}.`); },
    'd-cv': r => { const m = pick(r, [50, 80, 100, 120, 200]); const a = ri(r, 4, 20), b = a + ri(r, 5, 25); const ask = r() < .5;
      if (ask) return num('d-cv', 'desc', `Store B has mean daily sales ₹${m}k and standard deviation ₹${b}k. Find its <b>coefficient of variation</b> (%).`, n2(b / m * 100), `CV = SD ÷ mean × 100 = ${b} ÷ ${m} × 100 = ${n2(b / m * 100)}%.`);
      return mcqShuffled(r, 'd-cv', 'desc', `Two stores both average ₹${m}k a day. Store A has SD ₹${a}k, Store B has SD ₹${b}k. Which is more consistent?`, `Store A, lower SD`, [`Store B, higher SD`, 'Equal, since the means match', 'Cannot tell without the median'], 'Same mean: the smaller standard deviation means less day-to-day variation.'); },
    'd-shape': r => { const t = ri(r, 0, 3);
      if (t === 0) { const md = ri(r, 30, 60), mn = md + ri(r, 8, 30); return mcqShuffled(r, 'd-shape', 'desc', `Mean ${mn}, median ${md}. The distribution is most likely:`, 'Positively (right) skewed', ['Negatively (left) skewed', 'Symmetric', 'Bimodal'], 'Mean above median: large values pull the mean up, so the long tail is on the right.'); }
      if (t === 1) { const md = ri(r, 60, 90), mn = md - ri(r, 5, 20); return mcqShuffled(r, 'd-shape', 'desc', `Mean ${mn}, median ${md}. The long tail is on the:`, 'Left (negative skew)', ['Right (positive skew)', 'Both sides equally', 'Neither side'], 'Mean below median: a few low values drag the mean down.'); }
      if (t === 2) { const k = n2(-(r() * 1.6 + .6), 1); return mcqShuffled(r, 'd-shape', 'desc', `Skewness = ${k}. Which statement fits?`, 'Most values are high; a few very low values form a left tail', ['Most values are low; a few very high values form a right tail', 'The data is perfectly symmetric', 'The data has no outliers'], 'Negative skewness: long left tail, mean below median.'); }
      const k = n2(r() * 2.5 + .6, 1); return mcqShuffled(r, 'd-shape', 'desc', `Excess kurtosis = +${k}. Compared with a normal curve the data has:`, 'Heavier tails: more extreme values', ['Lighter tails: fewer extremes', 'A left skew', 'A smaller mean'], 'Excel reports excess kurtosis, so normal = 0; positive means heavier tails.'); },
    'c-read': r => { const v = pick(r, VARS); let x = n2((r() * 1.9 - .95), 2); if (Math.abs(x) < .03) x = .05; const s = STR(x); const dir = x > 0 ? 'positive' : 'negative';
      const right = s === 'negligible' ? 'Negligible: practically no linear relationship' : `${s[0].toUpperCase() + s.slice(1)} ${dir}`;
      const pool = ['Strong positive', 'Strong negative', 'Moderate positive', 'Moderate negative', 'Weak positive', 'Weak negative', 'Negligible: practically no linear relationship'].filter(o => o !== right);
      return mcqShuffled(r, 'c-read', 'corr', `The correlation between ${v[0]} and ${v[1]} is <b>r = ${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}</b>. Describe it.`, right, shuf(r, pool).slice(0, 3), `Size ${Math.abs(x).toFixed(2)} → ${s} (0.7+ strong, 0.4–0.7 moderate, 0.1–0.4 weak). Sign → ${dir}.`); },
    'c-r2': r => { const x = n2(r() * .5 + .45, 2) * (r() < .3 ? -1 : 1); const a = n2(x * x * 100, 1);
      return num('c-r2', 'corr', `r = ${x > 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}. What percentage of the variation do the two variables share (r² as %)?`, a, `r² = ${Math.abs(x).toFixed(2)}² = ${n2(x * x, 4)} → ${a}%.`, { tol: .051 }); },
    'c-strong': r => { const names = shuf(r, ['Training hours', 'Absenteeism', 'Experience', 'Age', 'Overtime', 'Commute time']).slice(0, 4); const vals = names.map(() => n2((r() * 1.8 - .9), 2)); const ab = vals.map(Math.abs); const top = ab.indexOf(Math.max(...ab)); const low = ab.indexOf(Math.min(...ab)); const ask = r() < .6;
      const t = tbl(['Variable', 'Correlation with productivity'], names.map((n, i) => [n, (vals[i] > 0 ? '+' : '−') + Math.abs(vals[i]).toFixed(2)]));
      if (ab.filter(v => v === ab[top]).length > 1 || ab.filter(v => v === ab[low]).length > 1) return GEN['c-strong'](r);
      return mcq('c-strong', 'corr', `${ask ? 'Which variable has the <b>strongest</b>' : 'Which has the <b>weakest</b>'} relationship with productivity?`, names, ask ? top : low, 'Compare absolute values; the sign only gives direction.', { tbl: t }); },
    'c-matrix': r => { const V = ['Sales', pick(r, ['Advertising', 'Footfall']), pick(r, ['Price', 'Discount']), pick(r, ['Staff', 'Competitor price'])]; const M = V.map(() => V.map(() => 0)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) M[i][j] = i === j ? 1 : j < i ? M[j][i] : n2(r() * 1.8 - .9, 2);
      const row = M[0].slice(1).map(Math.abs); const k = row.indexOf(Math.max(...row)) + 1; if (row.filter(x => x === row[k - 1]).length > 1) return GEN['c-matrix'](r);
      const f = v => v === 1 ? '1.00' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
      const t = tbl(['Variable'].concat(V), V.map((v, i) => [v].concat(V.map((_, j) => j > i ? '' : f(M[i][j])))));
      return mcq('c-matrix', 'corr', 'From this ToolPak correlation output, which variable is most strongly correlated with <b>Sales</b>?', V.slice(1), k - 1, `Look down the Sales column (ignoring the 1.00): largest absolute value is ${V[k]} (${f(M[k][0])}).`, { tbl: t }); },
    'c-perfect': r => { const a = ri(r, 20, 80), b = pick(r, [2, 3, 4, 5, -2, -3]); const xs = [10, 15, 20, 25, 30]; const ys = xs.map(x => a + b * x);
      return mcqShuffled(r, 'c-perfect', 'corr', 'What correlation would Excel report for this data?', b > 0 ? '+1' : '−1', b > 0 ? ['−1', '0', `+${Math.abs(b) / 10}`] : ['+1', '0', `−${Math.abs(b) / 10}`], `Y changes by exactly ${Math.abs(b * 5)} for every 5 units of X: all points lie on one straight line, so r = ${b > 0 ? '+1' : '−1'}.`, { tbl: tbl(['X', 'Y'], xs.map((x, i) => [x, ys[i]])) }); },
    'r-pred': r => { const a = ri(r, 5, 60), b = n2(ri(r, 5, 60) / 10, 1), x = ri(r, 2, 20);
      return num('r-pred', 'reg', `Estimated Sales = ${a} + ${b} × Advertising (both ₹ lakh). Predict Sales when Advertising = ₹${x} lakh.`, n2(a + b * x), `${a} + ${b} × ${x} = ${a} + ${n2(b * x)} = ${n2(a + b * x)}.`); },
    'r-units': r => { const a = ri(r, 2, 9) * 100, b = ri(r, 4, 20) * 10, u = ri(r, 2, 9) * 100;
      return num('r-units', 'reg', `Consumption (kWh) = ${a} + ${b} × Production, where Production is in <b>hundreds of units</b>. Predict consumption at <b>${u} units</b>.`, a + b * u / 100, `${u} units = ${u / 100} hundreds. ${a} + ${b} × ${u / 100} = ${a + b * u / 100} kWh.`); },
    'r-multi': r => { const a = ri(r, 5, 20), b1 = n2(ri(r, 10, 40) / 10, 1), b2 = pick(r, [.01, .02, .05]), x1 = ri(r, 3, 12), x2 = ri(r, 4, 20) * 100; const y = n2(a + b1 * x1 + b2 * x2);
      return num('r-multi', 'reg', `Estimated Sales = ${a} + ${b1} × Advertising + ${b2} × Footfall (Sales, Advertising in ₹ lakh). Predict Sales for Advertising = ${x1} and Footfall = ${x2.toLocaleString('en-IN')}.`, y, `${a} + ${b1} × ${x1} + ${b2} × ${x2} = ${a} + ${n2(b1 * x1)} + ${n2(b2 * x2)} = ${y}.`); },
    'r-mr': r => { const m = n2(r() * .35 + .6, 2); return num('r-mr', 'reg', `A simple regression reports Multiple R = ${m}. What is R Square? (2 decimals)`, n2(m * m), `R² = ${m}² = ${n2(m * m, 4)}.`, { tol: .006 }); },
    'r-r2': r => { const v = n2(r() * .6 + .35, 2); return mcqShuffled(r, 'r-r2', 'reg', `R Square = ${v}. Which interpretation is correct?`, `${Math.round(v * 100)}% of the variation in Y is explained by the model`, [`The correlation is ${v}`, `Predictions are ${Math.round(v * 100)}% accurate`, `The slope is ${v}`], 'R² is the share of variation in the dependent variable explained.'); },
    'r-sig': r => { const names = shuf(r, ['Advertising', 'Price', 'Footfall', 'Discount', 'Staff']).slice(0, 3); const ps = names.map(() => pick(r, [.001, .003, .012, .021, .038, .049, .062, .08, .14, .31])); const which = ri(r, 0, 2); const sig = ps[which] < .05;
      return mcqShuffled(r, 'r-sig', 'reg', `Coefficient p-values: ${names.map((n, i) => `${n} ${ps[i]}`).join(', ')}. At the 5% level, ${names[which]} is:`, sig ? 'Significant' : 'Not significant', [sig ? 'Not significant' : 'Significant', 'Significant only if its coefficient is positive', 'Impossible to judge without R²'], `${ps[which]} ${sig ? '<' : '≥'} 0.05.`); },
    'r-slope': r => { const v = pick(r, VARS.slice(0, 5)); const b = n2(ri(r, -40, 60) / 10, 1) || 1.5; return mcqShuffled(r, 'r-slope', 'reg', `In a regression of ${v[1]} on ${v[0]}, the slope is ${b}. Which sentence is correct?`, `Each one-unit increase in ${v[0]} is associated with a change of ${b} in ${v[1]}`, [`Each one-unit increase in ${v[1]} changes ${v[0]} by ${b}`, `${v[1]} is ${b} when ${v[0]} is zero`, `${v[0]} explains ${Math.abs(b)}% of ${v[1]}`], 'Slope = change in Y per one-unit change in X. The second option is the intercept wording.'); },
    'r-adj': r => { const a1 = n2(r() * .2 + .5, 2), a2 = n2(a1 + r() * .15 + .03, 2), d1 = n2(a1 - .01, 2), d2 = n2(a2 - r() * .1 - .02, 2); const better = d2 > d1 ? 'B' : 'A';
      return mcqShuffled(r, 'r-adj', 'reg', `Model A: R² ${a1}, adjusted R² ${d1} (1 predictor). Model B: R² ${a2}, adjusted R² ${d2} (5 predictors). On fit, which is better?`, `Model ${better}, higher adjusted R²`, [`Model ${better === 'A' ? 'B' : 'A'}, higher ${better === 'A' ? 'R²' : 'adjusted R²'}`, 'Always the one with more predictors', 'They cannot be compared'], 'Compare models with different numbers of predictors on adjusted R².'); },
    'p-cell': r => { const R = ['North', 'South', 'East', 'West'].slice(0, ri(r, 3, 4)), P = shuf(r, ['Pen', 'Notebook', 'Folder', 'Marker']).slice(0, 2); const rows = []; const n = ri(r, 6, 9); for (let i = 0; i < n; i++) rows.push([pick(r, R), pick(r, P), ri(r, 2, 15) * 1000]);
      const ask = ri(r, 0, 4); const R0 = pick(r, rows)[0], P0 = pick(r, rows)[1]; let a, q, w;
      if (ask === 0) { a = rows.filter(x => x[0] === R0 && x[1] === P0).reduce((s, x) => s + x[2], 0); q = `the <b>${R0} × ${P0}</b> cell`; w = 'Add every row that is both ' + R0 + ' and ' + P0 + '.'; }
      else if (ask === 1) { a = rows.filter(x => x[0] === R0).reduce((s, x) => s + x[2], 0); q = `the Grand Total for <b>${R0}</b>`; w = 'Row total: all ' + R0 + ' rows.'; }
      else if (ask === 2) { a = rows.filter(x => x[1] === P0).reduce((s, x) => s + x[2], 0); q = `the Grand Total for <b>${P0}</b>`; w = 'Column total: all ' + P0 + ' rows.'; }
      else if (ask === 3) { a = rows.reduce((s, x) => s + x[2], 0); q = 'the overall Grand Total'; w = 'Every row added.'; }
      else { a = rows.filter(x => x[0] === R0).length; q = `the <b>Count of Sales</b> for ${R0}`; w = 'Count = how many ' + R0 + ' rows, not their value.'; }
      return num('p-cell', 'pivot', `A PivotTable has Region in Rows, Product in Columns and Sum of Sales in Values. What is ${q}?`, a, w, { tbl: tbl(['Region', 'Product', 'Sales'], rows), tol: .5 }); },
    'p-area': r => { const c = pick(r, [['show each region down the side', 'Rows'], ['show products across the top', 'Columns'], ['add up revenue', 'Values'], ['limit the whole table to 2025', 'Filters'], ['list states down the side', 'Rows'], ['show months across the top', 'Columns']]);
      return mcq('p-area', 'pivot', `To ${c[0]}, the field goes in:`, ['Rows', 'Columns', 'Values', 'Filters'], ['Rows', 'Columns', 'Values', 'Filters'].indexOf(c[1]), 'Rows: down the side. Columns: across the top. Values: numbers summarised. Filters: limit the whole table.'); },
    'h-chart': r => { const c = pick(r, [['compare total sales of five regions', 'Clustered column'], ['show monthly revenue over two years', 'Line'], ['show how advertising relates to sales', 'Scatter'], ['show sales by Indian state', 'Filled Map'], ['show each category’s share of one total (3 categories)', 'Pie'], ['compare actual and target for each region', 'Clustered column']]);
      return mcq('h-chart', 'charts', `Which chart best fits: ${c[0]}?`, ['Clustered column', 'Line', 'Scatter', 'Pie', 'Filled Map'], ['Clustered column', 'Line', 'Scatter', 'Pie', 'Filled Map'].indexOf(c[1]), 'Categories → column; time → line; two numbers → scatter; share → pie; place → filled map.'); },
    'h-slicer': r => { const P = ['Pen', 'Notebook']; const rows = ['North', 'South', 'East'].flatMap(g => P.map(p => [g, p, ri(r, 2, 15) * 1000])); const f = pick(r, P); const ask = pick(r, ['total', 'North']);
      const a = rows.filter(x => x[1] === f && (ask === 'total' || x[0] === 'North')).reduce((s, x) => s + x[2], 0);
      return num('h-slicer', 'charts', `On a Region × Product PivotTable, you click <b>${f}</b> on the Product slicer. What does the PivotTable show for ${ask === 'total' ? 'the Grand Total' : 'North'}?`, a, `Only ${f} rows remain: ${rows.filter(x => x[1] === f && (ask === 'total' || x[0] === 'North')).map(x => IN(x[2])).join(' + ')} = ${IN(a)}.`, { tbl: tbl(['Region', 'Product', 'Sales'], rows), tol: .5 }); },
    'h-share': r => { const S = ['Maharashtra', 'Gujarat', 'Karnataka', 'Rajasthan', 'Punjab']; const v = S.map(() => ri(r, 4, 14) * 10); const tot = v.reduce((a, b) => a + b, 0); const k = v.indexOf(Math.max(...v)); if (v.filter(x => x === v[k]).length > 1) return GEN['h-share'](r);
      return num('h-share', 'charts', `On a Filled Map of these sales (₹ lakh), the darkest state holds what share of the total? (%, 1 decimal)`, n2(v[k] / tot * 100, 1), `${S[k]} ${v[k]} ÷ total ${tot} × 100 = ${n2(v[k] / tot * 100, 1)}%.`, { tbl: tbl(['State', 'Sales'], S.map((s, i) => [s, v[i]])), tol: .06 }); },
    'b-ach': r => { const t = pick(r, [80, 100, 120, 150, 200]); const a = ri(r, Math.round(t * .6), Math.round(t * 1.3)); return num('b-ach', 'dash', `Actual sales ₹${a} lakh against a target of ₹${t} lakh. Target achievement (%)?`, n2(a / t * 100, 1), `${a} ÷ ${t} × 100 = ${n2(a / t * 100, 1)}%.`, { tol: .06 }); },
    'b-best': r => { const R = ['North', 'South', 'East', 'West']; const T = R.map(() => pick(r, [80, 100, 120])); const A = T.map(t => ri(r, Math.round(t * .6), Math.round(t * 1.3))); const pct = A.map((a, i) => a / T[i]); const ask = r() < .5; const k = ask ? pct.indexOf(Math.max(...pct)) : A.map((a, i) => a - T[i]).indexOf(Math.min(...A.map((a, i) => a - T[i])));
      if (pct.filter(p => p === pct[k]).length > 1) return GEN['b-best'](r);
      return mcq('b-best', 'dash', ask ? 'Which region has the highest target achievement?' : 'Which region has the largest shortfall (₹ below target)?', R, k, R.map((g, i) => `${g} ${Math.round(pct[i] * 100)}% (${A[i] - T[i] >= 0 ? '+' : ''}${A[i] - T[i]})`).join(', ') + '.', { tbl: tbl(['Region', 'Actual', 'Target'], R.map((g, i) => [g, A[i], T[i]])) }); },
    'b-growth': r => { const l = ri(r, 40, 120), t = l + ri(r, -15, 30); return num('b-growth', 'dash', `Revenue was ₹${l} lakh last month and ₹${t} lakh this month. Growth (%)? (1 decimal; negative if it fell)`, n2((t - l) / l * 100, 1), `(${t} − ${l}) ÷ ${l} × 100 = ${n2((t - l) / l * 100, 1)}%.`, { tol: .06 }); },
    'b-aov': r => { const o = ri(r, 120, 900), v = ri(r, 3, 60) * 10000; return num('b-aov', 'dash', `Revenue ₹${IN(v)} from ${o} orders. Average order value (₹, 2 decimals)?`, n2(v / o), `${IN(v)} ÷ ${o} = ${IN(n2(v / o))}.`, { tol: .011 }); }
  };
  const MODGEN = { desc: ['d-centre', 'd-mode', 'd-sd', 'd-se', 'd-n', 'd-cv', 'd-shape'], corr: ['c-read', 'c-r2', 'c-strong', 'c-matrix', 'c-perfect'], reg: ['r-pred', 'r-units', 'r-multi', 'r-mr', 'r-r2', 'r-sig', 'r-slope', 'r-adj'], pivot: ['p-cell', 'p-area'], charts: ['h-chart', 'h-slicer', 'h-share'], dash: ['b-ach', 'b-best', 'b-growth', 'b-aov'] };

  function statItems(mod, n, seed) {
    const r = rngOf(seed || (Date.now() & 0xffffff)); const out = [];
    const tpls = MODGEN[mod] || Object.values(MODGEN).flat();
    const bank = ST.MCQ.filter(m => !mod || m[0] === mod);
    const steps = ST.STEPS.filter(s => !mod || s.mod === mod);
    const frames = ST.FRAMES.filter(f => !mod || f.mod === mod);
    for (let i = 0; i < n; i++) {
      const k = r();
      if (k < .5) out.push(GEN[pick(r, tpls)](r));
      else if (k < .78 && bank.length) { const m = pick(r, bank); const o = shuf(r, m[2]); out.push(mcq('mcq:' + m[1].slice(0, 30), m[0], m[1], o, o.indexOf(m[2][m[3]]), m[4])); }
      else if (k < .9 && steps.length) { const s = pick(r, steps); out.push({ tpl: 'ord:' + s.id, mod: s.mod, t: 'order', q: `Put the steps in order: <b>${esc(s.h)}</b>`, a: s.s, why: s.s.map((x, j) => (j + 1) + '. ' + esc(x)).join('<br>') }); }
      else if (frames.length) out.push(clozeItem(r, pick(r, frames)));
    }
    return out;
  }
  function clozeItem(r, f) {
    const blanks = []; const txt = f.t.replace(/\[\[([^\]]+)\]\]/g, (m, w) => { blanks.push(w); return '\u0000'; });
    return { tpl: 'cloze:' + f.h, mod: f.mod, t: 'cloze', q: `Fill in the blanks: <b>${esc(f.h)}</b>`, parts: txt.split('\u0000'), a: blanks, why: esc(f.t.replace(/\[\[|\]\]/g, '')) };
  }

  /* ================= formulas on paper ================= */
  const REG = ['North', 'South', 'East', 'West'], PROD = ['Pen', 'Notebook', 'Folder', 'Marker', 'Stapler'];
  function salesTable(r, n) { const rows = []; for (let i = 0; i < n; i++) { const u = ri(r, 2, 30); const p = pick(r, [20, 45, 60, 85, 120]); rows.push([pick(r, REG), pick(r, PROD.slice(0, 3)), u, u * p]); } return { h: ['Region', 'Product', 'Units', 'Sales'], rows }; }
  function prodTable(r) { const ids = shuf(r, ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08']).slice(0, 6).sort(); return { h: ['Product ID', 'Name', 'Category', 'Price'], rows: ids.map(id => [id, pick(r, ['Desk', 'Chair', 'Lamp', 'Shelf', 'Table', 'Stool', 'Cabinet']), pick(r, ['Furniture', 'Lighting', 'Storage']), ri(r, 5, 60) * 100]) }; }
  function bookOf(t, extra) { const rows = [t.h].concat(t.rows.map(r => r.slice())); return new XL.Book(Object.assign({ Sheet1: rows }, extra || {})); }
  const evalF = (f, book) => { try { return XL.run(f, { book, sheet: 'Sheet1', row: 0, col: 30, rng: () => .5 }); } catch (e) { return XL.E['#VALUE!']; } };
  const showV = v => v instanceof XL.Mat ? v.flat().map(showV).join(', ') : XL.isErr(v) ? v.code : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'number' ? IN(n2(v, 4)) : String(v);
  const L = (i, n) => XL.numToCol(i) + '2:' + XL.numToCol(i) + (n + 1);

  const OUT = {
    sumif: r => { const t = salesTable(r, ri(r, 6, 8)); const g = pick(r, t.rows)[0]; return { t, f: `=SUMIF(${L(0, t.rows.length)},"${g}",${L(3, t.rows.length)})` }; },
    countif: r => { const t = salesTable(r, ri(r, 6, 8)); if (r() < .5) { const g = pick(r, t.rows)[1]; return { t, f: `=COUNTIF(${L(1, t.rows.length)},"${g}")` }; } const k = pick(r, [5, 10, 15, 20]); return { t, f: `=COUNTIF(${L(2, t.rows.length)},">${k}")` }; },
    averageif: r => { const t = salesTable(r, ri(r, 6, 8)); const g = pick(r, t.rows)[0]; return { t, f: `=AVERAGEIF(${L(0, t.rows.length)},"${g}",${L(2, t.rows.length)})` }; },
    sumifs: r => { const t = salesTable(r, ri(r, 7, 9)); const x = pick(r, t.rows); return { t, f: `=SUMIFS(${L(3, t.rows.length)},${L(0, t.rows.length)},"${x[0]}",${L(1, t.rows.length)},"${x[1]}")` }; },
    countifs: r => { const t = salesTable(r, ri(r, 7, 9)); const x = pick(r, t.rows); const k = pick(r, [5, 10, 15]); return { t, f: `=COUNTIFS(${L(0, t.rows.length)},"${x[0]}",${L(2, t.rows.length)},">=${k}")` }; },
    averageifs: r => { const t = salesTable(r, ri(r, 7, 9)); const x = pick(r, t.rows); return { t, f: `=AVERAGEIFS(${L(3, t.rows.length)},${L(0, t.rows.length)},"${x[0]}",${L(1, t.rows.length)},"${x[1]}")` }; },
    vlookup: r => { const t = prodTable(r); const x = pick(r, t.rows); const c = ri(r, 2, 4); return { t, f: `=VLOOKUP("${x[0]}",A2:D7,${c},FALSE)` }; },
    vlookupna: r => { const t = prodTable(r); const ids = t.rows.map(x => x[0]); const miss = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09'].find(i => !ids.includes(i)); return { t, f: `=VLOOKUP("${miss}",A2:D7,4,FALSE)` }; },
    xlookup: r => { const t = prodTable(r); const x = pick(r, t.rows); return r() < .5 ? { t, f: `=XLOOKUP("${x[0]}",A2:A7,D2:D7)` } : { t, f: `=XLOOKUP("P99",A2:A7,B2:B7,"Not found")` }; },
    match: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, f: `=MATCH("${x[0]}",A2:A7,0)` }; },
    index: r => { const t = prodTable(r); return { t, f: `=INDEX(A2:D7,${ri(r, 1, 6)},${ri(r, 1, 4)})` }; },
    indexmatch: r => { const t = prodTable(r); const x = pick(r, t.rows); const col = pick(r, ['Name', 'Category', 'Price']); return { t, f: `=INDEX(A2:D7,MATCH("${x[0]}",A2:A7,0),MATCH("${col}",A1:D1,0))` }; },
    text: r => { const s = pick(r, ['NOR-2041', 'INV-WES-0457', 'EMP-1033', 'SOU-C014', 'P017-B05']), w = pick(r, ['  Delhi  ', ' Mumbai ', '  Riya  Sharma ', 'aarav VERMA']);
      const f = pick(r, [`=LEFT("${s}",3)`, `=RIGHT("${s}",4)`, `=LEN("${s}")`, `=LEN(TRIM("${w}"))`, `=UPPER("${w.trim()}")`, `=LOWER("${s}")`, `=LEFT("${s}",LEN("${s}")-4)`, `=CONCAT(LEFT("${s}",3),"-",RIGHT("${s}",2))`]); return { t: null, f }; },
    sequence: r => { const rr = ri(r, 2, 6), cc = ri(r, 1, 5), s0 = pick(r, [1, 10, 100, 1001]), st = pick(r, [1, 2, 5, 10]); const i = ri(r, 1, rr), j = ri(r, 1, cc); return { t: null, f: `=SEQUENCE(${rr},${cc},${s0},${st})`, cell: [i, j] }; },
    sumproduct: r => { const n = ri(r, 3, 5); const a = Array.from({ length: n }, () => ri(r, 1, 9)), b = Array.from({ length: n }, () => ri(r, 1, 12) * 5); return { t: { h: ['Qty', 'Price'], rows: a.map((x, i) => [x, b[i]]) }, f: `=SUMPRODUCT(A2:A${n + 1},B2:B${n + 1})` }; },
    percentrank: r => { const n = pick(r, [5, 6, 9, 11]); let acc = 40; const v = shuf(r, Array.from({ length: n }, () => (acc += ri(r, 2, 7)))); const k = ri(r, 2, n + 1); return { t: { h: ['Score'], rows: v.map(x => [x]) }, f: `=PERCENTRANK.INC(A2:A${n + 1},A${k})` }; },
    columns: r => { const a = ri(r, 0, 3), b = a + ri(r, 2, 8); return { t: null, f: `=COLUMNS(${XL.numToCol(a)}1:${XL.numToCol(b)}1)` }; },
    ifx: r => { const t = salesTable(r, 5); const k = ri(r, 0, 4); const th = pick(r, [500, 800, 1000, 1500]); return { t, f: `=IF(D${k + 2}>${th},"High","Normal")` }; },
    iferror: r => { const t = prodTable(r); return { t, f: `=IFERROR(VLOOKUP("P99",A2:D7,4,FALSE),"Missing")` }; },
    nested: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, f: `=VLOOKUP("${x[0]}",A2:D7,4,FALSE)*${ri(r, 2, 10)}` }; }
  };
  const OUTW = { sumif: 4, countif: 3, averageif: 2, sumifs: 3, countifs: 3, averageifs: 2, vlookup: 4, vlookupna: 1, xlookup: 3, match: 2, index: 2, indexmatch: 2, text: 4, sequence: 2, sumproduct: 2, percentrank: 2, columns: 1, ifx: 2, iferror: 1, nested: 2 };
  function outItem(r, key) {
    if (!key) { const tot = Object.values(OUTW).reduce((a, b) => a + b, 0); let k = r() * tot; key = Object.keys(OUTW).find(x => (k -= OUTW[x]) < 0); }
    const g = OUT[key](r); const book = g.t ? bookOf(g.t) : new XL.Book({ Sheet1: [[]] });
    let v = evalF(g.f, book); let ask = 'What does it return?';
    if (g.cell && v instanceof XL.Mat) { v = v.d[g.cell[0] - 1][g.cell[1] - 1]; ask = `It spills a block. What value is in <b>row ${g.cell[0]}, column ${g.cell[1]}</b> of the result?`; }
    if (v instanceof XL.Mat) return outItem(r, key);
    const isN = typeof v === 'number';
    let expl = ''; try { expl = XPLAIN.explain(g.f, book, 'Sheet1').text || ''; } catch (e) { }
    return { tpl: 'out:' + key, mod: 'paper', t: isN ? 'num' : 'text', q: `<code class="pf">${esc(g.f)}</code><span class="pask">${ask}</span>`, tbl: g.t ? tbl(g.t.h, g.t.rows, { letters: true }) : '', a: isN ? n2(v, 4) : (XL.isErr(v) ? v.code : showV(v)), tol: isN ? Math.max(.0006, Math.abs(v) * 1e-6) : 0, why: (expl ? esc(expl) + ' ' : '') + 'Answer: <b>' + esc(showV(v)) + '</b>.' + (key === 'percentrank' ? ' (Values below ÷ (n − 1), truncated to 3 decimals.)' : ''), steps: g.f, book };
  }

  /* write-the-formula tasks on a printed table; graded on the table and on an altered copy */
  const WRT = {
    sumif: r => { const t = salesTable(r, 7); const g = pick(r, t.rows)[0]; return { t, ask: `total <b>Sales</b> for the <b>${g}</b> region`, f: `=SUMIF(A2:A8,"${g}",D2:D8)`, need: ['SUMIF', 'SUMIFS'] }; },
    countif: r => { const t = salesTable(r, 7); const p = pick(r, t.rows)[1]; return { t, ask: `the number of <b>${p}</b> transactions`, f: `=COUNTIF(B2:B8,"${p}")`, need: ['COUNTIF', 'COUNTIFS'] }; },
    countgt: r => { const t = salesTable(r, 7); const k = pick(r, [10, 15, 20]); return { t, ask: `how many rows have <b>Units greater than ${k}</b>`, f: `=COUNTIF(C2:C8,">${k}")`, need: ['COUNTIF', 'COUNTIFS'] }; },
    averageif: r => { const t = salesTable(r, 7); const g = pick(r, t.rows)[0]; return { t, ask: `the average <b>Units</b> for <b>${g}</b>`, f: `=AVERAGEIF(A2:A8,"${g}",C2:C8)`, need: ['AVERAGEIF', 'AVERAGEIFS'] }; },
    sumifs: r => { const t = salesTable(r, 8); const x = pick(r, t.rows); return { t, ask: `total <b>Sales</b> where Region is <b>${x[0]}</b> and Product is <b>${x[1]}</b>`, f: `=SUMIFS(D2:D9,A2:A9,"${x[0]}",B2:B9,"${x[1]}")`, need: ['SUMIFS'] }; },
    countifs: r => { const t = salesTable(r, 8); const x = pick(r, t.rows); const k = pick(r, [5, 10, 15]); return { t, ask: `how many <b>${x[0]}</b> rows sold <b>more than ${k} units</b>`, f: `=COUNTIFS(A2:A9,"${x[0]}",C2:C9,">${k}")`, need: ['COUNTIFS'] }; },
    vlookup: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, ask: `the <b>Price</b> of <b>${x[0]}</b> using VLOOKUP`, f: `=VLOOKUP("${x[0]}",A2:D7,4,FALSE)`, need: ['VLOOKUP'] }; },
    xlookup: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, ask: `the <b>Name</b> of <b>${x[0]}</b> using XLOOKUP`, f: `=XLOOKUP("${x[0]}",A2:A7,B2:B7)`, need: ['XLOOKUP'] }; },
    match: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, ask: `the <b>position</b> of <b>${x[0]}</b> in the Product ID list`, f: `=MATCH("${x[0]}",A2:A7,0)`, need: ['MATCH'] }; },
    indexmatch: r => { const t = prodTable(r); const x = pick(r, t.rows); return { t, ask: `the <b>Category</b> of <b>${x[0]}</b> using INDEX and MATCH`, f: `=INDEX(C2:C7,MATCH("${x[0]}",A2:A7,0))`, need: ['INDEX', 'MATCH'] }; },
    sumproduct: r => { const t = salesTable(r, 6); t.h = ['Region', 'Product', 'Units', 'Price']; t.rows.forEach(x => { x[3] = pick(r, [20, 45, 60, 85]); }); return { t, ask: 'total revenue = Σ Units × Price, in one formula', f: '=SUMPRODUCT(C2:C7,D2:D7)', need: ['SUMPRODUCT'] }; },
    left: r => { const t = { h: ['Code'], rows: Array.from({ length: 5 }, () => [pick(r, ['NOR', 'SOU', 'EAS', 'WES']) + '-' + ri(r, 1000, 9999)]) }; return { t, ask: 'the first three letters of the code in <b>A2</b>', f: '=LEFT(A2,3)', need: ['LEFT'] }; },
    right: r => { const t = { h: ['Invoice'], rows: Array.from({ length: 5 }, () => ['INV-' + pick(r, ['NOR', 'SOU']) + '-' + String(ri(r, 1, 9999)).padStart(4, '0')]) }; return { t, ask: 'the last four characters of the invoice in <b>A3</b>', f: '=RIGHT(A3,4)', need: ['RIGHT'] }; },
    percentrank: r => { const n = 8; let acc = 50; const t = { h: ['Score'], rows: shuf(r, Array.from({ length: n }, () => (acc += ri(r, 2, 6)))).map(x => [x]) }; return { t, ask: 'the percentile rank of the score in <b>A4</b> within the list', f: '=PERCENTRANK.INC(A2:A9,A4)', need: ['PERCENTRANK.INC', 'PERCENTRANK'] }; }
  };
  function alter(t, r) { const c = JSON.parse(JSON.stringify(t)); c.rows.forEach(x => x.forEach((v, j) => { if (typeof v === 'number') x[j] = v + ri(r, 1, 9) * (j === 3 ? 7 : 1); })); return c; }
  function writeItem(r, key) {
    key = key || pick(r, Object.keys(WRT)); const g = WRT[key](r); const book = bookOf(g.t); const alt = alter(g.t, rngOf(99)); const book2 = bookOf(alt);
    const want = evalF(g.f, book), want2 = evalF(g.f, book2);
    return { tpl: 'wrt:' + key, mod: 'paper', t: 'formula', q: `Write one formula for ${g.ask}.`, tbl: tbl(g.t.h, g.t.rows, { letters: true }), model: g.f, why: `Model answer: <code>${esc(g.f)}</code>`,
      grade(raw) {
        raw = String(raw || '').trim(); if (!raw) return { ok: false, msg: 'Write a formula first.' }; if (raw[0] !== '=') raw = '=' + raw;
        let ast; try { ast = XL.parse(raw); } catch (e) { return { ok: false, msg: 'Excel could not read that formula. Check brackets, commas and quotes.' }; }
        const used = XL.fnNames ? XL.fnNames(ast) : []; const up = raw.toUpperCase();
        const hasNeed = g.need.some(n => up.includes(n + '('));
        const v1 = evalF(raw, book), v2 = evalF(raw, book2);
        const same = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)) : showV(a).toLowerCase() === showV(b).toLowerCase();
        if (!same(v1, want)) return { ok: false, msg: `Your formula returns <b>${esc(showV(v1))}</b>; the answer is <b>${esc(showV(want))}</b>.` };
        if (!same(v2, want2)) return { ok: false, msg: 'Right number on this table, but it does not follow the data when the values change. Point at the cells instead of typing numbers.' };
        if (!hasNeed) return { ok: false, msg: `Correct result, but the question asks for ${g.need.join(' or ')}.`, partial: true };
        return { ok: true, msg: `Correct: <b>${esc(showV(v1))}</b>.` };
      } };
  }
  function paperItems(n, seed, kind) { const r = rngOf(seed || (Date.now() & 0xffffff)); return Array.from({ length: n }, () => (kind === 'out' ? outItem(r) : kind === 'write' ? writeItem(r) : r() < .55 ? outItem(r) : writeItem(r))); }

  /* syntax recall items (memorise) */
  function syntaxBank() {
    const out = [];
    FC.LS.forEach(l => { if (l.syntax && !l.combo) out.push({ fn: l.syntax.split('(')[0], sig: l.syntax, d: l.line, act: l.act, lesson: l.id }); });
    [['AVERAGE', 'AVERAGE(number1, [number2], …)', 'Mean'], ['MEDIAN', 'MEDIAN(number1, [number2], …)', 'Middle value'], ['STDEV.S', 'STDEV.S(number1, [number2], …)', 'Sample SD'], ['CORREL', 'CORREL(array1, array2)', 'Correlation r'], ['SLOPE', 'SLOPE(known_ys, known_xs)', 'Regression slope'], ['INTERCEPT', 'INTERCEPT(known_ys, known_xs)', 'Regression intercept'], ['RSQ', 'RSQ(known_ys, known_xs)', 'R Square'], ['FORECAST.LINEAR', 'FORECAST.LINEAR(x, known_ys, known_xs)', 'Predict Y at x'], ['IFERROR', 'IFERROR(value, value_if_error)', 'Fallback when a formula errors'], ['SUM', 'SUM(number1, [number2], …)', 'Add']].forEach(x => { if (!out.find(o => o.fn === x[0])) out.push({ fn: x[0], sig: x[1], d: x[2], act: 'S' }); });
    return out;
  }

  /* ================= the drill runner ================= */
  const S = () => FC.S;
  function track(it, ok) { const s = S(); s.tm = s.tm || {}; const k = it.tpl || 'x'; const m = s.tm[k] || (s.tm[k] = { n: 0, ok: 0 }); m.n++; if (ok) m.ok++; s.an = s.an || {}; s.an.done = (s.an.done || 0) + 1; if (!ok) { s.anmiss = s.anmiss || {}; s.anmiss[k] = { at: Date.now(), mod: it.mod }; } else if (s.anmiss && s.anmiss[k]) delete s.anmiss[k]; FC.save(); }
  const normT = s => String(s == null ? '' : s).trim().replace(/^"|"$/g, '').replace(/\s+/g, ' ').toLowerCase();
  const parseN = s => { s = String(s || '').replace(/[₹,%\s]/g, '').replace(/[−–]/g, '-'); if (!s || isNaN(+s)) return null; return +s; };

  function drill(el, items, opt) {
    opt = opt || {}; let i = 0, score = 0; const res = [];
    const t0 = Date.now(); let iv = 0;
    function head() { return `<div class="dr-top"><span class="dr-c">${i + 1} of ${items.length}</span><span class="pbar"><i style="width:${(i / items.length) * 100}%"></i></span>${opt.timer ? '<span class="dr-t mono" id="drt"></span>' : `<span class="dr-s">${score} correct</span>`}</div>`; }
    function render() {
      clearInterval(iv);
      if (i >= items.length) return finish();
      const it = items[i]; let body = '';
      if (it.t === 'mcq') body = `<div class="dr-opts">${it.opts.map((o, k) => `<button class="dr-o" data-k="${k}"><span>${String.fromCharCode(65 + k)}</span>${o}</button>`).join('')}</div>`;
      else if (it.t === 'num' || it.t === 'text') body = `<div class="dr-in"><input id="dri" autocomplete="off" spellcheck="false" inputmode="${it.t === 'num' ? 'decimal' : 'text'}" placeholder="${it.t === 'num' ? 'Type a number' : 'Type what Excel shows'}"><button class="btn gold" id="drc">Check</button></div>`;
      else if (it.t === 'formula') body = `<div class="dr-in"><input id="dri" class="mono" autocomplete="off" spellcheck="false" placeholder="=" ><button class="btn gold" id="drc">Check</button></div><p class="dr-note">Write it as you would on paper. The table above starts at A1.</p>`;
      else if (it.t === 'order') { const sh = shuf(rngOf(i * 77 + it.a.length), it.a.map((s, k) => k)); body = `<div class="dr-ord"><ol id="dro"></ol><div class="dr-pool">${sh.map(k => `<button class="dr-st" data-k="${k}">${esc(it.a[k])}</button>`).join('')}</div><div class="dr-row"><button class="btn ghost sm" id="dru">Undo</button><button class="btn gold" id="drc" disabled>Check order</button></div></div>`; }
      else if (it.t === 'cloze') body = `<p class="dr-cz">${it.parts.map((p, k) => esc(p) + (k < it.a.length ? `<input class="cz" data-k="${k}" size="${Math.max(4, it.a[k].length)}" autocomplete="off" spellcheck="false">` : '')).join('')}</p><button class="btn gold" id="drc">Check</button>`;
      el.innerHTML = `<div class="drill">${head()}<div class="dr-q">${it.tbl || ''}<div class="dr-qt">${it.q}</div></div>${body}<div class="dr-fb" id="drf" hidden></div><div class="dr-nav"><button class="btn gold" id="drn" hidden>${i + 1 < items.length ? 'Next' : 'See results'}</button></div></div>`;
      if (opt.timer) { const tk = () => { const s = Math.floor((Date.now() - t0) / 1000); const d = $('#drt', el); if (d) d.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }; tk(); iv = setInterval(tk, 1000); }
      const fb = $('#drf', el), nx = $('#drn', el);
      const done = (ok, msg) => { res.push({ it, ok }); if (ok) score++; track(it, ok); fb.hidden = false; fb.className = 'dr-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<b>${ok ? pick(Math.random, ['Correct.', 'Right.', 'Yes.']) : 'Not quite.'}</b> ${msg || ''}${it.why ? `<div class="dr-why">${it.why}</div>` : ''}`; nx.hidden = false; nx.focus({ preventScroll: true }); if (opt.onAnswer) opt.onAnswer(it, ok); };
      nx.onclick = () => { i++; render(); };
      if (it.t === 'mcq') $$('.dr-o', el).forEach(b => b.onclick = () => { const k = +b.dataset.k; $$('.dr-o', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('right'); }); if (k !== it.a) b.classList.add('wrong'); done(k === it.a); });
      if (it.t === 'num' || it.t === 'text' || it.t === 'formula') {
        const inp = $('#dri', el), c = $('#drc', el); setTimeout(() => inp.focus({ preventScroll: true }), 50);
        const go = () => {
          if (!inp.value.trim()) { inp.focus(); return; }
          let ok, msg = '';
          if (it.t === 'num') { const v = parseN(inp.value); ok = v !== null && Math.abs(v - it.a) <= Math.max(it.tol || 0, Math.abs(it.a) * 1e-9); msg = ok ? '' : `The answer is <b>${IN(it.a)}</b>.`; }
          else if (it.t === 'text') { ok = normT(inp.value) === normT(it.a); msg = ok ? '' : `Excel shows <b>${esc(String(it.a))}</b>.`; }
          else { const g = it.grade(inp.value); ok = g.ok; msg = g.msg + (ok ? '' : ''); }
          inp.disabled = true; c.disabled = true; done(ok, msg);
        };
        c.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      }
      if (it.t === 'order') {
        const ol = $('#dro', el), c = $('#drc', el); const seq = [];
        const upd = () => { ol.innerHTML = seq.map(k => `<li>${esc(it.a[k])}</li>`).join(''); $$('.dr-st', el).forEach(b => b.disabled = seq.includes(+b.dataset.k)); c.disabled = seq.length !== it.a.length; };
        $$('.dr-st', el).forEach(b => b.onclick = () => { seq.push(+b.dataset.k); upd(); if (G && !RM) G.from(ol.lastElementChild, { x: -12, opacity: 0, duration: .25 }); });
        $('#dru', el).onclick = () => { seq.pop(); upd(); };
        c.onclick = () => { const ok = seq.every((k, j) => k === j); $$('li', ol).forEach((li, j) => li.classList.add(seq[j] === j ? 'right' : 'wrong')); c.disabled = true; $('#dru', el).disabled = true; done(ok, ok ? '' : 'Correct order:'); };
      }
      if (it.t === 'cloze') {
        const ins = $$('.cz', el), c = $('#drc', el); setTimeout(() => ins[0] && ins[0].focus({ preventScroll: true }), 50);
        ins.forEach((x, k) => x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (ins[k + 1]) ins[k + 1].focus(); else c.click(); } });
        c.onclick = () => { let all = true; ins.forEach(x => { const want = it.a[+x.dataset.k]; const cl = t => normT(t).replace(/[^a-z0-9.√]/g, ''); const ok = cl(x.value) === cl(want); x.classList.add(ok ? 'right' : 'wrong'); if (!ok) { all = false; x.title = want; } x.disabled = true; }); c.disabled = true; done(all, all ? '' : 'Missing words: ' + it.a.map(esc).join(' · ')); };
      }
      if (G && !RM) G.from($('.drill', el), { opacity: 0, y: 14, duration: .35, ease: MO.EASE });
    }
    function finish() {
      clearInterval(iv); const wrong = res.filter(x => !x.ok).map(x => x.it); const secs = Math.round((Date.now() - t0) / 1000);
      FC.addXP(score * 4);
      el.innerHTML = `<div class="drill dr-end"><p class="dr-big">${score} of ${items.length}</p><p>${score === items.length ? 'Clean sheet.' : score >= items.length * .7 ? 'Solid. Fix the misses below and go again.' : 'Worth another round. Read each explanation, then retry the ones you missed.'}${opt.timer ? ` Time: ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}.` : ''}</p>
        ${wrong.length ? `<div class="dr-miss"><b>Missed</b>${wrong.map(w => `<div class="dr-mi">${w.tbl ? '' : ''}<div>${w.q}</div><div class="dr-why">${w.why || ''}</div></div>`).join('')}</div>` : ''}
        <div class="dr-row">${wrong.length ? '<button class="btn gold" id="drw">Retry the misses</button>' : ''}<button class="btn" id="dra">New set</button></div></div>`;
      const w = $('#drw', el); if (w) w.onclick = () => drill(el, wrong, opt);
      $('#dra', el).onclick = () => opt.again ? opt.again() : drill(el, items, opt);
      if (opt.onFinish) opt.onFinish(score, items.length);
    }
    render();
  }

  FC.drill = drill;
  FC.GEN = { statItems, paperItems, outItem, writeItem, rngOf, MODGEN, GEN, syntaxBank, clozeItem, tbl, IN };
})();
