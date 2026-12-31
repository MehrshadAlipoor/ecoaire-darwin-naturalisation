// Darwin's naturalisation hypothesis: H-O-C-E comparison of three freshwater studies.
// All content is loaded from data/hoce.json; this file only renders it.
{
  const DIMS = [
    { key: 'H', name: 'Hypothesis', q: 'What does the study claim?' },
    { key: 'O', name: 'Operationalization', q: 'How is it tested? Which variables?' },
    { key: 'C', name: 'Context', q: 'Which conditions matter?' },
    { key: 'E', name: 'Evidence', q: 'Supports, contradicts or neutral?' }
  ];
  const TYPES = ['meaning', 'measurement', 'context'];
  const LANE = { meaning: 'A different claim', measurement: 'Same claim, different ruler', context: 'Same claim, different setting' };
  const VERDICT = {
    contradicts: { label: 'Contradicts DNH', pos: 12 },
    mixed: { label: 'Mixed', pos: 50 },
    conditional: { label: 'Conditional', pos: 50 },
    supports: { label: 'Supports DNH', pos: 88 }
  };
  // Where each study sits on the "close relatives help" (left) to "distant relatives help" (right) axis
  const AXIS = { contradicts: [8, 18], mixed: [22, 72], conditional: [25, 78], supports: [80, 92] };

  const state = { dims: new Set(DIMS.map(d => d.key)), studies: new Set(), types: new Set(TYPES), hi: null };
  let D = null;

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const study = id => D.studies.find(s => s.id === id);

  function chip(label, pressed, onClick) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', String(pressed));
    b.addEventListener('click', () => { onClick(); });
    return b;
  }

  function toggleSet(set, key) {
    if (set.has(key)) { if (set.size > 1) set.delete(key); } else set.add(key);
  }

  // ---------- Hero ----------
  function renderHero() {
    const h = D.hypothesis;
    $('definition').textContent = `${h.name}: "${h.definition}" ${h.mechanism}`;
    const ref = D.references[h.definition_source.ref];
    $('defsource').innerHTML = `Definition: <a href="${esc(ref.url)}">${esc(ref.text)}</a>`;
    $('axisMarks').innerHTML = D.studies.map((s, i) => {
      const [a, b] = AXIS[s.E.verdict];
      const left = s.E.verdict === 'contradicts' ? a + i * 4 : (a + b) / 2 + (i - 1) * 6;
      return `<span class="mark v-${esc(s.E.verdict)}" style="left:${left}%" title="${esc(s.short)}: ${esc(VERDICT[s.E.verdict].label)}">${esc(s.id)}</span>`;
    }).join('');
  }

  // ---------- Compare view ----------
  function renderToggles() {
    const dt = $('dimToggles'); dt.replaceChildren(...DIMS.map(d =>
      chip(`${d.key} · ${d.name}`, state.dims.has(d.key), () => { toggleSet(state.dims, d.key); renderToggles(); renderMatrix(); })));
    const st = $('studyToggles'); st.replaceChildren(...D.studies.map(s =>
      chip(`${s.id} · ${s.short}`, state.studies.has(s.id), () => { toggleSet(state.studies, s.id); renderToggles(); renderMatrix(); })));
    const tt = $('typeToggles'); tt.replaceChildren(...TYPES.map(t =>
      chip(t, state.types.has(t), () => { toggleSet(state.types, t); renderToggles(); renderDiffs(); })));
  }

  function cellBody(s, k) {
    const x = s[k];
    let top = `<span class="sid">${esc(s.id)} · ${esc(s.short)}</span>`, more = '';
    if (k === 'E') top += `<span class="verdict v-${esc(x.verdict)}">${esc(VERDICT[x.verdict].label)}</span>`;
    top += `<p class="short">${esc(x.short)}</p>`;
    more += `<p>${esc(x.summary)}</p>`;
    if (x.quote) more += `<blockquote>"${esc(x.quote)}"</blockquote>`;
    if (x.variables) more += `<div><b>Variables</b><ul>${x.variables.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>`;
    if (x.design) more += `<p><b>Design:</b> ${esc(x.design)}</p>`;
    if (x.scale) more += `<p><b>Scale:</b> ${esc(x.scale)} · <b>System:</b> ${esc(x.system)}</p>`;
    if (x.numbers) more += `<p><b>Numbers:</b> ${esc(x.numbers)}</p>`;
    if (x.caveat) more += `<p><b>Authors' caveat:</b> ${esc(x.caveat)} <span class="where">(${esc(x.caveat_where)})</span></p>`;
    if (x.causal_strength) more += `<p><b>Causal strength:</b> ${esc(x.causal_strength)}</p>`;
    more += `<p><a href="${esc(s.url)}" target="_blank" rel="noopener">Open ${esc(s.short)} ↗</a></p>`;
    return `${top}<p class="where">Source: ${esc(x.where)}</p><span class="hint">Show details</span><div class="more">${more}</div>`;
  }

  function renderMatrix() {
    const shown = D.studies.filter(s => state.studies.has(s.id));
    const m = $('matrix');
    m.style.setProperty('--cols', shown.length);
    const hi = state.hi ? D.differences.find(d => d.id === state.hi) : null;
    let html = '<div class="mh corner"></div>' + shown.map(s =>
      `<div class="mh"><span>${esc(s.id)} · ${esc(s.short)}</span><small>${esc(s.journal)}</small><a href="${esc(s.url)}" target="_blank" rel="noopener">doi:${esc(s.doi)} ↗</a></div>`).join('');
    for (const d of DIMS.filter(d => state.dims.has(d.key))) {
      html += `<div class="rowlabel"><b>${d.key}</b><span>${d.name}<br>${d.q}</span></div>`;
      for (const s of shown) {
        let cls = 'cell';
        if (hi) cls += (hi.dimension === d.key && hi.studies.includes(s.id)) ? ' hi' : ' dim';
        html += `<button type="button" class="${cls}" aria-expanded="false" data-s="${esc(s.id)}" data-k="${d.key}">${cellBody(s, d.key)}</button>`;
      }
    }
    m.innerHTML = html;
    $('clearHi').hidden = !hi;
    $('hiNote').hidden = !hi;
    if (hi) $('hiNote').innerHTML = `<span class="tag ${esc(hi.type)}">${esc(hi.type)}</span> <b>${esc(hi.title)}.</b> ${esc(hi.text)}`;
  }

  $('matrix').addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const c = e.target.closest('.cell');
    if (!c) return;
    const open = c.getAttribute('aria-expanded') === 'true';
    c.setAttribute('aria-expanded', String(!open));
    c.querySelector('.hint').textContent = open ? 'Show details' : 'Hide details';
  });
  $('clearHi').addEventListener('click', () => { state.hi = null; renderMatrix(); });

  // ---------- Differences view ----------
  function renderDiffs() {
    $('diffs').innerHTML = TYPES.filter(t => state.types.has(t)).map(t => {
      const list = D.differences.filter(d => d.type === t);
      return `<div class="lane"><h3 class="lanehead"><span class="tag ${t}">${t}</span> ${LANE[t]}</h3>${list.map(d => `
        <button type="button" class="diff" data-d="${esc(d.id)}">
          <b>${esc(d.title)}</b>
          <p>${esc(d.text)}</p>
          <span class="foot">${esc(d.dimension)} · ${d.studies.map(esc).join(', ')} · show in table →</span>
        </button>`).join('')}</div>`;
    }).join('');
  }
  $('diffs').addEventListener('click', e => {
    const b = e.target.closest('.diff');
    if (!b) return;
    state.hi = b.dataset.d;
    const d = D.differences.find(x => x.id === state.hi);
    state.dims.add(d.dimension);
    d.studies.forEach(id => state.studies.add(id));
    renderToggles(); renderMatrix();
    location.hash = '#compare';
  });

  // ---------- Evidence view ----------
  // Schematic only: shows the direction each paper reports, not fitted values.
  function trendChart(s) {
    const line = (dir, cls) => dir === 'down'
      ? `<path class="${cls}" d="M46 40 C 120 48, 170 118, 262 128"/>`
      : `<path class="${cls}" d="M46 128 C 120 118, 170 48, 262 40"/>`;
    const lines = s.E.trends.map(t => line(t.dir, 't-' + t.dir)).join('');
    const label = s.E.trends.map(t => `${t.label}: success goes ${t.dir} with distance`).join('; ');
    return `<svg class="trend" viewBox="0 0 280 170" role="img" aria-label="${esc(s.short)}. ${esc(label)}">
      <path class="axisline" d="M36 20 V142 H270"/>
      <text x="40" y="14">more success</text>
      <text x="36" y="160">close relatives</text><text x="270" y="160" text-anchor="end">distant</text>
      ${lines}</svg>
      <ul class="keys">${s.E.trends.map(t => `<li><i class="k-${t.dir}"></i>${esc(t.label)}</li>`).join('')}</ul>`;
  }

  function renderEvidence() {
    $('evidence').innerHTML = `<div class="panels">${D.studies.map(s => `
      <article class="panel">
        <h3>${esc(s.id)} · ${esc(s.short)}</h3>
        <span class="verdict v-${esc(s.E.verdict)}">${esc(VERDICT[s.E.verdict].label)}</span>
        ${trendChart(s)}
        <p class="short">${esc(s.E.short)}</p>
        <p class="nums">${esc(s.E.numbers)}</p>
        <p class="where">Source: ${esc(s.E.where)}</p>
        <details><summary>Weight and caveats</summary>
          <p>${esc(s.E.summary)}</p>
          <p><b>Causal strength:</b> ${esc(s.E.causal_strength)}</p>
          <p><b>Caveat:</b> ${esc(s.E.caveat)}</p>
        </details>
      </article>`).join('')}</div>
      <p class="note">DNH predicts rising lines, pre-adaptation falling ones. The lines are schematic: they show the direction each paper reports, not fitted values. Coefficients come from different models, so compare their signs, not their sizes.</p>
      <div class="takeaway">
        <h3>What the three say together</h3>
        <p>None of them supports DNH as a general phylogenetic rule, but they don't simply refute it. Measured with traits (B) or in lakes with large, incomplete species pools (C), the DNH pattern appears. Most of the disagreement comes from what "success" and "similar" mean.</p>
        <p>All the evidence is observational. B and C draw on the same Swedish dataset, and the three papers share authors, so this is narrower than three independent studies.</p>
      </div>`;
  }

  // ---------- Agent view ----------
  const ITEMS = {
    quote: { H: 'Hypothesis', O: 'Operationalization', C: 'Context', E: 'Evidence' },
    field: { outcome: 'What counts as success', similarity: 'Kind of similarity', community: 'Compared with whom',
      sites: 'Number of sites', species: 'Number of species', overall_phylogenetic_effect: 'Direction of the effect', verdict: 'Verdict on DNH' }
  };
  const say = v => v === null || v === undefined ? 'no answer' : [].concat(v).join(' + ').replaceAll('_', ' ');

  function renderAgent(M) {
    const n = M.repeats;
    const bar = (label, ok, total) => `<div class="bar"><span>${label}</span><b>${ok}/${total}</b>
      <i><i style="width:${100 * ok / total}%"></i></i></div>`;
    const find = (m, p, kind, item) => M.cells.find(c => c.model === m && c.paper === p && c.kind === kind && c.item === item);
    const dots = c => `<span class="dots">${Array.from({ length: n }, (_, i) => `<i class="${i < c.ok ? 'on' : ''}"></i>`).join('')}</span>`;
    const rows = (m, kind) => Object.entries(ITEMS[kind]).map(([item, name]) => `<tr><th scope="row">${name}</th>${['A', 'B', 'C'].map(p => {
      const c = find(m, p, kind, item);
      return `<td><button type="button" data-c="${M.cells.indexOf(c)}" aria-label="${esc(name)}, paper ${p}: ${c.ok} of ${n} right">${dots(c)}</button></td>`;
    }).join('')}</tr>`).join('');
    $('agent').innerHTML = `<div class="panels">${M.summary.map(s => `
      <article class="panel agentpanel">
        <h3>${esc(s.model.split('/').pop())}</h3>
        <div class="bars">
          ${bar('Quotes really in the paper', s.quotes_ok, s.quotes_total)}
          ${bar('Answers match the table', s.fields_ok, s.fields_total)}
          ${bar('Same answer every time', s.stable, s.stable_total)}
        </div>
        <table class="heat">
          <thead><tr><td></td><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr></thead>
          <tbody><tr class="sec"><th colspan="4" scope="colgroup">Reasoning: is the quote real?</th></tr>${rows(s.model, 'quote')}
          <tr class="sec"><th colspan="4" scope="colgroup">Output: is the answer right?</th></tr>${rows(s.model, 'field')}</tbody>
        </table>
        <p class="pick" aria-live="polite">Each dot is one run. Click a cell for the answers.</p>
      </article>`).join('')}</div>
      <div id="agentTake"></div>`;
    $('agent').addEventListener('click', e => {
      const b = e.target.closest('button[data-c]');
      if (!b) return;
      const c = M.cells[b.dataset.c], panel = b.closest('.panel');
      panel.querySelectorAll('button.sel').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel');
      panel.querySelector('.pick').textContent = c.kind === 'quote'
        ? `Paper ${c.paper}, ${ITEMS.quote[c.item]}: ${c.ok} of ${n} quotes stand word for word in the paper.`
        : `Paper ${c.paper}, ${ITEMS.field[c.item]}. Table: ${say(c.expected)}. Agent: ${c.got.map(say).join(' | ')}.`;
    });
  }

  // ---------- About view ----------
  function renderAbout() {
    const h = D.hypothesis;
    const x = D.expert_sheet;
    $('about').innerHTML = `
      <div class="card"><h3>The hypothesis</h3><p>${esc(h.definition)} ${esc(h.mechanism)}</p><p><b>Rival:</b> ${esc(h.rival.name)}: ${esc(h.rival.claim)}</p><p>${esc(h.conundrum)}</p></div>
      <div class="card"><h3>The three studies</h3><ol>${D.studies.map(s =>
        `<li><b>${esc(s.id)}.</b> ${esc(s.short)}. ${esc(s.title)}. <i>${esc(s.journal)}</i>. <a href="https://doi.org/${esc(s.doi)}">doi:${esc(s.doi)}</a> · <a href="${esc(s.url)}">full text</a> (${esc(s.licence)})</li>`).join('')}</ol></div>
      <div class="card"><h3>Why these three</h3><p>All three study freshwater fish and use the same core metric (phylogenetic distance), so differences between them are about interpretation, not about taxa. They reach three different verdicts: contradicts, mixed and conditional. They also differ in the outcome they measure (occurrence vs establishment), the kind of similarity (phylogenetic vs functional) and the reference community (natives vs all residents vs the species pool).</p></div>
      <div class="card"><h3>What the experts recorded before</h3>
        <p>The <a href="${esc(x.url)}">Hi Knowledge expert sheet</a> labels ${esc(x.studies)} studies of this hypothesis (${esc(x.years)}).</p>
        <div class="stack" role="img" aria-label="${Object.entries(x.labels).map(([k, n]) => `${esc(k)}: ${esc(n)}`).join(', ')}">${Object.entries(x.labels).map(([k, n]) =>
          `<span class="s-${esc(k.toLowerCase())}" style="flex-grow:${Number(n)}">${esc(n)}</span>`).join('')}</div>
        <p class="where">${Object.entries(x.labels).map(([k, n]) => `${esc(k)} ${esc(n)}`).join(' · ')}</p>
        <p><b>Studies in the sheet that include freshwater fish:</b> ${x.freshwater_fish.map(f => `${esc(f.study)} (${esc(f.label.toLowerCase())})`).join(', ')}.</p>
        <p><b>Our mapping:</b> ${Object.entries(x.our_mapping).map(([k, v]) => `${esc(k)} ${esc(v.toLowerCase())}`).join(', ')}. ${esc(x.note)}</p></div>
      <div class="card"><h3>Background</h3><ul>${Object.values(D.references).filter(r => r.url).map(r =>
        `<li><a href="${esc(r.url)}">${esc(r.text)}</a></li>`).join('')}</ul></div>
      <div class="card"><h3>Data</h3><p>Everything shown here is in <a href="data/hoce.json">data/hoce.json</a> (with source locations) and <a href="data/hoce.csv">data/hoce.csv</a> (one row per study and dimension).</p></div>`;
  }

  // ---------- Routing ----------
  const VIEWS = ['compare', 'differences', 'evidence', 'agent', 'about'];
  function route() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'compare';
    VIEWS.forEach(x => { $('view-' + x).hidden = x !== v; });
    document.querySelectorAll('.tabrow a').forEach(a => a.setAttribute('aria-selected', String(a.dataset.view === v)));
  }
  addEventListener('hashchange', route);

  fetch('data/agent/metrics.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(M => { renderAgent(M); $('agentTab').hidden = false; })
    .catch(() => { $('agent').textContent = 'No agent results yet.'; });

  fetch('data/hoce.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      D = data;
      D.studies.forEach(s => state.studies.add(s.id));
      renderHero(); renderToggles(); renderMatrix(); renderDiffs(); renderEvidence(); renderAbout(); route();
    })
    .catch(err => {
      $('definition').textContent = 'Could not load data/hoce.json. If you opened the file directly, run a local server (see README).';
      console.error(err);
    });
}
