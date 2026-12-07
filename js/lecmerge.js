/* Merge the longer-lecture scenes (LEC2) into CONTENT.LEC and register the Sessions 12-15 lectures.
   Runs in the browser and in the build (node) so audio and scenes always agree. */
var LECM = (function () {
  const WORDS = { col_index_num: 'column index number', num_chars: 'number of characters', range_lookup: 'range lookup', lookup_value: 'lookup value', table_array: 'table array', lookup_array: 'lookup array', return_array: 'return array', if_not_found: 'if not found', match_mode: 'match mode', search_mode: 'search mode', match_type: 'match type', row_num: 'row number', column_num: 'column number', col_num1: 'column number one', col_num2: 'column number two', col_delimiter: 'column delimiter', row_delimiter: 'row delimiter', sum_range: 'sum range', average_range: 'average range', criteria_range1: 'criteria range one', criteria1: 'criteria one', criteria_range2: 'criteria range two', criteria2: 'criteria two', range1: 'range one', criteria1_: '', range2: 'range two', logical_test: 'logical test', value_if_true: 'value if true', value_if_false: 'value if false', by_col: 'by column', exactly_once: 'exactly once', array1: 'array one', array2: 'array two', value1: 'value one', value2: 'value two', text1: 'text one', text2: 'text two', row_label: 'row label', row_labels: 'row labels', col_label: 'column label', col_labels: 'column labels' };
  function args(syntax) {
    const m = /^([A-Z.+ ]+?)\((.*)\)$/.exec(syntax || ''); if (!m) return null;
    const parts = m[2].split(/,\s*(?![^\[(]*[\])])/).map(a => a.trim()).filter(a => a && a !== '…' && a !== '...');
    return { fn: m[1].trim(), parts };
  }
  function spoken(a) {
    const opt = /^\[/.test(a); let w = a.replace(/[\[\]]/g, '').replace(/,.*$/, '').trim();
    if (/^MATCH\(/.test(w)) return 'a MATCH';
    w = WORDS[w] || w.replace(/_/g, ' ').replace(/(\D)(\d)$/, '$1 $2');
    return { w, opt };
  }
  function recallScene(l, rc) {
    if (rc) return { v: 'recall', q: rc.q, a: rc.a, say: rc.say };
    const A = args(l.syntax); if (!A) return null;
    const ws = A.parts.map(spoken).filter(x => x && x.w);
    const list = ws.map((x, i) => (i === ws.length - 1 && ws.length > 1 ? 'and ' : '') + x.w + (x.opt ? ', optional' : '')).join(', ');
    const nm = A.fn;
    return { v: 'recall', fn: nm, args: A.parts, say: 'Memory check. Before it appears, say the ' + nm + ' syntax out loud.[[3]] ' + nm + ': ' + list + '.' };
  }
  function merge(LEC, LESSONS_L, X) {
    LESSONS_L.forEach(l => {
      const base = LEC[l.id]; const x = X[l.id]; if (!base || !x || base._m) return;
      const add = (x.mid || []).map(s => s.v === 'demo' && s.d ? Object.assign({}, s, { d: Object.assign({}, l.demo || {}, s.d) }) : s);
      if (x.paper) add.push(Object.assign({}, x.paper));
      let at = -1; base.forEach((s, i) => { if (s.v === 'points') at = i; });
      if (at < 0) at = base.length;
      base.splice(at, 0, ...add);
      const rs = recallScene(l, x.rc); if (rs) base.push(rs);
      base._m = true;
    });
    return LEC;
  }
  return { merge, args };
})();
if (typeof CONTENT !== 'undefined' && typeof LEC2 !== 'undefined' && typeof LESSONS !== 'undefined') LECM.merge(CONTENT.LEC, LESSONS.L, LEC2);
