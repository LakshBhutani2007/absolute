/* Absolute: core (state, helpers, effects, router) */
var FC = (function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = MO.RM;
  const G = MO.G;

  /* ================= data ================= */
  const BOOK = new XL.Book(Object.assign({}, WB_DATA, EXTRA_SHEETS));
  const ADDED = new Set(Object.keys(EXTRA_SHEETS).filter(k => k !== 'Blank'));
  const QS = QUESTIONS, QBY = {}; QS.forEach(q => { QBY[q.n] = q; });
  const LS = LESSONS.L, ACTS = LESSONS.ACTS, LBY = {}; LS.forEach(l => { LBY[l.id] = l; });
  LS.forEach(l => (l.drills || []).forEach(d => { d.lesson = l.id; }));
  const LV = { F: 20, B: 30, I: 40, D: 15 };
  const FN_LESSON = {}; LS.forEach(l => { if (!l.combo && l.syntax) FN_LESSON[l.fn] = l.id; });
  FN_LESSON['SUMIF'] = 'sumif';
  const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 };

  /* ================= state ================= */
  const KEY = 'excel-final-cut-v2';
  const fresh = () => ({ v: 2, xp: 0, q: {}, lp: {}, quiz: {}, tests: {}, cards: {}, qa: {}, streak: 0, best: 0, badges: [], sprints: [], roll: 101, steps: 0, dyn: 0, last: null, run: null, testRun: null });
  let S = (() => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 2) return Object.assign(fresh(), s); } catch (e) { }
    // migrate v1 progress if present
    try { const o = JSON.parse(localStorage.getItem('excel-final-cut-v1')); if (o && o.v === 1) { const n = fresh(); n.xp = o.xp || 0; n.q = o.q || {}; n.badges = o.badges || []; n.sprints = o.sprints || []; n.roll = o.roll || 101; return n; } } catch (e) { }
    return fresh();
  })();
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 150); };
  BOOK.setRaw('Roll Number Practice', 1, 1, S.roll);
  const qst = q => { const k = String(q.n); if (!S.q[k]) S.q[k] = { p: {}, inp: null, seed: 1 }; return S.q[k]; };
  const pst = (q, id) => { const s = qst(q); if (!s.p[id]) s.p[id] = { f: '', ok: false, stars: 0, h: 0, rev: false, t: 0, xp: 0 }; return s.p[id]; };
  const qDone = q => { const s = S.q[String(q.n)]; return !!s && q.parts.every(p => s.p[p.id] && s.p[p.id].ok); };
  const qStarted = q => { const s = S.q[String(q.n)]; return !!s && q.parts.some(p => s.p[p.id] && (s.p[p.id].ok || s.p[p.id].f)); };
  const qStars = q => { if (!qDone(q)) return 0; const s = S.q[String(q.n)]; return Math.min(...q.parts.map(p => s.p[p.id].stars)); };
  const lp = id => { if (!S.lp[id]) S.lp[id] = { at: 0, max: 0, done: false }; return S.lp[id]; };
  const lessonDone = l => !!(S.lp[l.id] && S.lp[l.id].done);
  const lessonPct = l => { const p = S.lp[l.id]; if (!p) return 0; if (p.done) return 1; const n = chunkCount(l); return Math.min(1, (p.max || 0) / Math.max(1, n - 1)); };
  const lessonStars = l => { if (!lessonDone(l)) return 0; const ds = l.drills.filter(qDone); if (!ds.length) return 1; return Math.max(1, Math.min(...l.drills.map(d => qDone(d) ? qStars(d) : 1))); };
  let chunkCount = () => 1; // replaced by learn.js

  const RANKS = [['Intern', 0], ['Analyst', 400], ['Associate', 1200], ['Vice President', 2600], ['Director', 4500], ['Managing Director', 7000]];
  const rankIx = xp => { let i = 0; RANKS.forEach((r, k) => { if (xp >= r[1]) i = k; }); return i; };
  function addXP(n, x, y) {
    if (!n) return; const before = rankIx(S.xp); S.xp += n; save(); updateTop();
    if (x !== undefined) xpFloat(x, y, '+' + n + ' XP');
    const after = rankIx(S.xp); if (after > before) setTimeout(() => promoCard(RANKS[after][0]), 900);
  }

  function seededMaker(seed) {
    return () => { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  }
  const qSeed = q => { let h = 2166136261; const s = String(q.n) + ':' + (qst(q).seed || 1); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ================= small UI helpers ================= */
  const starSVG = on => `<svg viewBox="0 0 20 20" class="${on ? 'on' : 'off'}"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/></svg>`;
  const stars = (n, max = 3) => `<span class="stars" aria-label="${n} of ${max} stars">${Array.from({ length: max }, (_, i) => starSVG(i < n)).join('')}</span>`;
  const pring = (p) => { const c = 2 * Math.PI * 12; return `<svg class="pring" viewBox="0 0 30 30"><circle class="bgc" cx="15" cy="15" r="12"/><circle class="fgc" cx="15" cy="15" r="12" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg>`; };
  function toast(t) { const d = document.createElement('div'); d.textContent = t; $('#toast').appendChild(d); if (G && !RM) G.from(d, { y: 20, opacity: 0, duration: .45, ease: MO.EASE }); setTimeout(() => { if (G && !RM) G.to(d, { opacity: 0, y: -10, duration: .3, onComplete: () => d.remove() }); else d.remove(); }, 2600); }
  function fmtCell(v) {
    if (v === null || v === undefined) return '';
    if (XL.isErr(v)) return v.code;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') { if (Number.isInteger(v)) return String(v); return String(Math.round(v * 1e6) / 1e6); }
    return String(v);
  }
  function fmtVal(v, max) {
    max = max || 4;
    if (v instanceof XL.Mat) { const n = v.rows * v.cols; const f = v.flat().slice(0, max).map(x => fmtVal(x)).join(', '); return '{' + f + (n > max ? ', …' : '') + '}'; }
    if (XL.isErr(v)) return v.code;
    if (typeof v === 'string') return '"' + v + '"';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') return fmtCell(v);
    return String(v);
  }
  function rich(q, s) { return esc(RT.fillText(q, BOOK, s)).replace(/⟦([^⟧]+)⟧/g, '<span class="cellchip">$1</span>'); }
  function codeify(s) {
    s = String(s); let out = '', i = 0;
    while (i < s.length) {
      const m = /=[A-Z]/.exec(s.slice(i));
      if (!m || (i + m.index > 0 && !/[\s(]/.test(s[i + m.index - 1]))) { if (!m) { out += esc(s.slice(i)); break; } out += esc(s.slice(i, i + m.index + 1)); i += m.index + 1; continue; }
      const st = i + m.index; out += esc(s.slice(i, st));
      let j = st + 1, depth = 0, q = false, seenP = false;
      for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '"') q = false; continue; } if (c === '"') { q = true; continue; } if (c === '(') { depth++; seenP = true; } else if (c === ')') { depth--; if (depth === 0 && seenP) { j++; break; } } else if (depth === 0 && /[\s?,]/.test(c)) break; }
      out += '<code>' + esc(s.slice(st, j)) + '</code>'; i = j;
    }
    return out;
  }

  /* ================= function catalog ================= */
  const CAT = {};
  LS.forEach(l => { if (l.syntax && !l.combo) { const nm = l.syntax.split('(')[0]; CAT[nm] = { sig: l.syntax, args: l.args, d: l.line }; } });
  const extraCat = [
    ['SUM', 'SUM(number1, [number2], …)', 'Adds numbers.', [['number1, …', 'Numbers or ranges.']]],
    ['AVERAGE', 'AVERAGE(number1, [number2], …)', 'Arithmetic mean.', [['number1, …', 'Numbers or ranges.']]],
    ['MIN', 'MIN(number1, …)', 'Smallest number.', [['number1, …', 'Numbers or ranges.']]],
    ['MAX', 'MAX(number1, …)', 'Largest number.', [['number1, …', 'Numbers or ranges.']]],
    ['COUNT', 'COUNT(value1, …)', 'Counts cells containing numbers.', [['value1, …', 'Ranges.']]],
    ['ROUND', 'ROUND(number, num_digits)', 'Rounds to a number of decimals.', [['number', 'Value to round.'], ['num_digits', 'Decimals to keep.']]],
    ['MOD', 'MOD(number, divisor)', 'Remainder after division.', [['number', 'Dividend.'], ['divisor', 'Divisor.']]],
    ['ABS', 'ABS(number)', 'Absolute value.', [['number', 'Value.']]],
    ['INT', 'INT(number)', 'Rounds down to a whole number.', [['number', 'Value.']]],
    ['SUMIF', 'SUMIF(range, criteria, [sum_range])', 'Adds numbers that meet one condition.', [['range', 'Cells to test.'], ['criteria', 'The condition.'], ['sum_range', 'Numbers to add.']]],
    ['MAXIFS', 'MAXIFS(max_range, criteria_range1, criteria1, …)', 'Largest value meeting conditions.', [['max_range', 'Numbers.'], ['criteria_range1', 'Range to test.'], ['criteria1', 'Condition.']]],
    ['MINIFS', 'MINIFS(min_range, criteria_range1, criteria1, …)', 'Smallest value meeting conditions.', [['min_range', 'Numbers.'], ['criteria_range1', 'Range to test.'], ['criteria1', 'Condition.']]],
    ['HLOOKUP', 'HLOOKUP(lookup_value, table_array, row_index_num, [range_lookup])', 'Horizontal lookup along the first row.', [['lookup_value', 'What to find.'], ['table_array', 'Table.'], ['row_index_num', 'Row to return.'], ['range_lookup', 'FALSE for exact.']]],
    ['XMATCH', 'XMATCH(lookup_value, lookup_array, [match_mode], [search_mode])', 'Modern MATCH, exact by default.', [['lookup_value', 'What to find.'], ['lookup_array', 'Where to look.'], ['match_mode', '0 exact.'], ['search_mode', '1 or -1.']]],
    ['CHOOSEROWS', 'CHOOSEROWS(array, row_num1, …)', 'Returns chosen rows.', [['array', 'Table.'], ['row_num1, …', 'Row numbers.']]],
    ['ROWS', 'ROWS(array)', 'Number of rows.', [['array', 'Range or array.']]],
    ['ROW', 'ROW([reference])', 'Row number of a cell.', [['reference', 'Optional cell.']]],
    ['COLUMN', 'COLUMN([reference])', 'Column number of a cell.', [['reference', 'Optional cell.']]],
    ['FILTER', 'FILTER(array, include, [if_empty])', 'Rows that meet a condition.', [['array', 'Table.'], ['include', 'TRUE/FALSE per row.'], ['if_empty', 'Shown when nothing matches.']]],
    ['SORT', 'SORT(array, [sort_index], [sort_order])', 'Sorts a range.', [['array', 'Table.'], ['sort_index', 'Column to sort by.'], ['sort_order', '1 ascending, -1 descending.']]],
    ['RAND', 'RAND()', 'Random decimal between 0 and 1.', []],
    ['RANDARRAY', 'RANDARRAY([rows], [columns], [min], [max], [whole_number])', 'Array of random numbers.', [['rows', 'Rows.'], ['columns', 'Columns.'], ['min', 'Minimum.'], ['max', 'Maximum.'], ['whole_number', 'TRUE for integers.']]],
    ['MID', 'MID(text, start_num, num_chars)', 'Characters from the middle of text.', [['text', 'Text.'], ['start_num', 'Position to start.'], ['num_chars', 'How many.']]],
    ['PROPER', 'PROPER(text)', 'Capitalises Each Word.', [['text', 'Text.']]],
    ['CONCATENATE', 'CONCATENATE(text1, [text2], …)', 'Older version of CONCAT.', [['text1, …', 'Pieces of text.']]],
    ['TEXTJOIN', 'TEXTJOIN(delimiter, ignore_empty, text1, …)', 'Joins text with a separator.', [['delimiter', 'Separator.'], ['ignore_empty', 'TRUE to skip blanks.'], ['text1, …', 'Text or ranges.']]],
    ['SUBSTITUTE', 'SUBSTITUTE(text, old_text, new_text, [instance_num])', 'Replaces text.', [['text', 'Text.'], ['old_text', 'To replace.'], ['new_text', 'Replacement.'], ['instance_num', 'Which occurrence.']]],
    ['FIND', 'FIND(find_text, within_text, [start_num])', 'Position of text (case-sensitive).', [['find_text', 'What.'], ['within_text', 'Where.'], ['start_num', 'Start.']]],
    ['SEARCH', 'SEARCH(find_text, within_text, [start_num])', 'Position of text (any case).', [['find_text', 'What.'], ['within_text', 'Where.'], ['start_num', 'Start.']]],
    ['VALUE', 'VALUE(text)', 'Turns number-looking text into a number.', [['text', 'Text.']]],
    ['TEXT', 'TEXT(value, format_text)', 'Formats a number as text.', [['value', 'Number.'], ['format_text', 'e.g. "0.00" or "0%".']]],
    ['IFS', 'IFS(test1, value1, [test2, value2], …)', 'First value whose test is TRUE.', [['test1', 'Condition.'], ['value1', 'Result.']]],
    ['IFERROR', 'IFERROR(value, value_if_error)', 'Replaces any error with another value.', [['value', 'Formula to try.'], ['value_if_error', 'Shown if it errors.']]],
    ['IFNA', 'IFNA(value, value_if_na)', 'Replaces #N/A only.', [['value', 'Formula.'], ['value_if_na', 'Fallback.']]],
    ['AND', 'AND(logical1, [logical2], …)', 'TRUE if all are TRUE.', [['logical1, …', 'Conditions.']]],
    ['OR', 'OR(logical1, [logical2], …)', 'TRUE if any is TRUE.', [['logical1, …', 'Conditions.']]],
    ['NOT', 'NOT(logical)', 'Flips TRUE and FALSE.', [['logical', 'Condition.']]],
    ['PERCENTRANK.EXC', 'PERCENTRANK.EXC(array, x, [significance])', 'Rank excluding 0 and 1.', [['array', 'Values.'], ['x', 'Value.'], ['significance', 'Digits.']]],
    ['PERCENTRANK', 'PERCENTRANK(array, x, [significance])', 'Older name for PERCENTRANK.INC.', [['array', 'Values.'], ['x', 'Value.'], ['significance', 'Digits.']]],
    ['PERCENTILE.INC', 'PERCENTILE.INC(array, k)', 'Value at a percentile.', [['array', 'Values.'], ['k', '0 to 1.']]],
    ['RANK.EQ', 'RANK.EQ(number, ref, [order])', 'Rank position (1 = largest).', [['number', 'Value.'], ['ref', 'All values.'], ['order', '0 descending, 1 ascending.']]],
    ['LARGE', 'LARGE(array, k)', 'k-th largest.', [['array', 'Values.'], ['k', 'Position.']]],
    ['SMALL', 'SMALL(array, k)', 'k-th smallest.', [['array', 'Values.'], ['k', 'Position.']]],
    ['MEDIAN', 'MEDIAN(number1, …)', 'Middle value.', [['number1, …', 'Values.']]],
    ['HSTACK', 'HSTACK(array1, [array2], …)', 'Joins arrays side by side.', [['array1, …', 'Arrays.']]],
    ['VSTACK', 'VSTACK(array1, [array2], …)', 'Stacks arrays vertically.', [['array1, …', 'Arrays.']]],
    ['TAKE', 'TAKE(array, rows, [columns])', 'First (or last) rows/columns.', [['array', 'Array.'], ['rows', 'Rows.'], ['columns', 'Columns.']]],
    ['ISNUMBER', 'ISNUMBER(value)', 'TRUE if a number.', [['value', 'Value.']]],
    ['ISBLANK', 'ISBLANK(value)', 'TRUE if empty.', [['value', 'Cell.']]],
    ['ISERROR', 'ISERROR(value)', 'TRUE if an error.', [['value', 'Value.']]],
    ['ISTEXT', 'ISTEXT(value)', 'TRUE if text.', [['value', 'Value.']]]
  ];
  extraCat.forEach(([n, sig, d, args]) => { if (!CAT[n]) CAT[n] = { sig, d, args }; });
  const CATN = Object.keys(CAT).sort();

  /* ================= effects ================= */
  const FX = { cv: null, ctx: null, parts: [], on: false };
  function burst(x, y, n, big) {
    if (RM) return;
    if (!FX.cv) { FX.cv = $('#fx'); FX.ctx = FX.cv.getContext('2d'); const rs = () => { FX.cv.width = innerWidth; FX.cv.height = innerHeight; }; rs(); addEventListener('resize', rs); }
    const cols = ['#F4D9A0', '#E39A4F', '#C8792C', '#FFF4DA'];
    for (let i = 0; i < (n || 46); i++) { const a = Math.random() * Math.PI * 2, sp = (big ? 7 : 4) * (Math.random() * .8 + .4); FX.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (big ? 3 : 2), life: 1, c: cols[i % 4], r: Math.random() * 2.6 + 1, rot: Math.random() * 6, sq: Math.random() < .55 }); }
    if (!FX.on) { FX.on = true; requestAnimationFrame(fxTick); }
  }
  function fxTick() {
    const c = FX.ctx; c.clearRect(0, 0, FX.cv.width, FX.cv.height);
    FX.parts = FX.parts.filter(p => p.life > 0);
    for (const p of FX.parts) { p.x += p.vx; p.y += p.vy; p.vy += .15; p.vx *= .985; p.life -= .015; p.rot += .2; c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.c; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.r, -p.r * .5, p.r * 2.2, p.r); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }
    c.globalAlpha = 1;
    if (FX.parts.length) requestAnimationFrame(fxTick); else FX.on = false;
  }
  function xpFloat(x, y, text) {
    const d = document.createElement('div'); d.className = 'xpfloat'; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d);
    if (G && !RM) G.fromTo(d, { y: 0, opacity: 0, scale: .6 }, { y: -70, opacity: 1, scale: 1, duration: .7, ease: 'back.out(2)', onComplete: () => G.to(d, { opacity: 0, y: -110, duration: .5, delay: .4, onComplete: () => d.remove() }) });
    else setTimeout(() => d.remove(), 1200);
  }
  function wrapCard(q, nStars, title) {
    const d = document.createElement('div'); d.className = 'wrapcard';
    d.innerHTML = `<div class="in"><svg class="clap seal" viewBox="0 0 120 120"><defs><path id="sealc" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs><circle class="sr" cx="60" cy="60" r="56" fill="none" stroke="#8E2A3C" stroke-width="2"/><circle cx="60" cy="60" r="34" fill="#6E1F2E"/><text font-family="Geist Mono, monospace" font-size="8.5" letter-spacing="2.2" fill="#F4D9A0"><textPath href="#sealc">ABSOLUTE · VERIFIED · ABSOLUTE · VERIFIED ·</textPath></text><path class="tick" d="M44 61l11 11 22-24" fill="none" stroke="#F4D9A0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="sealtag">${q ? (q.drill ? 'DRILL' : 'Q' + q.n) : 'LESSON'}</div><div class="t1">${esc(title || (q && !q.drill ? 'Question ' + q.n : 'Drill complete'))}</div><div class="t2">${q ? 'Solved<i>.</i>' : 'Complete<i>.</i>'}</div>${stars(nStars)}<div class="t3">Click anywhere to continue</div></div>`;
    document.body.appendChild(d);
    const close = () => { if (G && !RM) G.to(d, { opacity: 0, duration: .3, onComplete: () => d.remove() }); else d.remove(); };
    d.onclick = close; setTimeout(close, 2700);
    if (G && !RM) {
      const tl = G.timeline();
      tl.from(d, { opacity: 0, duration: .25 })
        .fromTo($('.seal', d), { scale: 2.2, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .45, ease: 'power4.in', delay: .05 })
        .fromTo($('.seal .tick', d), { strokeDasharray: 60, strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: .4, ease: 'power2.out' })
        .call(() => { const r = $('.clap', d).getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 70, true); })
        .from($('.t2', d), { yPercent: 60, opacity: 0, duration: .8, ease: MO.EASE }, .3)
        .from($$('.stars svg', d), { scale: 0, rotation: -90, duration: .5, stagger: .12, ease: 'back.out(3)' }, .55);
    }
  }
  function promoCard(name) {
    const d = document.createElement('div'); d.className = 'wrapcard';
    d.innerHTML = `<div class="in"><div class="t1">You have been promoted to</div><div class="t2">${esc(name)}</div><div class="t3">Click anywhere to continue</div></div>`;
    document.body.appendChild(d);
    const close = () => d.remove(); d.onclick = close; setTimeout(close, 3200);
    if (G && !RM) { G.from($('.t2', d), { opacity: 0, letterSpacing: '.3em', duration: 1.2, ease: MO.EASE }); burst(innerWidth / 2, innerHeight / 2, 100, true); }
  }

  /* ================= top bar ================= */
  function updateTop() {
    const i = rankIx(S.xp), cur = RANKS[i], nx = RANKS[i + 1];
    $('#rk').textContent = cur[0];
    $('#xpn').textContent = S.xp.toLocaleString('en-IN') + ' XP';
    $('#xpb').style.width = nx ? Math.round((S.xp - cur[1]) / (nx[1] - cur[1]) * 100) + '%' : '100%';
  }
  function navOn(r) {
    const map = { lesson: 'learn', q: 'reel', flash: 'practice', quiz: 'practice', test: 'practice', sprint: 'practice', an: 'analyse', pq: 'analyse', build: 'analyse', paper: 'practice', mock: 'practice', lab: 'learn' };
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (map[r] || r))); const on = $('#nav a.on'), n = $('#nav'); if (n && innerWidth <= 700) { const x0 = n.firstElementChild.offsetLeft; n.scrollLeft = on && on.offsetLeft + on.offsetWidth - x0 > n.clientWidth - 24 ? on.offsetLeft - x0 : 0; }
  }

  /* ================= router ================= */
  const views = {};
  const LABEL = { an: 'Analysis', pq: 'Question', memo: 'Memorise', paper: 'On paper', analyse: 'Analysis', build: 'Dashboard builder', mock: 'Mock paper', plan: 'Plan', home: 'Absolute', learn: 'Learn', lab: 'Formula Lab', lesson: 'Lesson', reel: 'Workbook', q: 'Question', practice: 'Practice', flash: 'Flashcards', quiz: 'Quiz', test: 'Test', sprint: 'Sprint', notes: 'Notes' };
  function parseHash() {
    const hsh = decodeURIComponent(location.hash.slice(1)) || 'home'; let m;
    if ((m = /^lesson-([a-z]+)$/.exec(hsh)) && LBY[m[1]]) return ['lesson', m[1]];
    if ((m = /^q-(\d+)$/.exec(hsh)) && QBY[+m[1]]) return ['q', +m[1]];
    if ((m = /^flash-([a-z0-9]+)$/i.exec(hsh))) return ['flash', m[1]];
    if ((m = /^quiz-([a-z0-9]+)$/i.exec(hsh))) return ['quiz', m[1]];
    if ((m = /^test-([a-z0-9]+)$/i.exec(hsh))) return ['test', m[1]];
    if ((m = /^an-([a-z]+)(?:-([a-z]+))?$/.exec(hsh))) return ['an', m[1] + (m[2] ? '-' + m[2] : '')];
    if ((m = /^pq-(\d+)$/.exec(hsh))) return ['pq', +m[1]];
    if ((m = /^memo(?:-([a-z]+))?$/.exec(hsh))) return ['memo', m[1] || ''];
    if ((m = /^paper(?:-([a-z]+))?$/.exec(hsh))) return ['paper', m[1] || ''];
    if (['home', 'learn', 'lab', 'reel', 'sprint', 'notes', 'practice', 'analyse', 'build', 'mock', 'plan'].includes(hsh)) return [hsh];
    return ['home'];
  }
  let cleanup = [];
  const onCleanup = f => cleanup.push(f);
  let lastRoute = null;
  function render() {
    cleanup.forEach(f => { try { f(); } catch (e) { } }); cleanup = [];
    MO.killAll();
    const [r, arg] = parseHash();
    navOn(r);
    document.body.classList.toggle('no-hide', r === 'lesson' || r === 'q' || r === 'sprint' || r === 'test' || r === 'mock');
    const v = $('#view'); v.innerHTML = '';
    if (r === 'lesson' || r === 'q') { S.last = location.hash; save(); }
    (views[r] || views.home)(v, arg);
    MO.reveals(v); MO.magnetic(v); MO.spotlight(v);
    setTimeout(MO.refresh, 60);
    lastRoute = r;
  }
  function go() {
    const [r, arg] = parseHash();
    const same = r === lastRoute && (r === 'an' || r === 'q' || r === 'lesson' || r === 'quiz' || r === 'flash' || r === 'test');
    let label = LABEL[r];
    if (r === 'lesson') label = LBY[arg].fn; if (r === 'q') label = 'Q' + arg;
    MO.curtainSwap(label, () => { MO.scrollTop(true); render(); }, true);
  }
  addEventListener('hashchange', go);

  /* ================= workspace ================= */
  let curEd = null; // last focused editor {ta, insert}
  function workspace(q, mount, opts) {
    opts = opts || {};
    const st = qst(q);
    const lay = RT.layout(q, BOOK);
    const inVals = () => q.inputs.map((inp, i) => st.inp && st.inp[i] !== undefined && st.inp[i] !== null ? st.inp[i] : inp.value);
    let active = Math.max(0, q.parts.findIndex(p => !pst(q, p.id).ok));
    const texts = q.parts.map(p => pst(q, p.id).f || '');
    let sheet = q.sheet;
    const allSheets = BOOK.order;

    mount.innerHTML = `<div class="ws">
      <div class="ws-left">
        ${q.inputs.length ? `<div class="inputs"><h4>Input cells</h4>${lay.inputs.map((li, i) => `<div class="row"><span class="addr">${li.rel}</span><span>${esc(li.label)}</span><input data-i="${i}" id="in-${q.n}-${i}" value="${esc(inVals()[i])}" aria-label="${esc(li.label)}"></div>`).join('')}<p>Point your formulas at these cells. Try changing them: a dynamic formula updates. The checker also swaps them to catch hard-coding.</p></div>` : ''}
        ${q.parts.map((p, k) => partHTML(q, p, k)).join('')}
        ${q.drill ? '' : `<div class="why-done" id="why-${q.n}" ${qDone(q) ? '' : 'hidden'}><b style="color:var(--gold)">Why it works.</b> ${esc(q.why)}</div>`}
      </div>
      <div class="ws-right"><div class="sv"><div class="tabs">${q.ds.map(d => `<button data-s="${esc(d)}" class="${d === sheet ? 'on' : ''} ${ADDED.has(d) ? 'added' : ''}">${esc(d)}</button>`).join('')}<select aria-label="Open another sheet"><option value="">Other sheets…</option>${allSheets.filter(s => !q.ds.includes(s)).map(s => `<option>${esc(s)}</option>`).join('')}</select></div>
        <div class="gridwrap" data-lenis-prevent><table class="grid"></table></div>
        <div class="foot2"><span>Click a cell or drag across cells to insert a reference. Click a column letter to insert its whole data column.</span><span class="added" ${ADDED.has(sheet) ? '' : 'hidden'}>Practice sheet added for this trainer</span></div></div></div>
    </div>`;
    const root = mount;
    const table = $('table.grid', root), gw = $('.gridwrap', root);
    const cards = $$('.part', root);

    // inputs
    $$('.inputs input', root).forEach(inp => {
      inp.addEventListener('input', () => {
        const i = +inp.dataset.i; if (!st.inp) st.inp = q.inputs.map(x => x.value);
        const raw = inp.value; const num = raw.trim() !== '' && !isNaN(+raw) ? +raw : raw;
        st.inp[i] = num; save(); refresh();
      });
    });

    // editors
    const eds = q.parts.map((p, k) => makeEditor(cards[k], k));
    function makeEditor(card, k) {
      const ta = $('textarea', card), pre = $('pre', card), ac = $('.ac', card), sig = $('.sig', card);
      ta.value = texts[k];
      let acList = [], acI = 0, acStart = 0;
      const ed = {
        ta, k,
        insert(text) {
          if (ta.value === '') { ta.value = '='; }
          const s = ta.selectionStart, e = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
          const c = s + text.length; ta.setSelectionRange(c, c); onInput();
        }
      };
      function paint() { pre.innerHTML = hilite(ta.value) + '\n'; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
      function onInput() { texts[k] = ta.value; pst(q, q.parts[k].id).f = ta.value; save(); paint(); updAC(); updSig(); schedule(); }
      ta.addEventListener('input', onInput);
      ta.addEventListener('focus', () => { curEd = ed; setActive(k); if (ta.value === '') { ta.value = '='; ta.setSelectionRange(1, 1); onInput(); } });
      ta.addEventListener('blur', () => setTimeout(() => { ac.hidden = true; }, 150));
      ta.addEventListener('click', () => { updAC(); updSig(); });
      ta.addEventListener('keyup', e => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { updSig(); } });
      ta.addEventListener('keydown', e => {
        if (!ac.hidden && acList.length) {
          if (e.key === 'ArrowDown') { e.preventDefault(); acI = (acI + 1) % acList.length; drawAC(); return; }
          if (e.key === 'ArrowUp') { e.preventDefault(); acI = (acI - 1 + acList.length) % acList.length; drawAC(); return; }
          if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); pickAC(acList[acI]); return; }
          if (e.key === 'Escape') { ac.hidden = true; return; }
        }
        if (e.key === 'Enter') { e.preventDefault(); check(k); return; }
        if (e.key === 'F4') { e.preventDefault(); toggleAbs(ta); onInput(); return; }
      });
      function updAC() {
        const pos = ta.selectionStart, before = ta.value.slice(0, pos);
        const m = /(^|[=(,+\-*/&<>^ ])([A-Za-z][A-Za-z0-9.]*)$/.exec(before);
        if (!m || /^[A-Za-z]{1,3}\d+$/.test(m[2]) || (ta.value[pos] && /[A-Za-z0-9.(]/.test(ta.value[pos]))) { ac.hidden = true; acList = []; return; }
        const pre = m[2].toUpperCase();
        acList = CATN.filter(n => n.startsWith(pre)).slice(0, 7);
        if (!acList.length || (acList.length === 1 && acList[0] === pre)) { ac.hidden = true; return; }
        acStart = pos - m[2].length; acI = 0; drawAC(); ac.hidden = false;
      }
      function drawAC() { ac.innerHTML = acList.map((n, i) => `<div class="it ${i === acI ? 'on' : ''}" data-n="${n}"><b>${n}</b><span>${esc(CAT[n].d || '')}</span></div>`).join('') + `<p class="tip"><kbd>Tab</kbd> to insert · <kbd>↑</kbd> <kbd>↓</kbd> to choose</p>`; $$('div[data-n]', ac).forEach(d => d.onmousedown = ev => { ev.preventDefault(); pickAC(d.dataset.n); }); }
      function pickAC(n) { const pos = ta.selectionStart; ta.value = ta.value.slice(0, acStart) + n + '(' + ta.value.slice(pos); const c = acStart + n.length + 1; ta.setSelectionRange(c, c); ac.hidden = true; onInput(); }
      function updSig() {
        const ctx = callContext(ta.value.slice(0, ta.selectionStart));
        if (!ctx || !CAT[ctx.name]) { sig.innerHTML = ''; return; }
        const c = CAT[ctx.name]; const m = /^([^(]+)\((.*)\)$/.exec(c.sig);
        if (!m) { sig.innerHTML = ''; return; }
        const args = m[2] ? m[2].split(/,\s*(?![^\[]*\])/) : [];
        let ai = Math.min(ctx.arg, args.length - 1);
        if (args.length && /…/.test(args[args.length - 1]) && ctx.arg >= args.length - 1) ai = args.length - 1;
        const argDesc = c.args && c.args[Math.min(ai, c.args.length - 1)];
        sig.innerHTML = `<span class="fnm">${esc(m[1])}</span>(${args.map((a, i) => i === ai ? `<b>${esc(a)}</b>` : esc(a)).join(', ')})${argDesc ? `<span class="d">${esc(argDesc[0])}: ${esc(argDesc[1])}</span>` : ''}`;
      }
      ed.paint = paint; ed.updSig = updSig;
      paint();
      return ed;
    }
    // part buttons
    cards.forEach((card, k) => {
      $('.b-check', card).onclick = () => check(k);
      $('.b-hint', card).onclick = () => hint(k);
      $('.b-steps', card).onclick = () => steps(k);
      const sb = $('.b-sol', card); if (sb) sb.onclick = () => solution(k, true);
      card.addEventListener('mousedown', () => setActive(k));
    });

    // sheet tabs
    $$('.tabs button', root).forEach(b => b.onclick = () => { sheet = b.dataset.s; $$('.tabs button', root).forEach(x => x.classList.toggle('on', x === b)); $('.foot2 .added', root).hidden = !ADDED.has(sheet); gw.scrollTop = 0; gw.scrollLeft = 0; drawGrid(); });
    $('.tabs select', root).onchange = e => { const s = e.target.value; if (!s) return; sheet = s; $$('.tabs button', root).forEach(x => x.classList.remove('on')); $('.foot2 .added', root).hidden = !ADDED.has(sheet); drawGrid(); };

    function setActive(k) { if (active === k) return; active = k; cards.forEach((c, i) => c.classList.toggle('active', i === k)); schedule(); }
    cards.forEach((c, i) => c.classList.toggle('active', i === active));

    // ----- env & preview -----
    let env = null, pvRes = null, timer = 0;
    function schedule() { clearTimeout(timer); timer = setTimeout(refresh, 110); }
    function displayEnv() {
      const chosen = q.parts.map((p, j) => { const s = pst(q, p.id); if (j === active) return texts[j] && texts[j].length > 1 ? texts[j] : (s.ok ? s.f : null); return s.ok ? s.f : null; });
      const rng = seededMaker(qSeed(q))();
      const e = RT.makeEnv(q, BOOK, inVals());
      const reserved = new Set(lay.parts.map(p => p.r + ',' + p.c));
      let res = null;
      for (let j = 0; j < q.parts.length; j++) {
        if (!chosen[j]) continue;
        const r = RT.place(q, BOOK, e, j, chosen[j], rng, reserved);
        if (j === active) res = r;
      }
      return { e, res };
    }
    function refresh() {
      let d; try { d = displayEnv(); } catch (err) { d = { e: RT.makeEnv(q, BOOK, inVals()), res: { syntax: String(err.message || err) } }; }
      env = d.e; pvRes = d.res;
      // preview line
      const pv = $('.prev .v', cards[active]);
      const t = texts[active];
      if (!t || t.length < 2) pv.innerHTML = '<span class="muted">Start typing. Results appear here as you type.</span>';
      else if (pvRes && pvRes.syntax) pv.innerHTML = `<span class="err">${esc(pvRes.syntax)}</span>`;
      else if (pvRes) {
        const o = pvRes.out;
        if (o instanceof XL.Mat) pv.innerHTML = `${o.rows}×${o.cols} values ${esc(fmtVal(o, 5))}${pvRes.filled ? ' <span class="muted">(filled down)</span>' : ''}`;
        else if (XL.isErr(o)) pv.innerHTML = `<span class="err">${esc(o.code)}</span> <span class="muted">${esc(RT.explainErr(o.code, pvRes.ast, pvRes.why).split('. ')[0])}.</span>`;
        else pv.textContent = fmtVal(o);
      }
      // the formula, in words
      const pw = $('.pwords', cards[active]);
      if (pw) {
        let w = '';
        if (t && t.length > 2 && pvRes && !pvRes.syntax && window.XPLAIN) {
          const labels = {}; lay.inputs.forEach((x, j) => { labels[x.rel] = q.inputs[j].label; }); lay.parts.forEach((p2, j) => { if (j !== active) labels[p2.range] = 'answer (' + p2.id + ')'; });
          try { const e = XPLAIN.explain(t, BOOK, q.sheet, labels); w = e.text || ''; } catch (err) { w = ''; }
        }
        pw.textContent = w; pw.hidden = !w;
      }
      // compulsory function chips
      const used = new Set(); q.parts.forEach(p => { const s = pst(q, p.id); if (s.ok) { try { XL.fnNames(XL.parse(s.f)).forEach(x => used.add(x)); } catch (e) { } } });
      $$('#reqchips .fnchip').forEach(c => c.classList.toggle('ok', used.has(c.dataset.f)));
      drawGrid();
      eds.forEach(e => e.updSig && e === curEd && e.updSig());
    }
    // ----- grid -----
    let selA = null, selB = null, dragging = false;
    function refsOf(text) {
      const out = []; const seen = {};
      try {
        const toks = XL.tokenize(text.replace(/^=/, ''));
        toks.forEach(t => { if (t.t === 'ref') { const key = (t.sheet || '').toLowerCase() + '!' + t.body.replace(/\$/g, '').toUpperCase(); if (!(key in seen)) seen[key] = Object.keys(seen).length % 6; out.push({ sheet: t.sheet, body: t.body.replace(/\$/g, ''), spill: t.spill, ci: seen[key] }); } });
      } catch (e) { }
      return out;
    }
    const RC = ['rgba(227,154,79,.28)', 'rgba(142,197,214,.24)', 'rgba(169,201,143,.24)', 'rgba(215,166,224,.24)', 'rgba(244,217,160,.22)', 'rgba(231,121,93,.26)'];
    function drawGrid() {
      const isQ = sheet === q.sheet;
      const rows = BOOK.sheets[sheet] || [];
      let R = rows.length, C = RT.sheetCols(BOOK, sheet);
      const ov = new Map();
      if (isQ && env) for (const [k2, val] of env.overlay) { if (!k2.startsWith(sheet + '!')) continue; const [r, c] = k2.slice(sheet.length + 1).split(',').map(Number); ov.set(r + ',' + c, val); R = Math.max(R, r + 1); C = Math.max(C, c + 1); }
      if (isQ) lay.parts.forEach(p => { R = Math.max(R, p.r + p.h); C = Math.max(C, p.c + p.w); });
      R = Math.max(R + 1, 12); C = Math.max(C + 1, 6);
      // classify overlay cells
      const cls = new Map();
      if (isQ) {
        lay.inputs.forEach(i => { cls.set(i.r + ',' + i.lc, 'inl'); cls.set(i.r + ',' + i.vc, 'inv'); });
        if (lay.inputs.length) { cls.set('0,' + lay.lab, 'ph'); cls.set('0,' + lay.valc, 'ph'); }
        lay.parts.forEach((p, j) => {
          if (p.r > 0) cls.set((p.r - 1) + ',' + p.c, 'ph');
          const ok = pst(q, q.parts[j].id).ok; const isAct = j === active;
          const sp = env && env.spills.get(sheet + '!' + p.r + ',' + p.c);
          const hh = sp ? sp.rows : (q.parts[j].kind === 'col' ? q.parts[j].n : p.h), ww = sp ? sp.cols : p.w;
          const has = ov.has(p.r + ',' + p.c);
          for (let a = 0; a < hh; a++) for (let b = 0; b < ww; b++) { const key = (p.r + a) + ',' + (p.c + b); if (!ov.has(key)) continue; cls.set(key, (isAct && texts[j] && texts[j].length > 1 && !(ok && texts[j] === pst(q, q.parts[j].id).f) ? 'pv' : ok ? 'ans' : 'pv') + (a === 0 && b === 0 ? ' anchor' : '')); }
          if (!has) cls.set(p.r + ',' + p.c, 'slot');
        });
      }
      // ref highlight
      const hl = new Map();
      const t = texts[active] || '';
      refsOf(t).forEach(rf => {
        const sh = rf.sheet ? BOOK.resolveSheet(rf.sheet) : q.sheet; if (sh !== sheet) return;
        let r1, c1, r2, c2;
        const parts = rf.body.split(':');
        const pa = s => { const m = /^([A-Za-z]{1,3})(\d+)?$/.exec(s); return m ? { c: XL.colToNum(m[1]), r: m[2] ? +m[2] - 1 : null } : null; };
        const a = pa(parts[0]), b = parts[1] ? pa(parts[1]) : null; if (!a) return;
        if (a.r === null) { r1 = 0; r2 = R - 1; c1 = Math.min(a.c, b ? b.c : a.c); c2 = Math.max(a.c, b ? b.c : a.c); }
        else if (rf.spill) { const sp = env && env.spills.get(sheet + '!' + a.r + ',' + a.c); r1 = a.r; c1 = a.c; r2 = a.r + (sp ? sp.rows - 1 : 0); c2 = a.c + (sp ? sp.cols - 1 : 0); }
        else { r1 = Math.min(a.r, b ? b.r : a.r); r2 = Math.max(a.r, b ? b.r : a.r); c1 = Math.min(a.c, b ? b.c : a.c); c2 = Math.max(a.c, b ? b.c : a.c); }
        for (let r = r1; r <= Math.min(r2, R - 1); r++) for (let c = c1; c <= Math.min(c2, C - 1); c++) if (!hl.has(r + ',' + c)) hl.set(r + ',' + c, rf.ci);
      });
      const hdrRow = sheet === 'Roll Number Practice' ? 4 : 0;
      let html = '<thead><tr><th class="corner"></th>';
      for (let c = 0; c < C; c++) html += `<th data-c="${c}">${XL.numToCol(c)}</th>`;
      html += '</tr></thead><tbody>';
      const sa = selA && selB ? { r1: Math.min(selA.r, selB.r), r2: Math.max(selA.r, selB.r), c1: Math.min(selA.c, selB.c), c2: Math.max(selA.c, selB.c) } : null;
      for (let r = 0; r < R; r++) {
        html += `<tr><td class="rn">${r + 1}</td>`;
        for (let c = 0; c < C; c++) {
          const key = r + ',' + c;
          let v = ov.has(key) ? ov.get(key) : BOOK.cell(sheet, r, c, {});
          let k2 = cls.get(key) || '';
          if (!ov.has(key) && r === hdrRow && v !== null && v !== '') k2 += ' hdr';
          if (typeof v === 'number') k2 += ' n';
          if (XL.isErr(v)) k2 += ' e';
          if (sa && r >= sa.r1 && r <= sa.r2 && c >= sa.c1 && c <= sa.c2) k2 += ' sel';
          const hi = hl.get(key);
          const txt = fmtCell(v);
          html += `<td class="c ${k2}" data-k="${key}"${hi !== undefined ? ` data-r1 style="--rbg:${RC[hi]}"` : ''}${txt.length > 18 ? ` title="${esc(txt)}"` : ''}>${esc(txt)}</td>`;
        }
        html += '</tr>';
      }
      table.innerHTML = html + '</tbody>';
    }
    // grid interactions
    const cellAt = el => { const td = el.closest && el.closest('td.c'); if (!td) return null; const [r, c] = td.dataset.k.split(',').map(Number); return { r, c }; };
    table.addEventListener('mousedown', e => {
      const th = e.target.closest('th[data-c]');
      if (th) { e.preventDefault(); insertCol(+th.dataset.c); return; }
      const p = cellAt(e.target); if (!p) return; e.preventDefault();
      dragging = true; selA = p; selB = p; markSel();
    });
    table.addEventListener('mouseover', e => { if (!dragging) return; const p = cellAt(e.target); if (p) { selB = p; markSel(); } });
    const up = () => { if (!dragging) return; dragging = false; if (selA && selB) insertSel(); };
    addEventListener('mouseup', up); cleanup.push(() => removeEventListener('mouseup', up));
    // touch: tap to insert single cell
    table.addEventListener('touchend', e => { const p = cellAt(e.target); if (p && !dragging) { selA = selB = p; insertSel(); } });
    function markSel() { const sa = { r1: Math.min(selA.r, selB.r), r2: Math.max(selA.r, selB.r), c1: Math.min(selA.c, selB.c), c2: Math.max(selA.c, selB.c) }; $$('td.sel', table).forEach(td => td.classList.remove('sel')); for (let r = sa.r1; r <= sa.r2; r++) for (let c = sa.c1; c <= sa.c2; c++) { const td = table.querySelector(`td[data-k="${r},${c}"]`); if (td) td.classList.add('sel'); } }
    const prefix = () => sheet === q.sheet ? '' : (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(sheet) ? sheet : "'" + sheet + "'") + '!';
    function targetEd() { return (curEd && eds.includes(curEd)) ? curEd : eds[active]; }
    function insertSel() {
      const a = XL.addr(Math.min(selA.r, selB.r), Math.min(selA.c, selB.c)), b = XL.addr(Math.max(selA.r, selB.r), Math.max(selA.c, selB.c));
      const ref = prefix() + (a === b ? a : a + ':' + b);
      const ed = targetEd(); ed.ta.focus(); ed.insert(ref); selA = selB = null; setTimeout(() => $$('td.sel', table).forEach(td => td.classList.remove('sel')), 250);
    }
    function insertCol(c) {
      let start = sheet === 'Roll Number Practice' ? 5 : 1; const rows = BOOK.sheets[sheet] || [];
      let end = rows.length - 1;
      if (sheet === q.sheet && env) { let m = -1; for (const k2 of env.overlay.keys()) { if (!k2.startsWith(sheet + '!')) continue; const [r, cc] = k2.slice(sheet.length + 1).split(',').map(Number); if (cc === c && r > m) m = r; } if (m > end) end = m; }
      if (end < start) end = start;
      const ref = prefix() + XL.addr(start, c) + ':' + XL.addr(end, c);
      const ed = targetEd(); ed.ta.focus(); ed.insert(ref);
    }

    // ----- check -----
    function check(k) {
      const p = q.parts[k], s = pst(q, p.id), card = cards[k];
      let f = (texts[k] || '').trim();
      if (!f || f === '=') { showFb(k, [{ t: 'bad', m: 'Type a formula first. It starts with =.' }]); return; }
      if (!f.startsWith('=')) { f = '=' + f; texts[k] = f; eds[k].ta.value = f; eds[k].paint(); }
      const state = { formulas: q.parts.map(pp => pst(q, pp.id).f), passed: q.parts.map(pp => pst(q, pp.id).ok) };
      let g;
      try { g = RT.grade(q, BOOK, k, f, state, inVals(), seededMaker(qSeed(q))); } catch (err) { g = { ok: false, msgs: [{ t: 'bad', m: 'Could not evaluate this formula: ' + (err.message || err) }] }; }
      s.t++;
      if (!g.ok) {
        S.streak = 0; save(); updateStreak();
        showFb(k, g.msgs);
        if (G && !RM) G.fromTo(card, { x: -7 }, { x: 0, duration: .45, ease: 'elastic.out(1.2,0.3)' });
        if (s.t >= 2 && !opts.sprint) { const b = $('.b-sol', card); if (b) b.hidden = false; }
        return;
      }
      // pass
      let st2 = g.stars; if (s.h >= 2) st2 = Math.min(st2, 2); if (s.rev) st2 = 1;
      const firstPass = !s.ok;
      const base = LV[q.lv] || 15;
      let mult = st2 / 3; if (s.h === 1) mult *= .85; if (s.h >= 2) mult *= .6; if (s.rev) mult = 0;
      if (firstPass && s.t === 1) mult *= 1.25;
      S.streak = (S.streak || 0) + 1; S.best = Math.max(S.best || 0, S.streak);
      if (S.streak >= 6) mult *= 1.5; else if (S.streak >= 3) mult *= 1.25;
      const earned = Math.round(base * mult);
      const gain = Math.max(0, earned - (s.xp || 0));
      const before = rankIx(S.xp);
      s.ok = true; s.f = f; s.stars = Math.max(s.stars || 0, st2); s.xp = Math.max(s.xp || 0, earned);
      S.xp += gain; if (g.dynamic) S.dyn = (S.dyn || 0) + 1;
      save(); updateTop(); updateStreak();
      showFb(k, g.msgs);
      card.classList.add('ok'); setBadge(k);
      const br = $('.b-check', card).getBoundingClientRect();
      burst(br.left + br.width / 2, br.top + br.height / 2, 40);
      if (gain) xpFloat(br.left, br.top - 10, '+' + gain + ' XP' + (S.streak >= 3 ? '  ×' + (S.streak >= 6 ? '1.5' : '1.25') + ' streak' : ''));
      if (G && !RM) G.fromTo(card, { boxShadow: '0 0 0 2px rgba(244,217,160,.9), 0 0 60px rgba(244,217,160,.35)' }, { boxShadow: '0 0 0 1px rgba(244,217,160,.3), 0 0 0px rgba(244,217,160,0)', duration: 1.4, ease: 'power2.out', clearProps: 'boxShadow' });
      const after = rankIx(S.xp);
      checkBadges();
      refresh();
      if (qDone(q)) {
        const w = $('#why-' + q.n, root); if (w) w.hidden = false;
        if (!opts.sprint) setTimeout(() => wrapCard(q, qStars(q)), 450);
        if (opts.onDone) opts.onDone(q);
      } else {
        const nx = q.parts.findIndex((pp, j) => j > k && !pst(q, pp.id).ok);
        const tgt = nx >= 0 ? nx : q.parts.findIndex(pp => !pst(q, pp.id).ok);
        if (tgt >= 0) { setActive(tgt); setTimeout(() => { eds[tgt].ta.focus(); cards[tgt].scrollIntoView({ block: 'nearest' }); }, 300); }
      }
      if (after > before) setTimeout(() => promoCard(RANKS[after][0]), qDone(q) ? 3200 : 600);
      if (opts.onCheck) opts.onCheck();
    }
    function showFb(k, msgs) {
      const fb = $('.fb', cards[k]);
      fb.innerHTML = msgs.map(m => `<div class="msg ${m.t}">${esc(m.m)}</div>`).join('');
      if (G && !RM) G.from($$('.msg', fb), { opacity: 0, y: -6, duration: .3, stagger: .06 });
    }
    function setBadge(k) {
      const card = cards[k]; const s = pst(q, q.parts[k].id);
      let b = $('.okbadge', card); if (!b) { b = document.createElement('div'); b.className = 'okbadge'; card.appendChild(b); }
      b.innerHTML = `PRINTED ${stars(s.stars)}`;
      if (G && !RM) G.from(b, { scale: 2.2, opacity: 0, rotation: -12, duration: .5, ease: 'back.out(2)' });
    }
    function hint(k) {
      const p = q.parts[k], s = pst(q, p.id), box = $('.hintbox', cards[k]);
      const max = opts.sprint ? 1 : 2;
      if (s.h < max) s.h++;
      save();
      let h = '';
      if (s.h >= 1) h += `<div><b style="color:var(--gold)">Hint.</b> ${rich(q, p.hint || 'Look at the compulsory functions for this question.')}</div>`;
      if (s.h >= 2) h += `<div><b style="color:var(--gold)">Shape of the answer.</b> <code>${esc(skeleton(RT.refFormula(q, BOOK, k)))}</code></div>`;
      box.innerHTML = h;
      if (s.h >= max) $('.b-hint', cards[k]).disabled = true;
      if (s.h >= 2 && !opts.sprint) $('.b-sol', cards[k]).hidden = false;
    }
    function solution(k, fromBtn) {
      const p = q.parts[k], s = pst(q, p.id);
      if (fromBtn && !s.ok) { s.rev = true; save(); }
      const box = $('.solbox', cards[k]);
      const ref = RT.refFormula(q, BOOK, k);
      box.innerHTML = `<div class="sol"><b>MODEL ANSWER</b><code>${esc(ref)}</code>${p.kind === 'col' ? `<div class="muted" style="font-size:12.5px;margin-top:6px">Spills over ${esc(lay.parts[k].range)}. Writing the row-${lay.parts[k].r + 1} version and filling down works too.</div>` : ''}<div class="why">${esc(q.why || '')}</div><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm s-use">Copy into the formula bar</button><button class="btn sm s-steps">Show steps</button></div>${s.ok ? '' : '<div class="muted" style="font-size:12px;margin-top:6px">Revealed: this part now scores 1 star and no XP. Type it yourself to finish the scene.</div>'}</div>`;
      $('.s-use', box).onclick = () => { eds[k].ta.value = ref; eds[k].ta.focus(); texts[k] = ref; pst(q, p.id).f = ref; save(); eds[k].paint(); schedule(); };
      $('.s-steps', box).onclick = () => openSteps(ref, stepCtx(k));
      if (G && !RM) G.from(box.firstChild, { opacity: 0, y: 10, duration: .35 });
    }
    function stepCtx(k) {
      const P = lay.parts[k];
      // env with prior parts
      const chosen = q.parts.map((p, j) => j < k ? (pst(q, p.id).ok ? pst(q, p.id).f : RT.refFormula(q, BOOK, j)) : null);
      const { env: e } = RT.buildPrior(q, BOOK, inVals(), chosen, k, seededMaker(qSeed(q))());
      return { sheet: q.sheet, row: P.r, col: P.c, overlay: e.overlay, spills: e.spills };
    }
    function steps(k) {
      const f = (texts[k] || '').trim();
      if (!f || f === '=') { toast('Type a formula first, then step through it.'); return; }
      S.steps = (S.steps || 0) + 1; save(); checkBadges();
      openSteps(f.startsWith('=') ? f : '=' + f, stepCtx(k));
    }
    // restore state
    q.parts.forEach((p, k) => { const s = pst(q, p.id); if (s.ok) { cards[k].classList.add('ok'); setBadge(k); } if (s.h) { const hh = s.h; s.h = 0; for (let i = 0; i < hh; i++) hint(k); } if (s.rev || (s.t >= 2 && !opts.sprint)) { const b = $('.b-sol', cards[k]); if (b) b.hidden = false; } if (s.rev && !opts.sprint) solution(k, false); });
    refresh();
    return { refresh, root };
  }
  function partHTML(q, p, k) {
    const P = RT.layout(q, BOOK).parts[k];
    const where = p.kind === 'col' ? `Answer column ${P.range}` : p.kind === 'block' ? `Spills from ${P.anchor}` : `Answer cell ${P.anchor}`;
    return `<div class="part" data-k="${k}">
      <div class="ph"><span class="pid">(${p.id})</span><span class="ask">${rich(q, p.ask)}</span><span class="where">${esc(where)}</span></div>
      <div class="fbar"><span class="fx">fx</span><div class="editor"><pre aria-hidden="true"></pre><textarea rows="1" spellcheck="false" autocomplete="off" autocapitalize="off" id="ed-${q.n}-${p.id}" aria-label="Formula for part ${p.id}" placeholder="=…"></textarea></div><div class="ac" hidden></div></div>
      <div class="sig"></div>
      <div class="prev"><span class="lab">Live</span><span class="v"></span></div><p class="pwords" aria-live="polite"></p>
      <div class="actions"><button class="btn amber sm b-check">Check <kbd style="border-color:rgba(0,0,0,.3);color:#1B1008">Enter</kbd></button><button class="btn sm b-hint">Hint</button><button class="btn sm b-steps">Show steps</button><span class="sp"></span><button class="btn ghost sm b-sol" hidden>Solution</button></div>
      <div class="fb"></div><div class="hintbox"></div><div class="solbox"></div>
    </div>`;
  }
  function skeleton(f) {
    try {
      const ast = XL.parse(f);
      const S2 = n => {
        if (!n) return '';
        if (n.t === 'fn') return n.name + '(' + n.args.map(a => a && (a.t === 'fn' || a.t === 'bin' && hasFn(a)) ? S2(a) : '▢').join(', ') + ')';
        if (n.t === 'bin') return S2(n.l) + ' ' + n.op + ' ' + S2(n.r);
        if (n.t === 'paren') return '(' + S2(n.e) + ')';
        if (n.t === 'un') return '-' + S2(n.e);
        return '▢';
      };
      const hasFn = n => { let f2 = false; XL.walk(n, x => { if (x.t === 'fn') f2 = true; }); return f2; };
      return '=' + S2(ast);
    } catch (e) { return f; }
  }
  // highlighter (tolerant)
  function hilite(text) {
    let out = '', i = 0; const n = text.length; const seen = {}; let idx = 0;
    const RCOL = ['var(--rc1)', 'var(--rc2)', 'var(--rc3)', 'var(--rc4)', 'var(--rc5)', 'var(--rc6)'];
    const reRef = /^(?:(?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*)!)?\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?#?|^(?:(?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*)!)?\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}/;
    while (i < n) {
      const rest = text.slice(i); let m;
      if (rest[0] === '"') { let j = 1; while (j < rest.length) { if (rest[j] === '"') { if (rest[j + 1] === '"') { j += 2; continue; } j++; break; } j++; } out += `<span class="tk-str">${esc(rest.slice(0, j))}</span>`; i += j; continue; }
      if ((m = /^[A-Za-z_][A-Za-z0-9_.]*(?=\s*\()/.exec(rest))) { const known = !!XL.F[m[0].toUpperCase()] || !!XL.SPECIAL[m[0].toUpperCase()]; out += `<span class="tk-fn${known ? '' : ' tk-bad'}">${esc(m[0])}</span>`; i += m[0].length; continue; }
      if ((m = reRef.exec(rest)) && !/^[A-Za-z]/.test(rest.slice(m[0].length, m[0].length + 1) || '')) {
        const key = m[0].replace(/\$/g, '').toUpperCase().replace(/^'(.*)'!/, '$1!');
        if (!(key in seen)) seen[key] = idx++ % 6;
        out += `<span style="color:${RCOL[seen[key]]}">${esc(m[0])}</span>`; i += m[0].length; continue;
      }
      if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?/i.exec(rest))) { out += `<span class="tk-num">${esc(m[0])}</span>`; i += m[0].length; continue; }
      if ((m = /^#(N\/A|VALUE!|REF!|DIV\/0!|NUM!|NAME\?|CALC!|SPILL!)/.exec(rest))) { out += `<span class="tk-err">${esc(m[0])}</span>`; i += m[0].length; continue; }
      if ((m = /^(TRUE|FALSE)\b/i.exec(rest))) { out += `<span class="tk-num">${esc(m[0])}</span>`; i += m[0].length; continue; }
      if (/[+\-*/^&=<>(),:;{}]/.test(rest[0])) { out += `<span class="tk-op">${esc(rest[0])}</span>`; i++; continue; }
      out += esc(rest[0]); i++;
    }
    return out;
  }
  function callContext(before) {
    const stack = []; let inStr = false, word = '';
    for (let i = 0; i < before.length; i++) {
      const c = before[i];
      if (inStr) { if (c === '"') inStr = false; continue; }
      if (c === '"') { inStr = true; word = ''; continue; }
      if (/[A-Za-z0-9_.]/.test(c)) { word += c; continue; }
      if (c === '(') { stack.push({ name: word.toUpperCase(), arg: 0 }); word = ''; continue; }
      if (c === ')') { stack.pop(); word = ''; continue; }
      if (c === ',' && stack.length) { stack[stack.length - 1].arg++; }
      word = '';
    }
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name) return stack[i];
    return null;
  }
  function toggleAbs(ta) {
    const v = ta.value, pos = ta.selectionStart;
    const re = /\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?/g; let m;
    while ((m = re.exec(v))) {
      const s = m.index, e = s + m[0].length;
      if (/[A-Za-z0-9_.]/.test(v[s - 1] || '')) continue;
      if (pos < s || pos > e) continue;
      const cells = m[0].split(':');
      const f = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(cells[0]);
      const st = (f[1] ? 2 : 0) + (f[3] ? 1 : 0);
      const nxt = { 0: 3, 3: 1, 1: 2, 2: 0 }[st];
      const rep = cells.map(c => { const x = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(c); return (nxt & 2 ? '$' : '') + x[1] + (nxt & 1 ? '$' : '') + x[2]; }).join(':');
      ta.value = v.slice(0, s) + rep + v.slice(e);
      const c = s + rep.length; ta.setSelectionRange(c, c); return;
    }
  }
  function updateStreak() { }



  /* ================= badges ================= */
  const BADGES = {
    first: ['First take', 'Solved your first part.'], dyn10: ['No hard-coding', '10 answers that stayed right when the inputs changed.'],
    text: ['Text surgeon', 'Finished every Act II drill.'], search: ['Lookup specialist', 'Finished every Act IV drill.'],
    combos: ['Combo artist', 'Finished every Act VII drill.'], F: ['Foundation wrapped', 'Solved Q1 to Q30.'], B: ['Business wrapped', 'Solved Q31 to Q70.'], I: ['Integrated wrapped', 'Solved Q71 to Q100.'],
    steps: ["Director's cut", 'Stepped through 10 formulas.'], streak10: ['On a roll', '10 correct parts in a row.'], sprint: ['Sprint survivor', 'Scored 70% or more in an exam sprint.']
  };
  function award(id) { if (S.badges.includes(id)) return; S.badges.push(id); save(); toast('Badge earned: ' + BADGES[id][0]); }
  function checkBadges() {
    if (S.xp > 0) award('first');
    if ((S.dyn || 0) >= 10) award('dyn10');
    if ((S.steps || 0) >= 10) award('steps');
    if ((S.best || 0) >= 10) award('streak10');
    const actDone = a => LS.filter(l => l.act === a).every(lessonDone);
    if (actDone('II')) award('text'); if (actDone('IV')) award('search'); if (actDone('VII')) award('combos');
    ['F', 'B', 'I'].forEach(lv => { if (QS.filter(q => q.lv === lv).every(qDone)) award(lv); });
  }


  /* ================= evaluate-steps ================= */
  function buildSteps(f, c) {
    const ast = XL.parse(f);
    const ctx = { book: BOOK, sheet: c.sheet, row: c.row || 0, col: c.col || 0, overlay: c.overlay || new Map(), spills: c.spills || new Map(), rng: seededMaker(7)(), extentRows: () => 0 };
    const steps = [];
    (function visit(n) {
      if (!n) return;
      if (n.t === 'fn') { n.args.forEach(visit); push(n); }
      else if (n.t === 'bin') { visit(n.l); visit(n.r); push(n); }
      else if (n.t === 'un' || n.t === 'pct') { visit(n.e); push(n); }
      else if (n.t === 'paren') visit(n.e);
      else if (n.t === 'ref' && n.kind === 'cell' && !n.spill) push(n);
    })(ast);
    function push(n) { let v; try { v = XL.finalize(XL.evaluate(n, ctx), ctx); } catch (e) { v = XL.E['#VALUE!']; } steps.push({ n, v }); }
    return { ast, steps };
  }
  function stepHTML(ast, steps, i, phase) {
    const sub = new Map();
    for (let j = 0; j < i + (phase ? 1 : 0); j++) sub.set(steps[j].n, '\u0003' + fmtVal(steps[j].v, 3) + '\u0004');
    const cur = steps[i] ? steps[i].n : null;
    const txt = XL.print(ast, { sub, wrap: (n, s) => (n === cur && !phase) ? '\u0001' + s + '\u0002' : s });
    return esc(txt).replace(/\u0001/g, '<span class="cur">').replace(/\u0002/g, '</span>').replace(/\u0003/g, '<span class="val">').replace(/\u0004/g, '</span>');
  }
  function stepCaption(st) {
    const n = st.n; let what;
    if (n.t === 'fn') what = n.name; else if (n.t === 'ref') what = 'Cell ' + XL.refText(n); else if (n.t === 'bin') what = ({ '&': 'Joining', '=': 'Comparing', '<>': 'Comparing', '<': 'Comparing', '>': 'Comparing', '<=': 'Comparing', '>=': 'Comparing', '+': 'Adding', '-': 'Subtracting', '*': 'Multiplying', '/': 'Dividing', '^': 'Power' })[n.op] || n.op; else what = 'Result';
    return what + ' → ' + fmtVal(st.v, 4);
  }
  function stepper(el, f, c, auto) {
    let built; try { built = buildSteps(f, c); } catch (e) { el.innerHTML = `<div class="msg bad">${esc(e.message)}</div>`; return { stop() { } }; }
    const { ast, steps } = built;
    let i = 0, phase = 0, playing = false, tm = 0;
    el.innerHTML = `<div class="evalf"></div><div class="evalcap"></div><div class="evalctl"><button class="btn sm e-back">← Back</button><button class="btn amber sm e-next">Next step →</button><button class="btn sm e-play">Play</button><button class="btn ghost sm e-reset">Restart</button><span class="cnt"></span></div>`;
    const F = $('.evalf', el), cap = $('.evalcap', el), cnt = $('.cnt', el);
    function draw() {
      if (!steps.length) { F.innerHTML = esc(XL.print(ast)); cap.textContent = 'Nothing to evaluate: this formula is a single value.'; return; }
      const done = i >= steps.length;
      F.innerHTML = done ? stepHTML(ast, steps, steps.length - 1, 1) : stepHTML(ast, steps, i, phase);
      cap.textContent = done ? 'Final result: ' + fmtVal(steps[steps.length - 1].v, 6) : (phase ? stepCaption(steps[i]) : 'Next: evaluate the highlighted part');
      cnt.textContent = Math.min(i + 1, steps.length) + ' / ' + steps.length;
      if (G && !RM) { const v = $('.val:last-of-type', F); if (phase && v) G.from(v, { scale: 1.3, color: '#fff', duration: .35 }); }
    }
    const next = () => { if (i >= steps.length) return false; if (!phase) phase = 1; else { phase = 0; i++; } draw(); return i < steps.length; };
    const back = () => { if (phase) phase = 0; else if (i > 0) { i--; phase = 1; } draw(); };
    const play = () => { playing = !playing; $('.e-play', el).textContent = playing ? 'Pause' : 'Play'; const loop = () => { if (!playing) return; if (next() || phase) tm = setTimeout(loop, phase ? 900 : 650); else { playing = false; $('.e-play', el).textContent = 'Play'; } }; if (playing) loop(); };
    $('.e-next', el).onclick = next; $('.e-back', el).onclick = back; $('.e-play', el).onclick = play; $('.e-reset', el).onclick = () => { i = 0; phase = 0; draw(); };
    draw();
    if (auto) setTimeout(play, 600);
    return { stop() { playing = false; clearTimeout(tm); } };
  }
  function openSteps(f, c) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="box" role="dialog" aria-label="Evaluate formula" data-lenis-prevent><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h3>Evaluate, step by step</h3><button class="btn ghost sm x">Close</button></div><p class="muted" style="margin:0;font-size:13.5px">Excel works from the innermost brackets outward. Each step replaces a piece with its value, like Formulas → Evaluate Formula in Excel.</p><div class="st"></div></div>`;
    document.body.appendChild(m);
    const sp = stepper($('.st', m), f, c, false);
    const close = () => { sp.stop(); m.remove(); removeEventListener('keydown', kd); };
    const kd = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') $('.e-next', m).click(); if (e.key === 'ArrowLeft') $('.e-back', m).click(); };
    addEventListener('keydown', kd);
    $('.x', m).onclick = close; m.addEventListener('mousedown', e => { if (e.target === m) close(); });
    if (G && !RM) G.from($('.box', m), { y: 30, opacity: 0, duration: .35, ease: 'power3.out' });
    $('.e-next', m).focus();
  }

  /* ================= demos ================= */
  let demoTL = null, demoStepper = null;
  function playDemo(stage, sub, form, l) {
    if (demoTL) { demoTL.kill(); demoTL = null; }
    if (demoStepper) { demoStepper.stop(); demoStepper = null; }
    stage.innerHTML = ''; sub.textContent = '';
    const d = l.demo; if (!d) return;
    const cap = t => { if (!G || RM) { sub.textContent = t; return; } G.to(sub, { opacity: 0, duration: .15, onComplete: () => { sub.textContent = t; G.to(sub, { opacity: 1, duration: .25 }); } }); };
    form.textContent = demoFormula(d, l); form.hidden = !form.textContent;
    if (d.kind === 'eval') { const box = document.createElement('div'); box.style.width = '100%'; stage.appendChild(box); demoStepper = stepper(box, d.f, { sheet: d.sheet, row: 1, col: 40 }, true); sub.textContent = 'Watch Excel evaluate it from the inside out'; return; }
    const tl = G && !RM ? G.timeline() : null; demoTL = tl;
    const fn = DEMO[d.kind]; if (!fn) return;
    fn(stage, d, tl, cap, l);
    if (!tl) cap('');
  }
  function demoFormula(d, l) {
    switch (d.kind) {
      case 'chars': return d.op === 'concat' ? '=CONCAT(' + d.pieces.map(p => '"' + p + '"').join(', ') + ')' : d.op === 'split' ? `=TEXTSPLIT("${d.text}", "${d.delim}")` : `=${d.op === 'trim' ? 'TRIM' : d.op.toUpperCase()}("${d.text}"${d.n ? ', ' + d.n : ''})`;
      case 'dice': return `=RANDBETWEEN(${d.lo}, ${d.hi})  in each of ${d.n} cells`;
      case 'spill': return `=SEQUENCE(${d.rows}, ${d.cols}, ${d.start}, ${d.step})`;
      case 'vlookup': return `=VLOOKUP("${d.find}", A2:D7, ${d.col}, FALSE)`;
      case 'xlookup': return `=XLOOKUP("${d.find}", ${XL.numToCol(d.searchCol - 1)}2:${XL.numToCol(d.searchCol - 1)}7, ${XL.numToCol(d.returnCol - 1)}2:${XL.numToCol(d.returnCol - 1)}7)`;
      case 'match': return `=MATCH("${d.find}", B1:G1, 0)`;
      case 'index': return `=INDEX(B2:E5, ${d.r}, ${d.c})`;
      case 'twoway': return `=INDEX(B2:E5, MATCH("${d.rowFind}", A2:A5, 0), MATCH("${d.colFind}", B1:E1, 0))`;
      case 'choosecols': return `=CHOOSECOLS(A1:D6, ${d.pick.join(', ')})`;
      case 'columns': return `=COLUMNS(A1:${XL.numToCol(d.head.length - 1)}1)`;
      case 'counta': return `=COUNTA(A1:A${d.list.length})`;
      case 'unique': return `=UNIQUE(A1:A${d.list.length})`;
      case 'pairs': return `=SUMPRODUCT(A2:A${d.a.length + 1}, B2:B${d.b.length + 1})`;
      case 'line': return `=PERCENTRANK.INC(values, ${d.x})`;
      case 'fork': return `=IF(${d.label}${d.test}, "${d.t}", "${d.f}")`;
      case 'fill': return '=K2/SUM($K$2:$K$121)';
      case 'cells': return 'K2 · K2:K6 · =SUM(K2:K6)';
      case 'eval': return d.f + '   on ' + d.sheet;
      case 'filter': {
        const t = d.tests.map(x => [XL.numToCol(x.col) + '2:' + XL.numToCol(x.col) + '8', x.op === '=' ? `"${x.v}"` : `"${x.op}${x.v}"`]);
        const vr = d.valCol !== undefined ? XL.numToCol(d.valCol) + '2:' + XL.numToCol(d.valCol) + '8' : '';
        if (d.agg === 'count') return d.tests.length > 1 ? `=COUNTIFS(${t.map(x => x.join(', ')).join(', ')})` : `=COUNTIF(${t[0].join(', ')})`;
        if (d.tests.length > 1) return `=${d.agg === 'sum' ? 'SUMIFS' : 'AVERAGEIFS'}(${vr}, ${t.map(x => x.join(', ')).join(', ')})`;
        return `=${d.agg === 'sum' ? 'SUMIF' : 'AVERAGEIF'}(${t[0].join(', ')}, ${vr})`;
      }
    }
    return '';
  }
  const fmtN = v => typeof v === 'number' ? (Number.isInteger(v) ? v.toLocaleString('en-IN') : (Math.round(v * 100) / 100).toLocaleString('en-IN')) : v;
  function dtable(head, rows, opt) {
    opt = opt || {};
    return `<table class="dtable"><thead><tr>${opt.rn ? '<th></th>' : ''}${head.map((x, j) => `<th data-c="${j}">${opt.letters ? XL.numToCol(j) + ' · ' : ''}${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${opt.rn ? `<th>${i + 1}</th>` : ''}${r.map((v, j) => `<td data-r="${i}" data-c="${j}">${esc(fmtN(v))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const td = (st, r, c) => st.querySelector(`td[data-r="${r}"][data-c="${c}"]`);
  const addC = (tl, els, c, at) => { els = [].concat(els).filter(Boolean); if (tl) tl.call(() => els.forEach(e => e.classList.add(c)), null, at); else els.forEach(e => e.classList.add(c)); };
  const remC = (tl, els, c, at) => { els = [].concat(els).filter(Boolean); if (tl) tl.call(() => els.forEach(e => e.classList.remove(c)), null, at); else els.forEach(e => e.classList.remove(c)); };
  const capAt = (tl, cap, t, at) => { if (tl) tl.call(() => cap(t), null, at); };
  const setTxt = (tl, el, t, at) => { if (tl) tl.call(() => { el.innerHTML = t; }, null, at); else el.innerHTML = t; };
  const DEMO = {
    cells(st, d, tl, cap) {
      const cols = ['I', 'J', 'K', 'L'], vals = [[4670, .05, 115349, 82565.6], [1267, .1, 28507.5, 21539], [2121, .15, 50479.8, 40383.84], [3992, 0, 31936, 21716.48], [4866, .05, 13868.1, 9926.64]];
      let h = '<div class="dcol"><div class="mgrid" style="grid-template-columns:repeat(5,auto)"><div class="h"></div>' + cols.map(c => `<div class="h">${c}</div>`).join('');
      vals.forEach((r, i) => { h += `<div class="h">${i + 2}</div>` + r.map((v, j) => `<div data-r="${i}" data-c="${j}">${fmtN(v)}</div>`).join(''); });
      h += '</div><div class="result" id="res"></div></div>';
      st.innerHTML = h;
      const cell = (r, c) => st.querySelector(`.mgrid div[data-r="${r}"][data-c="${c}"]`), res = $('#res', st);
      if (!tl) { cell(0, 2).classList.add('gl'); return; }
      capAt(tl, cap, 'Column K, row 2: the cell is called K2', 0);
      addC(tl, cell(0, 2), 'gl', .4); tl.fromTo(cell(0, 2), { scale: 1 }, { scale: 1.18, yoyo: true, repeat: 1, duration: .25 }, .4);
      setTxt(tl, res, '<span class="lbl">ADDRESS</span>K2', .6);
      capAt(tl, cap, 'Drag from K2 to K6 and you have a range: K2:K6', 2);
      remC(tl, cell(0, 2), 'gl', 2);
      for (let i = 0; i < 5; i++) addC(tl, cell(i, 2), 'hl', 2.2 + i * .2);
      setTxt(tl, res, '<span class="lbl">RANGE</span>K2:K6', 2.4);
      capAt(tl, cap, 'Functions eat ranges: =SUM(K2:K6) adds all five', 3.8);
      setTxt(tl, res, '<span class="lbl">=SUM(K2:K6)</span><span class="bignum" style="font-size:38px">' + fmtN(vals.reduce((a, r) => a + r[2], 0)) + '</span>', 4.1);
      tl.from(res, { scale: .8, opacity: 0, duration: .4 }, 4.1);
    },
    chars(st, d, tl, cap) {
      if (d.op === 'concat') {
        st.innerHTML = `<div class="dcol"><div class="chars" id="pcs">${d.pieces.map(p => `<div class="cell" style="min-width:${Math.max(40, p.length * 13)}px">${p === ' ' ? '<span style="color:var(--amber2)">space</span>' : esc(p)}</div>`).join('')}</div><div class="result" id="res"></div></div>`;
        const pcs = $$('#pcs .cell', st), res = $('#res', st);
        if (!tl) { res.innerHTML = '"' + esc(d.pieces.join('')) + '"'; return; }
        tl.set(pcs, { x: i => (i - 1) * 60, opacity: 0 });
        capAt(tl, cap, 'Three separate pieces of text', 0); tl.to(pcs, { opacity: 1, duration: .4, stagger: .2 }, .1);
        capAt(tl, cap, 'CONCAT pushes them together, in order', 1.2); tl.to(pcs, { x: 0, duration: .8, ease: 'power3.inOut' }, 1.3);
        capAt(tl, cap, 'The space only exists because it was given as its own piece', 2.4); addC(tl, pcs[1], 'hl', 2.4);
        setTxt(tl, res, '<span class="lbl">RESULT</span>"' + esc(d.pieces.join('')) + '"', 3.6); tl.from(res, { opacity: 0, y: 10, duration: .4 }, 3.6);
        capAt(tl, cap, 'The & operator does the same: "Riya"&" "&"Sharma"', 4.4);
        return;
      }
      const chars = d.text.split('');
      st.innerHTML = `<div class="dcol"><div class="chars" id="cs">${chars.map(ch => `<div class="ch ${ch === ' ' ? 'sp' : ''}">${ch === ' ' ? '·' : esc(ch)}</div>`).join('')}</div><div class="result" id="res"></div></div>`;
      const cs = $$('#cs .ch', st), res = $('#res', st);
      const fin = t => setTxt(tl, res, '<span class="lbl">RESULT</span>' + t, tl ? tl.duration() + .2 : 0);
      if (d.op === 'left' || d.op === 'right') {
        const sel = d.op === 'left' ? cs.slice(0, d.n) : cs.slice(cs.length - d.n);
        const keep = d.op === 'left' ? d.text.slice(0, d.n) : d.text.slice(-d.n);
        if (!tl) { sel.forEach(c => c.classList.add('gl')); res.innerHTML = '"' + esc(keep) + '"'; return; }
        capAt(tl, cap, d.op === 'left' ? 'Start counting from the first character' : 'Start counting from the last character', 0);
        (d.op === 'left' ? sel : sel.slice().reverse()).forEach((c, i) => { addC(tl, c, 'hl', .5 + i * .28); tl.fromTo(c, { y: 0 }, { y: -8, yoyo: true, repeat: 1, duration: .12 }, .5 + i * .28); });
        const t1 = .6 + d.n * .28;
        capAt(tl, cap, 'Keep ' + d.n + ' characters, drop the rest', t1);
        tl.to(cs.filter(c => !sel.includes(c)), { opacity: .15, duration: .4 }, t1);
        addC(tl, sel, 'gl', t1 + .5);
        fin('"' + esc(keep) + '"'); tl.from(res, { opacity: 0, y: 10, duration: .4 }, tl.duration());
        capAt(tl, cap, 'The result is text, so "' + keep + '" keeps any leading zeros', tl.duration() + .3);
      } else if (d.op === 'len') {
        if (!tl) { res.innerHTML = String(d.text.length); return; }
        res.innerHTML = '<span class="lbl">LEN</span><span class="bignum">0</span>'; const bn = $('.bignum', res);
        capAt(tl, cap, 'LEN counts every character, one by one', 0);
        cs.forEach((c, i) => { addC(tl, c, 'hl', .3 + i * .18); setTxt(tl, bn, String(i + 1), .3 + i * .18); if (c.classList.contains('sp')) capAt(tl, cap, 'Spaces count too', .3 + i * .18); });
        capAt(tl, cap, '"' + d.text + '" has ' + d.text.length + ' characters', .5 + cs.length * .18);
        tl.fromTo(bn, { scale: 1 }, { scale: 1.3, yoyo: true, repeat: 1, duration: .2 }, .5 + cs.length * .18);
      } else if (d.op === 'trim') {
        const remove = []; chars.forEach((ch, i) => { if (ch !== ' ') return; const lead = chars.slice(0, i).every(x => x === ' '); const trail = chars.slice(i).every(x => x === ' '); const dbl = chars[i - 1] === ' '; if (lead || trail || dbl) remove.push(cs[i]); });
        const out = d.text.replace(/ +/g, ' ').trim();
        if (!tl) { remove.forEach(c => c.remove()); res.innerHTML = '"' + esc(out) + '"'; return; }
        capAt(tl, cap, 'Spaces at the ends, and extra spaces between words, are the problem', 0);
        cs.forEach(c => { if (c.classList.contains('sp')) addC(tl, c, 'hl', .4); });
        capAt(tl, cap, 'TRIM deletes the ends and keeps one space between words', 1.6);
        remC(tl, cs.filter(c => c.classList.contains('sp') && !remove.includes(c)), 'hl', 1.6);
        tl.to(remove, { width: 0, marginLeft: -4, opacity: 0, duration: .55, stagger: .06, ease: 'power2.in' }, 1.9);
        fin('"' + esc(out) + '"'); tl.from(res, { opacity: 0, y: 10, duration: .4 }, tl.duration());
        capAt(tl, cap, 'Capitals are untouched. PROPER or UPPER fixes those', tl.duration() + .3);
      } else if (d.op === 'upper' || d.op === 'lower') {
        const out = d.op === 'upper' ? d.text.toUpperCase() : d.text.toLowerCase();
        if (!tl) { cs.forEach((c, i) => c.textContent = out[i]); res.innerHTML = '"' + esc(out) + '"'; return; }
        capAt(tl, cap, d.op === 'upper' ? 'Every letter becomes a capital' : 'Every letter becomes small', 0);
        cs.forEach((c, i) => { if (out[i] === chars[i]) return; tl.to(c, { rotationX: 90, duration: .12 }, .3 + i * .09).call(() => { c.textContent = out[i]; c.classList.add('gl'); }, null, .42 + i * .09).to(c, { rotationX: 0, duration: .12 }, .42 + i * .09); });
        capAt(tl, cap, 'Digits and symbols stay exactly as they were', .6 + cs.length * .09);
        fin('"' + esc(out) + '"');
      } else if (d.op === 'split') {
        const pieces = d.text.split(d.delim);
        const dl = cs.filter((c, i) => chars[i] === d.delim);
        res.innerHTML = `<div class="cells" style="grid-template-columns:repeat(${pieces.length},auto)">${pieces.map(p => `<div class="cell">${esc(p)}</div>`).join('')}</div>`;
        const outc = $$('.cell', res);
        if (!tl) return;
        tl.set(outc, { opacity: 0, y: -20 });
        capAt(tl, cap, 'Find every "' + d.delim + '" in the text', 0); addC(tl, dl, 'hl', .4); tl.fromTo(dl, { scale: 1 }, { scale: 1.3, yoyo: true, repeat: 1, duration: .18 }, .4);
        capAt(tl, cap, 'Cut there. Each piece spills into its own cell', 1.4);
        tl.to(outc, { opacity: 1, y: 0, duration: .45, stagger: .25, ease: 'back.out(2)' }, 1.6);
        capAt(tl, cap, 'The separators themselves are dropped', 2.8);
      }
    },
    dice(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol"><div class="cells" style="grid-template-columns:repeat(${Math.min(d.n, 8)},auto)">${Array.from({ length: d.n }, () => `<div class="cell">?</div>`).join('')}</div><div class="result" id="res"></div></div>`;
      const cells = $$('.cell', st); const rnd = () => d.lo + Math.floor(Math.random() * (d.hi - d.lo + 1));
      if (!tl) { cells.forEach(c => c.textContent = rnd()); return; }
      const roll = (at, label) => {
        capAt(tl, cap, label, at);
        const o = { t: 0 };
        tl.to(o, { t: 1, duration: 1.1, ease: 'none', onUpdate: () => cells.forEach((c, i) => { if (o.t < .5 + i * .06) c.textContent = rnd(); }) }, at);
        cells.forEach((c, i) => { tl.call(() => { c.textContent = rnd(); }, null, at + .55 + i * .066); tl.fromTo(c, { scale: 1.25, backgroundColor: 'rgba(200,121,44,.6)' }, { scale: 1, backgroundColor: 'rgba(244,217,160,.06)', duration: .35 }, at + .55 + i * .066); });
      };
      roll(0, 'Each cell rolls its own whole number from ' + d.lo + ' to ' + d.hi);
      capAt(tl, cap, 'Both ends are included: ' + d.lo + ' and ' + d.hi + ' can both appear', 1.9);
      roll(3.2, 'Change anything on the sheet and every cell rolls again');
      capAt(tl, cap, 'To freeze them: copy, then Paste Special → Values', 4.8);
    },
    spill(st, d, tl, cap) {
      const n = d.rows * d.cols;
      st.innerHTML = `<div class="dcol"><div class="cells" style="grid-template-columns:repeat(${d.cols},auto)">${Array.from({ length: n }, (_, i) => `<div class="cell ${i === 0 ? 'hl' : ''}">${i === 0 ? '=' : ''}</div>`).join('')}</div></div>`;
      const cells = $$('.cell', st);
      if (!tl) { cells.forEach((c, i) => c.textContent = d.start + d.step * i); return; }
      capAt(tl, cap, 'One formula, typed in one cell', 0);
      capAt(tl, cap, 'Start at ' + d.start + ', add ' + d.step + ' each time, across the row first', 1);
      cells.forEach((c, i) => { tl.call(() => { c.textContent = d.start + d.step * i; if (i) c.classList.add('gl'); }, null, 1 + i * .09); tl.from(c, { scale: .3, opacity: .2, duration: .25 }, 1 + i * .09); });
      capAt(tl, cap, d.rows + ' rows × ' + d.cols + ' columns spill out. Cells in the way would cause #SPILL!', 1.4 + n * .09);
    },
    vlookup(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows, { letters: true })}<div class="result" id="res"></div></div>`;
      const res = $('#res', st); const ri = d.rows.findIndex(r => r[0] === d.find);
      if (!tl) { td(st, ri, d.col - 1).classList.add('gl'); res.textContent = fmtN(d.rows[ri][d.col - 1]); return; }
      capAt(tl, cap, 'Look for "' + d.find + '" in the FIRST column only', 0);
      addC(tl, d.rows.map((_, i) => td(st, i, 0)), 'col', .3);
      for (let i = 0; i <= ri; i++) { addC(tl, td(st, i, 0), 'hl', .8 + i * .35); if (i < ri) remC(tl, td(st, i, 0), 'hl', .8 + (i + 1) * .35); }
      const t1 = .9 + ri * .35 + .4;
      capAt(tl, cap, 'Found it in row ' + (ri + 1) + ' of the table. Now count to column ' + d.col, t1);
      remC(tl, d.rows.map((_, i) => td(st, i, 0)), 'col', t1);
      for (let c = 1; c < d.col; c++) { addC(tl, td(st, ri, c), 'hl', t1 + .3 + c * .35); }
      addC(tl, td(st, ri, d.col - 1), 'gl', t1 + .4 + d.col * .35);
      setTxt(tl, res, '<span class="lbl">RESULT</span>' + esc(fmtN(d.rows[ri][d.col - 1])), t1 + .6 + d.col * .35);
      capAt(tl, cap, 'Column ' + d.col + ' of the table is ' + d.head[d.col - 1] + '. VLOOKUP can only move to the right', t1 + .6 + d.col * .35);
    },
    xlookup(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows, { letters: true })}<div class="result" id="res"></div></div>`;
      const res = $('#res', st), sc = d.searchCol - 1, rc = d.returnCol - 1; const ri = d.rows.findIndex(r => r[sc] === d.find);
      if (!tl) { td(st, ri, rc).classList.add('gl'); res.textContent = d.rows[ri][rc]; return; }
      capAt(tl, cap, 'You choose the column to search: ' + d.head[sc], 0);
      addC(tl, d.rows.map((_, i) => td(st, i, sc)), 'col', .3);
      for (let i = 0; i <= ri; i++) { addC(tl, td(st, i, sc), 'hl', .8 + i * .32); if (i < ri) remC(tl, td(st, i, sc), 'hl', .8 + (i + 1) * .32); }
      const t1 = 1.2 + ri * .32;
      capAt(tl, cap, '...and, separately, the column to return: ' + d.head[rc], t1);
      remC(tl, d.rows.map((_, i) => td(st, i, sc)), 'col', t1);
      addC(tl, d.rows.map((_, i) => td(st, i, rc)), 'col', t1 + .2);
      addC(tl, td(st, ri, rc), 'gl', t1 + 1);
      setTxt(tl, res, '<span class="lbl">RESULT</span>"' + esc(d.rows[ri][rc]) + '"', t1 + 1.2);
      capAt(tl, cap, 'The return column is to the LEFT. VLOOKUP could not do this', t1 + 1.3);
    },
    match(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol"><div class="cells" style="grid-template-columns:repeat(${d.list.length},auto)">${d.list.map(x => `<div class="cell">${esc(x)}</div>`).join('')}</div><div class="cells" style="grid-template-columns:repeat(${d.list.length},auto);margin-top:4px">${d.list.map((_, i) => `<div class="cell" style="background:none;border-color:transparent;color:var(--muted);font-size:12px;opacity:0">${i + 1}</div>`).join('')}</div><div class="result" id="res"></div></div>`;
      const cells = $$('.cells:first-child .cell', st), nums = $$('.cells:nth-child(2) .cell', st), res = $('#res', st); const k = d.list.indexOf(d.find);
      if (!tl) { cells[k].classList.add('gl'); res.textContent = k + 1; return; }
      capAt(tl, cap, 'Walk along the list looking for "' + d.find + '"', 0);
      for (let i = 0; i <= k; i++) { addC(tl, cells[i], 'hl', .5 + i * .4); tl.to(nums[i], { opacity: 1, duration: .2 }, .5 + i * .4); if (i < k) remC(tl, cells[i], 'hl', .5 + (i + 1) * .4); }
      addC(tl, cells[k], 'gl', .8 + k * .4);
      setTxt(tl, res, '<span class="lbl">POSITION</span><span class="bignum">' + (k + 1) + '</span>', 1 + k * .4);
      capAt(tl, cap, 'MATCH answers "where?": position ' + (k + 1) + ', not the word itself', 1.1 + k * .4);
    },
    index(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows)}<div class="result" id="res"></div></div>`;
      const res = $('#res', st); const R = d.rows.length, C = d.head.length;
      const val = d.rows[d.r - 1][d.c];
      if (!tl) { td(st, d.r - 1, d.c).classList.add('gl'); res.textContent = fmtN(val); return; }
      capAt(tl, cap, 'INDEX looks inside the numbers only (B2:E5)', 0);
      tl.to($$('td[data-c="0"]', st), { opacity: .35, duration: .3 }, .2);
      capAt(tl, cap, 'Row ' + d.r + ': count down inside the range', .9);
      for (let i = 0; i < d.r; i++) addC(tl, td(st, i, 1), 'hl', 1.1 + i * .3);
      for (let c = 1; c <= C - 1; c++) addC(tl, td(st, d.r - 1, c), 'hl', 1.3 + d.r * .3);
      remC(tl, Array.from({ length: d.r - 1 }, (_, i) => td(st, i, 1)), 'hl', 1.4 + d.r * .3);
      const t2 = 1.8 + d.r * .3;
      capAt(tl, cap, 'Column ' + d.c + ': count across inside the range', t2);
      for (let i = 0; i < R; i++) addC(tl, td(st, i, d.c), 'col', t2 + .2);
      addC(tl, td(st, d.r - 1, d.c), 'gl', t2 + 1);
      setTxt(tl, res, '<span class="lbl">RESULT</span>' + fmtN(val), t2 + 1.2);
      capAt(tl, cap, 'Where row ' + d.r + ' meets column ' + d.c + ': ' + d.rows[d.r - 1][0] + ', ' + d.head[d.c], t2 + 1.3);
    },
    twoway(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows)}<div class="result" id="res"></div></div>`;
      const res = $('#res', st); const ri = d.rows.findIndex(r => r[0] === d.rowFind); const ci = d.head.indexOf(d.colFind);
      if (!tl) { td(st, ri, ci).classList.add('gl'); res.textContent = fmtN(d.rows[ri][ci]); return; }
      capAt(tl, cap, 'MATCH #1 finds "' + d.rowFind + '" down the labels', 0);
      for (let i = 0; i <= ri; i++) { addC(tl, td(st, i, 0), 'hl', .4 + i * .32); if (i < ri) remC(tl, td(st, i, 0), 'hl', .4 + (i + 1) * .32); }
      const t1 = .8 + ri * .32;
      capAt(tl, cap, 'Row ' + (ri + 1) + '. MATCH #2 finds "' + d.colFind + '" across the header', t1);
      const ths = $$('thead th', st);
      for (let j = 1; j <= ci; j++) { tl.call(() => { ths.forEach(t => t.style.color = ''); ths[j].style.color = 'var(--amber2)'; }, null, t1 + .3 + j * .32); }
      const t2 = t1 + .6 + ci * .32;
      capAt(tl, cap, 'Column ' + ci + '. INDEX goes to the crossing', t2);
      for (let c = 1; c < d.head.length; c++) addC(tl, td(st, ri, c), 'col', t2 + .2);
      for (let r = 0; r < d.rows.length; r++) addC(tl, td(st, r, ci), 'col', t2 + .2);
      addC(tl, td(st, ri, ci), 'gl', t2 + .9);
      setTxt(tl, res, '<span class="lbl">RESULT</span>' + fmtN(d.rows[ri][ci]), t2 + 1.1);
      capAt(tl, cap, 'Change either label and the crossing moves. Nothing is hard-coded', t2 + 1.3);
    },
    choosecols(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows, { letters: true })}<div class="result" id="res" style="font-size:13px"></div></div>`;
      const res = $('#res', st); const pk = d.pick.map(p => p - 1);
      const outRows = d.rows.map(r => pk.map(j => r[j]));
      if (!tl) { res.innerHTML = dtable(pk.map(j => d.head[j]), outRows); return; }
      capAt(tl, cap, 'List the column numbers you want: ' + d.pick.join(' and '), 0);
      pk.forEach((j, n) => addC(tl, $$(`td[data-c="${j}"]`, st), 'gl', .5 + n * .5));
      capAt(tl, cap, 'Everything else is left out', 1.8);
      tl.to($$('td', st).filter(t => !pk.includes(+t.dataset.c)), { opacity: .15, duration: .4 }, 1.8);
      setTxt(tl, res, dtable(pk.map(j => d.head[j]), outRows), 2.6); tl.from(res, { opacity: 0, y: 12, duration: .4 }, 2.6);
      capAt(tl, cap, 'The result spills as a new, narrower table', 2.8);
    },
    columns(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol"><div class="cells" style="grid-template-columns:repeat(${d.head.length},auto)">${d.head.map(x => `<div class="cell" style="font-size:12px">${esc(x)}</div>`).join('')}</div><div class="result"><span class="lbl">COLUMNS</span><span class="bignum">0</span></div></div>`;
      const cells = $$('.cell', st), bn = $('.bignum', st);
      if (!tl) { bn.textContent = d.head.length; return; }
      capAt(tl, cap, 'COLUMNS just counts how wide the range is', 0);
      cells.forEach((c, i) => { addC(tl, c, 'hl', .4 + i * .3); setTxt(tl, bn, String(i + 1), .4 + i * .3); });
      capAt(tl, cap, 'It never looks at what is inside the cells', .8 + cells.length * .3);
    },
    counta(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol"><div class="cells">${d.list.map(x => `<div class="cell" style="min-width:110px">${x === '' ? '<span style="color:var(--mocha2)">(empty)</span>' : esc(x)}</div>`).join('')}</div><div class="result"><span class="lbl">COUNTA</span><span class="bignum">0</span></div></div>`;
      const cells = $$('.cells .cell', st), bn = $('.bignum', st);
      let n = 0;
      if (!tl) { bn.textContent = d.list.filter(x => x !== '').length; return; }
      capAt(tl, cap, 'COUNTA counts every cell that holds something', 0);
      d.list.forEach((x, i) => { if (x === '') tl.to(cells[i], { opacity: .25, duration: .2 }, .4 + i * .32); else { n++; const nn = n; addC(tl, cells[i], 'hl', .4 + i * .32); setTxt(tl, bn, String(nn), .4 + i * .32); } });
      capAt(tl, cap, 'Text and numbers both count. Empty cells are skipped', .8 + d.list.length * .32);
    },
    filter(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol">${dtable(d.head, d.rows, { letters: true })}<div class="result" id="res"></div></div>`;
      const res = $('#res', st);
      const test = (t, v) => t.op === '=' ? String(v).toLowerCase() === String(t.v).toLowerCase() : t.op === '>' ? v > t.v : t.op === '<' ? v < t.v : t.op === '>=' ? v >= t.v : v <= t.v;
      let alive = d.rows.map(() => true);
      if (!tl) { d.tests.forEach(t => d.rows.forEach((r, i) => { if (!test(t, r[t.col])) alive[i] = false; })); }
      let at = 0;
      d.tests.forEach((t, k) => {
        capAt(tl, cap, (k ? 'And also: ' : 'Condition: ') + d.head[t.col] + ' ' + (t.op === '=' ? 'is' : t.op) + ' ' + fmtN(t.v), at);
        addC(tl, d.rows.map((_, i) => td(st, i, t.col)), 'col', at + .2);
        const fail = d.rows.map((r, i) => i).filter(i => alive[i] && !test(t, d.rows[i][t.col]));
        fail.forEach(i => { alive[i] = false; });
        if (tl) tl.to(fail.flatMap(i => $$(`td[data-r="${i}"]`, st)), { opacity: .15, duration: .4 }, at + 1);
        remC(tl, d.rows.map((_, i) => td(st, i, t.col)), 'col', at + 1.6);
        at += 1.9;
      });
      const keep = d.rows.map((r, i) => i).filter(i => alive[i]);
      if (d.agg === 'count') {
        if (!tl) { res.innerHTML = '<span class="lbl">COUNT</span>' + keep.length; return; }
        res.innerHTML = '<span class="lbl">COUNT</span><span class="bignum">0</span>'; const bn = $('.bignum', res);
        capAt(tl, cap, 'Count the rows that passed every test', at);
        keep.forEach((i, n) => { addC(tl, $$(`td[data-r="${i}"]`, st), 'hl', at + .3 + n * .3); setTxt(tl, bn, String(n + 1), at + .3 + n * .3); });
        capAt(tl, cap, keep.length + ' rows match', at + .6 + keep.length * .3);
      } else {
        const vals = keep.map(i => d.rows[i][d.valCol]); const sum = vals.reduce((a, b) => a + b, 0);
        if (!tl) { res.innerHTML = fmtN(d.agg === 'sum' ? sum : sum / vals.length); return; }
        res.innerHTML = `<span class="lbl">${d.agg === 'sum' ? 'TOTAL' : 'AVERAGE'}</span><span class="bignum" style="font-size:36px">0</span>`; const bn = $('.bignum', res);
        capAt(tl, cap, (d.agg === 'sum' ? 'Add up ' : 'Average ') + d.head[d.valCol] + ' for the rows that are left', at);
        let run = 0;
        keep.forEach((i, n) => { run += d.rows[i][d.valCol]; const rr = run; addC(tl, td(st, i, d.valCol), 'gl', at + .4 + n * .4); setTxt(tl, bn, fmtN(rr), at + .4 + n * .4); });
        const t2 = at + .8 + keep.length * .4;
        if (d.agg === 'avg') { setTxt(tl, bn, fmtN(sum) + ' ÷ ' + keep.length, t2); setTxt(tl, bn, fmtN(sum / keep.length), t2 + 1); capAt(tl, cap, 'Total ÷ number of matching rows', t2); }
        else capAt(tl, cap, 'Only matching rows are added', t2);
      }
    },
    unique(st, d, tl, cap) {
      const seen = new Set(), uniq = [];
      st.innerHTML = `<div style="display:flex;gap:40px;align-items:flex-start"><div class="cells">${d.list.map(x => `<div class="cell" style="min-width:90px">${esc(x)}</div>`).join('')}</div><div class="cells" id="out"></div></div>`;
      const cells = $$('.cells:first-child .cell', st), out = $('#out', st);
      d.list.forEach(x => { if (!seen.has(x)) { seen.add(x); uniq.push(x); } });
      if (!tl) { out.innerHTML = uniq.map(x => `<div class="cell gl">${esc(x)}</div>`).join(''); return; }
      capAt(tl, cap, 'Read down the list, keeping each value the first time it appears', 0);
      const s2 = new Set();
      d.list.forEach((x, i) => {
        const at = .5 + i * .45;
        if (s2.has(x)) { tl.to(cells[i], { opacity: .2, textDecoration: 'line-through', duration: .25 }, at); }
        else { s2.add(x); addC(tl, cells[i], 'hl', at); tl.call(() => { const c = document.createElement('div'); c.className = 'cell gl'; c.textContent = x; out.appendChild(c); G.from(c, { x: -30, opacity: 0, duration: .3 }); }, null, at + .1); }
      });
      capAt(tl, cap, 'Repeats are dropped. ' + uniq.length + ' distinct values spill out', .8 + d.list.length * .45);
    },
    pairs(st, d, tl, cap) {
      st.innerHTML = `<div class="dcol"><table class="dtable"><thead><tr><th>${esc(d.la)}</th><th></th><th>${esc(d.lb)}</th><th></th><th>Product</th></tr></thead><tbody>${d.a.map((x, i) => `<tr><td data-r="${i}" data-c="0">${fmtN(x)}</td><th>×</th><td data-r="${i}" data-c="1">${fmtN(d.b[i])}</td><th>=</th><td data-r="${i}" data-c="2" style="opacity:0">${fmtN(x * d.b[i])}</td></tr>`).join('')}</tbody></table><div class="result"><span class="lbl">SUMPRODUCT</span><span class="bignum" style="font-size:34px">0</span></div></div>`;
      const bn = $('.bignum', st); let run = 0;
      const total = d.a.reduce((s, x, i) => s + x * d.b[i], 0);
      if (!tl) { bn.textContent = fmtN(total); $$('td[data-c="2"]', st).forEach(t => t.style.opacity = 1); return; }
      capAt(tl, cap, 'Pair the arrays row by row and multiply', 0);
      d.a.forEach((x, i) => { const at = .4 + i * .55; addC(tl, [td(st, i, 0), td(st, i, 1)], 'hl', at); tl.to(td(st, i, 2), { opacity: 1, duration: .25 }, at + .2); remC(tl, [td(st, i, 0), td(st, i, 1)], 'hl', at + .45); });
      const t2 = .6 + d.a.length * .55;
      capAt(tl, cap, 'Then add all the products together', t2);
      d.a.forEach((x, i) => { run += x * d.b[i]; const rr = run; addC(tl, td(st, i, 2), 'gl', t2 + .3 + i * .3); setTxt(tl, bn, fmtN(rr), t2 + .3 + i * .3); });
      capAt(tl, cap, 'One formula instead of a helper column plus SUM', t2 + .6 + d.a.length * .3);
    },
    line(st, d, tl, cap) {
      const v = d.vals.slice().sort((a, b) => a - b), lo = v[0], hi = v[v.length - 1], n = v.length;
      const pos = x => ((x - lo) / (hi - lo) * 100) + '%';
      st.innerHTML = `<div class="dcol"><div class="nline"><div class="axis"></div>${v.map((x, i) => `<div class="dot" style="left:${pos(x)}"></div><div class="lab" style="left:${pos(x)};top:${i % 2 ? 94 : 76}px">${fmtN(x)}</div>`).join('')}<div class="mark" style="left:0;opacity:0"><b>${fmtN(d.x)}</b></div></div><div class="result" id="res"></div></div>`;
      const dots = $$('.dot', st), mark = $('.mark', st), res = $('#res', st);
      const below = v.filter(x => x < d.x).length; const pr = Math.floor(below / (n - 1) * 1000) / 1000;
      if (!tl) { mark.style.left = pos(d.x); mark.style.opacity = 1; res.textContent = pr; return; }
      capAt(tl, cap, n + ' values, smallest to largest', 0);
      tl.from(dots, { scale: 0, duration: .3, stagger: .08 }, .2);
      capAt(tl, cap, 'Where does ' + fmtN(d.x) + ' sit?', 1.2);
      tl.to(mark, { opacity: 1, left: pos(d.x), duration: 1, ease: 'power2.inOut' }, 1.3);
      capAt(tl, cap, 'Count the values below it: ' + below, 2.5);
      dots.slice(0, below).forEach((dd, i) => addC(tl, dd, 'lo', 2.7 + i * .2));
      const t2 = 2.9 + below * .2;
      setTxt(tl, res, '<span class="lbl">PERCENTRANK.INC</span>' + below + ' ÷ (' + n + ' − 1) = ' + pr, t2 + .3);
      capAt(tl, cap, 'Smallest scores 0, largest scores 1. Excel cuts to 3 decimals', t2 + .4);
    },
    fork(st, d, tl, cap) {
      const pass = (() => { const m = /^(>=|<=|>|<|=)(.*)$/.exec(d.test); const x = +m[2]; return m[1] === '>' ? d.value > x : m[1] === '<' ? d.value < x : m[1] === '>=' ? d.value >= x : m[1] === '<=' ? d.value <= x : d.value === x; })();
      st.innerHTML = `<div class="fork"><div class="cell" id="val">${esc(d.label)}: ${fmtN(d.value)}</div><div class="diamond">${esc(d.label)} ${esc(d.test)} ?</div><div class="br"><div id="bt">TRUE → "${esc(d.t)}"</div><div id="bf">FALSE → "${esc(d.f)}"</div></div></div>`;
      const val = $('#val', st), bt = $('#bt', st), bf = $('#bf', st), dia = $('.diamond', st);
      if (!tl) { (pass ? bt : bf).classList.add('on'); return; }
      capAt(tl, cap, 'IF asks one yes-or-no question', 0);
      tl.from(dia, { scale: .5, opacity: 0, duration: .5, ease: 'back.out(2)' }, .2);
      capAt(tl, cap, 'Take the value: ' + d.label + ' is ' + fmtN(d.value), 1);
      tl.fromTo(val, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: .5 }, 1);
      capAt(tl, cap, 'Is it ' + d.test + '? ' + (pass ? 'Yes, TRUE' : 'No, FALSE'), 2);
      tl.to(dia, { backgroundColor: 'rgba(200,121,44,.4)', duration: .3, yoyo: true, repeat: 1 }, 2);
      addC(tl, pass ? bt : bf, 'on', 2.8);
      capAt(tl, cap, 'So the cell shows "' + (pass ? d.t : d.f) + '"', 3);
    },
    fill(st, d, tl, cap) {
      const rows = [2, 3, 4, 5, 6];
      st.innerHTML = `<table class="dtable"><thead><tr><th>Row</th><th>K · Revenue</th><th>Formula in this row</th></tr></thead><tbody>${rows.map((r, i) => `<tr><th>${r}</th><td>${fmtN([115349, 28507.5, 50479.8, 31936, 13868.1][i])}</td><td data-r="${i}" data-c="2" style="opacity:${i ? 0 : 1};font-size:13px">=<span class="rel" style="color:var(--rc1)">K${r}</span>/SUM(<span style="color:var(--gold)">$K$2:$K$121</span>)</td></tr>`).join('')}</tbody></table>`;
      const cellsF = $$('td[data-c="2"]', st);
      if (!tl) { cellsF.forEach(c => c.style.opacity = 1); return; }
      capAt(tl, cap, 'Written once, in row 2', 0);
      tl.fromTo(cellsF[0], { boxShadow: '0 0 0 2px var(--amber2)' }, { boxShadow: '0 0 0 0px transparent', duration: 1 }, .2);
      capAt(tl, cap, 'Drag the fill handle down…', 1.2);
      cellsF.slice(1).forEach((c, i) => { tl.to(c, { opacity: 1, duration: .3 }, 1.4 + i * .45); tl.fromTo($('.rel', c), { backgroundColor: 'rgba(227,154,79,.5)' }, { backgroundColor: 'rgba(227,154,79,0)', duration: .6 }, 1.4 + i * .45); });
      capAt(tl, cap, 'K2 becomes K3, K4, K5: relative references move with the row', 1.6);
      capAt(tl, cap, '$K$2:$K$121 never changes: the $ locks it. Press F4 to add the $ signs', 3.6);
      tl.to($$('td[data-c="2"] span:last-child', st), { textShadow: '0 0 12px rgba(244,217,160,.9)', duration: .4, yoyo: true, repeat: 3 }, 3.7);
    }
  };



  /* ================= HOME ================= */
  function plan() {
    const an = S.an || {}; const ST2 = window.STATS; const pqd = ST2.PAPER.filter(p => an.pq && an.pq[p.n] && an.pq[p.n].done).length;
    const lec = ST2.MODS.filter(m => an.lec && an.lec[m.id]).length; const ld = LS.filter(lessonDone).length, qd = QS.filter(qDone).length;
    const mem = S.memo || {}; const memKnown = Object.values(mem).filter(c => c.b >= 3).length; const memTot = FC.GEN ? FC.GEN.syntaxBank().length + ST2.FRAMES.length + ST2.STEPS.length + ST2.DEFS.length : 1;
    const mocks = (S.mocks || []).length; const tm = S.tm || {}; const paperN = Object.keys(tm).filter(k => /^(out|wrt):/.test(k)).reduce((a, k) => a + tm[k].n, 0);
    return [
      { t: 'Learn the forty functions', d: 'Seven acts of short lessons, each with a lecture, drills and a quick check.', h: '#learn', pct: ld / LS.length, s: ld + ' of ' + LS.length + ' lessons' },
      { t: 'Solve the 100 workbook questions', d: 'Then open sir’s suggested solution under each one and compare.', h: '#reel', pct: qd / QS.length, s: qd + ' of ' + QS.length + ' solved' },
      { t: 'Sessions 12 to 15', d: 'Six modules: statistics, correlation, regression, PivotTables, charts, dashboards.', h: '#analyse', pct: lec / ST2.MODS.length, s: lec + ' of ' + ST2.MODS.length + ' lectures' },
      { t: 'Sir’s 30 written questions', d: 'Answer on paper, check the numbers, mark yourself against the model.', h: '#analyse', pct: pqd / ST2.PAPER.length, s: pqd + ' of ' + ST2.PAPER.length + ' attempted' },
      { t: 'Memorise, ten minutes a day', d: 'Syntax, answer sentences, procedures and definitions.', h: '#memo', pct: memKnown / memTot, s: memKnown + ' of ' + memTot + ' known well' },
      { t: 'Formulas on paper, then the mock', d: 'Work formulas out by hand, write them from scratch, then sit a timed mock.', h: '#mock', pct: Math.min(1, paperN / 60 * .6 + Math.min(mocks, 2) * .2), s: paperN + ' paper questions · ' + mocks + ' mock' + (mocks === 1 ? '' : 's') }
    ];
  }
  function counts() { return { qd: QS.filter(qDone).length, ld: LS.filter(lessonDone).length }; }
  views.home = function (v) {
    const { qd, ld } = counts();
    const T = FC.tutor;
    const started = !!S.last || LS.some(l => lessonPct(l) > 0);
    const cont = S.last && S.last !== '#home' ? S.last : '#lesson-cells';
    const contLabel = (() => { const m = /#(lesson-([a-z]+)|q-(\d+))/.exec(cont || ''); if (!started || !m) return 'Start lesson 1'; if (m[2]) return 'Continue ' + LBY[m[2]].fn; return 'Continue Q' + m[3]; })();
    const nCards = FC.CARDS.length;
    const allQ = Object.values(CONTENT.QUIZ).flat();
    const nTita = allQ.filter(q => q.t === 'tita').length;
    const mins = Math.round(Object.values(TIMING).reduce((a, t) => a + t.dur, 0) / 60);
    const nx = T.next();
    const sample = (CONTENT.QUIZ.sumifs || [])[0];
    const FEAT = [
      ['Narrated lessons', `${LS.length} lessons, each opening with a short lecture (${mins} minutes in all), then the idea in small steps, a quick check and drills.`, '#learn', 'Browse lessons'],
      ['Formula Lab', 'Type any formula on any sheet of the workbook. It lights up the ranges, shows the result and says what the formula does in plain English.', '#lab', 'Open the lab'],
      ['Step-through evaluation', 'Watch Excel work a formula from the inside out, one bracket at a time, the way Evaluate Formula does.', '#lab', 'Try it'],
      ['The workbook', 'All 100 questions from your professor’s workbook, with input cells, hints and model answers, graded like the exam.', '#reel', 'Open the workbook'],
      ['Quizzes that teach', `${allQ.length} questions, ${nTita} of them “write the formula”. Three hints before the answer, and every answer explained in words.`, '#practice', 'Practise'],
      ['Mistake review', 'Anything you miss or solve with hints comes back later until you get it right twice.', '#quiz-review', 'Review'],
      ['Flashcards', `${nCards} cards on every function, argument and trap, spaced so the hard ones return sooner.`, '#flash-all', 'Flip cards'],
      ['Tests and a final', 'A timed test for each act and a 45-minute final, with nothing shown until you submit.', '#practice', 'See tests'],
      ['Exam sprint', 'Workbook questions against the clock, from a 30-minute quick take to an 80-minute exam mix.', '#sprint', 'Start a sprint'],
      ['Analysis and dashboards', 'Sessions 12 to 15: descriptive statistics, correlation, regression, PivotTables, slicers, maps and dashboards, with sir’s 30 questions answered.', '#analyse', 'Open'],
      ['Sir’s solution key', 'Every workbook question shows sir’s suggested formula under the editor, with what it returns and what it means.', '#q-6', 'See an example'],
      ['Formulas on paper', 'A printed table and a formula: work out the answer by hand, or write the formula yourself. New questions every round.', '#paper', 'Practise on paper'],
      ['Memorise', 'Syntax from memory, answer sentences, procedures and definitions on spaced repetition.', '#memo', 'Start recalling'],
      ['Mock paper', 'Thirty minutes across both halves of the syllabus, then two written answers you mark against the model.', '#mock', 'Take the mock'],
      ['Night-before notes', 'Every syntax, every error code and the habits that save marks, on one page.', '#notes', 'Read notes']
    ];
    v.innerHTML = `
    <section class="h-hero" aria-labelledby="h-title">
      <div class="h-top">
        <h1 id="h-title" class="rv">Learn Excel<br>by writing it.</h1>
        <div class="h-side rv"><p>Every function in your professor’s 100-question workbook, plus Sessions 12 to 15, taught in narrated lessons and drilled for a pen-and-paper exam. Try it: this is the Sales Transactions sheet.</p>
          <div class="h-ctas"><a class="btn gold lg" href="${esc(cont)}">${esc(contLabel)}</a><a class="btn lg" href="#lab">Open the Formula Lab</a></div></div>
      </div>
      <div class="h-lab rv" id="hlab"></div>
    </section>

    <section class="h-map" aria-labelledby="h-map-t">
      <div class="h-map-head">
        <div><h2 id="h-map-t" class="rv">Forty functions, one grid.</h2><p class="rv">The course in seven acts, laid out like a sheet. Each cell fills in as you master its function: lessons, quizzes, drills, flashcards and workbook questions all count.</p></div>
        <div class="h-next rv">${nx.map(x => `<a class="nx" href="${x.h}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em>${esc(x.c)} →</em></a>`).join('')}</div>
      </div>
      <div id="hgrid2" class="rv"></div>
      <p class="h-legend rv">${[[0,"Not started"],[1,"Started"],[2,"Practising"],[3,"Strong"],[4,"Mastered"]].map(x => `<span class="li"><span class="lg lv${x[0]}"></span>${x[1]}</span>`).join("")}</p>
    </section>

    <section class="h-plan" aria-labelledby="h-plan-t">
      <div class="h-plan-head"><h2 id="h-plan-t" class="rv">The mid-sem, from zero.</h2><p class="rv">Six stages, in this order. Each one tracks itself as you go.</p></div>
      <ol class="plan rv">${plan().map(p => `<li class="${p.pct >= 1 ? 'done' : ''}"><a href="${p.h}"><span class="pl-n">${esc(p.t)}</span><span class="pl-d">${esc(p.d)}</span><span class="pl-p"><i style="width:${Math.round(p.pct * 100)}%"></i></span><span class="pl-s">${esc(p.s)}</span></a></li>`).join('')}</ol>
    </section>

    <section class="h-lec" aria-labelledby="h-lec-t">
      <div class="h-lec-text"><h2 id="h-lec-t" class="rv">A short lecture, then you type.</h2><p class="rv">Each lesson opens with a narrated lecture of one to two minutes, with captions and animated visuals: the idea, two worked examples, how the workbook asks it on paper, and a memory check. This is the first one.</p><a class="btn" href="#lesson-cells">Open lesson 1</a></div>
      <div class="player h-player rv" id="hpl"></div>
    </section>

    <section class="h-quiz" aria-labelledby="h-quiz-t">
      <div class="h-quiz-text"><h2 id="h-quiz-t" class="rv">Marked like the exam.</h2>
        <p class="rv">Questions give you a business task and you write the formula. It runs on the sheet, and the checker looks at what an examiner looks at:</p>
        <ul class="h-facts rv"><li>the result, at every row when a formula is filled down</li><li>the functions the question makes compulsory</li><li>hard-coding: it changes the input cells and checks your formula still works</li></ul>
        <p class="rv">Stuck? Ask for a hint, up to three, before the answer. Every answer is explained in words.</p></div>
      <div class="h-quiz-box rv" id="hquiz"></div>
    </section>

    <section class="h-wb" aria-labelledby="h-wb-t">
      <div class="h-wb-head"><h2 id="h-wb-t" class="rv">All 100 workbook questions.</h2><p class="rv">${qd ? qd + ' solved so far. ' : ''}Foundation, business and integrated problems, each rebuilt with its input cells, a hint, a model answer and the compulsory functions.</p><a class="btn rv" href="#reel">Open the workbook</a></div>
      <div class="frames rv">${QS.map(q => { const st = qStars(q); return `<a class="frame ${q.lv} ${qDone(q) ? 'done s' + st : qStarted(q) ? 'wip' : ''}" href="#q-${q.n}" title="Q${q.n}: ${esc(q.wb)}">${q.n}</a>`; }).join('')}</div>
      <p class="h-legend rv"><span class="li"><span class="lg F"></span>Foundation, 1 to 30</span><span class="li"><span class="lg B"></span>Business, 31 to 70</span><span class="li"><span class="lg I"></span>Integrated, 71 to 100</span></p>
    </section>

    <section class="h-all" aria-labelledby="h-all-t">
      <h2 id="h-all-t" class="rv">Everything in one place.</h2>
      <div class="h-list">${FEAT.map(f => `<div class="h-item rv"><h3>${esc(f[0])}</h3><p>${esc(f[1])}</p><a href="${f[2]}">${esc(f[3])} →</a></div>`).join('')}</div>
    </section>

    <footer class="h-foot">
      <div class="h-foot-row"><p>Made by Laksh Bhutani for IPM Section B, IIM Jammu. Built on the IPM ITE practice workbook. Progress is saved in this browser.</p><nav aria-label="Footer"><a href="#learn">Learn</a><a href="#lab">Lab</a><a href="#analyse">Analysis</a><a href="#reel">Workbook</a><a href="#practice">Practice</a><a href="#memo">Memorise</a><a href="#mock">Mock</a><a href="#notes">Notes</a></nav></div>
      <div class="h-name" aria-hidden="true">Absolute</div>
    </footer>`;
    T.lab($('#hlab', v), { compact: true, sheet: 'Sales Transactions', rows: 10, cols: 11, autoplay: true, delay: 700, formula: '=SUMIFS(K2:K121,C2:C121,"North",D2:D121,"Electronics")' });
    T.grid($('#hgrid2', v));
    FC.lecture($('#hpl', v), LBY.cells);
    if (sample) FC.quizComp($('#hquiz', v), [Object.assign({ id: 'sumifs:0', lesson: 'sumifs', act: 'V' }, sample)], { mode: 'learn', noFocus: true });
    if (G && !RM && MO.has.st) {
      G.from($$('#hgrid2 .mcell', v), { opacity: 0, y: 10, duration: .5, stagger: { each: .012, from: 'start' }, ease: MO.EASE, scrollTrigger: { trigger: '#hgrid2', start: 'top 85%', once: true } });
      G.from($$('.h-wb .frame', v), { opacity: 0, scale: .9, duration: .4, stagger: { each: .004, from: 'start' }, ease: MO.EASE, scrollTrigger: { trigger: '.h-wb .frames', start: 'top 88%', once: true } });
    }
  };

  /* ================= LEARN index ================= */
  views.learn = function (v) {
    const nx = FC.tutor.next();
    let h = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Seven acts, forty functions</h1><p class="rv">Each lesson walks you through one idea in small steps: a short narrated lecture, the idea in pieces, a quick check, then drills on real data. Every act ends with a topic test.</p></div>
      <div class="lmap rv"><div id="lgrid"></div><div class="h-next">${nx.map(x => `<a class="nx" href="${x.h}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em>${esc(x.c)} →</em></a>`).join('')}</div></div>`;
    ACTS.forEach(a => {
      const ls = LS.filter(l => l.act === a.id);
      h += `<div class="actrow rv"><div class="rn">${a.id}</div><div><h2>${esc(a.name)}</h2><p class="sub">${esc(a.sub)} · <a href="#quiz-${a.id}">Quiz</a> · <a href="#test-${a.id}">Topic test</a> · <a href="#flash-${a.id}">Flashcards</a></p>`;
      ls.forEach((l, i) => { const p = lessonPct(l); h += `<a class="lrow" href="#lesson-${l.id}" data-cursor="Open"><span class="n">${i + 1}</span><span><span class="fn">${esc(l.fn)}</span><span class="t">${esc(l.title)}</span></span><span class="st">${lessonDone(l) ? stars(lessonStars(l)) : p ? Math.round(p * 100) + '%' : Math.round((TIMING[l.id] || { dur: 40 }).dur) + 's lecture'}</span>${pring(p)}</a>`; });
      h += `</div></div>`;
    });
    v.innerHTML = h + '</div></div>';
    FC.tutor.grid($('#lgrid', v));
  };

  /* ================= LAB ================= */
  views.lab = function (v) {
    v.innerHTML = `<div class="page"><div class="wrap wide"><div class="pagehead compact"><h1 data-split="1">Formula Lab</h1><p class="rv">Type any formula on any sheet of the workbook. Click a column letter to insert its data range, or a cell to insert its address. The lab shows the result, lights up what you referenced and tells you in plain English what the formula does.</p></div><div id="lab" class="rv"></div></div></div>`;
    FC.tutor.lab($('#lab', v), { sheet: 'Sales Transactions', formula: '=SUMIFS(K2:K121,C2:C121,"North")' });
  };

  /* ================= REEL ================= */
  let reelFilter = 'all';
  views.reel = function (v) {
    const lvls = [['all', 'All 100'], ['F', 'Foundation'], ['B', 'Business'], ['I', 'Integrated'], ['todo', 'Not solved'], ['done', 'Solved']];
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">The 100-question workbook</h1><p class="rv">Every workbook question with the original wording, a concrete task on the same data, input cells, answer cells and the compulsory functions.</p></div>
      <div class="filters rv" id="flt">${lvls.map(l => `<button data-f="${l[0]}" class="${reelFilter === l[0] ? 'on' : ''}">${l[1]}</button>`).join('')}</div><div class="qgrid" id="qg"></div></div></div>`;
    const draw = () => {
      const list = QS.filter(q => reelFilter === 'all' || q.lv === reelFilter || (reelFilter === 'todo' && !qDone(q)) || (reelFilter === 'done' && qDone(q)));
      $('#qg', v).innerHTML = list.map(q => `<a class="qcard ${qDone(q) ? 'done' : ''}" href="#q-${q.n}"><div class="no">${q.n}<small class="lvbadge lv${q.lv}">${q.lv === 'F' ? 'Found.' : q.lv === 'B' ? 'Business' : 'Integr.'}</small></div><div><div class="tx">${esc(q.wb)}</div><div class="fns">${q.req.map(f => `<span class="fnchip">${esc(f)}</span>`).join('')}<span class="muted" style="font-size:11px;margin-left:auto;font-family:var(--f-mono)">${q.time} min</span></div>${qDone(q) ? `<div style="margin-top:4px">${stars(qStars(q))}</div>` : ''}</div></a>`).join('') || '<p class="muted">Nothing here yet.</p>';
      if (G && !RM) G.from($$('.qcard', v).slice(0, 30), { opacity: 0, y: 24, stagger: .02, duration: .7, ease: MO.EASE });
    };
    draw();
    $$('#flt button', v).forEach(b => b.onclick = () => { reelFilter = b.dataset.f; $$('#flt button', v).forEach(x => x.classList.toggle('on', x === b)); draw(); MO.refresh(); });
  };

  /* ================= QUESTION ================= */
  function vQuestion(v, n, opts) {
    opts = opts || {};
    const q = QBY[n];
    const prev = QBY[n - 1], next = QBY[n + 1];
    const notes = [];
    if (q.note) notes.push(`<div class="note rv"><b>Data note.</b> ${esc(q.note)}</div>`);
    if (q.ds.some(d => ADDED.has(d))) notes.push(`<div class="note rv"><b>Added sheet.</b> ${q.ds.filter(d => ADDED.has(d)).map(esc).join(', ')} is practice data added for this question; it is not in the workbook.</div>`);
    const lessonsFor = q.req.map(f => FN_LESSON[f] ? `<a class="qchip" href="#lesson-${FN_LESSON[f]}">${esc(f)}</a>` : '').join('');
    v.innerHTML = `<div class="${opts.sprint ? '' : 'page'}">
      ${opts.sprint ? '' : `<div class="qtop rv"><a class="btn ghost sm" href="#reel">← All questions</a><div style="display:flex;gap:6px">${prev ? `<a class="btn sm" href="#q-${prev.n}">← Q${prev.n}</a>` : ''}${next ? `<a class="btn sm" href="#q-${next.n}">Q${next.n} →</a>` : ''}</div></div>`}
      <div class="qtitle"><div class="qno" data-split="1" data-chars="1">Q${q.n}</div><div class="rv"><h1>${esc(q.wb)}</h1><div class="qmeta"><span class="lvbadge lv${q.lv}">${esc(q.lvl)}</span><span>Suggested ${q.time} min</span><span id="clock" class="mono"></span><span>Sheet: <b style="color:var(--gold)">${esc(q.sheet)}</b></span></div>
      <div class="qmeta" style="margin-top:8px"><span>Compulsory:</span><span id="reqchips" class="related">${q.req.map(f => `<span class="fnchip" data-f="${esc(f)}">${esc(f)}</span>`).join('')}</span>${opts.sprint ? '' : `<span style="margin-left:8px">Lessons:</span><span class="related">${lessonsFor}</span>`}</div></div></div>
      ${notes.join('')}
      ${q.n === 100 ? `<div class="note rv" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>Your roll number</b><input id="roll" type="number" value="${S.roll}" style="width:110px;background:var(--bg0);border:1px solid var(--line2);color:var(--ink);border-radius:6px;padding:4px 8px;font-family:var(--f-mono)"><span>This drives cell B2 of Roll Number Practice and every MOD-based value below it.</span></div>` : ''}
      <div id="wsm" class="rv"></div>${opts.sprint ? '' : sirKeyHTML(q)}</div>`;
    const ws = workspace(q, $('#wsm', v), opts);
    const sk = $('#sirkey', v); if (sk) sk.addEventListener('toggle', () => { if (sk.open) { const k = S.sk || (S.sk = {}); k[q.n] = 1; save(); } });
    if (q.n === 100) $('#roll', v).onchange = e => { const r = Math.trunc(+e.target.value); if (!isFinite(r)) return; S.roll = r; save(); BOOK.setRaw('Roll Number Practice', 1, 1, r); ws.refresh(); toast('Roll number set to ' + r); };
    if (!opts.sprint) {
      const t0 = Date.now(); const ck = $('#clock', v);
      const iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); ck.textContent = 'On this question ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); ck.style.color = s > q.time * 60 ? 'var(--warn)' : ''; }, 1000);
      onCleanup(() => clearInterval(iv));
    }
    return ws;
  }
  views.q = vQuestion;

  /* sir's suggested solution: shown under the editor, closed until the student asks */
  function shortKey(f, sheet) {
    const own = "'" + sheet + "'!"; let s = f.split(own).join('');
    if (!/'[^']+'!/.test(s)) s = s.replace(/\$/g, '');
    return s;
  }
  function sirKeyHTML(q) {
    if (typeof SIRKEY === 'undefined' || !SIRKEY[q.n]) return '';
    const k = SIRKEY[q.n]; let r, txt = '';
    try { r = XL.run(k.f, { book: BOOK, sheet: q.sheet, row: 1, col: 40, rng: () => .5 }); } catch (e) { r = XL.E['#VALUE!']; }
    try { txt = XPLAIN.explain(k.f, BOOK, q.sheet).text || ''; } catch (e) { }
    const short = shortKey(k.f, q.sheet);
    const rv = fmtVal(r, 6);
    let note = '';
    if (XL.isErr(r)) note = `On this data no row matches every condition, so it returns ${esc(r.code)}. The formula itself is still what he expects.`;
    else if (r === 0 && /IFS?\(/.test(k.f)) note = 'On this data no row matches every condition, so it returns 0. The formula is still the one he expects.';
    else if (/RANDBETWEEN/.test(k.f)) note = 'Random, so your number will differ every time Excel recalculates.';
    const typed = /"[A-Z]\d{3}"|"(North|South|East|West|Premium|Finance|Marketing|HR|Electronics|Clothing|Courier A|Delhi|Mumbai|Aarav|Neha|Online|Q2|Mar|Apr|Jun)"/.test(k.f);
    return `<details class="sirkey rv" id="sirkey" ${S.sk && S.sk[q.n] ? 'open' : ''}><summary><span>Sir's suggested solution</span><small>Open it after you have tried</small></summary>
      <div class="skb"><div class="skrow"><span>As in his key</span><code class="skf">${esc(k.f)}</code></div>
      ${short !== k.f ? `<div class="skrow"><span>On paper, shorter</span><code class="skf">${esc(short)}</code></div>` : ''}
      <div class="skrow"><span>Returns</span><b class="skv">${esc(rv)}</b></div>
      ${txt ? `<div class="skrow"><span>In words</span><p>${esc(txt)}</p></div>` : ''}
      ${note ? `<p class="sknote">${note}</p>` : ''}
      ${typed ? `<p class="sknote">His key types the value straight into the formula. The tasks on this site point at an input cell instead, so the answer keeps working when the input changes. Both are correct; on paper, write the form the question asks for.</p>` : ''}</div></details>`;
  }

  /* ================= SPRINT ================= */
  let sprintTimer = 0;
  views.sprint = function (v) {
    const run = S.run;
    if (run && !run.done) return sprintRun(v);
    if (run && run.done) return sprintResult(v);
    const modes = [
      { id: 'warm', name: 'Warm-up', d: '3 Foundation + 2 Business. About 35 minutes.', mix: { F: 3, B: 2, I: 0 } },
      { id: 'exam', name: 'Exam mix', d: '2 Foundation + 3 Business + 2 Integrated. About 80 minutes.', mix: { F: 2, B: 3, I: 2 } },
      { id: 'integ', name: 'Integrated only', d: '3 Integrated problems. About 60 minutes.', mix: { F: 0, B: 0, I: 3 } },
      { id: 'short', name: 'Quick take', d: '1 Business + 1 Integrated. About 30 minutes.', mix: { F: 0, B: 1, I: 1 } }
    ];
    let pick = 'exam';
    v.innerHTML = `<div class="page"><div class="wrap narrow"><div class="pagehead"><h1 data-split="1">Exam sprint</h1><p class="rv">Random workbook questions at their suggested times. One hint level per part, no solutions until the clock stops. Unsolved questions are picked first.</p></div>
      <div class="opts rv">${modes.map(m => `<button class="opt ${m.id === pick ? 'on' : ''}" data-m="${m.id}"><b>${m.name}</b><span>${m.d}</span></button>`).join('')}</div>
      <div class="rv"><button class="btn gold lg mag" id="go">Start the clock <span class="arr">→</span></button></div>
      ${S.sprints.length ? `<div class="panel rv" style="margin-top:26px"><h3>Past sprints</h3><div class="tw"><table class="dtable" style="width:100%"><tbody>${S.sprints.slice(-8).reverse().map(s => `<tr><td>${esc(new Date(s.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td><td>${esc(s.mode)}</td><td>${s.score}%</td><td>${esc(s.qs.map(n => 'Q' + n).join(' '))}</td></tr>`).join('')}</tbody></table></div></div>` : ''}</div></div>`;
    $$('.opt', v).forEach(b => b.onclick = () => { pick = b.dataset.m; $$('.opt', v).forEach(x => x.classList.toggle('on', x === b)); });
    $('#go', v).onclick = () => {
      const m = modes.find(x => x.id === pick);
      const qs = [];
      ['F', 'B', 'I'].forEach(lv => { const pool = QS.filter(q => q.lv === lv); const un = pool.filter(q => !qDone(q)); const src = (un.length >= m.mix[lv] ? un : pool).slice(); for (let i = 0; i < m.mix[lv]; i++) { const j = Math.floor(Math.random() * src.length); qs.push(src.splice(j, 1)[0].n); } });
      const secs = qs.reduce((s, n) => s + QBY[n].time * 60, 0);
      const prevState = {}; qs.forEach(n => { prevState[n] = S.q[String(n)] || null; delete S.q[String(n)]; });
      S.run = { mode: m.name, qs, i: 0, end: Date.now() + secs * 1000, secs, prev: prevState, done: false };
      save(); go();
    };
  };
  function sprintRun(v) {
    const run = S.run;
    v.innerHTML = `<div class="page"><div class="sprintbar"><span class="lbl">${esc(run.mode)}</span><span class="clock" id="sclock"></span><span class="dots">${run.qs.map((n, i) => `<span class="${i === run.i ? 'on' : ''} ${qDone(QBY[n]) ? 'ok' : ''}" title="Q${n}"></span>`).join('')}</span><button class="btn sm" id="sprev" ${run.i ? '' : 'disabled'}>← Prev</button><button class="btn sm" id="snext">${run.i < run.qs.length - 1 ? 'Next →' : 'Finish'}</button><button class="btn ghost sm" id="sstop">End sprint</button></div><div id="sq"></div></div>`;
    const n = run.qs[run.i];
    vQuestion($('#sq', v), n, { sprint: true, onDone: () => { $$('.dots span', v)[run.i].classList.add('ok'); toast('Question ' + n + ' done'); } });
    const ck = $('#sclock', v);
    const tick = () => { const left = Math.max(0, Math.round((run.end - Date.now()) / 1000)); ck.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); ck.classList.toggle('low', left < 120); if (left <= 0) finish(); };
    tick(); clearInterval(sprintTimer); sprintTimer = setInterval(tick, 1000); onCleanup(() => clearInterval(sprintTimer));
    $('#sprev', v).onclick = () => { run.i--; save(); go(); };
    $('#snext', v).onclick = () => { if (run.i < run.qs.length - 1) { run.i++; save(); go(); } else finish(); };
    $('#sstop', v).onclick = finish;
    function finish() {
      clearInterval(sprintTimer);
      let tot = 0, ok = 0; run.qs.forEach(n => { const q = QBY[n]; q.parts.forEach(p => { tot++; const s = S.q[String(n)]; if (s && s.p[p.id] && s.p[p.id].ok) ok++; }); });
      run.score = Math.round(ok / tot * 100); run.ok = ok; run.tot = tot; run.used = Math.min(run.secs, Math.round((Date.now() - (run.end - run.secs * 1000)) / 1000)); run.done = true;
      run.qs.forEach(n => { const p = run.prev[n]; const cur = S.q[String(n)]; if (p && (!cur || !QBY[n].parts.every(pp => cur.p[pp.id] && cur.p[pp.id].ok))) { if (!cur) S.q[String(n)] = p; else QBY[n].parts.forEach(pp => { if (p.p[pp.id] && p.p[pp.id].ok && !(cur.p[pp.id] && cur.p[pp.id].ok)) cur.p[pp.id] = p.p[pp.id]; }); } });
      S.sprints.push({ at: Date.now(), mode: run.mode, score: run.score, qs: run.qs });
      if (run.score >= 70) award('sprint');
      save(); go();
    }
  }
  function sprintResult(v) {
    const run = S.run;
    const grade = run.score >= 90 ? 'A' : run.score >= 75 ? 'B' : run.score >= 60 ? 'C' : run.score >= 40 ? 'D' : 'F';
    v.innerHTML = `<div class="page"><div class="wrap narrow qres"><div class="score" data-split="1" data-chars="1">${run.score}%</div><p class="rv" style="font-size:18px;color:var(--ink2)">${run.ok} of ${run.tot} parts correct in ${Math.floor(run.used / 60)} min ${run.used % 60} s. Grade ${grade}.</p>
      <div class="panel rv" style="text-align:left;margin-top:18px"><h3>Review</h3><div class="related">${run.qs.map(n => `<a class="qchip ${qDone(QBY[n]) ? 'done' : ''}" href="#q-${n}">Q${n}: ${esc(QBY[n].wb.slice(0, 48))}${QBY[n].wb.length > 48 ? '…' : ''}</a>`).join('')}</div><p class="muted" style="margin:10px 0 0;font-size:13.5px">Open any question to see hints and the full solution.</p></div>
      <div class="rv" style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><button class="btn gold mag" id="again">New sprint</button><a class="btn" href="#reel">Back to the workbook</a></div></div></div>`;
    if (run.score >= 70) setTimeout(() => burst(innerWidth / 2, innerHeight / 3, 90, true), 400);
    $('#again', v).onclick = () => { S.run = null; save(); go(); };
  }

  /* ================= NOTES ================= */
  views.notes = function (v) {
    const rows = LS.filter(l => l.syntax && !l.combo).map(l => [l.fn, l.syntax, l.line]);
    rows.push(['SUMIF', 'SUMIF(range, criteria, [sum_range])', 'Add with one condition. Numbers come LAST.'], ['IFERROR', 'IFERROR(value, value_if_error)', 'Replace any error with your own value.'], ['PROPER', 'PROPER(text)', 'Capitalise Each Word.'], ['MID', 'MID(text, start, num_chars)', 'Characters from the middle of text.']);
    const errs = LBY.errors.body.filter(b => b[0].startsWith('#'));
    const pats = LS.filter(l => l.combo);
    v.innerHTML = `<div class="page notes"><div class="wrap"><div class="pagehead"><h1 data-split="1">The night-before sheet</h1><p class="rv">Syntax, errors, patterns and the habits examiners reward, on one page.</p></div>
      <div class="notegrid">
        <div class="panel rv"><h3>Exam habits</h3><ul class="checklist">
          <li>Read which functions are compulsory. A right answer with the wrong function loses marks.</li>
          <li>Put inputs (region, ID, threshold) in labelled cells and point at them. Never type "North" inside the formula.</li>
          <li>VLOOKUP always ends with FALSE. MATCH always ends with 0.</li>
          <li>Before filling down, lock the ranges that must not move with $ (F4).</li>
          <li>SUMIFS and AVERAGEIFS take the value range first; SUMIF and AVERAGEIF take it last.</li>
          <li>Text in quotes, numbers plain, percentages as decimals (10% = 0.1).</li>
          <li>Check one answer by hand: filter the data or add the matching rows yourself.</li>
          <li>Change an input and confirm the output moves. That is your hard-coding test.</li>
        </ul></div>
        <div class="panel rv"><h3>If you are marked on a rubric</h3><ul class="checklist">
          <li>Problem: say who uses the sheet, what goes in, what comes out.</li>
          <li>Accuracy: test normal and boundary cases (exactly 5 years, a missing ID).</li>
          <li>Formulas: functions and cell references, outputs update automatically, nothing hard-coded.</li>
          <li>Design: inputs, calculations and outputs visibly separated, with labels and units.</li>
          <li>Testing: at least five tests listing expected vs actual result.</li>
        </ul></div>
        <div class="panel rv"><h3>Keys that save time</h3><ul class="checklist">
          <li><kbd>F4</kbd> cycles A1 → $A$1 → A$1 → $A1 while editing (works here too).</li>
          <li>Double-click the fill handle to fill down to the end of the data.</li>
          <li><kbd>Ctrl</kbd>+<kbd>\`</kbd> shows formulas instead of results.</li>
          <li><kbd>F9</kbd> recalculates, re-rolling every RANDBETWEEN.</li>
          <li><kbd>Tab</kbd> accepts a function name from the autocomplete list.</li>
          <li>Formulas → Evaluate Formula steps through a formula, like Show steps here.</li>
        </ul></div>
      </div>
      <div class="panel rv" style="margin-top:16px"><h3>Syntax at a glance</h3><div class="tw"><table><thead><tr><th>Function</th><th>Recipe</th><th>Use it to</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="notegrid" style="margin-top:16px">
        <div class="panel rv"><h3>Error decoder</h3><div class="tw"><table><tbody>${errs.map(e => `<tr><td>${esc(e[0])}</td><td>${esc(e[1])}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="panel rv"><h3>Combo patterns</h3><div class="tw"><table><tbody>${pats.map(p => `<tr><td><a href="#lesson-${p.id}" style="color:var(--gold)">${esc(p.fn)}</a></td><td>${esc(p.line)}</td></tr>`).join('')}</tbody></table></div></div>
      </div>
      <div class="panel rv" style="margin-top:16px"><h3>Which questions need what</h3><div class="tw"><table><tbody>${Object.entries(QS.reduce((m, q) => { q.req.forEach(f => { (m[f] = m[f] || []).push(q.n); }); return m; }, {})).sort((a, b) => b[1].length - a[1].length).map(([f, ns]) => `<tr><td>${esc(f)}</td><td>${ns.map(n => `<a class="qchip ${qDone(QBY[n]) ? 'done' : ''}" href="#q-${n}" style="display:inline-block;margin:2px">Q${n}</a>`).join('')}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="panel rv" style="margin-top:16px" id="n1215"><h3>Sessions 12 to 15: the sentences to write</h3><div class="tw"><table><tbody>${window.STATS.FRAMES.map(f => `<tr><td>${esc(f.h)}</td><td>${esc(f.t.replace(/\[\[|\]\]/g, ''))}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="notegrid" style="margin-top:16px">${window.STATS.STEPS.map(st => `<div class="panel rv"><h3>${esc(st.h)}</h3><ol class="nsteps">${st.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`).join('')}</div>
      <div class="panel rv" style="margin-top:16px"><h3>Sessions 12 to 15: formulas</h3><div class="tw"><table><tbody>${[['Mean', 'Σx ÷ n'], ['Sample variance', 'Σ(x − mean)² ÷ (n − 1)'], ['Sample SD', '√variance  ·  Excel STDEV.S'], ['Standard error', 's ÷ √n'], ['Coefficient of variation', 'SD ÷ mean × 100%'], ['r²', 'share of variation in common'], ['Regression line', 'Ŷ = a + bX (+ b₂X₂ …)'], ['Significant at 5%', 'p-value < 0.05'], ['Achievement', 'Actual ÷ Target × 100%'], ['Growth', '(New − Old) ÷ Old × 100%']].map(r => `<tr><td>${r[0]}</td><td><code>${esc(r[1])}</code></td></tr>`).join('')}</tbody></table></div></div>
      <div class="panel rv" style="margin-top:16px"><h3>Your badges</h3><div class="related">${Object.entries(BADGES).map(([id, b]) => `<span class="qchip ${S.badges.includes(id) ? 'done' : ''}" title="${esc(b[1])}">${esc(b[0])}</span>`).join('')}</div><p class="muted" style="font-size:13px;margin:10px 0 0">Progress is saved in this browser only. <button class="btn ghost sm" id="reset">Reset all progress</button></p></div>
    </div></div>`;
    let armed = false;
    $('#reset', v).onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Click again to confirm reset'; return; } S = fresh(); FCX.S = S; save(); BOOK.setRaw('Roll Number Practice', 1, 1, S.roll); updateTop(); toast('Progress reset'); go(); };
  };

  /* ================= boot ================= */
  function boot() {
    MO.smooth(); if (!MO.lenis) MO.onNativeScroll();
    MO.cursor(); updateTop(); MO.magnetic(document); MO.progress();
    $('#rankbtn').onclick = () => { location.hash = '#home'; };
    MO.preloader().then(() => { render(); if (G && !RM) G.from('#top', { yPercent: -100, opacity: 0, duration: 1, ease: MO.EASE }); });
  }
  const FCX = {
    get S() { return S; }, set S(x) { S = x; }, save, BOOK, ADDED, QS, QBY, LS, LBY, ACTS, ROMAN, CONTENT, TIMING, LV, FN_LESSON, CAT, CATN,
    $, $$, esc, RM, G, views, onCleanup, go, render, parseHash,
    qst, pst, qDone, qStars, lp, lessonDone, lessonPct, lessonStars, set chunkCount(f) { chunkCount = f; }, get chunkCount() { return chunkCount; },
    RANKS, rankIx, addXP, seededMaker, qSeed, stars, pring, toast, fmtCell, fmtVal, rich, codeify, burst, xpFloat, wrapCard, promoCard, updateTop,
    workspace, openSteps, stepper, DEMO, demoFormula, award, checkBadges, BADGES, boot, hilite
  };
  return FCX;
})();
