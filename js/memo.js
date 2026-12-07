/* Memorise: spaced recall for a hand-written exam.
   Syntax from memory, answer sentences (cloze), step order, definitions, and the blank-page test. */
(function () {
  'use strict';
  const { $, $$, esc, G, RM } = FC;
  const ST = window.STATS; const GN = FC.GEN;
  const S = () => FC.S;
  const M = () => { const s = S(); s.memo = s.memo || {}; return s.memo; };
  const IV = [0, 10 * 60e3, 864e5, 2 * 864e5, 4 * 864e5, 7 * 864e5];
  const due = k => { const c = M()[k]; return !c || c.due <= Date.now(); };
  const grade = (k, ok) => { const m = M(); const c = m[k] || { b: 0, due: 0 }; c.b = ok ? Math.min(5, c.b + 1) : 0; c.due = Date.now() + (ok ? IV[c.b] : 60e3); m[k] = c; FC.save(); };
  const known = k => (M()[k] || {}).b >= 3;

  const SYN = GN.syntaxBank();
  const DECKS = {
    syntax: { n: 'Syntax from memory', d: 'See the function, type its arguments in order. The paper will not autocomplete for you.', keys: () => SYN.map(x => 'sy:' + x.fn) },
    frames: { n: 'Answer sentences', d: 'The exact sentence shapes for interpreting r, a slope, R Square, a p-value, skew and more. Fill the missing words.', keys: () => ST.FRAMES.map(f => 'fr:' + f.h) },
    steps: { n: 'Steps in order', d: 'ToolPak, PivotTable, slicer, map and dashboard procedures. Tap the steps in the right order.', keys: () => ST.STEPS.map(s => 'st:' + s.id) },
    defs: { n: 'Definitions', d: 'Thirty-five terms from Sessions 12 to 15. Say the definition, flip, be honest.', keys: () => ST.DEFS.map(d => 'df:' + d[1]) },
    blurt: { n: 'Blank page test', d: 'Pick a topic, write everything you remember in three minutes, then tick what you got. The strongest memory method there is.', keys: () => [] }
  };

  FC.views.memo = function (v, deck) {
    if (deck && DECKS[deck]) return deckView(v, deck);
    const all = Object.keys(DECKS).filter(k => k !== 'blurt').flatMap(k => DECKS[k].keys());
    const dueN = all.filter(due).length, kn = all.filter(known).length;
    v.innerHTML = `<div class="page"><div class="wrap"><div class="pagehead"><h1 data-split="1">Memorise</h1><p class="rv">The paper is written by hand, so syntax, argument order, procedures and the right sentences have to come out of your head. Ten minutes a day here. Cards you know come back less often; cards you miss come back in a minute.</p></div>
      <div class="memotop rv"><div><b>${dueN}</b><span>cards due now</span></div><div><b>${kn}</b><span>of ${all.length} known well</span></div><button class="btn gold" id="mday">Today's 15</button></div>
      <ol class="modlist memo rv">${Object.entries(DECKS).map(([k, d]) => { const ks = d.keys(); const dn = ks.filter(due).length; return `<li><a href="#memo-${k}"><span class="ml-n">${esc(d.n)}</span><span class="ml-l">${esc(d.d)}</span>${ks.length ? `<span class="ml-p"><i style="width:${Math.round(ks.filter(known).length / ks.length * 100)}%"></i></span><span class="ml-m">${ks.length} cards · ${dn} due</span>` : '<span class="ml-m">Any topic</span>'}</a></li>`; }).join('')}</ol>
      <div id="mbox"></div></div></div>`;
    $('#mday', v).onclick = () => { const box = $('#mbox', v); daily(box); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  };

  function daily(box) {
    const pool = []; SYN.forEach(x => pool.push(['syntax', x])); ST.FRAMES.forEach(f => pool.push(['frames', f])); ST.STEPS.forEach(s => pool.push(['steps', s])); ST.DEFS.forEach(d => pool.push(['defs', d]));
    const key = ([k, x]) => k === 'syntax' ? 'sy:' + x.fn : k === 'frames' ? 'fr:' + x.h : k === 'steps' ? 'st:' + x.id : 'df:' + x[1];
    const sorted = pool.map(p => [p, M()[key(p)]]).sort((a, b) => (a[1] ? a[1].due : 0) - (b[1] ? b[1].due : 0) || Math.random() - .5).slice(0, 15).map(x => x[0]);
    runCards(box, sorted.sort(() => Math.random() - .5), key);
  }

  function deckView(v, deck) {
    const D = DECKS[deck];
    v.innerHTML = `<div class="page"><div class="wrap"><div class="qtop rv"><a class="btn ghost sm" href="#memo">← Memorise</a></div><div class="pagehead"><h1 data-split="1">${esc(D.n)}</h1><p class="rv">${esc(D.d)}</p></div><div id="mbox" class="rv"></div></div></div>`;
    const box = $('#mbox', v);
    if (deck === 'blurt') return blurt(box);
    const list = deck === 'syntax' ? SYN.map(x => ['syntax', x]) : deck === 'frames' ? ST.FRAMES.map(f => ['frames', f]) : deck === 'steps' ? ST.STEPS.map(s => ['steps', s]) : ST.DEFS.map(d => ['defs', d]);
    const key = ([k, x]) => k === 'syntax' ? 'sy:' + x.fn : k === 'frames' ? 'fr:' + x.h : k === 'steps' ? 'st:' + x.id : 'df:' + x[1];
    const dueL = list.filter(p => due(key(p))); const pick = (dueL.length ? dueL : list).slice().sort(() => Math.random() - .5).slice(0, 12);
    runCards(box, pick, key);
  }

  /* one card at a time, mixed types */
  function runCards(box, cards, key) {
    let i = 0, got = 0;
    const next = () => { i++; render(); };
    function render() {
      if (i >= cards.length) { box.innerHTML = `<div class="drill dr-end"><p class="dr-big">${got} of ${cards.length}</p><p>${got === cards.length ? 'All recalled.' : 'The ones you missed come back in about a minute; the rest are spaced out.'}</p><div class="dr-row"><a class="btn gold" href="#memo">Back to Memorise</a><button class="btn" id="mag">Another round</button></div></div>`; $('#mag', box).onclick = () => { i = 0; got = 0; cards.sort(() => Math.random() - .5); render(); }; FC.addXP(got * 2); return; }
      const [k, x] = cards[i]; const K = key(cards[i]);
      const top = `<div class="dr-top"><span class="dr-c">${i + 1} of ${cards.length}</span><span class="pbar"><i style="width:${i / cards.length * 100}%"></i></span><span class="dr-s">box ${(M()[K] || { b: 0 }).b}</span></div>`;
      if (k === 'syntax') {
        const A = LECM.args(x.sig); const parts = A ? A.parts : [];
        box.innerHTML = `<div class="drill">${top}<div class="mc-fn"><b>${esc(x.fn)}</b><span>${esc(x.d)}</span></div><p class="muted">Type the arguments in order, separated by commas. Optional ones go in square brackets.</p><div class="dr-in"><input id="sy" class="mono" autocomplete="off" spellcheck="false" placeholder="${esc(x.fn)}( … )"><button class="btn gold" id="syc">Check</button></div><div id="syr"></div></div>`;
        const inp = $('#sy', box); setTimeout(() => inp.focus({ preventScroll: true }), 40);
        const go = () => {
          const norm = s => s.toLowerCase().replace(/[\[\]\s_]/g, '').replace(/\d+$/, '');
          const want = parts.map(norm); const have = inp.value.replace(/^[^(]*\(/, '').replace(/\)\s*$/, '').split(',').map(norm).filter(Boolean);
          const hits = want.map((w, j) => have[j] !== undefined && (have[j] === w || (w.length > 4 && (have[j].includes(w) || w.includes(have[j])) && have[j].length > 2)));
          const sc = want.length ? hits.filter(Boolean).length / want.length : 0;
          $('#syr', box).innerHTML = `<div class="mc-ans"><span class="mono"><b>${esc(x.fn)}</b>(${parts.map((p, j) => `<span class="${hits[j] ? 'hit' : 'miss'}">${esc(p)}</span>`).join(', ')})</span></div><p class="muted">${Math.round(sc * 100)}% of the arguments in the right place. Did you know it?</p><div class="dr-row"><button class="btn ${sc >= .8 ? 'gold' : ''}" id="yes">I knew it</button><button class="btn ${sc < .8 ? 'gold' : ''}" id="no">Not yet</button></div>`;
          inp.disabled = true; $('#syc', box).disabled = true;
          $('#yes', box).onclick = () => { grade(K, true); got++; next(); }; $('#no', box).onclick = () => { grade(K, false); next(); };
        };
        $('#syc', box).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      } else if (k === 'defs') {
        box.innerHTML = `<div class="drill">${top}<button class="mc-flip" id="fl"><span class="mc-f">${esc(x[1])}</span><span class="mc-b" hidden>${esc(x[2])}</span><small>Say the definition, then tap to flip</small></button><div class="dr-row" id="fr" hidden><button class="btn gold" id="yes">I knew it</button><button class="btn" id="no">Not yet</button></div></div>`;
        $('#fl', box).onclick = () => { $('.mc-b', box).hidden = false; $('#fl small', box).hidden = true; $('#fr', box).hidden = false; $('#fl', box).classList.add('flipped'); };
        $('#yes', box).onclick = () => { grade(K, true); got++; next(); }; $('#no', box).onclick = () => { grade(K, false); next(); };
      } else {
        const it = k === 'frames' ? GN.clozeItem(Math.random, x) : { tpl: 'ord:' + x.id, mod: x.mod, t: 'order', q: `Put the steps in order: <b>${esc(x.h)}</b>`, a: x.s, why: x.s.map((y, j) => (j + 1) + '. ' + esc(y)).join('<br>') };
        const host = document.createElement('div'); box.innerHTML = ''; box.appendChild(host);
        FC.drill(host, [it], { onAnswer: (q, ok) => { grade(K, ok); if (ok) got++; }, onFinish: () => {} });
        // replace the runner's end screen with our flow
        const obs = new MutationObserver(() => { if ($('.dr-end', host)) { obs.disconnect(); next(); } }); obs.observe(host, { childList: true, subtree: true });
        FC.onCleanup(() => obs.disconnect());
      }
      if (G && !RM) G.from($('.drill', box), { opacity: 0, y: 12, duration: .3, ease: MO.EASE });
    }
    render();
  }

  /* blank-page test */
  function blurt(box) {
    const T = ST.MODS.map(m => ({ id: m.id, n: m.n, pts: ST.DEFS.filter(d => d[0] === m.id).map(d => d[1]).concat(ST.FRAMES.filter(f => f.mod === m.id).map(f => f.h)).concat(ST.STEPS.filter(s => s.mod === m.id).map(s => s.h + ' (steps)')) }))
      .concat(FC.ACTS.map(a => ({ id: 'act' + a.id, n: 'Act ' + a.id + ': ' + a.name, pts: FC.LS.filter(l => l.act === a.id && l.syntax && !l.combo).map(l => l.syntax) })).filter(t => t.pts.length));
    box.innerHTML = `<div class="blurt"><p class="lead">Choose a topic.</p><div class="related">${T.map(t => `<button class="qchip" data-id="${t.id}">${esc(t.n)}</button>`).join('')}</div><div id="bz"></div></div>`;
    $$('.blurt .qchip', box).forEach(b => b.onclick = () => {
      const t = T.find(x => x.id === b.dataset.id); const z = $('#bz', box); let left = 180;
      z.innerHTML = `<h2>${esc(t.n)}</h2><p class="muted">Write everything you can remember: terms, formulas, syntax, steps. Three minutes. Then compare.</p><div class="bl-t mono" id="blt">3:00</div><textarea id="bla" rows="10" placeholder="Start writing…"></textarea><button class="btn gold" id="blc">I'm done, show the checklist</button><div id="blr"></div>`;
      const ta = $('#bla', z); ta.focus();
      const iv = setInterval(() => { left--; const e = $('#blt', z); if (!e) return clearInterval(iv); e.textContent = Math.floor(Math.max(0, left) / 60) + ':' + String(Math.max(0, left) % 60).padStart(2, '0'); if (left <= 0) { clearInterval(iv); show(); } }, 1000); FC.onCleanup(() => clearInterval(iv));
      const show = () => { clearInterval(iv); const txt = ta.value.toLowerCase(); $('#blc', z).disabled = true;
        $('#blr', z).innerHTML = `<p class="muted">Tick what you wrote down. Items that appear in your text are pre-ticked; check them.</p>${t.pts.map((p, k) => { const keyw = p.toLowerCase().replace(/\(.*$/, '').split(/[\s(,]+/).filter(w => w.length > 3); const hit = keyw.length && keyw.some(w => txt.includes(w)); return `<label class="pqpt"><input type="checkbox" ${hit ? 'checked' : ''}><span>${esc(p)}</span></label>`; }).join('')}<p class="pqsc" id="bls"></p>`;
        const upd = () => { const c = $$('#blr input', z).filter(x => x.checked).length; $('#bls', z).textContent = `${c} of ${t.pts.length} recalled.`; }; $$('#blr input', z).forEach(x => x.onchange = upd); upd(); };
      $('#blc', z).onclick = show;
      z.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
})();
