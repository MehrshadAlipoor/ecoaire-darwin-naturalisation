// Darwin's naturalisation hypothesis: H-O-C-E comparison of three freshwater studies.
// All content is rendered from data/hoce.json and data/agent/metrics.json.

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const study = id => D.studies.find(s => s.id === id);
const fmt = n => n == null ? '' : String(Math.round(n * 100) / 100).replace('-', '−');

const DIMS = [
  { key: 'H', name: 'Hypothesis' },
  { key: 'O', name: 'Operationalization' },
  { key: 'C', name: 'Context' },
  { key: 'E', name: 'Evidence' }
];
const TYPES = ['meaning', 'measurement', 'context'];
const TYPENAME = { meaning: 'Meaning', measurement: 'Measurement', context: 'Context' };
const LANE = { meaning: 'A different claim', measurement: 'Same claim, different ruler', context: 'Same claim, different setting' };
const VERDICT = { contradicts: 'Contradicts DNH', mixed: 'Mixed', conditional: 'Conditional', supports: 'Supports DNH' };

const icon = {
  H: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.2a2.9 2.9 0 1 1 4.4 2.5c-.8.5-1.5 1-1.5 2.1"/><circle cx="12" cy="16.9" r="1.1" fill="currentColor" stroke="none"/></svg>',
  O: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="3" y="9" width="18" height="6.2" rx="1.4"/><path d="M7.2 9v2.4M10.9 9v3.6M14.5 9v2.4M18 9v3.2"/></svg>',
  C: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 21.4s-6.4-5.3-6.4-10.4a6.4 6.4 0 1 1 12.8 0C18.4 16.1 12 21.4 12 21.4z"/><circle cx="12" cy="10.8" r="2.2" fill="currentColor" stroke="none"/></svg>',
  E: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3.4v16.6"/><path d="M12 5.4H5.4M12 5.4h6.6"/><path d="M5.4 8.8l-2.6 4.9a2.7 2.7 0 0 0 5.2 0z"/><path d="M18.6 8.8l-2.6 4.9a2.7 2.7 0 0 0 5.2 0z"/></svg>',
  meaning: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5h16v6H8.4l-1.6 2.4V11H4z"/><path d="M7.5 8.2h8M7.5 10.4h5"/></svg>'
};
icon.measurement = icon.O;
icon.context = icon.C;

let D = null, M = null;
const state = { hi: null };
let panelReturn = null;

// ---------- Detail panel ----------
const page = document.querySelectorAll('.hero, .tabs, main, footer');
function openPanel(html, returnEl) {
  panelReturn = returnEl || document.activeElement;
  $('detailBody').innerHTML = html;
  $('detail').hidden = false;
  $('scrim').hidden = false;
  page.forEach(x => { x.inert = true; });
  requestAnimationFrame(() => {
    const h = $('detailBody').querySelector('h2');
    (h || $('detailClose')).focus();
  });
}
function closePanel() {
  if ($('detail').hidden) return;
  $('detail').hidden = true;
  $('scrim').hidden = true;
  page.forEach(x => { x.inert = false; });
  const r = panelReturn; panelReturn = null;
  if (r && r.isConnected) r.focus();
}
$('detailClose').addEventListener('click', closePanel);
$('scrim').addEventListener('click', closePanel);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('detail').hidden) closePanel(); });
$('detailBody').addEventListener('click', e => {
  const g = e.target.closest('[data-goto]');
  if (g) { const id = g.dataset.goto; closePanel(); location.hash = '#compare/' + id; }
});

// ---------- Hero ----------
function renderHero() {
  const h = D.hypothesis;
  $('defPop').innerHTML = `<p><b>${esc(h.name)}</b></p><p>“${esc(h.definition)}”</p>
    <p><b>Why:</b> ${esc(h.mechanism)}</p>
    <a href="${esc(D.references.yannelli.url)}" target="_blank" rel="noopener">Know more: Yannelli et al. ↗</a>`;
  renderScene();
}

$('defPop').addEventListener('beforetoggle', e => {
  if (e.newState !== 'open') return;
  const r = $('defBtn').getBoundingClientRect();
  $('defPop').style.top = r.bottom + 8 + 'px';
  $('defPop').style.left = Math.max(16, Math.min(r.left, innerWidth - 376)) + 'px';
});
addEventListener('scroll', () => $('defPop').hidePopover(), { passive: true });

// ---------- Compare ----------
function cellBody(s, k) {
  const x = s[k];
  let h = `<span class="sid">${esc(s.id)} · ${esc(s.short)}</span>`;
  if (k === 'E') return h + `<span class="verdict v-${esc(x.verdict)}">${esc(VERDICT[x.verdict])}</span>${axisPic(s.id)}<span class="short">${esc(x.short)}</span>`;
  const num = k === 'C' && /^([\d,]+) (.+)$/.exec(x.short);
  const text = num ? `<span class="short"><span class="big">${esc(num[1])}</span>${esc(num[2])}</span>` : `<span class="short">${esc(x.short)}</span>`;
  return h + `<span class="cellrow">${PICS[s.id + '-' + k]}${text}</span>`;
}

function cellHtml(s, k) {
  const x = s[k];
  const dim = DIMS.find(d => d.key === k);
  let h = `<h2 tabindex="-1">${esc(dim.name)}<small>${esc(s.id)} · ${esc(s.short)}</small></h2>`;
  if (x.quote) h += `<blockquote>“${esc(x.quote)}”</blockquote>`;
  if (x.links && x.links.length) h += `<div class="chips">${x.links.map(l => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</div>`;
  h += `<p class="grp">${esc(x.summary)}</p>`;
  if (x.effects && x.effects.note) h += `<p class="grp tint">${esc(x.effects.note)}</p>`;
  let more = '';
  if (x.variables) more += `<div class="grp"><h3>Variables</h3><ul>${x.variables.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>`;
  if (x.design) more += `<p class="grp"><b>Design:</b> ${esc(x.design)}</p>`;
  if (x.scale) more += `<p class="grp"><b>Scale:</b> ${esc(x.scale)} · <b>System:</b> ${esc(x.system)}</p>`;
  if (x.caveat) more += `<p class="grp"><b>Authors' caveat:</b> ${esc(x.caveat)} <span class="where">(${esc(x.caveat_where)})</span></p>`;
  if (x.causal_strength) more += `<p class="grp"><b>Causal strength:</b> ${esc(x.causal_strength)}</p>`;
  more += `<p class="where grp">Source: ${esc(x.where)} · <a href="https://doi.org/${esc(s.doi)}" target="_blank" rel="noopener">doi:${esc(s.doi)}</a></p>`;
  return h + `<details><summary>More</summary>${more}</details>`;
}

function renderMatrix() {
  const hi = state.hi ? D.differences.find(d => d.id === state.hi) : null;
  let html = '<div class="mh corner"></div>' + D.studies.map(s =>
    `<div class="mh"><b>${esc(s.id)} · ${esc(s.short)}</b><small>${esc(s.journal.split(/ \d/)[0])}</small></div>`).join('');
  for (const d of DIMS) {
    html += `<div class="rowlabel">${icon[d.key]}<span>${esc(d.name)}</span></div>`;
    for (const s of D.studies) {
      const cls = 'cell' + (hi && hi.dimension === d.key && hi.studies.includes(s.id) ? ' hi' : (hi ? ' dim' : ''));
      html += `<button type="button" class="${cls}" data-s="${esc(s.id)}" data-k="${esc(d.key)}" aria-label="${esc(s.id)} · ${esc(s.short)} · ${esc(d.name)}: ${esc(s[d.key].short)}">${cellBody(s, d.key)}</button>`;
    }
  }
  $('matrix').innerHTML = html;
  $('hiNote').hidden = !hi;
  if (hi) {
    $('hiNote').innerHTML = `<span class="tag ${esc(hi.type)}">${esc(hi.type)}</span><b>${esc(hi.title)}.</b> ${esc(hi.brief)} <button type="button" class="ghost" id="showAll">Show all</button>`;
    $('showAll').addEventListener('click', () => { state.hi = null; location.hash = '#compare'; });
  }
}

$('matrix').addEventListener('click', e => {
  const c = e.target.closest('.cell');
  if (!c) return;
  openPanel(cellHtml(study(c.dataset.s), c.dataset.k), c);
  history.replaceState(null, '', '#compare/' + c.dataset.s + '-' + c.dataset.k);
});

function showInMatrix(target) {
  const diff = D.differences.find(d => d.id === target);
  const cell = /^([A-C])-([HOCE])$/.exec(target || '');
  state.hi = diff ? diff.id : null;
  renderMatrix();
  if (diff) {
    requestAnimationFrame(() => $('hiNote').scrollIntoView({ block: 'nearest' }));
  } else if (cell && study(cell[1])) {
    const el = $('matrix').querySelector(`[data-s="${cell[1]}"][data-k="${cell[2]}"]`);
    if (el) {
      openPanel(cellHtml(study(cell[1]), cell[2]), el);
      requestAnimationFrame(() => el.scrollIntoView({ block: 'center' }));
    }
  }
}

// ---------- Differences ----------
function diffHtml(d) {
  return `<h2 tabindex="-1">${esc(d.title)}</h2>
    <p>${esc(d.text)}</p>
    <p class="where">Studies: ${esc(d.studies.join(', '))}</p>
    <button type="button" class="ghost" data-goto="${esc(d.id)}">Show in the table</button>`;
}

function renderDiffs() {
  $('diffs').innerHTML = TYPES.map(t => {
    const list = D.differences.filter(d => d.type === t);
    return `<div class="lane"><h3 class="lanehead">${icon[t]}<span><b>${TYPENAME[t]}</b><small>${esc(LANE[t])}</small></span></h3>${list.map(d =>
      `<button type="button" class="diff" data-d="${esc(d.id)}">${PICS[d.id]}<b>${esc(d.title)}</b><p>${esc(d.brief)}</p></button>`).join('')}</div>`;
  }).join('');
}

$('diffs').addEventListener('click', e => {
  const b = e.target.closest('.diff');
  if (!b) return;
  const d = D.differences.find(x => x.id === b.dataset.d);
  openPanel(diffHtml(d), b);
});

// ---------- Evidence ----------
function effectChart(s) {
  const rows = s.E.effects.rows;
  const isInt = r => r.label.indexOf('×') >= 0;
  const main = rows.filter(r => !isInt(r));
  const ints = rows.filter(isInt);
  const maxAbs = (Math.max(...rows.map(r => Math.max(Math.abs(r.lo), Math.abs(r.hi)))) || 1) * 1.08;
  const W = 294, L = 6, R = 58;
  const inner = W - L - R, mid = L + inner / 2, span = inner / 2;
  const px = v => mid + (v / maxAbs) * span;
  const parts = [
    `<text class="axiswords" x="${L}" y="14">← close do better</text>`,
    `<text class="axiswords" x="${W - 3}" y="14" text-anchor="end">distant do better →</text>`];
  let y = 54;
  const draw = r => {
    const c = r.lo < 0 && r.hi > 0 ? 'var(--quiet)' : 'var(--accent)';
    const say = `${fmt(r.est)} (${fmt(r.lo)} to ${fmt(r.hi)})${s.E.effects.note && r === rows[0] ? ', not an average: see Details' : ''}`;
    parts.push(`<g class="erow" tabindex="0" role="button" aria-label="${esc(r.label)}: ${esc(say)}" data-say="${esc(say)}"><rect x="0" y="${y - 28}" width="${W}" height="44" rx="8"/>`,
      `<text class="rl" x="${L}" y="${y - 11}">${esc(r.label)}</text>`,
      `<line x1="${px(r.lo)}" x2="${px(r.hi)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
      `<circle cx="${px(r.est)}" cy="${y}" r="5.5" fill="${c}"/>`,
      `<text class="rn" x="${W - 3}" y="${y + 5}">${fmt(r.est)}</text></g>`);
    y += 46;
  };
  main.forEach(draw);
  if (ints.length) {
    parts.push(
      `<line class="div" x1="${L}" x2="${W - 3}" y1="${y - 26}" y2="${y - 26}"/>`,
      `<text class="rl divl" x="${L}" y="${y + 4}">changes with the lake</text>`);
    y += 46;
    ints.forEach(draw);
  }
  y -= 34;
  parts.unshift(`<line class="zero" x1="${px(0)}" x2="${px(0)}" y1="24" y2="${y}"/>`);
  return `<svg class="effsvg" viewBox="0 0 ${W} ${y + 2}" role="group" aria-label="${esc(s.short)}: estimates">${parts.join('')}</svg>`;
}

function expertsBlock() {
  const x = D.expert_sheet;
  const seg = (n, cls) => n > 0 ? `<span class="s-${cls}" style="flex-grow:${Number(n)}">${esc(n)}</span>` : '';
  const bars = x.by_ruler.map(r => `<div class="ruler"><span class="ruler-name">${esc(r.ruler)}</span><div class="hstack" role="img" aria-label="${esc(r.ruler)}: supported ${esc(r.supported)}, undecided ${esc(r.undecided)}, questioned ${esc(r.questioned)}">${seg(r.supported, 'supported')}${seg(r.undecided, 'undecided')}${seg(r.questioned, 'questioned')}</div></div>`).join('');
  const b = x.both_rulers;
  const changed = b.different_label.map(esc).join(', ');
  return `<section class="experts card">
    <h3>Older studies: expert labels by ruler</h3>
    <div class="legend"><span><i class="s-supported"></i>DNH supported</span><span><i class="s-undecided"></i>undecided</span><span><i class="s-questioned"></i>questioned</span></div>
    ${bars}
    <p class="note">From the <a href="${esc(x.url)}" target="_blank" rel="noopener">Hi Knowledge sheet</a>: ${esc(x.tests)} expert-labelled tests from ${esc(x.papers)} papers. ${esc(b.papers)} papers used both the closest and the average relative: ${esc(b.same_label)} kept the same label, ${esc(b.different_label.length)} changed it.</p>
    <details><summary>The three papers that changed</summary><p>${changed}.</p><p>${esc(b.note)}</p></details>
  </section>`;
}

function renderEvidence() {
  $('evidence').innerHTML = `
    <div class="ecards">${D.studies.map(s => `
      <article class="ecard">
        <div class="ecardhead"><h3>${esc(s.id)} · ${esc(s.short)}</h3><span class="verdict v-${esc(s.E.verdict)}">${esc(VERDICT[s.E.verdict])}</span></div>
        <p class="short">${esc(s.E.short)}</p>
        ${effectChart(s)}
        <p class="readout" aria-live="polite">Tap a row for its interval</p>
        <p class="scale-note">${esc(s.E.effects.scale)}</p>
        <div class="ecard-actions">
          <button type="button" data-fig="${esc(s.id)}">Original figure</button>
          <button type="button" data-edetail="${esc(s.id)}">Details</button>
        </div>
      </article>`).join('')}</div>
    <p class="note">Grey: the interval includes zero, so the direction is unclear. Each study has its own scale. Compare directions, not sizes.</p>
    ${expertsBlock()}
    <p class="closing">All three studies are observational, and B and C share the same Swedish data.</p>`;
}

function openFigure(id) {
  const s = study(id), f = s.figure;
  $('figureBody').innerHTML = `<h2>${esc(s.short)}, ${esc(f.label)}</h2>
    <img src="${esc(f.src)}" alt="${esc(f.alt)}">
    <p class="where">${esc(f.credit)}</p>
    <p><a href="${esc(f.url)}" target="_blank" rel="noopener">Open the original figure</a></p>`;
  $('figureDialog').showModal();
}
$('figureClose').addEventListener('click', () => $('figureDialog').close());

const readRow = e => {
  const r = e.target.closest('.erow');
  if (r) r.closest('.ecard').querySelector('.readout').textContent = r.dataset.say;
};
['click', 'focusin', 'mouseover'].forEach(t => $('evidence').addEventListener(t, readRow));

$('evidence').addEventListener('click', e => {
  const f = e.target.closest('[data-fig]');
  if (f) { openFigure(f.dataset.fig); return; }
  const d = e.target.closest('[data-edetail]');
  if (d) openPanel(cellHtml(study(d.dataset.edetail), 'E'), d);
});

// ---------- Agent ----------
const AGENT_ITEMS = {
  outcome: 'What counts as success', similarity: 'Kind of similarity', community: 'Compared with whom',
  sites: 'Number of sites', species: 'Number of species', overall_phylogenetic_effect: 'Direction of the effect', verdict: 'Verdict on DNH'
};
const aval = v => v == null ? 'no answer' : (Array.isArray(v) ? v.join(' + ') : String(v)).replaceAll('_', ' ');
const modelShort = c => c.model.split('/').pop();
let agentCells = [];

function renderAgent() {
  if (!M) return;
  const arms = [['definitions', 'with definitions'], ['plain', 'without definitions']];
  const sum = (arm, key) => M[arm].summary.reduce((t, s) => t + s[key], 0);
  const total = sum('definitions', 'fields_total');
  agentCells = [];
  const cell = (arm, item, paper) => {
    const list = M[arm].cells.filter(c => c.kind === 'field' && c.item === item && c.paper === paper);
    const ok = list.reduce((t, c) => t + c.ok, 0);
    const all = list.length * M[arm].repeats;
    agentCells.push({ arm, item, paper, list, ok, all });
    const level = ok === all ? 'full' : (ok * 3 >= all * 2 ? 'most' : (ok * 3 >= all ? 'some' : 'few'));
    return `<td><button type="button" class="${level}" data-c="${agentCells.length - 1}" aria-label="${esc(AGENT_ITEMS[item])}, paper ${paper}: ${ok} of ${all} right">${ok}</button></td>`;
  };
  const rows = Object.entries(AGENT_ITEMS).map(([item, name]) =>
    `<tr><th scope="row" class="rowhead">${esc(name)}</th>${arms.map(([arm]) => ['A', 'B', 'C'].map(p => cell(arm, item, p)).join('')).join('')}</tr>`).join('');
  $('agent').innerHTML = `
    <div class="bignums">${arms.map(([arm, name]) => {
      const ok = sum(arm, 'fields_ok');
      return `<div class="bignum"><p><span class="n">${ok}</span> of ${total}<b>${name}</b></p>
        <div class="waffle" role="img" aria-label="${ok} of ${total} answers right">${Array.from({ length: total }, (_, i) => `<i${i < ok ? '' : ' class="miss"'}></i>`).join('')}</div></div>`;
    }).join('')}</div>
    <p class="note">Right answers out of 9. Click a number to see what each model said.</p>
    <div class="heatwrap" tabindex="0" role="region" aria-label="Answers table">
      <table class="heat">
        <thead>
          <tr><td class="rowhead"></td>${arms.map(([, name]) => `<th scope="colgroup" colspan="3">${name.replace(' definitions', '')}<span class="wide"> definitions</span></th>`).join('')}</tr>
          <tr><td></td>${arms.map(() => '<th>A</th><th>B</th><th>C</th>').join('')}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <details class="card"><summary>Are the quotes real?</summary>
      <p>With definitions: ${sum('definitions', 'quotes_ok')} of ${sum('definitions', 'quotes_total')} quotes found word for word; without definitions: ${sum('plain', 'quotes_ok')} of ${sum('plain', 'quotes_total')}.</p>
    </details>
    <div class="takeaway">
      <h3>The models read well. Undefined labels made them disagree.</h3>
      <p class="small">Checked against my hand-checked table, not a panel of experts.</p>
    </div>`;
}

$('agent').addEventListener('click', e => {
  const b = e.target.closest('button[data-c]');
  if (!b) return;
  const c = agentCells[b.dataset.c];
  if (!c) return;
  const html = `<h2 tabindex="-1">Paper ${esc(c.paper)} · ${esc(AGENT_ITEMS[c.item])}</h2>
    <p class="grp">Table says: <b>${esc(aval(c.list[0].expected))}</b></p>
    <ul>${c.list.map(x => `<li><b>${esc(modelShort(x))}</b>: ${esc(x.ok)} of ${esc(M[c.arm].repeats)} right: ${x.got.map(g => esc(aval(g))).join(' · ')}</li>`).join('')}</ul>`;
  openPanel(html, b);
});

// ---------- About / Sources ----------
function renderAbout() {
  const h = D.hypothesis, x = D.expert_sheet;
  $('about').innerHTML = `
    <div class="card"><h3>Studies</h3><ol>${D.studies.map(s =>
      `<li><b>${esc(s.id)}.</b> ${esc(s.short)}. ${esc(s.title)}. <i>${esc(s.journal)}</i>. <a href="https://doi.org/${esc(s.doi)}" target="_blank" rel="noopener">doi:${esc(s.doi)}</a> · <a href="${esc(s.url)}" target="_blank" rel="noopener">full text</a> · ${esc(s.licence)}</li>`).join('')}</ol></div>
    <div class="card"><h3>Figure credits</h3><ul>${D.studies.map(s => `<li><b>${esc(s.id)}.</b> ${esc(s.figure.credit)}</li>`).join('')}</ul></div>
    <div class="card"><h3>References</h3><ul>${Object.values(D.references).map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.text)}</a></li>`).join('')}</ul></div>
    <div class="card"><h3>Data</h3><p><a href="data/hoce.json">data/hoce.json</a> · <a href="data/hoce.csv">data/hoce.csv</a> · <a href="data/agent/metrics.json">data/agent/metrics.json</a></p></div>
    <details class="card"><summary>How to read the drawings</summary>
      <p>Orange fish are newcomers, grey ones are residents. A larger orange fish means that this newcomer does better. The drawings show the direction of a result, not its size. The slider for study C follows the five species-pool quantiles in its Fig. 3B.</p></details>
    <details class="card"><summary>Background and the expert sheet</summary>
      <p><b>${esc(h.name)}.</b> ${esc(h.definition)} ${esc(h.mechanism)}</p>
      <p><b>Rival:</b> ${esc(h.rival.name)}: ${esc(h.rival.claim)}</p>
      <p>${esc(h.conundrum)}</p>
      <p>Expert sheet: ${esc(x.tests)} tests from ${esc(x.papers)} papers (${esc(x.years)}). Freshwater fish: ${x.freshwater_fish.map(f => `${esc(f.study)} (${esc(f.label)})`).join(', ')}. Our mapping: ${Object.entries(x.our_mapping).map(([k, v]) => `${esc(k)} ${esc(v)}`).join(', ')}. ${esc(x.note)}</p>
    </details>`;
}

// ---------- Routing ----------
const VIEWS = ['compare', 'differences', 'evidence', 'agent', 'about'];
function route() {
  const [name, target] = location.hash.slice(1).split('/');
  const v = VIEWS.includes(name) ? name : 'compare';
  document.body.dataset.view = v;
  VIEWS.forEach(x => { $('view-' + x).hidden = x !== v; });
  document.querySelectorAll('.tabrow a').forEach(a => a.setAttribute('aria-selected', String(a.dataset.view === v)));
  const tab = document.querySelector('.tabrow a[aria-selected="true"]');
  tab.parentElement.scrollLeft = tab.offsetLeft - 60;
  closePanel();
  if (v === 'compare' && D) showInMatrix(target);
}
addEventListener('hashchange', route);

fetch('data/agent/metrics.json')
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(x => { M = x; renderAgent(); })
  .catch(() => { $('agent').innerHTML = '<p>No agent results yet.</p>'; });

fetch('data/hoce.json')
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(data => {
    D = data;
    renderHero(); renderDiffs(); renderEvidence(); renderAbout();
    route();
  })
  .catch(err => {
    document.querySelector('.lede').textContent = 'Could not load data/hoce.json. Run a local server (see README).';
    console.error(err);
  });
