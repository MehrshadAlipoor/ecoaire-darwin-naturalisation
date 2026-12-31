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
    let top = '', more = '';
    if (k === 'E') top = `<span class="verdict v-${esc(x.verdict)}">${esc(VERDICT[x.verdict].label)}</span>`;
    top += `<p>${esc(x.summary)}</p>`;
    if (x.quote) more += `<blockquote>"${esc(x.quote)}"</blockquote>`;
    if (x.variables) more += `<div><b>Variables</b><ul>${x.variables.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>`;
    if (x.design) more += `<p><b>Design:</b> ${esc(x.design)}</p>`;
    if (x.scale) more += `<p><b>Scale:</b> ${esc(x.scale)} · <b>System:</b> ${esc(x.system)}</p>`;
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
    $('diffs').innerHTML = D.differences.filter(d => state.types.has(d.type)).map(d => `
      <button type="button" class="diff" data-d="${esc(d.id)}">
        <span class="tag ${esc(d.type)}">${esc(d.type)}</span>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.text)}</p>
        <span class="foot">${esc(d.dimension)} · studies ${d.studies.map(esc).join(', ')} · show in table →</span>
      </button>`).join('');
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
  function renderEvidence() {
    const rows = D.studies.map(s => {
      const [a, b] = AXIS[s.E.verdict];
      return `<article class="ev">
        <div><h3>${esc(s.id)} · ${esc(s.short)}</h3><p class="sub">${esc(s.C.scale)} · ${esc(s.C.system)}</p></div>
        <div class="body">
          <div class="spectrum" role="img" aria-label="${esc(s.short)}: ${esc(VERDICT[s.E.verdict].label)}">
            <span class="lbl l">close relatives help</span><span class="lbl r">distant relatives help</span>
            <span class="pin" style="left:${a}%;width:${b - a}%"></span>
          </div>
          <dl class="kv">
            <dt>Verdict</dt><dd><span class="verdict v-${esc(s.E.verdict)}">${esc(VERDICT[s.E.verdict].label)}</span></dd>
            <dt>Finding</dt><dd>${esc(s.E.summary)}</dd>
            <dt>Where</dt><dd class="where">${esc(s.E.where)}</dd>
            <dt>Causal strength</dt><dd>${esc(s.E.causal_strength)}</dd>
            <dt>Caveat</dt><dd>${esc(s.E.caveat)}</dd>
          </dl>
        </div></article>`;
    }).join('');
    $('evidence').innerHTML = rows + `
      <div class="takeaway">
        <h3>What the three together say</h3>
        <p>None of the three supports DNH as a general phylogenetic rule. But they do not simply refute it either. Study B suggests that relatedness and niche similarity pull in opposite directions, so the competition idea behind DNH may hold when measured with traits. Study C suggests the direction flips with the size and completeness of the species pool. Most of the disagreement comes from what is meant by "success" and by "similarity", not from contradictory data.</p>
        <p>The evidence is correlational throughout, and B and C reuse the same Swedish dataset, so it is narrower than three papers suggest.</p>
      </div>`;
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
  const VIEWS = ['compare', 'differences', 'evidence', 'about'];
  function route() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'compare';
    VIEWS.forEach(x => { $('view-' + x).hidden = x !== v; });
    document.querySelectorAll('.tabrow a').forEach(a => a.setAttribute('aria-selected', String(a.dataset.view === v)));
  }
  addEventListener('hashchange', route);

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
