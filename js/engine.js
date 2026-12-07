/* Final Cut formula engine: a small Excel-compatible parser + evaluator */
var XL = (function () {
  'use strict';
  class XErr { constructor(code) { this.code = code; } toString() { return this.code; } }
  const E = {};
  ['#N/A', '#VALUE!', '#REF!', '#DIV/0!', '#NUM!', '#NAME?', '#CALC!', '#SPILL!', '#NULL!'].forEach(c => { E[c] = new XErr(c); });
  const NA = E['#N/A'], VALUE = E['#VALUE!'], REF = E['#REF!'], DIV0 = E['#DIV/0!'], NUM = E['#NUM!'], NAME = E['#NAME?'], CALC = E['#CALC!'], SPILL = E['#SPILL!'];
  const isErr = v => v instanceof XErr;

  class Mat {
    constructor(d) { this.d = d; }
    get rows() { return this.d.length; }
    get cols() { return this.d.length ? this.d[0].length : 0; }
    static fill(r, c, f) { const d = []; for (let i = 0; i < r; i++) { const row = []; for (let j = 0; j < c; j++) row.push(f(i, j)); d.push(row); } return new Mat(d); }
    flat() { const o = []; for (const r of this.d) for (const v of r) o.push(v); return o; }
  }
  class Ref {
    constructor(sheet, r1, c1, r2, c2) { this.sheet = sheet; this.r1 = r1; this.c1 = c1; this.r2 = r2; this.c2 = c2; }
    get rows() { return this.r2 - this.r1 + 1; }
    get cols() { return this.c2 - this.c1 + 1; }
  }

  /* ---------- helpers ---------- */
  function colToNum(s) { s = s.toUpperCase(); let n = 0; for (const ch of s) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; }
  function numToCol(n) { let s = ''; n = n + 1; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function addr(r, c) { return numToCol(c) + (r + 1); }
  function parseAddr(a) { const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(a); if (!m) return null; return { r: +m[2] - 1, c: colToNum(m[1]) }; }

  function num2str(n) {
    if (!isFinite(n)) return '#NUM!';
    if (Number.isInteger(n)) return String(n);
    let s = Number(n.toPrecision(15)).toString();
    if (/e/.test(s)) { s = n.toPrecision(15).replace(/\.?0+e/, 'e'); }
    return s;
  }
  function toText(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number') return num2str(v);
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return String(v);
  }
  function toNum(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (isErr(v)) return v;
    const s = String(v).trim();
    if (s === '') return VALUE;
    let m;
    if ((m = /^(-?[\d,]*\.?\d+(?:e[+-]?\d+)?)%$/i.exec(s))) return parseFloat(m[1].replace(/,/g, '')) / 100;
    const t = s.replace(/^₹/, '').replace(/,/g, '');
    if (/^[-+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return parseFloat(t);
    return VALUE;
  }
  function toBool(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (v === null || v === undefined) return false;
    if (isErr(v)) return v;
    const s = String(v).toUpperCase();
    if (s === 'TRUE') return true; if (s === 'FALSE') return false;
    return VALUE;
  }
  // Excel ordering: numbers < text < booleans; blank treated as 0 / ''
  function typeRank(v) { if (typeof v === 'number') return 0; if (typeof v === 'string') return 1; if (typeof v === 'boolean') return 2; return 0; }
  function cmp(a, b) {
    if (a === null || a === undefined) a = (typeof b === 'string') ? '' : (typeof b === 'boolean' ? false : 0);
    if (b === null || b === undefined) b = (typeof a === 'string') ? '' : (typeof a === 'boolean' ? false : 0);
    const ta = typeRank(a), tb = typeRank(b);
    if (ta !== tb) return ta - tb;
    if (ta === 1) { const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
    if (ta === 2) return (a ? 1 : 0) - (b ? 1 : 0);
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function wildRe(pat) {
    let re = '';
    for (let i = 0; i < pat.length; i++) {
      const ch = pat[i];
      if (ch === '~' && i + 1 < pat.length && '*?~'.includes(pat[i + 1])) { re += '\\' + pat[++i]; continue; }
      if (ch === '*') re += '[\\s\\S]*'; else if (ch === '?') re += '[\\s\\S]';
      else re += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
    return new RegExp('^' + re + '$', 'i');
  }
  const hasWild = s => /[*?]/.test(s);
  function eqLookup(a, b, wild) { // does cell a match lookup b (exact)
    if (typeof b === 'string') {
      if (typeof a !== 'string') return false;
      if (wild && hasWild(b)) return wildRe(b).test(a);
      return a.toLowerCase() === b.toLowerCase();
    }
    if (typeof b === 'number') return typeof a === 'number' && Math.abs(a - b) < 1e-12 * Math.max(1, Math.abs(b));
    if (typeof b === 'boolean') return a === b;
    return a === null || a === '';
  }

  /* ---------- tokenizer ---------- */
  const reSheet = "(?:'((?:[^']|'')+)'|([A-Za-z_][A-Za-z0-9_.]*))!";
  const reCell = '\\$?[A-Za-z]{1,3}\\$?\\d+';
  const reCol = '\\$?[A-Za-z]{1,3}';
  const RE_REF = new RegExp('^(?:' + reSheet + ')?(' + reCell + '(?::' + reCell + ')?|' + reCol + ':' + reCol + ')(#)?');
  function tokenize(src) {
    const toks = []; let i = 0;
    const n = src.length;
    while (i < n) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      const rest = src.slice(i);
      let m;
      if (ch === '"') {
        let j = i + 1, s = '';
        while (j < n) { if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; } s += src[j++]; }
        if (j >= n) throw synErr('A text value is missing its closing quote "', i);
        toks.push({ t: 'str', v: s, p: i }); i = j + 1; continue;
      }
      if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(rest)) && !/^\d+:\d/.test(rest)) {
        toks.push({ t: 'num', v: parseFloat(m[0]), p: i }); i += m[0].length; continue;
      }
      if (ch === '#') {
        if ((m = /^#(N\/A|VALUE!|REF!|DIV\/0!|NUM!|NAME\?|CALC!|SPILL!|NULL!)/i.exec(rest))) { toks.push({ t: 'err', v: E['#' + m[1].toUpperCase()], p: i }); i += m[0].length; continue; }
      }
      if ((m = /^[A-Za-z_][A-Za-z0-9_.]*(?=\s*\()/.exec(rest))) {
        let name = m[0].toUpperCase().replace(/^_XLFN\./, '').replace(/^_XLWS\./, '');
        toks.push({ t: 'fn', v: name, p: i, len: m[0].length }); i += m[0].length; continue;
      }
      if ((m = RE_REF.exec(rest))) {
        // avoid treating names like TRUE as refs: RE_REF requires digits or colon
        const sheet = m[1] !== undefined ? m[1].replace(/''/g, "'") : m[2];
        toks.push({ t: 'ref', sheet: sheet || null, body: m[3], spill: !!m[4], p: i, len: m[0].length });
        i += m[0].length; continue;
      }
      if ((m = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest))) {
        const up = m[0].toUpperCase();
        if (up === 'TRUE' || up === 'FALSE') toks.push({ t: 'bool', v: up === 'TRUE', p: i });
        else toks.push({ t: 'name', v: m[0], p: i });
        i += m[0].length; continue;
      }
      if ((m = /^(<=|>=|<>)/.exec(rest))) { toks.push({ t: 'op', v: m[0], p: i }); i += 2; continue; }
      if ('+-*/^&=<>%'.includes(ch)) { toks.push({ t: 'op', v: ch, p: i }); i++; continue; }
      if ('(),;{}:'.includes(ch)) { toks.push({ t: ch, p: i }); i++; continue; }
      throw synErr('Excel does not understand the character "' + ch + '"', i);
    }
    toks.push({ t: 'eof', p: n });
    return toks;
  }
  function synErr(msg, pos) { const e = new Error(msg); e.syntax = true; e.pos = pos; return e; }

  function parseRefBody(tok) {
    const body = tok.body;
    const parts = body.split(':');
    const one = s => { const m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)?$/.exec(s); return { ca: !!m[1], c: colToNum(m[2]), ra: !!m[3], r: m[4] ? +m[4] - 1 : null }; };
    const a = one(parts[0]);
    const b = parts[1] ? one(parts[1]) : null;
    if (b && a.r === null) return { t: 'ref', sheet: tok.sheet, kind: 'col', a, b, spill: false };
    return { t: 'ref', sheet: tok.sheet, kind: b ? 'range' : 'cell', a, b, spill: tok.spill };
  }

  /* ---------- parser ---------- */
  function parse(src) {
    let s = String(src).trim();
    if (s.startsWith('=')) s = s.slice(1);
    if (s.trim() === '') throw synErr('Type a formula after the = sign', 0);
    const toks = tokenize(s);
    let k = 0;
    const peek = () => toks[k];
    const next = () => toks[k++];
    const isOp = (v) => peek().t === 'op' && peek().v === v;
    function expect(t, msg) { if (peek().t !== t) throw synErr(msg, peek().p); return next(); }

    function parseCmp() {
      let l = parseConcat();
      while (peek().t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().v)) { const op = next().v; const r = parseConcat(); l = { t: 'bin', op, l, r }; }
      return l;
    }
    function parseConcat() { let l = parseAdd(); while (isOp('&')) { next(); const r = parseAdd(); l = { t: 'bin', op: '&', l, r }; } return l; }
    function parseAdd() { let l = parseMul(); while (isOp('+') || isOp('-')) { const op = next().v; const r = parseMul(); l = { t: 'bin', op, l, r }; } return l; }
    function parseMul() { let l = parsePow(); while (isOp('*') || isOp('/')) { const op = next().v; const r = parsePow(); l = { t: 'bin', op, l, r }; } return l; }
    function parsePow() { let l = parseUnary(); while (isOp('^')) { next(); const r = parseUnary(); l = { t: 'bin', op: '^', l, r }; } return l; }
    function parseUnary() {
      if (isOp('-')) { next(); return { t: 'un', op: '-', e: parseUnary() }; }
      if (isOp('+')) { next(); return parseUnary(); }
      return parsePostfix();
    }
    function parsePostfix() { let e = parsePrimary(); while (isOp('%')) { next(); e = { t: 'pct', e }; } return e; }
    function parsePrimary() {
      const tk = peek();
      switch (tk.t) {
        case 'num': next(); return { t: 'num', v: tk.v };
        case 'str': next(); return { t: 'str', v: tk.v };
        case 'bool': next(); return { t: 'bool', v: tk.v };
        case 'err': next(); return { t: 'err', v: tk.v };
        case 'ref': next(); return Object.assign(parseRefBody(tk), { pos: tk.p, len: tk.len });
        case 'name': next(); return { t: 'name', v: tk.v, pos: tk.p };
        case '(': { next(); const e = parseCmp(); expect(')', 'A bracket ( was opened but never closed'); return { t: 'paren', e }; }
        case '{': return parseArray();
        case 'fn': {
          next(); expect('(', 'Expected ( after function name');
          const args = [];
          if (peek().t === ')') { next(); return { t: 'fn', name: tk.v, args, pos: tk.p, len: tk.len }; }
          while (true) {
            if (peek().t === ',' || peek().t === ')') args.push(null);
            else args.push(parseCmp());
            if (peek().t === ',') { next(); continue; }
            if (peek().t === ')') { next(); break; }
            if (peek().t === 'eof') throw synErr('Missing closing bracket ) for ' + tk.v, peek().p);
            throw synErr('Expected a comma or ) inside ' + tk.v + '(…)', peek().p);
          }
          return { t: 'fn', name: tk.v, args, pos: tk.p, len: tk.len };
        }
        case 'eof': throw synErr('The formula ends too early. Something is missing at the end', tk.p);
        case ')': throw synErr('There is an extra closing bracket )', tk.p);
        case ',': throw synErr('Unexpected comma. Commas only separate a function\'s arguments', tk.p);
        default: throw synErr('Unexpected "' + (tk.v || tk.t) + '" here', tk.p);
      }
    }
    function parseArray() {
      next(); const rows = [[]];
      while (true) {
        let neg = false; if (isOp('-')) { next(); neg = true; }
        const tk = next();
        let v;
        if (tk.t === 'num') v = neg ? -tk.v : tk.v; else if (tk.t === 'str') v = tk.v; else if (tk.t === 'bool') v = tk.v; else if (tk.t === 'err') v = tk.v;
        else throw synErr('Array constants {…} can only hold plain values', tk.p);
        rows[rows.length - 1].push(v);
        const sep = next();
        if (sep.t === ',') continue; if (sep.t === ';') { rows.push([]); continue; } if (sep.t === '}') break;
        throw synErr('Expected , ; or } inside the array constant', sep.p);
      }
      const w = rows[0].length; if (rows.some(r => r.length !== w)) throw synErr('Every row of an array constant needs the same number of items', 0);
      return { t: 'arr', v: new Mat(rows) };
    }
    const ast = parseCmp();
    if (peek().t !== 'eof') {
      const tk = peek();
      if (tk.t === ')') throw synErr('There is an extra closing bracket )', tk.p);
      throw synErr('Unexpected text after the end of the formula', tk.p);
    }
    return ast;
  }

  /* ---------- AST utilities ---------- */
  function walk(ast, f) {
    if (!ast) return; f(ast);
    if (ast.t === 'bin') { walk(ast.l, f); walk(ast.r, f); }
    else if (ast.t === 'un' || ast.t === 'pct' || ast.t === 'paren') walk(ast.e, f);
    else if (ast.t === 'fn') ast.args.forEach(a => walk(a, f));
  }
  function fnNames(ast) { const s = new Set(); walk(ast, n => { if (n.t === 'fn') s.add(n.name); }); return s; }
  function shift(ast, dr, dc) {
    if (!ast) return ast;
    switch (ast.t) {
      case 'ref': {
        const sh = p => p ? { ca: p.ca, c: p.ca ? p.c : p.c + dc, ra: p.ra, r: p.r === null ? null : (p.ra ? p.r : p.r + dr) } : p;
        return Object.assign({}, ast, { a: sh(ast.a), b: sh(ast.b) });
      }
      case 'bin': return Object.assign({}, ast, { l: shift(ast.l, dr, dc), r: shift(ast.r, dr, dc) });
      case 'un': case 'pct': case 'paren': return Object.assign({}, ast, { e: shift(ast.e, dr, dc) });
      case 'fn': return Object.assign({}, ast, { args: ast.args.map(a => shift(a, dr, dc)) });
      default: return ast;
    }
  }
  function refText(n) {
    const one = p => (p.ca ? '$' : '') + numToCol(p.c) + (p.r === null ? '' : (p.ra ? '$' : '') + (p.r + 1));
    let s = one(n.a) + (n.b ? ':' + one(n.b) : '') + (n.spill ? '#' : '');
    if (n.sheet) s = (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(n.sheet) ? n.sheet : "'" + n.sheet.replace(/'/g, "''") + "'") + '!' + s;
    return s;
  }
  function litText(v) {
    if (typeof v === 'string') return '"' + v.replace(/"/g, '""') + '"';
    if (v === null) return '';
    if (isErr(v)) return v.code;
    if (v instanceof Mat) return '{' + v.d.map(r => r.map(litText).join(',')).join(';') + '}';
    return toText(v);
  }
  function print(ast, opt) {
    opt = opt || {};
    const P = n => {
      if (!n) return '';
      if (opt.sub && opt.sub.has(n)) return opt.sub.get(n);
      let s;
      switch (n.t) {
        case 'num': s = num2str(n.v); break;
        case 'str': s = litText(n.v); break;
        case 'bool': s = n.v ? 'TRUE' : 'FALSE'; break;
        case 'err': s = n.v.code; break;
        case 'name': s = n.v; break;
        case 'ref': s = refText(n); break;
        case 'arr': s = litText(n.v); break;
        case 'paren': s = '(' + P(n.e) + ')'; break;
        case 'un': s = n.op + P(n.e); break;
        case 'pct': s = P(n.e) + '%'; break;
        case 'bin': s = P(n.l) + (n.op === '&' || n.op === '^' || n.op === '*' || n.op === '/' ? n.op : n.op) + P(n.r); break;
        case 'fn': s = n.name + '(' + n.args.map(a => a ? P(a) : '').join(', ') + ')'; break;
      }
      if (opt.wrap) s = opt.wrap(n, s);
      return s;
    };
    return '=' + P(ast);
  }

  /* ---------- evaluation ---------- */
  // ctx: { book, sheet, row, col, overlay(Map 'Sheet!r,c'->value), spills(Map 'Sheet!r,c' -> {rows,cols}), rng }
  function getCell(ctx, sheet, r, c) {
    const key = sheet + '!' + r + ',' + c;
    if (ctx.overlay && ctx.overlay.has(key)) return ctx.overlay.get(key);
    return ctx.book.cell(sheet, r, c, ctx);
  }
  function refSheet(ctx, n) {
    const name = n.sheet ? ctx.book.resolveSheet(n.sheet) : ctx.sheet;
    return name;
  }
  function makeRef(ctx, n) {
    const sh = refSheet(ctx, n);
    if (!sh) return REF;
    const dims = ctx.book.dims(sh);
    if (n.kind === 'col') {
      const c1 = Math.min(n.a.c, n.b.c), c2 = Math.max(n.a.c, n.b.c);
      return new Ref(sh, 0, c1, Math.max(dims.rows, ctx.extentRows ? ctx.extentRows(sh) : 0) - 1, c2);
    }
    if (n.a.r < 0 || n.a.c < 0 || (n.b && (n.b.r < 0 || n.b.c < 0))) return REF;
    if (n.spill) {
      const sp = ctx.spills && ctx.spills.get(sh + '!' + n.a.r + ',' + n.a.c);
      if (!sp) return REF;
      return new Ref(sh, n.a.r, n.a.c, n.a.r + sp.rows - 1, n.a.c + sp.cols - 1);
    }
    if (!n.b) return new Ref(sh, n.a.r, n.a.c, n.a.r, n.a.c);
    return new Ref(sh, Math.min(n.a.r, n.b.r), Math.min(n.a.c, n.b.c), Math.max(n.a.r, n.b.r), Math.max(n.a.c, n.b.c));
  }
  function deref(ctx, ref) {
    if (ref.rows === 1 && ref.cols === 1) { const v = getCell(ctx, ref.sheet, ref.r1, ref.c1); return v; }
    return Mat.fill(ref.rows, ref.cols, (i, j) => getCell(ctx, ref.sheet, ref.r1 + i, ref.c1 + j));
  }
  // to a value: Ref->value/Mat
  function val(ctx, v) { return v instanceof Ref ? deref(ctx, v) : v; }
  function toMat(ctx, v) { v = val(ctx, v); return v instanceof Mat ? v : new Mat([[v]]); }
  function scalarOf(ctx, v) { v = val(ctx, v); if (v instanceof Mat) return v.d[0][0]; return v; }

  function broadcast(vals, f) {
    // vals: scalars or Mats; returns scalar or Mat
    let R = 1, C = 1, any = false;
    for (const v of vals) if (v instanceof Mat) { any = true; R = Math.max(R, v.rows); C = Math.max(C, v.cols); }
    if (!any) return f(...vals);
    const at = (v, i, j) => {
      if (!(v instanceof Mat)) return v;
      const ii = v.rows === 1 ? 0 : i, jj = v.cols === 1 ? 0 : j;
      if (ii >= v.rows || jj >= v.cols) return NA;
      return v.d[ii][jj];
    };
    return Mat.fill(R, C, (i, j) => f(...vals.map(v => at(v, i, j))));
  }

  function binop(op, a, b) {
    if (isErr(a)) return a; if (isErr(b)) return b;
    if (op === '&') return toText(a) + toText(b);
    if (['=', '<>', '<', '>', '<=', '>='].includes(op)) {
      const c = cmp(a, b);
      switch (op) { case '=': return c === 0; case '<>': return c !== 0; case '<': return c < 0; case '>': return c > 0; case '<=': return c <= 0; case '>=': return c >= 0; }
    }
    const x = toNum(a), y = toNum(b);
    if (isErr(x)) return x; if (isErr(y)) return y;
    switch (op) {
      case '+': return x + y; case '-': return x - y; case '*': return x * y;
      case '/': return y === 0 ? DIV0 : x / y;
      case '^': { const r = Math.pow(x, y); return isFinite(r) ? r : NUM; }
    }
  }

  function evaluate(ast, ctx) {
    switch (ast.t) {
      case 'num': case 'str': case 'bool': case 'err': return ast.v;
      case 'arr': return ast.v;
      case 'name': return NAME;
      case 'paren': return evaluate(ast.e, ctx);
      case 'ref': return makeRef(ctx, ast);
      case 'un': { const v = val(ctx, evaluate(ast.e, ctx)); return broadcast([v], x => { if (isErr(x)) return x; const n = toNum(x); return isErr(n) ? n : -n; }); }
      case 'pct': { const v = val(ctx, evaluate(ast.e, ctx)); return broadcast([v], x => { if (isErr(x)) return x; const n = toNum(x); return isErr(n) ? n : n / 100; }); }
      case 'bin': {
        const a = val(ctx, evaluate(ast.l, ctx)), b = val(ctx, evaluate(ast.r, ctx));
        return broadcast([a, b], (x, y) => binop(ast.op, x === null ? (ast.op === '&' ? '' : 0) : x, y === null ? (ast.op === '&' ? '' : 0) : y));
      }
      case 'fn': return callFn(ast, ctx);
    }
    return VALUE;
  }

  /* ---------- function library ---------- */
  const F = {};
  const SPECIAL = {};
  function def(name, opt, fn) { F[name] = { opt, fn }; }

  function callFn(ast, ctx) {
    const name = ast.name;
    if (SPECIAL[name]) return SPECIAL[name](ast, ctx);
    const spec = F[name];
    if (!spec) return NAME;
    const opt = spec.opt;
    const raw = ast.args.map(a => a === null ? undefined : evaluate(a, ctx));
    if (opt.min !== undefined && ast.args.length < opt.min) return VALUE;
    // lift scalar params
    const lift = opt.lift === 'all' ? raw.map((_, i) => i) : (typeof opt.lift === 'function' ? raw.map((_, i) => i).filter(opt.lift) : (opt.lift || []));
    const vals = raw.map((v, i) => lift.includes(i) ? (v === undefined ? undefined : val(ctx, v)) : v);
    const liftedMats = lift.filter(i => vals[i] instanceof Mat);
    if (liftedMats.length) {
      const arrs = liftedMats.map(i => vals[i]);
      return broadcast(arrs, (...xs) => {
        const v2 = vals.slice(); liftedMats.forEach((i, k) => v2[i] = xs[k]);
        const r = spec.fn(ctx, ...v2);
        return r instanceof Mat ? r.d[0][0] : (r instanceof Ref ? scalarOf(ctx, r) : r);
      });
    }
    return spec.fn(ctx, ...vals);
  }

  // collect numbers Excel-style
  function nums(ctx, args, opts) {
    opts = opts || {};
    const out = [];
    for (const a of args) {
      if (a === undefined) continue;
      if (a instanceof Ref || a instanceof Mat) {
        const m = toMat(ctx, a);
        for (const v of m.flat()) { if (isErr(v)) return v; if (typeof v === 'number') out.push(v); else if (opts.boolsInArrays && typeof v === 'boolean') out.push(v ? 1 : 0); }
      } else {
        if (isErr(a)) return a;
        if (a === null) { out.push(0); continue; }
        const n = toNum(a); if (isErr(n)) return n; out.push(n);
      }
    }
    return out;
  }
  const S = (x) => x; // scalar passthrough
  def('SUM', {}, (ctx, ...a) => { const n = nums(ctx, a); return isErr(n) ? n : n.reduce((p, q) => p + q, 0); });
  def('AVERAGE', {}, (ctx, ...a) => { const n = nums(ctx, a); if (isErr(n)) return n; return n.length ? n.reduce((p, q) => p + q, 0) / n.length : DIV0; });
  def('MIN', {}, (ctx, ...a) => { const n = nums(ctx, a); if (isErr(n)) return n; return n.length ? Math.min(...n) : 0; });
  def('MAX', {}, (ctx, ...a) => { const n = nums(ctx, a); if (isErr(n)) return n; return n.length ? Math.max(...n) : 0; });
  def('MEDIAN', {}, (ctx, ...a) => { const n = nums(ctx, a); if (isErr(n)) return n; if (!n.length) return NUM; n.sort((x, y) => x - y); const m = n.length >> 1; return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2; });
  def('PRODUCT', {}, (ctx, ...a) => { const n = nums(ctx, a); return isErr(n) ? n : n.reduce((p, q) => p * q, 1); });
  def('COUNT', {}, (ctx, ...a) => { let c = 0; for (const x of a) { if (x === undefined) continue; if (x instanceof Ref || x instanceof Mat) { for (const v of toMat(ctx, x).flat()) if (typeof v === 'number') c++; } else if (!isErr(toNum(x))) c++; } return c; });
  def('COUNTA', {}, (ctx, ...a) => { let c = 0; for (const x of a) { if (x === undefined) continue; if (x instanceof Ref || x instanceof Mat) { for (const v of toMat(ctx, x).flat()) if (v !== null && v !== undefined) c++; } else c++; } return c; });
  def('COUNTBLANK', {}, (ctx, a) => { let c = 0; for (const v of toMat(ctx, a).flat()) if (v === null || v === '') c++; return c; });
  def('STDEV.S', {}, (ctx, ...a) => { const n = nums(ctx, a); if (isErr(n)) return n; if (n.length < 2) return DIV0; const m = n.reduce((p, q) => p + q, 0) / n.length; return Math.sqrt(n.reduce((p, q) => p + (q - m) ** 2, 0) / (n.length - 1)); });
  F['STDEV'] = F['STDEV.S'];
  function rnd(x, d, mode) {
    const m = Math.pow(10, d); const s = x < 0 ? -1 : 1; const ax = Math.abs(x) * m;
    let r;
    const fixed = Math.round(ax * 1e9) / 1e9; // kill float noise
    if (mode === 'up') r = Math.ceil(fixed); else if (mode === 'down') r = Math.floor(fixed); else r = Math.floor(fixed + 0.5);
    return s * r / m;
  }
  function numArgs(f) { return (ctx, ...a) => { const xs = []; for (const v of a) { if (v === undefined) { xs.push(undefined); continue; } if (isErr(v)) return v; const n = toNum(v); if (isErr(n)) return n; xs.push(n); } return f(...xs); }; }
  def('ROUND', { lift: 'all', min: 2 }, numArgs((x, d) => rnd(x, Math.trunc(d || 0))));
  def('ROUNDUP', { lift: 'all', min: 2 }, numArgs((x, d) => rnd(x, Math.trunc(d || 0), 'up')));
  def('ROUNDDOWN', { lift: 'all', min: 2 }, numArgs((x, d) => rnd(x, Math.trunc(d || 0), 'down')));
  def('INT', { lift: 'all', min: 1 }, numArgs(x => Math.floor(x)));
  def('ABS', { lift: 'all', min: 1 }, numArgs(x => Math.abs(x)));
  def('SQRT', { lift: 'all', min: 1 }, numArgs(x => x < 0 ? NUM : Math.sqrt(x)));
  def('POWER', { lift: 'all', min: 2 }, numArgs((x, y) => Math.pow(x, y)));
  def('MOD', { lift: 'all', min: 2 }, numArgs((x, d) => d === 0 ? DIV0 : x - d * Math.floor(x / d)));
  def('SUMPRODUCT', { min: 1 }, (ctx, ...a) => {
    const ms = a.map(x => toMat(ctx, x));
    const R = ms[0].rows, C = ms[0].cols;
    if (ms.some(m => m.rows !== R || m.cols !== C)) return VALUE;
    let s = 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      let p = 1;
      for (const m of ms) { const v = m.d[i][j]; if (isErr(v)) return v; p *= (typeof v === 'number') ? v : 0; }
      s += p;
    }
    return s;
  });
  def('LARGE', { lift: [1], min: 2 }, (ctx, a, k) => { const n = nums(ctx, [a]); if (isErr(n)) return n; k = toNum(k); n.sort((x, y) => y - x); return (k >= 1 && k <= n.length) ? n[Math.ceil(k) - 1] : NUM; });
  def('SMALL', { lift: [1], min: 2 }, (ctx, a, k) => { const n = nums(ctx, [a]); if (isErr(n)) return n; k = toNum(k); n.sort((x, y) => x - y); return (k >= 1 && k <= n.length) ? n[Math.ceil(k) - 1] : NUM; });
  function rankEq(ctx, x, ref, order) {
    if (isErr(x)) return x; x = toNum(x); const n = nums(ctx, [ref]); if (isErr(n)) return n;
    if (!n.some(v => v === x)) return NA;
    const asc = order !== undefined && toNum(order) !== 0;
    return 1 + n.filter(v => asc ? v < x : v > x).length;
  }
  def('RANK.EQ', { lift: [0], min: 2 }, rankEq); F['RANK'] = F['RANK.EQ'];

  function percentrank(ctx, arr, x, sig, exc) {
    if (isErr(x)) return x;
    const xs = nums(ctx, [arr]); if (isErr(xs)) return xs;
    x = toNum(x); if (isErr(x)) return x;
    let d = sig === undefined ? 3 : toNum(sig); if (isErr(d)) return d; d = Math.trunc(d);
    if (d < 1) return NUM;
    const a = xs.slice().sort((p, q) => p - q); const n = a.length;
    if (!n) return NUM;
    if (x < a[0] || x > a[n - 1]) return NA;
    let res;
    if (n === 1) res = 1;
    else if (x === a[0]) res = exc ? 1 / (n + 1) : 0;
    else {
      let old = 0, oldVal = a[0], i;
      for (i = 1; i < n && a[i] < x; i++) { if (a[i] !== oldVal) { old = i; oldVal = a[i]; } }
      if (a[i] !== oldVal) old = i;
      if (x === a[i]) res = exc ? (i + 1) / (n + 1) : old / (n - 1);
      else { const fr = (x - a[old - 1]) / (a[old] - a[old - 1]); res = exc ? (old + fr) / (n + 1) : (old - 1 + fr) / (n - 1); }
    }
    const m = Math.pow(10, d);
    return Math.floor(res * m + 1e-9) / m;
  }
  def('PERCENTRANK.INC', { lift: [1], min: 2 }, (ctx, a, x, s) => percentrank(ctx, a, x, s, false));
  F['PERCENTRANK'] = F['PERCENTRANK.INC'];
  def('PERCENTRANK.EXC', { lift: [1], min: 2 }, (ctx, a, x, s) => percentrank(ctx, a, x, s, true));
  def('PERCENTILE.INC', { lift: [1], min: 2 }, (ctx, arr, k) => {
    const xs = nums(ctx, [arr]); if (isErr(xs)) return xs; k = toNum(k); if (isErr(k)) return k; if (k < 0 || k > 1 || !xs.length) return NUM;
    const a = xs.sort((p, q) => p - q); const h = (a.length - 1) * k; const lo = Math.floor(h); return a[lo] + (h - lo) * ((a[lo + 1] !== undefined ? a[lo + 1] : a[lo]) - a[lo]);
  });
  F['PERCENTILE'] = F['PERCENTILE.INC'];

  /* criteria */
  function makeCrit(c) {
    if (isErr(c)) return () => false;
    if (c === null || c === undefined) c = '';
    if (typeof c === 'number') return v => (typeof v === 'number' && v === c) || (typeof v === 'string' && v.trim() !== '' && Number(v) === c);
    if (typeof c === 'boolean') return v => v === c;
    const s = String(c);
    const m = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(s);
    const op = m[1] || '', rest = m[2];
    const isNumRest = rest.trim() !== '' && !isErr(toNum(rest)) && !/%$/.test(rest) ? true : (rest.trim() !== '' && /%$/.test(rest) && !isErr(toNum(rest)));
    const nv = isNumRest ? toNum(rest) : null;
    const up = rest.toUpperCase();
    const isBoolRest = up === 'TRUE' || up === 'FALSE';
    const blank = v => v === null || v === undefined || v === '';
    if (op === '' || op === '=') {
      if (rest === '') return op === '' ? blank : blank;
      if (isNumRest) return v => (typeof v === 'number' && Math.abs(v - nv) < 1e-12 * Math.max(1, Math.abs(nv))) || (typeof v === 'string' && v.trim() !== '' && Number(v) === nv);
      if (isBoolRest) return v => v === (up === 'TRUE');
      const re = wildRe(rest);
      return v => typeof v === 'string' && re.test(v);
    }
    if (op === '<>') {
      if (rest === '') return v => !blank(v);
      if (isNumRest) return v => !(typeof v === 'number' && v === nv);
      if (isBoolRest) return v => v !== (up === 'TRUE');
      const re = wildRe(rest);
      return v => !(typeof v === 'string' && re.test(v));
    }
    const test = d => op === '<' ? d < 0 : op === '>' ? d > 0 : op === '<=' ? d <= 0 : d >= 0;
    if (isNumRest) return v => typeof v === 'number' && test(v - nv);
    if (isBoolRest) return v => typeof v === 'boolean' && test((v ? 1 : 0) - (up === 'TRUE' ? 1 : 0));
    const low = rest.toLowerCase();
    return v => typeof v === 'string' && test(v.toLowerCase() < low ? -1 : v.toLowerCase() > low ? 1 : 0);
  }
  function resizeRef(ctx, target, like) {
    if (target instanceof Ref) return new Ref(target.sheet, target.r1, target.c1, target.r1 + like.rows - 1, target.c1 + like.cols - 1);
    return target;
  }
  function multiIf(ctx, pairs) { // pairs: [rangeVal, crit] ; returns mask flat array or err
    let R = null, C = null, mask = null;
    for (const [rg, cr] of pairs) {
      if (!(rg instanceof Ref)) { ctx.why = 'IFS_RANGE'; return VALUE; }
      const m = toMat(ctx, rg);
      if (R === null) { R = m.rows; C = m.cols; mask = new Array(R * C).fill(true); }
      else if (m.rows !== R || m.cols !== C) { ctx.why = 'IFS_SIZE'; return VALUE; }
      const f = makeCrit(cr);
      const fl = m.flat();
      for (let i = 0; i < fl.length; i++) if (mask[i] && !f(fl[i])) mask[i] = false;
    }
    return { mask, R, C };
  }
  def('COUNTIF', { lift: [1], min: 2 }, (ctx, rg, cr) => { const r = multiIf(ctx, [[rg, cr]]); return isErr(r) ? r : r.mask.filter(Boolean).length; });
  def('COUNTIFS', { lift: i => i % 2 === 1, min: 2 }, (ctx, ...a) => { if (a.length % 2) return VALUE; const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); const r = multiIf(ctx, p); return isErr(r) ? r : r.mask.filter(Boolean).length; });
  function aggIf(ctx, valsRg, pairs, kind) {
    const r = multiIf(ctx, pairs); if (isErr(r)) return r;
    if (!(valsRg instanceof Ref)) { ctx.why = 'IFS_RANGE'; return VALUE; }
    const vm = toMat(ctx, valsRg); if (vm.rows !== r.R || vm.cols !== r.C) { ctx.why = 'IFS_SIZE'; return VALUE; }
    const fl = vm.flat(); const xs = [];
    for (let i = 0; i < fl.length; i++) if (r.mask[i]) { const v = fl[i]; if (isErr(v)) return v; if (typeof v === 'number') xs.push(v); }
    if (kind === 'sum') return xs.reduce((p, q) => p + q, 0);
    if (kind === 'avg') return xs.length ? xs.reduce((p, q) => p + q, 0) / xs.length : DIV0;
    if (kind === 'max') return xs.length ? Math.max(...xs) : 0;
    if (kind === 'min') return xs.length ? Math.min(...xs) : 0;
  }
  def('SUMIF', { lift: [1], min: 2 }, (ctx, rg, cr, sr) => { const m = toMat(ctx, rg); const s = sr === undefined ? rg : resizeRef(ctx, sr, m); return aggIf(ctx, s, [[rg, cr]], 'sum'); });
  def('AVERAGEIF', { lift: [1], min: 2 }, (ctx, rg, cr, sr) => { const m = toMat(ctx, rg); const s = sr === undefined ? rg : resizeRef(ctx, sr, m); return aggIf(ctx, s, [[rg, cr]], 'avg'); });
  function ifsDef(kind) { return (ctx, sr, ...a) => { if (a.length < 2 || a.length % 2) return VALUE; const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return aggIf(ctx, sr, p, kind); }; }
  const evenAfter0 = i => i >= 2 && i % 2 === 0;
  def('SUMIFS', { lift: evenAfter0, min: 3 }, ifsDef('sum'));
  def('AVERAGEIFS', { lift: evenAfter0, min: 3 }, ifsDef('avg'));
  def('MAXIFS', { lift: evenAfter0, min: 3 }, ifsDef('max'));
  def('MINIFS', { lift: evenAfter0, min: 3 }, ifsDef('min'));

  /* lookup */
  function vec(ctx, v) { // returns {list, horiz} or null if 2D
    const m = toMat(ctx, v);
    if (m.cols === 1) return { list: m.d.map(r => r[0]), horiz: false, m };
    if (m.rows === 1) return { list: m.d[0].slice(), horiz: true, m };
    return null;
  }
  function bsearchLE(list, x) { // last index with list[i] <= x, assumes ascending, Excel-like
    let lo = 0, hi = list.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1; const v = list[mid];
      if (v === null || typeRank(v) !== typeRank(x)) { // skip mismatched: probe linearly downward
        let k = mid - 1; while (k >= lo && (list[k] === null || typeRank(list[k]) !== typeRank(x))) k--;
        if (k < lo) { lo = mid + 1; continue; }
        if (cmp(list[k], x) <= 0) { ans = k; lo = mid + 1; } else hi = k - 1;
        continue;
      }
      if (cmp(v, x) <= 0) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }
  def('VLOOKUP', { lift: [0, 2, 3], min: 3 }, (ctx, lv, tbl, ci, rl) => {
    if (isErr(lv)) return lv;
    if (lv === null) lv = 0;
    const m = toMat(ctx, tbl); ci = toNum(ci); if (isErr(ci)) return ci; ci = Math.trunc(ci);
    if (ci < 1) return VALUE; if (ci > m.cols) return REF;
    const approx = rl === undefined || rl === null ? true : toBool(rl);
    if (isErr(approx)) return approx;
    const first = m.d.map(r => r[0]);
    let idx;
    if (!approx) idx = first.findIndex(v => eqLookup(v, lv, true));
    else idx = bsearchLE(first, lv);
    if (idx < 0) return NA;
    const r = m.d[idx][ci - 1]; return r === null ? 0 : r;
  });
  def('HLOOKUP', { lift: [0, 2, 3], min: 3 }, (ctx, lv, tbl, ri, rl) => {
    if (isErr(lv)) return lv;
    const m = toMat(ctx, tbl); ri = Math.trunc(toNum(ri)); if (ri < 1) return VALUE; if (ri > m.rows) return REF;
    const approx = rl === undefined || rl === null ? true : toBool(rl);
    const first = m.d[0];
    const idx = !approx ? first.findIndex(v => eqLookup(v, lv, true)) : bsearchLE(first, lv);
    if (idx < 0) return NA; const r = m.d[ri - 1][idx]; return r === null ? 0 : r;
  });
  function matchIdx(list, lv, mode, searchRev) {
    // mode 0 exact(no wild), 2 wild, -1 exact or next smaller, 1 exact or next larger
    const order = list.map((_, i) => i); if (searchRev) order.reverse();
    if (mode === 0 || mode === 2) { for (const i of order) if (eqLookup(list[i], lv, mode === 2)) return i; return -1; }
    let best = -1;
    for (const i of order) {
      const v = list[i]; if (v === null || typeRank(v) !== typeRank(lv)) continue;
      const c = cmp(v, lv);
      if (c === 0) return i;
      if (mode === -1 && c < 0 && (best < 0 || cmp(v, list[best]) > 0)) best = i;
      if (mode === 1 && c > 0 && (best < 0 || cmp(v, list[best]) < 0)) best = i;
    }
    return best;
  }
  SPECIAL['XLOOKUP'] = function (ast, ctx) {
    const a = ast.args;
    if (a.length < 3 || !a[0] || !a[1] || !a[2]) return VALUE;
    let lv = val(ctx, evaluate(a[0], ctx));
    const la = evaluate(a[1], ctx), ra = evaluate(a[2], ctx);
    const hasNf = a.length > 3 && a[3] !== null;
    const mmode = a.length > 4 && a[4] ? toNum(scalarOf(ctx, evaluate(a[4], ctx))) : 0;
    const smode = a.length > 5 && a[5] ? toNum(scalarOf(ctx, evaluate(a[5], ctx))) : 1;
    const lvv = vec(ctx, la); if (!lvv) return VALUE;
    const rm = toMat(ctx, ra);
    if (!lvv.horiz && rm.rows !== lvv.list.length) return VALUE;
    if (lvv.horiz && rm.cols !== lvv.list.length) return VALUE;
    const one = (x) => {
      if (isErr(x)) return x;
      if (x === null) x = '';
      const i = matchIdx(lvv.list, x, mmode, smode < 0);
      if (i < 0) return hasNf ? scalarOf(ctx, evaluate(a[3], ctx)) : NA;
      if (!lvv.horiz) return rm.cols === 1 ? rm.d[i][0] : new Mat([rm.d[i].slice()]);
      return rm.rows === 1 ? rm.d[0][i] : new Mat(rm.d.map(r => [r[i]]));
    };
    const fix = v => v === null ? 0 : v;
    if (lv instanceof Mat) return Mat.fill(lv.rows, lv.cols, (i, j) => { const r = one(lv.d[i][j]); return fix(r instanceof Mat ? r.d[0][0] : r); });
    const r = one(lv);
    if (r instanceof Mat) return new Mat(r.d.map(row => row.map(fix)));
    return fix(r);
  };
  def('MATCH', { lift: [0], min: 2 }, (ctx, lv, la, mt) => {
    if (isErr(lv)) return lv;
    const v = vec(ctx, la); if (!v) return NA;
    let t = mt === undefined || mt === null ? 1 : toNum(mt); if (isErr(t)) return t;
    if (t === 0) { const i = v.list.findIndex(x => eqLookup(x, lv, true)); return i < 0 ? NA : i + 1; }
    if (t > 0) { const i = bsearchLE(v.list, lv); return i < 0 ? NA : i + 1; }
    let ans = -1; for (let i = 0; i < v.list.length; i++) { if (v.list[i] !== null && cmp(v.list[i], lv) >= 0) ans = i; else break; }
    return ans < 0 ? NA : ans + 1;
  });
  def('XMATCH', { lift: [0], min: 2 }, (ctx, lv, la, mm, sm) => {
    if (isErr(lv)) return lv; const v = vec(ctx, la); if (!v) return VALUE;
    const i = matchIdx(v.list, lv, mm === undefined ? 0 : toNum(mm), sm !== undefined && toNum(sm) < 0);
    return i < 0 ? NA : i + 1;
  });
  def('INDEX', { lift: [1, 2], min: 2 }, (ctx, arr, r, c) => {
    const isRef = arr instanceof Ref;
    const m = isRef ? null : toMat(ctx, arr);
    const R = isRef ? arr.rows : m.rows, C = isRef ? arr.cols : m.cols;
    if (isErr(r)) return r; if (c !== undefined && isErr(c)) return c;
    let ri = r === undefined || r === null ? 0 : Math.trunc(toNum(r));
    let ci = c === undefined || c === null ? null : Math.trunc(toNum(c));
    if (isErr(ri) || isErr(ci)) return VALUE;
    if (ci === null) { if (R === 1 && C > 1) { ci = ri; ri = 1; } else if (C === 1) ci = 1; else ci = 0; }
    if (ri < 0 || ci < 0 || ri > R || ci > C) return REF;
    const get = (i, j) => isRef ? getCell(ctx, arr.sheet, arr.r1 + i, arr.c1 + j) : m.d[i][j];
    const fix = v => v === null ? 0 : v;
    if (ri === 0 && ci === 0) return isRef ? arr : m;
    if (ri === 0) return isRef ? new Ref(arr.sheet, arr.r1, arr.c1 + ci - 1, arr.r2, arr.c1 + ci - 1) : Mat.fill(R, 1, (i) => m.d[i][ci - 1]);
    if (ci === 0) return isRef ? new Ref(arr.sheet, arr.r1 + ri - 1, arr.c1, arr.r1 + ri - 1, arr.c2) : Mat.fill(1, C, (_, j) => m.d[ri - 1][j]);
    return fix(get(ri - 1, ci - 1));
  });
  function idxList(ctx, args) {
    const out = [];
    for (const a of args) { if (a === undefined) return VALUE; const m = toMat(ctx, a); for (const v of m.flat()) { const n = toNum(v); if (isErr(n)) return n; out.push(Math.trunc(n)); } }
    return out;
  }
  def('CHOOSECOLS', { min: 2 }, (ctx, arr, ...ix) => {
    const m = toMat(ctx, arr); const list = idxList(ctx, ix); if (isErr(list)) return list;
    const cs = []; for (let k of list) { if (k < 0) k = m.cols + k + 1; if (k < 1 || k > m.cols) return VALUE; cs.push(k - 1); }
    return Mat.fill(m.rows, cs.length, (i, j) => m.d[i][cs[j]]);
  });
  def('CHOOSEROWS', { min: 2 }, (ctx, arr, ...ix) => {
    const m = toMat(ctx, arr); const list = idxList(ctx, ix); if (isErr(list)) return list;
    const rs = []; for (let k of list) { if (k < 0) k = m.rows + k + 1; if (k < 1 || k > m.rows) return VALUE; rs.push(k - 1); }
    return Mat.fill(rs.length, m.cols, (i, j) => m.d[rs[i]][j]);
  });
  def('COLUMNS', { min: 1 }, (ctx, a) => { if (a instanceof Ref) return a.cols; if (a instanceof Mat) return a.cols; if (isErr(a)) return a; return 1; });
  def('ROWS', { min: 1 }, (ctx, a) => { if (a instanceof Ref) return a.rows; if (a instanceof Mat) return a.rows; if (isErr(a)) return a; return 1; });
  def('ROW', {}, (ctx, a) => { if (a === undefined) return ctx.row + 1; if (a instanceof Ref) return a.rows === 1 ? a.r1 + 1 : Mat.fill(a.rows, 1, i => a.r1 + i + 1); return VALUE; });
  def('COLUMN', {}, (ctx, a) => { if (a === undefined) return ctx.col + 1; if (a instanceof Ref) return a.cols === 1 ? a.c1 + 1 : Mat.fill(1, a.cols, (_, j) => a.c1 + j + 1); return VALUE; });
  def('HSTACK', { min: 1 }, (ctx, ...a) => { const ms = a.map(x => toMat(ctx, x)); const R = Math.max(...ms.map(m => m.rows)); const cols = []; ms.forEach(m => { for (let j = 0; j < m.cols; j++) cols.push(i => i < m.rows ? m.d[i][j] : NA); }); return Mat.fill(R, cols.length, (i, j) => cols[j](i)); });
  def('VSTACK', { min: 1 }, (ctx, ...a) => { const ms = a.map(x => toMat(ctx, x)); const C = Math.max(...ms.map(m => m.cols)); const rows = []; ms.forEach(m => m.d.forEach(r => rows.push(Array.from({ length: C }, (_, j) => j < r.length ? r[j] : NA)))); return new Mat(rows); });
  def('TAKE', { min: 2 }, (ctx, arr, r, c) => { const m = toMat(ctx, arr); let R = r === undefined || r === null ? m.rows : Math.trunc(toNum(r)); let C = c === undefined || c === null ? m.cols : Math.trunc(toNum(c)); const rs = R >= 0 ? [0, Math.min(R, m.rows)] : [Math.max(0, m.rows + R), m.rows]; const cs = C >= 0 ? [0, Math.min(C, m.cols)] : [Math.max(0, m.cols + C), m.cols]; if (rs[1] <= rs[0] || cs[1] <= cs[0]) return CALC; return new Mat(m.d.slice(rs[0], rs[1]).map(row => row.slice(cs[0], cs[1]))); });
  def('UNIQUE', { min: 1 }, (ctx, arr, byCol, once) => {
    let m = toMat(ctx, arr); const bc = byCol !== undefined && byCol !== null && toBool(byCol) === true; const eo = once !== undefined && once !== null && toBool(once) === true;
    if (bc) m = Mat.fill(m.cols, m.rows, (i, j) => m.d[j][i]);
    const key = r => r.map(v => typeof v === 'string' ? 's:' + v.toLowerCase() : typeof v + ':' + String(v)).join('\u0001');
    const cnt = new Map(); m.d.forEach(r => { const k = key(r); cnt.set(k, (cnt.get(k) || 0) + 1); });
    const seen = new Set(); const out = [];
    for (const r of m.d) { const k = key(r); if (seen.has(k)) continue; seen.add(k); if (eo && cnt.get(k) > 1) continue; out.push(r.map(v => v === null ? 0 : v)); }
    if (!out.length) return CALC;
    let res = new Mat(out); if (bc) res = Mat.fill(res.cols, res.rows, (i, j) => res.d[j][i]);
    return res;
  });
  def('FILTER', { min: 2 }, (ctx, arr, inc, ie) => {
    const m = toMat(ctx, arr); const im = toMat(ctx, inc);
    let rows;
    if (im.cols === 1 && im.rows === m.rows) rows = m.d.filter((_, i) => { const b = toBool(im.d[i][0]); return b === true; });
    else if (im.rows === 1 && im.cols === m.cols) { const keep = im.d[0].map(v => toBool(v) === true); rows = m.d.map(r => r.filter((_, j) => keep[j])); if (!rows[0].length) rows = []; }
    else return VALUE;
    if (!rows.length) return ie === undefined ? CALC : val(ctx, ie);
    return new Mat(rows.map(r => r.map(v => v === null ? 0 : v)));
  });
  def('SORT', { min: 1 }, (ctx, arr, idx, ord, bc) => {
    const m = toMat(ctx, arr); const k = idx === undefined || idx === null ? 1 : Math.trunc(toNum(idx)); const o = ord === undefined || ord === null ? 1 : toNum(ord);
    if (k < 1 || k > m.cols) return VALUE;
    const rows = m.d.map(r => r.slice()); rows.sort((x, y) => o * cmp(x[k - 1], y[k - 1])); return new Mat(rows);
  });
  def('SEQUENCE', { lift: 'all', min: 1 }, () => VALUE); // replaced below (needs to return arrays)
  F['SEQUENCE'] = { opt: { min: 1 }, fn: (ctx, r, c, st, sp) => {
    const g = (v, d) => { if (v === undefined || v === null) return d; v = scalarOf(ctx, v); if (isErr(v)) return v; const n = toNum(v); return n; };
    const R = g(r, 1), C = g(c, 1), S0 = g(st, 1), P = g(sp, 1);
    for (const x of [R, C, S0, P]) if (isErr(x)) return x;
    const rr = Math.trunc(R), cc = Math.trunc(C);
    if (rr < 1 || cc < 1) return CALC;
    if (rr * cc > 100000) return NUM;
    return Mat.fill(rr, cc, (i, j) => S0 + P * (i * cc + j));
  } };
  def('RANDBETWEEN', { lift: 'all', min: 2 }, (ctx, b, t) => {
    if (isErr(b)) return b; if (isErr(t)) return t;
    b = toNum(b); t = toNum(t); if (isErr(b)) return b; if (isErr(t)) return t;
    const lo = Math.ceil(b), hi = Math.floor(t);
    if (lo > hi) return NUM;
    return lo + Math.floor((ctx.rng || Math.random)() * (hi - lo + 1));
  });
  def('RAND', {}, (ctx) => (ctx.rng || Math.random)());
  def('RANDARRAY', {}, (ctx, r, c, mn, mx, wh) => {
    const R = r === undefined ? 1 : Math.trunc(toNum(scalarOf(ctx, r))), C = c === undefined ? 1 : Math.trunc(toNum(scalarOf(ctx, c)));
    const lo = mn === undefined ? 0 : toNum(scalarOf(ctx, mn)), hi = mx === undefined ? 1 : toNum(scalarOf(ctx, mx)); const whole = wh !== undefined && toBool(scalarOf(ctx, wh)) === true;
    if (R < 1 || C < 1) return CALC;
    const rng = ctx.rng || Math.random;
    return Mat.fill(R, C, () => whole ? Math.ceil(lo) + Math.floor(rng() * (Math.floor(hi) - Math.ceil(lo) + 1)) : lo + rng() * (hi - lo));
  });

  /* text */
  function txt(f) { return (ctx, ...a) => { for (const v of a) if (isErr(v)) return v; return f(...a); }; }
  def('LEFT', { lift: 'all', min: 1 }, txt((t, n) => { n = n === undefined || n === null ? 1 : toNum(n); if (isErr(n) || n < 0) return VALUE; return toText(t).slice(0, Math.trunc(n)); }));
  def('RIGHT', { lift: 'all', min: 1 }, txt((t, n) => { n = n === undefined || n === null ? 1 : toNum(n); if (isErr(n) || n < 0) return VALUE; n = Math.trunc(n); const s = toText(t); return n === 0 ? '' : s.slice(Math.max(0, s.length - n)); }));
  def('MID', { lift: 'all', min: 3 }, txt((t, st, n) => { st = toNum(st); n = toNum(n); if (isErr(st) || isErr(n) || st < 1 || n < 0) return VALUE; return toText(t).substr(Math.trunc(st) - 1, Math.trunc(n)); }));
  def('LEN', { lift: 'all', min: 1 }, txt(t => toText(t).length));
  def('TRIM', { lift: 'all', min: 1 }, txt(t => toText(t).replace(/ +/g, ' ').replace(/^ | $/g, '')));
  def('UPPER', { lift: 'all', min: 1 }, txt(t => toText(t).toUpperCase()));
  def('LOWER', { lift: 'all', min: 1 }, txt(t => toText(t).toLowerCase()));
  def('PROPER', { lift: 'all', min: 1 }, txt(t => toText(t).toLowerCase().replace(/(^|[^a-z])([a-z])/g, (m, p, c) => p + c.toUpperCase())));
  def('EXACT', { lift: 'all', min: 2 }, txt((a, b) => toText(a) === toText(b)));
  def('REPT', { lift: 'all', min: 2 }, txt((t, n) => toText(t).repeat(Math.max(0, Math.trunc(toNum(n))))));
  def('SUBSTITUTE', { lift: 'all', min: 3 }, txt((t, o, nw, inst) => {
    t = toText(t); o = toText(o); nw = toText(nw); if (o === '') return t;
    if (inst === undefined) return t.split(o).join(nw);
    let k = Math.trunc(toNum(inst)), idx = -1; for (let i = 0; i < k; i++) { idx = t.indexOf(o, idx + 1); if (idx < 0) return t; }
    return t.slice(0, idx) + nw + t.slice(idx + o.length);
  }));
  def('FIND', { lift: 'all', min: 2 }, txt((f, w, s) => { s = s === undefined ? 1 : toNum(s); const i = toText(w).indexOf(toText(f), s - 1); return i < 0 ? VALUE : i + 1; }));
  def('SEARCH', { lift: 'all', min: 2 }, txt((f, w, s) => { s = s === undefined ? 1 : toNum(s); const i = toText(w).toLowerCase().indexOf(toText(f).toLowerCase(), s - 1); return i < 0 ? VALUE : i + 1; }));
  def('VALUE', { lift: 'all', min: 1 }, txt(t => typeof t === 'number' ? t : toNum(t)));
  def('TEXT', { lift: 'all', min: 2 }, txt((v, f) => fmtText(v, toText(f))));
  def('CONCAT', { min: 1 }, (ctx, ...a) => { let s = ''; for (const x of a) { if (x === undefined) continue; if (x instanceof Ref || x instanceof Mat) { for (const v of toMat(ctx, x).flat()) { if (isErr(v)) return v; s += toText(v); } } else { if (isErr(x)) return x; s += toText(x); } } return s; });
  def('CONCATENATE', { lift: 'all', min: 1 }, (ctx, ...a) => { let s = ''; for (const x of a) { if (isErr(x)) return x; s += toText(x); } return s; });
  def('TEXTJOIN', { min: 3 }, (ctx, d, ign, ...a) => {
    d = toText(scalarOf(ctx, d)); const ig = toBool(scalarOf(ctx, ign)) === true; const parts = [];
    for (const x of a) { if (x === undefined) continue; const vs = (x instanceof Ref || x instanceof Mat) ? toMat(ctx, x).flat() : [x]; for (const v of vs) { if (isErr(v)) return v; const s = toText(v); if (ig && s === '') continue; parts.push(s); } }
    return parts.join(d);
  });
  def('TEXTSPLIT', { min: 2 }, (ctx, t, cd, rd, ign, mm, pad) => {
    t = scalarOf(ctx, t); if (isErr(t)) return t; t = toText(t);
    const dl = x => { if (x === undefined || x === null) return []; const m = toMat(ctx, x); return m.flat().map(toText).filter(s => s !== ''); };
    const cds = dl(cd), rds = dl(rd);
    const ci = mm !== undefined && toNum(scalarOf(ctx, mm)) === 1;
    const ig = ign !== undefined && toBool(scalarOf(ctx, ign)) === true;
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const split = (s, ds) => { if (!ds.length) return [s]; const re = new RegExp(ds.map(esc).join('|'), ci ? 'i' : ''); let p = s.split(re); if (ig) p = p.filter(x => x !== ''); return p; };
    const rows = split(t, rds).map(r => split(r, cds));
    const C = Math.max(...rows.map(r => r.length));
    const pv = pad === undefined ? NA : scalarOf(ctx, pad);
    return Mat.fill(rows.length, C, (i, j) => j < rows[i].length ? rows[i][j] : pv);
  });
  function fmtText(v, f) {
    const n = toNum(v); if (isErr(n)) return toText(v);
    let pct = /%$/.test(f); let x = pct ? n * 100 : n; let core = f.replace(/%$/, '');
    const dec = (core.split('.')[1] || '').replace(/[^0#]/g, '').length;
    const comma = /,/.test(core);
    const intPart = core.split('.')[0].replace(/[^0]/g, '').length;
    let s = Math.abs(x).toFixed(dec);
    let [ip, dp] = s.split('.');
    if (ip.length < intPart) ip = ip.padStart(intPart, '0');
    if (comma) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    s = ip + (dp ? '.' + dp : '');
    const pre = (core.match(/^[^0#,.]*/) || [''])[0].replace(/"/g, '');
    return (x < 0 ? '-' : '') + pre + s + (pct ? '%' : '');
  }

  /* logical */
  SPECIAL['IF'] = function (ast, ctx) {
    const a = ast.args; if (!a.length || !a[0]) return VALUE;
    const c = val(ctx, evaluate(a[0], ctx));
    const br = (i, dflt) => (a.length > i ? (a[i] === null ? 0 : val(ctx, evaluate(a[i], ctx))) : dflt);
    if (!(c instanceof Mat)) {
      if (isErr(c)) return c; const b = toBool(c === null ? false : c); if (isErr(b)) return b;
      const r = b ? br(1, true) : br(2, false); return r === null ? 0 : r;
    }
    const t = br(1, true), f = br(2, false);
    return broadcast([c, t, f], (x, y, z) => { if (isErr(x)) return x; const b = toBool(x === null ? false : x); if (isErr(b)) return b; const r = b ? y : z; return r === null ? 0 : r; });
  };
  SPECIAL['IFS'] = function (ast, ctx) {
    const a = ast.args; if (a.length < 2 || a.length % 2) return VALUE;
    for (let i = 0; i < a.length; i += 2) { const c = scalarOf(ctx, evaluate(a[i], ctx)); if (isErr(c)) return c; const b = toBool(c); if (isErr(b)) return b; if (b) { const r = val(ctx, evaluate(a[i + 1], ctx)); return r === null ? 0 : r; } }
    return NA;
  };
  SPECIAL['IFERROR'] = function (ast, ctx) {
    const a = ast.args; if (a.length < 2) return VALUE;
    let v; try { v = val(ctx, evaluate(a[0], ctx)); } catch (e) { v = VALUE; }
    const alt = () => { const r = a[1] === null ? 0 : val(ctx, evaluate(a[1], ctx)); return r; };
    if (v instanceof Mat) { const al = alt(); return broadcast([v, al], (x, y) => isErr(x) ? y : x); }
    return isErr(v) ? alt() : (v === null ? 0 : v);
  };
  SPECIAL['IFNA'] = function (ast, ctx) {
    const a = ast.args; if (a.length < 2) return VALUE;
    const v = val(ctx, evaluate(a[0], ctx)); const alt = () => val(ctx, evaluate(a[1], ctx));
    if (v instanceof Mat) { const al = alt(); return broadcast([v, al], (x, y) => x === NA ? y : x); }
    return v === NA ? alt() : v;
  };
  function bools(ctx, args) { const out = []; for (const a of args) { if (a === undefined) continue; if (a instanceof Ref || a instanceof Mat) { for (const v of toMat(ctx, a).flat()) { if (isErr(v)) return v; if (typeof v === 'boolean') out.push(v); else if (typeof v === 'number') out.push(v !== 0); } } else { const b = toBool(a); if (isErr(b)) return b; out.push(b); } } return out; }
  def('AND', { min: 1 }, (ctx, ...a) => { const b = bools(ctx, a); if (isErr(b)) return b; if (!b.length) return VALUE; return b.every(x => x); });
  def('OR', { min: 1 }, (ctx, ...a) => { const b = bools(ctx, a); if (isErr(b)) return b; if (!b.length) return VALUE; return b.some(x => x); });
  def('NOT', { lift: 'all', min: 1 }, (ctx, x) => { if (isErr(x)) return x; const b = toBool(x === null ? false : x); return isErr(b) ? b : !b; });
  def('TRUE', {}, () => true); def('FALSE', {}, () => false);
  def('ISNUMBER', { lift: 'all', min: 1 }, (ctx, x) => typeof x === 'number');
  def('ISTEXT', { lift: 'all', min: 1 }, (ctx, x) => typeof x === 'string');
  def('ISBLANK', { lift: 'all', min: 1 }, (ctx, x) => x === null || x === undefined);
  def('ISERROR', { lift: 'all', min: 1 }, (ctx, x) => isErr(x));
  def('ISNA', { lift: 'all', min: 1 }, (ctx, x) => x === NA);

  /* ---------- workbook ---------- */
  class Book {
    constructor(data) {
      this.sheets = {}; this.order = [];
      for (const name of Object.keys(data)) { this.sheets[name] = data[name]; this.order.push(name); }
      this.memo = new Map(); this.edits = new Map();
    }
    resolveSheet(n) { if (this.sheets[n]) return n; const k = this.order.find(s => s.toLowerCase() === String(n).toLowerCase()); return k || null; }
    dims(sh) { const rows = this.sheets[sh]; return { rows: rows.length, cols: Math.max(0, ...rows.map(r => r.length)) }; }
    raw(sh, r, c) { const key = sh + '!' + r + ',' + c; if (this.edits.has(key)) return this.edits.get(key); const rows = this.sheets[sh]; if (!rows || r >= rows.length) return null; const v = rows[r][c]; return v === undefined ? null : v; }
    setRaw(sh, r, c, v) { this.edits.set(sh + '!' + r + ',' + c, v); this.memo.clear(); }
    cell(sh, r, c, ctx) {
      const v = this.raw(sh, r, c);
      if (typeof v === 'string' && v.startsWith('=')) {
        const key = sh + '!' + r + ',' + c;
        if (this.memo.has(key)) return this.memo.get(key);
        this.memo.set(key, CALC);
        let res;
        try { const ast = parse(v); res = finalize(evaluate(ast, { book: this, sheet: sh, row: r, col: c, rng: Math.random }), { book: this }); if (res instanceof Mat) res = res.d[0][0]; }
        catch (e) { res = VALUE; }
        this.memo.set(key, res); return res;
      }
      return v;
    }
  }
  function finalize(v, ctx) {
    if (v instanceof Ref) v = deref(ctx, v);
    if (v instanceof Mat) {
      if (v.rows === 1 && v.cols === 1) v = v.d[0][0];
      else return new Mat(v.d.map(r => r.map(x => x === null ? 0 : x)));
    }
    return v === null || v === undefined ? 0 : v;
  }
  // Evaluate a formula string in a cell; returns {value, ast} or {error}
  function run(formula, ctx) {
    const ast = typeof formula === 'string' ? parse(formula) : formula;
    const v = finalize(evaluate(ast, ctx), ctx);
    return v;
  }

  return { parse, evaluate, run, finalize, shift, print, fnNames, walk, tokenize, Book, Mat, Ref, XErr, isErr, E, toText, num2str, numToCol, colToNum, addr, parseAddr, refText, litText, F, SPECIAL, makeRef, deref, val, cmp };
})();
if (typeof module !== 'undefined') module.exports = XL;
