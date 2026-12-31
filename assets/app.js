// Darwin's naturalisation hypothesis: H-O-C-E comparison of three freshwater studies.
// All content is rendered from data/hoce.json and data/agent/metrics.json.

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const study = id => D.studies.find(s => s.id === id);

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
const MARKPOS = { contradicts: 10, mixed: 42, conditional: 62, supports: 84 };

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
function openPanel(html, returnEl) {
  panelReturn = returnEl || document.activeElement;
  $('detailBody').innerHTML = html;
  $('detail').hidden = false;
  $('scrim').hidden = false;
  requestAnimationFrame(() => {
    const h = $('detailBody').querySelector('h2');
    (h || $('detailClose')).focus();
  });
}
function closePanel() {
  if ($('detail').hidden) return;
  $('detail').hidden = true;
  $('scrim').hidden = true;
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
  $('defLink').href = D.references.yannelli.url;
  $('marks').innerHTML = D.studies.map(s =>
    `<span class="mark v-${esc(s.E.verdict)}" style="left:${MARKPOS[s.E.verdict]}%" title="${esc(s.short)}: ${esc(VERDICT[s.E.verdict])}">${esc(s.id)}</span>`).join('');
}

// ---------- Compare ----------
function cellBody(s, k) {
  const x = s[k];
  let h = `<span class="sid">${esc(s.id)} · ${esc(s.short)}</span>`;
  if (k === 'E') h += `<span class="verdict v-${esc(x.verdict)}">${esc(VERDICT[x.verdict])}</span>`;
  return h + `<span class="short">${esc(x.short)}</span>`;
}

function cellHtml(s, k) {
  const x = s[k];
  const dim = DIMS.find(d => d.key === k);
  let h = `<h2 tabindex="-1">${esc(s.id)} · ${esc(s.short)} — ${esc(dim.name)}</h2>`;
  if (x.quote) h += `<blockquote>“${esc(x.quote)}”</blockquote>`;
  if (x.links && x.links.length) h += `<div class="chips">${x.links.map(l => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</div>`;
  h += `<p class="grp">${esc(x.summary)}</p>`;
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
    `<div class="mh"><b>${esc(s.id)} · ${esc(s.short)}</b><small>${esc(s.journal)}</small></div>`).join('');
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
      `<button type="button" class="diff" data-d="${esc(d.id)}"><b>${esc(d.title)}</b><p>${esc(d.brief)}</p></button>`).join('')}</div>`;
  }).join('');
}

$('diffs').addEventListener('click', e => {
  const b = e.target.closest('.diff');
  if (!b) return;
  const d = D.differences.find(x => x.id === b.dataset.d);
  openPanel(diffHtml(d), b);
});

// ---------- Evidence / Agent / About (filled in later tasks) ----------
function renderEvidence() { $('evidence').innerHTML = ''; }
function renderAgent() { $('agent').innerHTML = ''; }
function renderAbout() { $('about').innerHTML = ''; }

// ---------- Routing ----------
const VIEWS = ['compare', 'differences', 'evidence', 'agent', 'about'];
function route() {
  const [name, target] = location.hash.slice(1).split('/');
  const v = VIEWS.includes(name) ? name : 'compare';
  VIEWS.forEach(x => { $('view-' + x).hidden = x !== v; });
  document.querySelectorAll('.tabrow a').forEach(a => a.setAttribute('aria-selected', String(a.dataset.view === v)));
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
