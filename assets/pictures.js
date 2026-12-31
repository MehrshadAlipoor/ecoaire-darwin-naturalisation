// Small inline drawings. Teal = residents, orange = newcomer.
const BODY = {
  slim: 'M-30 0C-16-12 12-13 31 0 12 12-16 11-30 0z',
  deep: 'M-30 0C-18-24 12-25 31 0 12 22-18 22-30 0z'
};
const FIN = { slim: 'M-8-9q8-9 16-1z', deep: 'M-12-17q10-11 20-1z' };
const fish = (shape = 'slim') =>
  `<path d="M-26 0l-17-12 5 12-5 12z"/><path d="${FIN[shape]}"/><path d="${BODY[shape]}"/><circle class="eye" cx="20" cy="-3" r="2.4"/>`;
const small = (x, y, s, cls, shape) => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">${fish(shape)}</g>`;
const pic = body => `<svg class="pic" viewBox="0 0 72 56" aria-hidden="true">${body}</svg>`;

const FORK = '<path class="ln" d="M4 28h12M16 12v32M16 12h14M16 44h14"/>';
const WAVE = y => `<path class="ln" d="M4 ${y}q8-6 16 0t16 0 16 0 16 0"/>`;
const TICK = (x, y) => `<path class="ln hot" d="M${x} ${y}l5 6 10-12"/>`;
const CROSS = (x, y) => `<path class="ln" d="M${x} ${y}l11 11m0-11l-11 11"/>`;
const GLOBE = '<circle class="ln" cx="36" cy="28" r="22"/><path class="ln" d="M14 28h44M36 6c-14 14-14 30 0 44M36 6c14 14 14 30 0 44"/>';
const LAKE = '<path class="lake" d="M12 32C8 16 24 8 38 12s26 4 24 20-18 16-28 14-20 0-22-14z"/><path class="ln thin" d="M22 26q5-4 10 0t10 0M30 36q5-4 10 0t10 0"/>';
const RELEASE = small(20, 13, .42, 'new') + WAVE(30) + TICK(14, 44) + CROSS(42, 38);
const DOTS = [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c =>
  `<circle class="${[1, 5, 8, 12, 13, 19].includes(r * 5 + c) ? 'dot on' : 'dot'}" cx="${12 + c * 12}" cy="${10 + r * 12}" r="4"/>`).join('')).join('');
const TREE_BODY = '<path class="ln" d="M3 28h7M10 16v24M10 16h12M10 40h12M38 22l-6 12M28 25h13M28 31h13"/>' + small(58, 28, .36, 'new', 'deep');
const FLIP = '<path class="ln" d="M8 44L64 12"/><path class="ln hot" d="M8 12l56 32"/>';

const PICS = {
  // cells of the table
  'A-H': pic(FORK + small(48, 12, .45, 'new') + small(48, 44, .45, 'new')),
  'B-H': pic(TREE_BODY),
  'C-H': pic(FLIP),
  'A-O': pic(DOTS), 'B-O': pic(RELEASE), 'C-O': pic(RELEASE),
  'A-C': pic(GLOBE), 'B-C': pic(LAKE), 'C-C': pic(LAKE),
  // differences
  d1: pic('<path class="ln thin" d="M36 4v48"/><circle class="dot on" cx="10" cy="18" r="4"/><circle class="dot" cx="24" cy="18" r="4"/><circle class="dot" cx="10" cy="36" r="4"/><circle class="dot on" cx="24" cy="36" r="4"/>' + TICK(48, 18) + CROSS(48, 34)),
  d2: pic(TREE_BODY),
  d3: pic(FLIP),
  d4: pic('<circle class="dot on" cx="10" cy="28" r="5"/><path class="ln hot" d="M16 28h14"/><path class="ln thin" d="M15 24L48 8M15 32l33 16M30 28h28"/><circle class="dot res" cx="36" cy="28" r="5"/><circle class="dot res" cx="53" cy="7" r="5"/><circle class="dot res" cx="53" cy="49" r="5"/><circle class="dot res" cx="63" cy="28" r="5"/>'),
  d5: pic(small(20, 14, .42, 'res') + small(52, 14, .42, 'res') + small(20, 40, .42, 'res') + small(52, 40, .42, 'new')),
  d6: pic('<circle class="ln" cx="24" cy="28" r="19"/><path class="ln" d="M5 28h38M24 9c-12 12-12 26 0 38M24 9c12 12 12 26 0 38"/><path class="lake" d="M52 30c-2-8 14-10 16-2s-14 12-16 2z"/>'),
  d7: pic('<path class="ln" d="M10 14h26l-4 20H14z"/>' + small(24, 12, .34, 'new') + '<path class="ln hot" d="M42 24h14m-5-6l6 6-6 6"/>' + WAVE(48))
};

// Where each study's result sits between "close" and "distant" (direction only, not size).
const AXES = {
  A: '<circle class="dot on" cx="50" cy="16" r="7"/>',
  B: '<circle class="dot on" cx="50" cy="16" r="7"/><circle class="dot on" cx="190" cy="16" r="7"/><text x="50" y="42">family tree</text><text x="190" y="42">body</text>',
  C: '<path class="ln hot dash" d="M58 16h118m-7-6l8 6-8 6"/><circle class="dot on" cx="50" cy="16" r="7"/><text x="50" y="42">most lakes</text><text x="190" y="42">largest pools</text>'
};
const axisPic = id => `<svg class="axis" viewBox="0 0 240 48" aria-hidden="true"><path class="ln thin" d="M8 16h224M120 8v16"/>${AXES[id]}${id === 'A' ? '<text x="50" y="42">close</text><text x="190" y="42">distant</text>' : ''}</svg>`;

// ---------- Header scene: which newcomer does better? ----------
const POOL = [10, 30, 50, 70, 90];          // quantiles shown in study C, Fig. 3B
const EDGE = [1, .85, .65, .35, -.9];       // drawn strength; the sign follows the figure
const sceneState = { who: 'darwin', pool: 0 };

function renderScene() {
  const row = (id, y, label) => `<g id="${id}" class="actor" style="transform:translate(262px,${y}px)"><g class="body"></g></g>
    <text x="322" y="${y - 2}" class="b">${label}</text><text x="322" y="${y + 18}" id="${id}Tag" class="tag2"></text>`;
  $('scene').innerHTML = `<path class="ln" d="M8 118H48V182H206M48 118V72H98V44H142V22H206M142 44V62H206M98 72V116H206"/>
    <g class="res" transform="translate(262 22) scale(.8)">${fish()}</g><g class="res" transform="translate(262 62) scale(.8)">${fish()}</g>
    <text x="322" y="47" class="b">residents</text>${row('close', 118, 'close newcomer')}${row('distant', 182, 'distant newcomer')}`;
  $('who').innerHTML = [['darwin', 'Darwin'], ['rival', 'Rival'], ['A', 'A'], ['B', 'B'], ['C', 'C']]
    .map(([k, n]) => `<button type="button" data-who="${k}">${n.length > 1 ? n : `<span class="wide">Study </span>${n}`}</button>`).join('');
  $('who').addEventListener('click', e => {
    const b = e.target.closest('[data-who]');
    if (b) { sceneState.who = b.dataset.who; drawScene(); }
  });
  $('pool').addEventListener('input', e => { sceneState.pool = Number(e.target.value); drawScene(); });
  drawScene();
}

function drawScene() {
  const { who, pool } = sceneState;
  const s = study(who);
  const edge = who === 'darwin' ? -1 : who === 'C' ? EDGE[pool] : 1;    // > 0: the close relative does better
  const set = (id, e, shape) => {
    const el = $(id);
    el.firstElementChild.innerHTML = fish(shape);
    el.firstElementChild.style.transform = `scale(${1 + .32 * e})`;
    el.classList.toggle('win', e > 0);
    $(id + 'Tag').textContent = e > 0 ? (who === 'A' ? 'occurs more often' : 'does better') : '';
  };
  set('close', edge, who === 'B' ? 'deep' : 'slim');
  set('distant', -edge, 'slim');
  document.querySelectorAll('#who button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.who === who)));
  $('poolRow').hidden = who !== 'C';
  $('poolOut').textContent = `${POOL[pool]}% quantile`;
  $('sceneText').textContent = s ? s.E.short : who === 'darwin' ? 'Distant relatives meet less competition' : 'Close relatives already fit the local environment';
}
