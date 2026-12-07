/* Formula to plain English. Reads the AST, names ranges by their column headings,
   and describes criteria the way you would say them out loud. */
var XPLAIN = (function () {
  'use strict';
  const NUMW = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth' };
  const fmtNum = v => { if (Number.isInteger(v)) return v >= 10000 ? v.toLocaleString('en-IN') : String(v); return String(Math.round(v * 1e6) / 1e6); };
  const lower1 = s => s ? s[0].toLowerCase() + s.slice(1) : s;

  function makeCtx(book, sheet, labels) { return { book, sheet, labels: labels || {} }; }

  function header(ctx, sh, c) {
    const v = ctx.book.cell(sh, 0, c, {});
    return typeof v === 'string' && v.trim() ? v.trim() : null;
  }
  function sheetOf(ctx, n) { return n.sheet ? (ctx.book.resolveSheet(n.sheet) || n.sheet) : ctx.sheet; }

  function refName(n, ctx) {
    const sh = sheetOf(ctx, n);
    const other = n.sheet ? ' on ' + sh : '';
    const txt = XL.refText(Object.assign({}, n, { sheet: null }));
    const plain = txt.replace(/\$/g, '');
    if (n.spill) return 'the spill from ' + plain + other;
    if (ctx.labels[plain] && !n.sheet) return ctx.labels[plain] + ' (' + plain + ')';
    const a = n.a, b = n.b;
    if (!b) {
      const h = a.r > 0 ? header(ctx, sh, a.c) : null;
      const v = ctx.book.cell(sh, a.r, a.c, {});
      if (a.r === 0 && typeof v === 'string') return 'the heading ' + plain + other;
      return h ? h + ' (' + plain + ')' + other : plain + other;
    }
    if (n.kind === 'col' || (a.c === b.c && a.r !== null && b.r !== null && b.r > a.r)) {
      const h = (a.r === null || a.r === 0) && (n.kind !== 'col') ? null : header(ctx, sh, a.c);
      if (a.r === 0) { const hh = header(ctx, sh, a.c); return (hh ? hh : 'column') + ' with its heading (' + plain + ')' + other; }
      return h ? h + ' (' + plain + ')' + other : 'the cells ' + plain + other;
    }
    if (a.r === b.r) return (a.r === 0 ? 'the headings ' : 'the row ') + plain + other;
    return 'the table ' + plain + other;
  }

  function lit(n) {
    if (n.t === 'str') return '"' + n.v + '"';
    if (n.t === 'num') return fmtNum(n.v);
    if (n.t === 'bool') return n.v ? 'TRUE' : 'FALSE';
    return null;
  }

  // flatten a & b & c
  function catParts(n) { if (n && n.t === 'bin' && n.op === '&') return catParts(n.l).concat(catParts(n.r)); return [n]; }
  const OPW = { '>': 'is greater than', '<': 'is less than', '>=': 'is at least', '<=': 'is at most', '<>': 'is not', '=': 'is' };

  function crit(n, ctx) {
    if (!n) return 'is blank';
    if (n.t === 'str') {
      const s = n.v; const m = /^(<>|>=|<=|=|>|<)(.*)$/.exec(s);
      if (m) return OPW[m[1]] + ' ' + (m[2] === '' ? 'blank' : m[2]);
      if (/^\*.+\*$/.test(s)) return 'contains "' + s.slice(1, -1) + '"';
      if (/^[^*]+\*$/.test(s)) return 'starts with "' + s.slice(0, -1) + '"';
      if (/^\*[^*]+$/.test(s)) return 'ends with "' + s.slice(1) + '"';
      return 'is "' + s + '"';
    }
    if (n.t === 'num') return 'is ' + fmtNum(n.v);
    if (n.t === 'bin' && n.op === '&') {
      const p = catParts(n);
      const first = p[0], last = p[p.length - 1];
      if (first.t === 'str' && /^(<>|>=|<=|=|>|<)$/.test(first.v)) return OPW[first.v] + ' ' + p.slice(1).map(x => desc(x, ctx)).join(' joined with ');
      if (first.t === 'str' && first.v === '*' && last.t === 'str' && last.v === '*' && p.length === 3) return 'contains ' + desc(p[1], ctx);
      if (first.t === 'str' && first.v === '*' && p.length === 2) return 'ends with ' + desc(p[1], ctx);
      if (last.t === 'str' && last.v === '*' && p.length === 2) return 'starts with ' + desc(p[0], ctx);
    }
    return 'matches ' + desc(n, ctx);
  }

  function arg(n, i) { return n.args[i] || null; }
  function chars(k, c) { if (!k || (k.t === 'num' && k.v === 1)) return 'character'; return desc(k, c) + ' characters'; }
  const isCond = x => x && x.t === 'paren' && x.e.t === 'bin' && (OPW[x.e.op]);
  // (cond)*(cond)*values  ->  { conds, vals }
  function logic(n, ctx) {
    const conds = [], vals = []; let any = false;
    (function walkMul(x) {
      if (x.t === 'bin' && x.op === '*') { walkMul(x.l); walkMul(x.r); }
      else if (x.t === 'paren' && x.e.t === 'bin' && x.e.op === '*') walkMul(x.e);
      else if (isCond(x)) { any = true; conds.push(desc(x.e, ctx)); }
      else if (x.t === 'un' && isCond(x.e)) { any = true; conds.push(desc(x.e.e, ctx)); }
      else if (!(x.t === 'num' && x.v === 1)) vals.push(desc(x, ctx));
    })(n);
    return any ? { conds, vals } : null;
  }
  function list(items) { if (items.length < 2) return items.join(''); return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]; }

  function pairs(n, ctx, from) {
    const out = [];
    for (let i = from; i + 1 < n.args.length; i += 2) out.push(desc(arg(n, i), ctx) + ' ' + crit(arg(n, i + 1), ctx));
    return out;
  }

  function colOf(tableNode, k, ctx) {
    if (!tableNode || tableNode.t !== 'ref' || !tableNode.b || typeof k !== 'number') return null;
    const sh = sheetOf(ctx, tableNode); const c = tableNode.a.c + k - 1;
    return header(ctx, sh, c);
  }

  const FN = {
    SUM: (n, c) => 'the total of ' + list(n.args.map(a => desc(a, c))),
    AVERAGE: (n, c) => 'the average of ' + list(n.args.map(a => desc(a, c))),
    MAX: (n, c) => 'the largest value in ' + list(n.args.map(a => desc(a, c))),
    MIN: (n, c) => 'the smallest value in ' + list(n.args.map(a => desc(a, c))),
    COUNT: (n, c) => 'how many numbers there are in ' + list(n.args.map(a => desc(a, c))),
    COUNTA: (n, c) => { const a0 = arg(n, 0); if (a0 && a0.t === 'fn' && a0.name === 'UNIQUE') return 'how many different values there are in ' + desc(arg(a0, 0), c); return 'how many non-empty cells there are in ' + list(n.args.map(a => desc(a, c))); },
    ROUND: (n, c) => desc(arg(n, 0), c) + ' rounded to ' + desc(arg(n, 1), c) + ' decimal places',
    SUMIF: (n, c) => 'the total of ' + desc(arg(n, 2) || arg(n, 0), c) + ' where ' + desc(arg(n, 0), c) + ' ' + crit(arg(n, 1), c),
    AVERAGEIF: (n, c) => 'the average of ' + desc(arg(n, 2) || arg(n, 0), c) + ' where ' + desc(arg(n, 0), c) + ' ' + crit(arg(n, 1), c),
    COUNTIF: (n, c) => 'how many cells in ' + desc(arg(n, 0), c) + ' ' + crit(arg(n, 1), c).replace(/^is /, 'are ').replace(/^contains/, 'contain').replace(/^starts/, 'start').replace(/^ends/, 'end').replace(/^matches/, 'match'),
    SUMIFS: (n, c) => 'the total of ' + desc(arg(n, 0), c) + ' where ' + list(pairs(n, c, 1)),
    AVERAGEIFS: (n, c) => 'the average of ' + desc(arg(n, 0), c) + ' where ' + list(pairs(n, c, 1)),
    COUNTIFS: (n, c) => 'how many rows there are where ' + list(pairs(n, c, 0)),
    VLOOKUP: (n, c) => {
      const k = arg(n, 2) && arg(n, 2).t === 'num' ? arg(n, 2).v : null; const h = colOf(arg(n, 1), k, c);
      const exact = arg(n, 3) && ((arg(n, 3).t === 'bool' && !arg(n, 3).v) || (arg(n, 3).t === 'num' && arg(n, 3).v === 0));
      return 'the ' + (h ? h : 'value') + ' (column ' + desc(arg(n, 2), c) + ' of ' + desc(arg(n, 1), c).replace(/^the /, '') + ') on the row whose first column ' + (exact ? 'exactly matches ' : 'roughly matches ') + desc(arg(n, 0), c) + (exact ? '' : ' (approximate match, risky on unsorted data)');
    },
    XLOOKUP: (n, c) => { const r = desc(arg(n, 2), c); const la = arg(n, 1); const horiz = la && la.t === 'ref' && la.b && la.a.r === la.b.r; return (/^the table /.test(r) ? 'the ' + (horiz ? 'column' : 'row') + ' of ' + r.replace(/^the /, '') : 'the ' + r.replace(/^the /, '')) + ' that matches ' + desc(arg(n, 0), c) + ' in ' + desc(arg(n, 1), c) + (arg(n, 3) ? ', or ' + desc(arg(n, 3), c) + ' if there is no match' : ''); },
    MATCH: (n, c) => 'the position of ' + desc(arg(n, 0), c) + ' in ' + desc(arg(n, 1), c) + (arg(n, 2) && arg(n, 2).t === 'num' && arg(n, 2).v === 0 ? ' (exact match)' : ''),
    INDEX: (n, c) => {
      const r = arg(n, 1), k = arg(n, 2);
      if (r && r.t === 'num' && r.v === 0) return 'the whole column number ' + desc(k, c) + ' of ' + desc(arg(n, 0), c);
      if (!k) return 'item number ' + desc(r, c) + ' of ' + desc(arg(n, 0), c);
      return 'the value in ' + desc(arg(n, 0), c) + ' at row ' + desc(r, c) + ' and column ' + desc(k, c);
    },
    CHOOSECOLS: (n, c) => 'columns ' + list(n.args.slice(1).map(a => desc(a, c))) + ' of ' + desc(arg(n, 0), c),
    COLUMNS: (n, c) => 'how many columns ' + desc(arg(n, 0), c) + ' has',
    ROWS: (n, c) => 'how many rows ' + desc(arg(n, 0), c) + ' has',
    UNIQUE: (n, c) => 'each different value in ' + desc(arg(n, 0), c) + ' listed once',
    TRIM: (n, c) => desc(arg(n, 0), c) + ', cleaned of extra spaces',
    LEN: (n, c) => 'the number of characters in ' + desc(arg(n, 0), c),
    LEFT: (n, c) => 'the first ' + chars(arg(n, 1), c) + ' of ' + desc(arg(n, 0), c),
    RIGHT: (n, c) => 'the last ' + chars(arg(n, 1), c) + ' of ' + desc(arg(n, 0), c),
    MID: (n, c) => desc(arg(n, 2), c) + ' characters of ' + desc(arg(n, 0), c) + ' starting at character ' + desc(arg(n, 1), c),
    UPPER: (n, c) => desc(arg(n, 0), c) + ', in capitals',
    LOWER: (n, c) => desc(arg(n, 0), c) + ', in small letters',
    PROPER: (n, c) => desc(arg(n, 0), c) + ', with each word capitalised',
    CONCAT: (n, c) => list(n.args.map(a => desc(a, c))) + ' joined together',
    TEXTSPLIT: (n, c) => desc(arg(n, 0), c) + ' split into pieces at every ' + desc(arg(n, 1), c),
    SEQUENCE: (n, c) => {
      const rows = arg(n, 0), cols = arg(n, 1), st = arg(n, 2), step = arg(n, 3);
      const grid = cols && !(cols.t === 'num' && cols.v === 1);
      return (grid ? 'a grid of ' + desc(rows, c) + ' rows by ' + desc(cols, c) + ' columns of numbers' : 'a list of ' + desc(rows, c) + ' numbers') + ' starting at ' + (st ? desc(st, c) : '1') + (step ? (step.t === 'num' && step.v === 0 ? ' and repeating it' : ', going up by ' + desc(step, c)) : ', going up by 1');
    },
    RANDBETWEEN: (n, c) => 'a random whole number from ' + desc(arg(n, 0), c) + ' to ' + desc(arg(n, 1), c),
    SUMPRODUCT: (n, c) => {
      if (n.args.length === 1) { const lg = logic(arg(n, 0), c); if (lg) return lg.vals.length ? 'the total of ' + lg.vals.join(' times ') + ' for rows where ' + lg.conds.join(' and ') : 'how many rows there are where ' + lg.conds.join(' and '); return 'the sum of ' + desc(arg(n, 0), c); }
      return 'the sum of ' + n.args.map(a => desc(a, c)).join(' × ') + ', multiplied row by row';
    },
    'PERCENTRANK.INC': (n, c) => 'the percentile rank of ' + desc(arg(n, 1), c) + ' within ' + desc(arg(n, 0), c) + ' (0 is the lowest, 1 the highest)',
    IF: (n, c) => 'if ' + desc(arg(n, 0), c) + ', then ' + desc(arg(n, 1), c) + (arg(n, 2) ? ', otherwise ' + desc(arg(n, 2), c) : ''),
    IFS: (n, c) => { const out = []; for (let i = 0; i + 1 < n.args.length; i += 2) out.push('if ' + desc(arg(n, i), c) + ' then ' + desc(arg(n, i + 1), c)); return out.join('; ') },
    IFERROR: (n, c) => desc(arg(n, 0), c) + ', or ' + desc(arg(n, 1), c) + ' if that gives an error',
    AND: (n, c) => list(n.args.map(a => desc(a, c))),
    OR: (n, c) => n.args.map(a => desc(a, c)).join(' or '),
    NOT: (n, c) => 'not (' + desc(arg(n, 0), c) + ')',
    ABS: (n, c) => 'the size of ' + desc(arg(n, 0), c) + ' without its sign',
    INT: (n, c) => desc(arg(n, 0), c) + ' rounded down to a whole number',
    MOD: (n, c) => 'the remainder of ' + desc(arg(n, 0), c) + ' divided by ' + desc(arg(n, 1), c),
    TODAY: () => "today's date"
  };
  FN.PERCENTRANK = FN['PERCENTRANK.INC'];

  function desc(n, ctx) {
    if (!n) return 'nothing';
    switch (n.t) {
      case 'num': case 'str': case 'bool': return lit(n);
      case 'err': return n.v.code;
      case 'ref': return refName(n, ctx);
      case 'paren': return desc(n.e, ctx);
      case 'un': return 'minus ' + desc(n.e, ctx);
      case 'pct': return desc(n.e, ctx) + ' percent';
      case 'arr': return 'the list {' + n.v.flat().slice(0, 6).join(', ') + (n.v.flat().length > 6 ? ', …' : '') + '}';
      case 'name': return n.v;
      case 'bin': {
        const L = n.l, R = n.r;
        if (n.op === '&') return catParts(n).map(p => desc(p, ctx)).join(' joined with ');
        if (n.op === '>' && R.t === 'num' && R.v === 0) { const ors = []; (function add(x) { if (x.t === 'paren' && x.e.t === 'bin' && x.e.op === '+') add(x.e); else if (x.t === 'bin' && x.op === '+') { add(x.l); add(x.r); } else if (isCond(x)) ors.push(desc(x.e, ctx)); else ors.push(null); })(L); if (ors.length > 1 && ors.every(Boolean)) return ors.join(' or '); }
        if (OPW[n.op]) return desc(L, ctx) + ' ' + OPW[n.op] + ' ' + desc(R, ctx);
        if (n.op === '/' && L.t === 'fn' && L.name === 'SUMPRODUCT' && L.args.length === 2 && R.t === 'fn' && R.name === 'SUM' && R.args[0] && L.args[1] && XL.print(R.args[0]) === XL.print(L.args[1])) return 'the weighted average of ' + desc(L.args[0], ctx) + ', weighted by ' + desc(L.args[1], ctx);
        const w = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '^': 'to the power of' }[n.op];
        const wrap = x => (x.t === 'bin' && x.op !== n.op && !OPW[x.op]) || x.t === 'paren' ? '(' + desc(x, ctx) + ')' : desc(x, ctx);
        if (n.op === '*') { const lg = logic(n, ctx); if (lg && !lg.vals.length) return '1 for each row where ' + lg.conds.join(' and '); if (lg) return lg.vals.join(' times ') + ' for rows where ' + lg.conds.join(' and '); }
        return wrap(L) + ' ' + w + ' ' + wrap(R);
      }
      case 'fn': {
        const f = FN[n.name];
        if (f) { try { return f(n, ctx); } catch (e) { } }
        return n.name + '(' + n.args.map(a => desc(a, ctx)).join(', ') + ')';
      }
    }
    return '?';
  }

  // public: explain(formula, ctx) -> { text, steps:[{f, d}] }
  function explain(formula, book, sheet, labels) {
    const ctx = makeCtx(book, sheet, labels);
    let ast; try { ast = typeof formula === 'string' ? XL.parse(formula) : formula; } catch (e) { return { error: e.message }; }
    let text = desc(ast, ctx);
    const top = ast.t === 'paren' ? ast.e : ast;
    if (top.t === 'bin' && OPW[top.op]) text = 'Returns TRUE when ' + text + ', otherwise FALSE';
    else if (/^if /.test(text)) text = text[0].toUpperCase() + text.slice(1);
    else text = 'Returns ' + text;
    if (!/[.?]$/.test(text)) text += '.';
    const steps = [];
    (function post(n, depth) {
      if (!n) return;
      if (n.t === 'fn') { n.args.forEach(a => post(a, depth + 1)); if (depth > 0) steps.push({ f: XL.print(n), d: desc(n, ctx) }); }
      else if (n.t === 'bin') { post(n.l, depth + 1); post(n.r, depth + 1); }
      else if (n.t === 'paren' || n.t === 'un' || n.t === 'pct') post(n.e, depth);
    })(ast, 0);
    return { text, steps };
  }
  function refsIn(formula, book, sheet, labels) {
    const ctx = makeCtx(book, sheet, labels); const out = []; const seen = new Set();
    let ast; try { ast = XL.parse(formula); } catch (e) { return out; }
    XL.walk(ast, n => { if (n.t === 'ref') { const k = XL.refText(n).replace(/\$/g, ''); if (!seen.has(k)) { seen.add(k); out.push({ ref: k, name: refName(n, ctx) }); } } });
    return out;
  }
  function skeleton(formula) {
    let ast; try { ast = XL.parse(formula); } catch (e) { return formula; }
    const hasFn = n => { let f = false; XL.walk(n, x => { if (x.t === 'fn') f = true; }); return f; };
    const S2 = n => {
      if (!n) return '';
      if (n.t === 'fn') return n.name + '(' + n.args.map(a => a && hasFn(a) ? S2(a) : '▢').join(', ') + ')';
      if (n.t === 'bin') return (hasFn(n.l) ? S2(n.l) : '▢') + ' ' + n.op + ' ' + (hasFn(n.r) ? S2(n.r) : '▢');
      if (n.t === 'paren') return '(' + S2(n.e) + ')';
      if (n.t === 'un') return '-' + S2(n.e);
      return '▢';
    };
    return '=' + S2(ast);
  }
  function fnOrder(formula) {
    let ast; try { ast = XL.parse(formula); } catch (e) { return []; }
    const out = []; XL.walk(ast, n => { if (n.t === 'fn' && !out.includes(n.name)) out.push(n.name); }); return out;
  }
  return { explain, refsIn, skeleton, fnOrder, lower1 };
})();
if (typeof module !== 'undefined') module.exports = XPLAIN;
