/* Question runtime: layout, materialisation (spill + fill-down), grading */
var RT = (function () {
  'use strict';
  const { Mat, Ref, isErr } = XL;

  function sheetCols(book, sh) { const rows = book.sheets[sh] || []; let m = 0; rows.forEach(r => { m = Math.max(m, r.length); }); return m; }

  function layout(q, book) {
    if (q._lay) return q._lay;
    const sh = q.sheet; const L = sheetCols(book, sh);
    const lab = L + 1, valc = L + 2;
    let cur = q.inputs.length ? L + 4 : (L ? L + 1 : 0);
    const inputs = q.inputs.map((inp, i) => ({ label: inp.label, r: i + 1, lc: lab, vc: valc, abs: '$' + XL.numToCol(valc) + '$' + (i + 2), rel: XL.numToCol(valc) + (i + 2) }));
    const parts = q.parts.map(p => {
      const r = p.row !== undefined ? p.row : 1;
      const w = p.kind === 'block' ? p.w : 1;
      const h = p.kind === 'block' ? p.h : (p.kind === 'col' ? p.n : 1);
      const c = cur; cur += w;
      const a = XL.addr(r, c);
      const end = XL.addr(r + h - 1, c + w - 1);
      const abs = s => s.replace(/([A-Z]+)(\d+)/, '$$$1$$$2');
      const colsR = [];
      for (let j = 0; j < w; j++) colsR.push(XL.addr(r, c + j) + ':' + XL.addr(r + h - 1, c + j));
      return { id: p.id, r, c, w, h, anchor: a, range: h * w > 1 ? a + ':' + end : a, absRange: h * w > 1 ? abs(a) + ':' + abs(end) : abs(a), colsR };
    });
    q._lay = { sh, L, inputs, parts, lab, valc };
    return q._lay;
  }

  function fillPlaceholders(q, book, s, mode) {
    const lay = layout(q, book);
    return s.replace(/\{(\$?)([a-j])(?:\.(\d))?(:?)\}|\{([^{}]+)\}/g, (m, dollar, pid, colk, colon, label) => {
      if (label !== undefined) { const i = lay.inputs.find(x => x.label === label); if (!i) return m; return mode === 'text' ? i.rel : i.abs; }
      const p = lay.parts.find(x => x.id === pid); if (!p) return m;
      if (colk) return p.colsR[+colk - 1];
      if (colon) return dollar ? p.absRange : p.range;
      return p.anchor;
    });
  }
  // text placeholders [Label], [a], [a:]
  function fillText(q, book, s) {
    const lay = layout(q, book);
    return s.replace(/\[([a-j])(:?)\]|\[([^\[\]]+)\]/g, (m, pid, colon, label) => {
      if (label !== undefined) { const i = lay.inputs.find(x => x.label === label); return i ? '⟦' + i.rel + '⟧' : m; }
      const p = lay.parts.find(x => x.id === pid); if (!p) return m;
      return '⟦' + (colon ? p.range : p.anchor) + '⟧';
    });
  }
  function refFormula(q, book, k) { const p = q.parts[k]; if (!p._ref) p._ref = fillPlaceholders(q, book, p.ref); return p._ref; }

  /* materialise parts 0..upto-1 with given formulas; returns ctx base */
  function makeEnv(q, book, inputVals) {
    const lay = layout(q, book); const sh = lay.sh;
    const overlay = new Map(), spills = new Map();
    const put = (r, c, v) => overlay.set(sh + '!' + r + ',' + c, v);
    if (lay.inputs.length) { put(0, lay.lab, 'Inputs'); put(0, lay.valc, 'Value'); }
    lay.inputs.forEach((i, k) => { put(i.r, i.lc, i.label); put(i.r, i.vc, inputVals[k]); });
    lay.parts.forEach((p, k) => { if (p.r > 0) put(p.r - 1, p.c, '(' + p.id + ') ' + (q.parts[k].head || 'Answer')); });
    return { overlay, spills, sh };
  }
  function clone(env) { return { overlay: new Map(env.overlay), spills: new Map(env.spills), sh: env.sh }; }
  function extentFn(env) {
    return (sheet) => { let m = 0; for (const k of env.overlay.keys()) { if (k.startsWith(sheet + '!')) { const r = +k.slice(sheet.length + 1).split(',')[0]; if (r + 1 > m) m = r + 1; } } return m; };
  }
  function nonEmpty(book, env, sh, r, c) {
    const k = sh + '!' + r + ',' + c;
    if (env.overlay.has(k)) { const v = env.overlay.get(k); return v !== null && v !== undefined && v !== ''; }
    const v = book.raw(sh, r, c); return v !== null && v !== undefined && v !== '';
  }

  // evaluate one part's formula into env; returns {out, filled, ast, err, why}
  function place(q, book, env, k, formula, rng, reserved) {
    const lay = layout(q, book); const P = lay.parts[k], part = q.parts[k]; const sh = lay.sh;
    let ast;
    try { ast = XL.parse(formula); } catch (e) { return { syntax: e.message, pos: e.pos }; }
    const ctx = { book, sheet: sh, row: P.r, col: P.c, overlay: env.overlay, spills: env.spills, rng: rng || Math.random, extentRows: extentFn(env) };
    let v;
    try { v = XL.finalize(XL.evaluate(ast, ctx), ctx); } catch (e) { v = XL.E['#VALUE!']; }
    const why = ctx.why;
    const key = (r, c) => sh + '!' + r + ',' + c;
    if (v instanceof Mat) {
      // spill collision?
      let blocked = false;
      for (let i = 0; i < v.rows && !blocked; i++) for (let j = 0; j < v.cols; j++) {
        if (i === 0 && j === 0) continue;
        const r = P.r + i, c = P.c + j;
        if (nonEmpty(book, env, sh, r, c) || (reserved && reserved.has(r + ',' + c))) { blocked = true; break; }
      }
      if (blocked) { env.overlay.set(key(P.r, P.c), XL.E['#SPILL!']); return { out: XL.E['#SPILL!'], ast, why: 'SPILL' }; }
      for (let i = 0; i < v.rows; i++) for (let j = 0; j < v.cols; j++) env.overlay.set(key(P.r + i, P.c + j), v.d[i][j]);
      env.spills.set(key(P.r, P.c), { rows: v.rows, cols: v.cols });
      return { out: v, ast, why };
    }
    if (part.kind === 'col' && part.n > 1) {
      const d = [];
      for (let i = 0; i < part.n; i++) {
        let vi;
        if (i === 0) vi = v;
        else {
          const a2 = XL.shift(ast, i, 0);
          const c2 = Object.assign({}, ctx, { row: P.r + i });
          try { vi = XL.finalize(XL.evaluate(a2, c2), c2); } catch (e) { vi = XL.E['#VALUE!']; }
          if (vi instanceof Mat) vi = XL.E['#SPILL!'];
        }
        env.overlay.set(key(P.r + i, P.c), vi); d.push([vi]);
      }
      return { out: new Mat(d), ast, filled: true, why };
    }
    env.overlay.set(key(P.r, P.c), v);
    return { out: v, ast, why };
  }

  function buildPrior(q, book, inputVals, formulas, upto, rng) {
    const env = makeEnv(q, book, inputVals);
    const lay = layout(q, book);
    const reserved = new Set(lay.parts.map(p => p.r + ',' + p.c));
    for (let j = 0; j < upto; j++) {
      const f = formulas[j]; if (!f) continue;
      place(q, book, env, j, f, rng, reserved);
    }
    return { env, reserved };
  }

  /* ---------- comparison ---------- */
  function eqv(a, b) {
    if (a === null || a === undefined) a = 0; if (b === null || b === undefined) b = 0;
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));
    if (isErr(a) || isErr(b)) return isErr(a) && isErr(b) && a.code === b.code;
    if (typeof a === 'string' && typeof b === 'string') return a.trim().toLowerCase() === b.trim().toLowerCase() && (a.trim() === b.trim() || true);
    if (typeof a === 'string' && typeof b === 'number') return false;
    return a === b;
  }
  function shape(v) { return v instanceof Mat ? [v.rows, v.cols] : [1, 1]; }
  function cells(v) { return v instanceof Mat ? v.flat() : [v]; }
  function same(u, e) {
    const su = shape(u), se = shape(e);
    if (su[0] !== se[0] || su[1] !== se[1]) return false;
    const cu = cells(u), ce = cells(e);
    for (let i = 0; i < cu.length; i++) if (!eqv(cu[i], ce[i])) return false;
    return true;
  }
  function closeRounded(u, e) {
    if (typeof u !== 'number' || typeof e !== 'number') return false;
    for (const d of [2, 1, 0]) { const m = Math.pow(10, d); if (Math.abs(Math.round(e * m) / m - u) < 1e-9 && Math.abs(u - e) < 1) return d; }
    return false;
  }

  /* ---------- error explanations ---------- */
  function explainErr(code, ast, why) {
    const fns = ast ? XL.fnNames(ast) : new Set();
    switch (code) {
      case '#N/A':
        if (fns.has('VLOOKUP') || fns.has('XLOOKUP') || fns.has('MATCH'))
          return 'A lookup could not find its value. Check the lookup value is spelled exactly as in the table, that it has no stray spaces (TRIM), that you used an exact match (FALSE in VLOOKUP, 0 in MATCH), and that text is not being compared with a number.';
        if (fns.has('PERCENTRANK.INC') || fns.has('PERCENTRANK')) return 'PERCENTRANK.INC returns #N/A when the value is below the smallest or above the largest number in the list.';
        return 'A value was not available. This usually comes from a lookup that failed, or from ranges of different sizes being combined.';
      case '#VALUE!':
        if (why === 'IFS_RANGE') return 'SUMIF, COUNTIF, AVERAGEIF and their IFS versions only accept real cell ranges. You passed a calculated array (for example LEFT(...) or CHOOSECOLS(...)). Put that calculation in a helper column first, then point at those cells.';
        if (why === 'IFS_SIZE') return 'Every range in a SUMIFS/COUNTIFS/AVERAGEIFS must have the same number of rows. Check that all ranges start and end on the same rows.';
        if (fns.has('SUMPRODUCT')) return 'SUMPRODUCT needs all its arrays to be exactly the same size. Check the start and end rows of each range.';
        if (fns.has('CHOOSECOLS')) return 'CHOOSECOLS was asked for a column number that does not exist in the range you gave it. Count columns from the left edge of your range.';
        return 'Something has the wrong type: maybe text where a number is needed, or ranges of different sizes.';
      case '#REF!':
        if (fns.has('VLOOKUP')) return 'The column number in VLOOKUP is bigger than the number of columns in your table range. Widen the table or lower the number.';
        if (fns.has('INDEX')) return 'INDEX was asked for a row or column outside the range. Check the MATCH results and that INDEX’s range is the same size as the ranges you matched against.';
        return 'The formula points outside the available cells, or at a spill (#) that does not exist.';
      case '#NAME?': return 'Excel does not recognise a name in this formula. Check function spelling, and make sure every piece of text is inside double quotes, like "North".';
      case '#DIV/0!': return 'Division by zero. For AVERAGEIF(S) it means no rows matched your criteria, so there was nothing to average. Check spelling of the criteria.';
      case '#SPILL!': return 'Your formula returns several values but the cells it needs to spill into are not empty. Here that usually means the result is wider or taller than the answer area. Check the shape the task asks for.';
      case '#NUM!': return 'A number is invalid here. For RANDBETWEEN the bottom must not be larger than the top.';
      case '#CALC!': return 'The calculation produced an empty array (for example SEQUENCE with 0 rows, or FILTER with no matches).';
    }
    return '';
  }

  function fmtVal(v) {
    if (v instanceof Mat) {
      const n = v.rows * v.cols; const f = v.flat().slice(0, 4).map(fmtVal).join(', ');
      return '{' + f + (n > 4 ? ', …' : '') + '} (' + v.rows + '×' + v.cols + ')';
    }
    if (isErr(v)) return v.code;
    if (typeof v === 'string') return '"' + v + '"';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') return XL.num2str(Math.round(v * 1e9) / 1e9);
    return String(v);
  }

  /* ---------- grading ---------- */
  // state: { formulas: [], passed: [] } for this question; inputVals current
  function grade(q, book, k, userF, state, inputVals, rngMaker) {
    const part = q.parts[k];
    const chosen = q.parts.map((p, j) => (state.passed[j] && state.formulas[j]) ? state.formulas[j] : refFormula(q, book, j));
    const vals0 = inputVals || q.inputs.map(i => i.value);
    const res = { ok: false, msgs: [], stars: 0 };
    let ast;
    try { ast = XL.parse(userF); } catch (e) {
      res.syntax = e.message; res.pos = e.pos;
      let tip = '';
      if (/Unexpected "[<>=]/.test(e.message) || /Unexpected "<>"|">="|"<="/.test(e.message)) tip = ' Comparison criteria must be text in quotes, joined to a cell with &: ">"&K2, not >K2.';
      if (/character "[₹,]"/.test(e.message)) tip = ' Type numbers plain, without ₹ or thousands commas.';
      res.msgs.push({ t: 'bad', m: 'Excel would reject this formula: ' + e.message + '.' + tip }); return res;
    }
    const run = (vals) => {
      const rng = rngMaker ? rngMaker() : Math.random;
      const { env, reserved } = buildPrior(q, book, vals, chosen, k, rng);
      const eU = clone(env), eR = clone(env);
      const u = place(q, book, eU, k, userF, rng, reserved);
      const r = place(q, book, eR, k, refFormula(q, book, k), rng, reserved);
      return { u, r };
    };
    const base = run(vals0);
    res.out = base.u.out; res.exp = base.r.out; res.filled = base.u.filled; res.ast = ast;
    const used = XL.fnNames(ast);
    res.missing = (part.need || []).filter(f => !used.has(f));
    // correctness
    let correct;
    if (part.rand) {
      const [lo, hi] = part.rand; const cs = cells(res.out); const sh = shape(res.out);
      const n = part.kind === 'col' ? part.n : 1;
      if (sh[0] !== n || sh[1] !== 1) { correct = false; res.msgs.push({ t: 'bad', m: 'Expected ' + n + ' values in one column; your formula produced ' + sh[0] + '×' + sh[1] + '.' }); }
      else if (cs.some(v => typeof v !== 'number' || !Number.isInteger(v))) { correct = false; res.msgs.push({ t: 'bad', m: 'Every value should be a whole number. ' + (cs.find(isErr) ? explainErr(cs.find(isErr).code, ast) : '') }); }
      else if (cs.some(v => v < lo || v > hi)) { correct = false; res.msgs.push({ t: 'bad', m: 'Some values fall outside ' + lo + ' to ' + hi + '. Check the bottom and top arguments.' }); }
      else if (n >= 5 && new Set(cs).size < 2) { correct = false; res.msgs.push({ t: 'bad', m: 'All your values are identical. Each cell needs its own random number: use RANDBETWEEN in each cell (fill down), not one value copied.' }); }
      else if (!used.has('RANDBETWEEN') && !used.has('RANDARRAY')) { correct = false; res.msgs.push({ t: 'bad', m: 'These need to be random. Use RANDBETWEEN.' }); }
      else correct = true;
    } else {
      correct = same(res.out, res.exp);
      if (!correct) {
        const r = closeRounded(res.out, res.exp);
        if (r !== false) { correct = true; res.msgs.push({ t: 'info', m: 'Accepted, but your result looks rounded. The unrounded value is ' + fmtVal(res.exp) + '; keep full precision unless the task asks for rounding.' }); }
      }
    }
    if (!correct && !part.rand) diagnose(res, q, part, base);
    if (correct && res.missing.length) {
      res.msgs.push({ t: 'warn', m: 'Right answer, but this question requires ' + res.missing.join(', ') + '. In the test you would lose marks for skipping a compulsory function. Rewrite it using ' + res.missing.join(' and ') + '.' });
      res.ok = false; res.rightValue = true; return res;
    }
    if (!correct) return res;
    res.ok = true;
    // dynamic / hard-coding check
    res.dynamic = null;
    if (q.inputs.length && q.inputs.some(i => i.alts.length)) {
      const nAlt = Math.max(...q.inputs.map(i => i.alts.length));
      let tested = 0, bad = 0;
      for (let a = 0; a < nAlt; a++) {
        const vals = q.inputs.map((i, x) => i.alts[a] !== undefined ? i.alts[a] : vals0[x]);
        const t = run(vals);
        if (part.rand) continue;
        const exp = t.r.out;
        if (cells(exp).some(isErr)) continue;
        tested++;
        if (!same(t.u.out, exp) && closeRounded(t.u.out, exp) === false) bad++;
      }
      if (tested) res.dynamic = bad === 0;
    }
    res.stars = 1 + (res.dynamic === false ? 0 : 1) + 1;
    const pf = XL.print(ast);
    if (used.has('VLOOKUP') && !/TRUE\)/i.test(refFormula(q, book, k)) && /VLOOKUP\(/i.test(pf)) {
      let risky = false;
      XL.walk(ast, n => { if (n.t === 'fn' && n.name === 'VLOOKUP') { const a = n.args[3]; if (!a || (a.t === 'bool' && a.v) || (a.t === 'num' && a.v !== 0)) risky = true; } });
      if (risky) { res.stars = Math.min(res.stars, 2); res.msgs.push({ t: 'warn', m: 'Correct here only because the IDs happen to be sorted. Without FALSE as the 4th argument VLOOKUP uses approximate match, which returns wrong rows on unsorted data. Always end with FALSE.' }); }
    }
    if (res.dynamic === false) res.msgs.push({ t: 'warn', m: 'Correct for these inputs, but it does not update when the input cells change. You probably typed a value (like "North" or 80) instead of pointing at the input cell. Examiners call this hard-coding and the rubric marks it down.' });
    else if (res.dynamic === true) res.msgs.push({ t: 'good', m: 'Fully dynamic: it still gives the right answer when the inputs change.' });
    if (res.filled) res.msgs.push({ t: 'info', m: 'You wrote a one-row formula, so it was filled down ' + part.n + ' rows like dragging the fill handle.' });
    return res;
  }

  function diagnose(res, q, part, base) {
    const u = res.out, e = res.exp;
    if (base.u.syntax) { res.msgs.push({ t: 'bad', m: base.u.syntax }); return; }
    const su = shape(u), se = shape(e);
    const errCell = cells(u).find(isErr);
    if (su[0] !== se[0] || su[1] !== se[1]) {
      if (isErr(u)) { res.msgs.push({ t: 'bad', m: 'Your formula returns ' + u.code + '. ' + explainErr(u.code, res.ast, base.u.why) }); return; }
      const what = (r, c) => r * c === 1 ? 'a single value' : r + ' rows × ' + c + ' column' + (c > 1 ? 's' : '');
      res.msgs.push({ t: 'bad', m: 'Wrong shape: the task needs ' + what(se[0], se[1]) + ', but your formula gives ' + what(su[0], su[1]) + '.' + (su[0] * su[1] > 1 && se[0] * se[1] === 1 ? ' You may be returning a whole column where one value is wanted.' : '') });
      return;
    }
    if (errCell) { res.msgs.push({ t: 'bad', m: 'Your result contains ' + errCell.code + '. ' + explainErr(errCell.code, res.ast, base.u.why) }); return; }
    if (typeof u === 'number' && typeof e === 'number' && e !== 0) {
      const r = u / e;
      if (Math.abs(r - 100) < 1e-6) { res.msgs.push({ t: 'bad', m: 'You are 100× too big. Percentages are decimals in Excel: 10% is 0.1.' }); return; }
      if (Math.abs(r - 0.01) < 1e-9) { res.msgs.push({ t: 'bad', m: 'You are 100× too small. Check whether a percentage was entered as a whole number.' }); return; }
    }
    if (res.filled) {
      const cu = cells(u), ce = cells(e);
      const allSame = cu.every(v => eqv(v, cu[0]));
      const expSame = ce.every(v => eqv(v, ce[0]));
      if (eqv(cu[0], ce[0]) && allSame && !expSame) { res.msgs.push({ t: 'bad', m: 'Your first row is right but every row shows the same value after filling down. A reference that should move is locked with $. Only lock the ranges that must stay fixed.' }); return; }
      if (eqv(cu[0], ce[0])) { res.msgs.push({ t: 'bad', m: 'Your first row is right but later rows go wrong when filled down. A range that should stay fixed is moving: add $ signs to it (press F4 on the reference).' }); return; }
    }
    const fns = res.ast ? XL.fnNames(res.ast) : new Set();
    let tip = '';
    if ((fns.has('VLOOKUP')) && !/,\s*(FALSE|0)\s*\)/i.test(XL.print(res.ast))) tip = ' Your VLOOKUP has no FALSE at the end, so it uses approximate match, which gives wrong answers on unsorted data.';
    if (fns.has('MATCH') && /MATCH\([^()]*\)/.test(XL.print(res.ast)) && !/MATCH\([^()]*,\s*0\s*\)/i.test(XL.print(res.ast))) tip += ' Check that every MATCH ends with 0 for an exact match.';
    res.msgs.push({ t: 'bad', m: 'Not quite. Your result is ' + fmtVal(u) + '.' + tip + ' Check which columns you used and whether every condition is included.' });
  }

  /* preview for live typing */
  function preview(q, book, k, userF, state, inputVals) {
    const chosen = q.parts.map((p, j) => (state.passed[j] && state.formulas[j]) ? state.formulas[j] : (j < k ? refFormula(q, book, j) : null));
    const vals = inputVals || q.inputs.map(i => i.value);
    const { env, reserved } = buildPrior(q, book, vals, chosen, k, Math.random);
    const r = place(q, book, env, k, userF, Math.random, reserved);
    return { r, env };
  }

  return { layout, fillPlaceholders, fillText, refFormula, makeEnv, buildPrior, place, grade, preview, same, fmtVal, explainErr, clone, sheetCols };
})();
if (typeof module !== 'undefined') module.exports = RT;
