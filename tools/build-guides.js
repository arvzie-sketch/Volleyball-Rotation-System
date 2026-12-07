#!/usr/bin/env node
/**
 * Guide-page builder
 * ==================
 * Writes the serve-receive part of the guide pages from rotations/*.json, so the pages carry the
 * answer as text and pictures (AI search and Google read the HTML; they do not run the viewer).
 *
 *   assets/diagrams/<system>-rotation-<key>-serve-receive.svg   one diagram per rotation (the cheat-sheet card look)
 *   <page>.html between <!-- build-guides:<system> START --> and <!-- build-guides:<system> END -->:
 *     who passes (one sentence), the key, one fold (<details>) per rotation (a one-line heading, diagram,
 *     table; the first open), and a few lines of script that open a linked or printed fold
 *   serve-receive.html between <!-- build-guides:summary START/END -->: one row and one diagram per
 *     system (only once SUMMARY.systems lists them)
 *
 * Usage:
 *   node tools/build-guides.js           write every file that differs
 *   node tools/build-guides.js --check   change nothing; exit 1 and name each file that differs
 *
 * tools/check-rules.js calls check(), so a rotation change that is not rebuilt fails the self-test.
 * The word rules are in the design (local): docs/plans/2026-12-07-ai-search-design.md, "The table words".
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const Rules = require('../js/rotation-rules.js');
const Routing = require('../js/arrow-routing.js');

const PLAY_ORDER = ['1', '6', '5', '4', '3', '2'];
const ZONE_NAME = { 1: 'back right', 2: 'front right', 3: 'front center', 4: 'front left', 5: 'back left', 6: 'back center' };
const IN_FRONT = { 1: 2, 6: 3, 5: 4 };   // the front-row zone a back-row zone must stay behind (FIVB 7.4.1.1)
const ROLE_NAME = { setter: 'setter', opposite: 'opposite', outside: 'outside hitter', middle: 'middle', libero: 'libero' };
const LANES = { '200,600': 'left', '450,700': 'middle', '700,600': 'right' };
const SET_SPOT = [600, 100];

// Row text for the two-setter systems (Phase 2): the setter who sets, by name. The rotation number is
// S1's zone (the page's intro says so), which is not always the zone of the setter who sets.
function twoSetterHeading(rot) {
  return rot.setter.label + ' sets from zone ' + rot.setter.zone + ' · ' + ZONE_NAME[rot.setter.zone];
}

// One entry per guide page.
//   heading(rot)          the fold's row after "Rotation <key>"; the generator adds
//                         " · <n> front-row hitters". rot.key; rot.setter = { label, zone } of the setter who sets
//   passers               'same': the same three pass in every rotation (checked)
//                         'back-row': the three back-row players pass in every rotation (checked)
//   passersSentence(names) first line of the generated block; names = "H1, H2 and the libero" for 'same'
//   key                   the legend line under it
const PAGES = [
  {
    system: '5-1',
    data: 'rotations/5-1.json',
    page: '5-1-rotation.html',
    heading: rot => 'Setter in zone ' + rot.key + ' · ' + ZONE_NAME[rot.key],
    passers: 'same',
    passersSentence: names => 'In the six rotations below, ' + names + ' always pass; the setter, the opposite and the front-row middle stay out of the passing lanes.',
    key: 'S = setter, O = opposite, H = outside hitter, M = middle, L = libero. Dashed circle: base spot. Arrow: the move to the serve-receive spot. Gold: the setter.'
  },
  {
    system: '6-2',
    data: 'rotations/6-2.json',
    page: '6-2-rotation.html',
    heading: twoSetterHeading,
    passers: 'same',
    passersSentence: names => 'In the six rotations below, ' + names + ' always pass; both setters and the front-row middle stay out of the passing lanes.',
    key: 'S1, S2 = setters, H = outside hitter, M = middle, L = libero. Dashed circle: base spot. Arrow: the move to the serve-receive spot. Gold: the setter who sets.'
  },
  {
    system: '4-2',
    data: 'rotations/4-2.json',
    page: '4-2-rotation.html',
    heading: twoSetterHeading,
    passers: 'back-row',
    passersSentence: () => 'In the six rotations below, the three back-row players pass, the back-row setter included, and the front row stays at the net.',
    key: 'S1, S2 = setters, H = outside hitter, M = middle. Dashed circle: base spot. Arrow: the move to the serve-receive spot. Gold: the setter who sets.'
  }
];

// The summary on /serve-receive (marker "summary"). In table order.
const SUMMARY = { page: 'serve-receive.html', systems: ['5-1', '4-2', '6-2'] };

// ---- small helpers -------------------------------------------------------------------------

// Text nodes need & < > escaped; attribute values (always double-quoted here) also need ".
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const escAttr = s => esc(s).replace(/"/g, '&quot;');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const same = (a, b) => Array.isArray(a) && Array.isArray(b) && a[0] === b[0] && a[1] === b[1];
const shortHash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const passerName = label => label === 'L' ? 'the libero' : label;
const pageUrl = cfg => '/' + cfg.page.replace(/\.html$/, '');
const svgFile = (system, key) => system + '-rotation-' + key + '-serve-receive.svg';
function listOf(items) { return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]; }

// behind: for a back-row player, the label of the front-row player it must stay behind.
function where(p, behind) {
  const x = p[0], y = p[1];
  // A back-row player near the net is tucked behind its front-row partner; say so, or the two read alike.
  if (behind && y <= 200) return 'Near the net, behind ' + behind;
  // Thirds of the court (the zone columns): left < 300, center < 600, right. The setting spot [600,100] reads "right".
  const side = x <= 100 ? 'far left' : x < 300 ? 'left' : x < 600 ? 'center' : x < 800 ? 'right' : 'far right';
  const depth = y <= 200 ? 'near the net' : y < 500 ? 'front court' : y < 780 ? 'back court' : 'deep';
  return cap(depth) + ', ' + side;
}

function then(attack, sets, role) {
  if (sets) return 'Sets';
  const x = attack[0], y = attack[1];
  if (y <= 150) return x <= 250 ? 'Attacks left' : x < 650 ? 'Attacks middle' : 'Attacks right';
  // A back-row setter who is not setting (the 4-2's back-row setter) defends; it does not attack (4-2 analysis).
  if (y <= 350 && role !== 'setter') return x >= 700 ? 'Back-row attack, right' : 'Back-row attack, pipe';
  return 'Covers';
}

function altText(cfg, rot) {
  return 'Serve-receive diagram, ' + cfg.system + ' rotation ' + rot.key +
    ': dashed circles are base spots, arrows show each move, the setter ' + rot.setter.label + ' in gold.';
}

// ---- one rotation: who stands where -------------------------------------------------------

function rotation(cfg, data, lineup, key) {
  ['receivingBase', 'receivingPass', 'receivingSet', 'receivingAttack'].forEach(ph => {
    if (!data.positions[ph] || !data.positions[ph][key]) throw new Error(cfg.data + ': ' + ph + ' key ' + key + ' is missing');
  });
  const base = data.positions.receivingBase[key];
  const pass = data.positions.receivingPass[key];
  const set = data.positions.receivingSet[key];
  const attack = data.positions.receivingAttack[key];
  const player = id => data.players.find(p => p.id === id);
  const libero = data.players.find(p => p.isLibero);   // none in 4-2.json
  const liberoId = libero ? libero.id : null;
  const zones = Rules.zoneMap(lineup, key);
  const replaced = Rules.replacedByLibero(data.players, lineup, pass);

  const rows = [];
  const passers = {};
  [1, 2, 3, 4, 5, 6].forEach(z => {
    const lineupId = zones[z];
    const standIn = replaced && replaced === lineupId ? liberoId : lineupId;   // who is on court for this zone
    const p = player(standIn);
    const at = pass[standIn];
    if (!Rules.onCourt(at)) throw new Error(cfg.data + ' key ' + key + ': nobody on court for zone ' + z);
    if (!Array.isArray(attack[standIn])) throw new Error(cfg.data + ' key ' + key + ': ' + p.label + ' missing in receivingAttack');
    const lane = LANES[at.join(',')];
    if (lane) {
      if (passers[lane]) throw new Error(cfg.data + ' key ' + key + ': two players on the ' + lane + ' lane spot');
      passers[lane] = p.label;
    }
    const sets = same(set[standIn], SET_SPOT);
    const isLibero = standIn === liberoId;
    rows.push({
      id: standIn,
      label: p.label,
      role: isLibero ? 'libero, for ' + player(lineupId).label : ROLE_NAME[p.role] || p.role,
      keepRole: isLibero,   // "for M1" stays visible on phones
      zone: z,
      receive: lane ? 'Passes ' + lane : where(at, IN_FRONT[z] && player(zones[IN_FRONT[z]]).label),
      then: then(attack[standIn], sets, p.role),
      sets
    });
  });
  if (Object.keys(passers).length !== 3) {
    throw new Error(cfg.data + ' key ' + key + ': expected three players on the lane spots [200,600] [450,700] [700,600], found ' + Object.keys(passers).length);
  }
  const setters = rows.filter(r => r.sets);
  if (setters.length !== 1) throw new Error(cfg.data + ' key ' + key + ': expected one player at the setting spot [600,100] in receivingSet, found ' + setters.length);

  const rot = { key, rows, passers, setterId: setters[0].id, setter: { label: setters[0].label, zone: setters[0].zone }, liberoId, base, pass };
  if (cfg.passers === 'back-row') {
    const back = rows.filter(r => Rules.BACK_ZONES.includes(r.zone)).map(r => r.label).sort().join(',');
    if (back !== Object.values(passers).sort().join(',')) throw new Error(cfg.data + ' key ' + key + ': the passers are not the back row; rewrite passersSentence');
  }
  rot.summary = cap(passerName(passers.left)) + ', ' + passerName(passers.middle) + ' and ' + passerName(passers.right) + ' pass.';
  rot.hitters = rows.filter(x => Rules.FRONT_ZONES.includes(x.zone) && x.then.indexOf('Attacks') === 0).length;
  return rot;
}

// ---- the diagram (the cheat-sheet card, drawn from the data) -----------------------------

// MOVE_MIN, ARROW_MIN and HEAD_LEN match the viewer (js/app.js); TOKEN_R and HEAD_HALF the cheat sheet.
const TOKEN_R = 56, MOVE_MIN = 0.5, ARROW_MIN = 1.7, HEAD_LEN = 0.5, HEAD_HALF = 0.25;
const GOLD = '#B07D1E', INK = '#2d3137';

function token(kind, label, cx, cy) {
  const r = TOKEN_R;
  let fs = label.length > 1 ? r * 0.86 : r * 0.95;
  let st;
  if (kind === 's') st = { fill: '#ffc93c', stroke: '#101316', sw: r * 0.11, fg: '#101316' };
  else if (kind === 'l') st = { fill: '#ffffff', stroke: '#101316', sw: r * 0.11, fg: '#101316' };
  else if (kind === 'ghost') { fs *= 0.9; st = { fill: '#ffffff', fo: 0.7, stroke: '#5f5850', sw: r * 0.075, dash: true, fg: '#7a7168' }; }
  else if (kind === 'ghostS') { fs *= 0.9; st = { fill: '#fff4d6', fo: 0.85, stroke: GOLD, sw: r * 0.075, dash: true, fg: '#8a6512' }; }
  else st = { fill: '#101316', stroke: '#ffffff', sw: r * 0.12, fg: '#ffffff' };
  const n = v => Math.round(v * 10) / 10;
  return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + st.fill + '"' +
    (st.fo ? ' fill-opacity="' + st.fo + '"' : '') +
    ' stroke="' + st.stroke + '" stroke-width="' + n(st.sw) + '"' +
    (st.dash ? ' stroke-dasharray="' + n(r * 0.26) + ' ' + n(r * 0.18) + '"' : '') + '/>' +
    '<text x="' + cx + '" y="' + n(cy + fs * 0.35) + '" text-anchor="middle" font-size="' + n(fs) + '" fill="' + st.fg + '">' + esc(label) + '</text>';
}

function diagram(cfg, data, rot) {
  const m = xy => [xy[0] / 100, xy[1] / 100];                       // court units (cm) -> metres
  const u = w => [Math.round(w[0] * 100), Math.round(w[1] * 100)];  // metres -> whole cm
  const pt = w => u(w).join(' ');
  const label = id => data.players.find(p => p.id === id).label;
  // data.players order is fixed in the file, so the routing input (and its result) is repeatable.
  const onCourt = data.players.map(p => p.id).filter(id => Rules.onCourt(rot.pass[id]));
  const kind = id => id === rot.setterId ? 's' : id === rot.liberoId ? 'l' : 'p';

  const ghosts = [], specs = [], fixed = [];
  onCourt.forEach(id => {
    const from = rot.base[id];
    if (!Rules.onCourt(from)) return;   // e.g. a player who is on the bench in the base phase
    const wa = m(from), wb = m(rot.pass[id]);
    const d = Math.hypot(wa[0] - wb[0], wa[1] - wb[1]);
    if (d < MOVE_MIN) { fixed.push(wb); return; }
    ghosts.push(token(id === rot.setterId ? 'ghostS' : 'ghost', label(id), from[0], from[1]));
    if (d < ARROW_MIN) { fixed.push(wa, wb); return; }
    specs.push({ id, a: wa, b: wb });
  });
  Routing.route(specs, fixed);   // seeded, so the same input gives the same arrows
  const arrows = specs.map(sp => {
    const cv = Routing.curve(sp.a, sp.b, sp.bend);
    const body = Routing.head(cv, 0.9);
    const tip = cv.e, t = Routing.tangentAt(cv, 1);
    const bx = tip[0] - t[0] * HEAD_LEN, bz = tip[1] - t[1] * HEAD_LEN;
    const headPts = [tip, [bx - t[1] * HEAD_HALF, bz + t[0] * HEAD_HALF], [bx + t[1] * HEAD_HALF, bz - t[0] * HEAD_HALF]];
    const col = sp.id === rot.setterId ? GOLD : INK;
    return '<path d="M' + pt(body.s) + ' Q' + pt(body.c) + ' ' + pt(body.e) + '" fill="none" stroke="' + col + '" stroke-width="13" stroke-linecap="round"/>' +
      '<polygon points="' + headPts.map(w => u(w).join(',')).join(' ') + '" fill="' + col + '"/>';
  });
  const tokens = onCourt.map(id => token(kind(id), label(id), rot.pass[id][0], rot.pass[id][1]));

  // The view box leaves room for a token (radius 56) standing on any line of the court.
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -110 1028 1074" font-family="system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif" font-weight="700">\n' +
    '<title>' + esc(cfg.system + ' rotation ' + rot.key + ' serve receive. ' + rot.summary) + '</title>\n' +
    '<rect x="-64" y="-110" width="1028" height="1074" fill="#ffffff"/>\n' +
    '<rect x="0" y="0" width="900" height="900" fill="#F4EEE6" stroke="' + INK + '" stroke-width="9"/>\n' +
    '<rect x="-21" y="-78" width="942" height="57" rx="7" fill="' + INK + '"/>\n' +
    '<text x="450" y="-39" text-anchor="middle" font-size="33" fill="#ffffff" letter-spacing="9">NET</text>\n' +
    '<line x1="0" y1="300" x2="900" y2="300" stroke="' + INK + '" stroke-opacity=".45" stroke-width="6"/>\n' +
    ghosts.join('\n') + (ghosts.length ? '\n' : '') +
    arrows.join('\n') + (arrows.length ? '\n' : '') +
    tokens.join('\n') + '\n</svg>\n';
}

// ---- the HTML -------------------------------------------------------------------------------

const I = '      ';   // the pages' indentation inside <section>

function img(cfg, rot, svgName, svg) {
  return '<img class="rotation-diagram" src="/assets/diagrams/' + svgName + '?v=' + shortHash(svg) +
    '" width="280" height="293" decoding="async" alt="' + escAttr(altText(cfg, rot)) + '">';
}

// One rotation as a fold (<details>): the heading row is what you tap; the diagram and
// table open under it. The first rotation starts open. Closed content is still in the HTML, so
// search tools read all six.
function block(cfg, rot, svgName, svg, open) {
  const rows = rot.rows.map(r =>
    I + '      <tr><td><strong>' + esc(r.label) + '</strong> <span class="pos-role' + (r.keepRole ? ' pos-role-keep' : '') + '">' + esc(r.role) + '</span></td>' +
    '<td class="pos-zone">' + r.zone + '</td><td>' + esc(r.receive) + '</td><td>' + esc(r.then) + '</td></tr>').join('\n');
  return [
    I + '<details class="rotation-block" id="rotation-' + rot.key + '"' + (open ? ' open' : '') + '>',
    I + '  <summary>',
    I + '    <h3>Rotation ' + rot.key + ' <span class="rotation-sub">' + esc(cfg.heading(rot) + ' · ' + rot.hitters + ' front-row hitters') + '</span></h3>',
    I + '  </summary>',
    I + '  <div class="rotation-body">',
    I + '    ' + img(cfg, rot, svgName, svg),
    I + '    <table class="pos-table">',
    I + '      <thead><tr><th>Player</th><th>Zone</th><th>Serve receive</th><th>Then</th></tr></thead>',
    I + '      <tbody>',
    rows,
    I + '      </tbody>',
    I + '    </table>',
    I + '  </div>',
    I + '  <p class="rotation-link"><a class="cta-inline" href="/?system=' + encodeURIComponent(cfg.system) + '&amp;zone=' + rot.key + '&amp;mode=receiving&amp;phase=pass">Open rotation ' + rot.key + ' in the viewer &rarr;</a></p>',
    I + '</details>'
  ].join('\n');
}

// After the folds: open the rotation a link points to (#rotation-4), and all of them for printing
// (a closed <details> does not print). Plain ES5, no dependencies.
function foldScript() {
  return [
    I + '<script>',
    I + '  (function () {',
    I + '    function openTarget() {',
    I + '      var el = location.hash && document.getElementById(location.hash.slice(1));',
    I + '      if (el && el.tagName === \'DETAILS\' && !el.open) { el.open = true; el.scrollIntoView(); }',
    I + '    }',
    I + '    openTarget();',
    I + '    window.addEventListener(\'hashchange\', openTarget);',
    // A second click on the same link does not change the hash, so no hashchange: open on the click.
    I + '    document.addEventListener(\'click\', function (e) {',
    I + '      for (var a = e.target; a && a.tagName !== \'A\'; a = a.parentNode) {}',
    I + '      var href = a && a.getAttribute(\'href\');',
    I + '      var el = href && href.charAt(0) === \'#\' && document.getElementById(href.slice(1));',
    I + '      if (el && el.tagName === \'DETAILS\') el.open = true;',
    I + '    });',
    I + '    window.addEventListener(\'beforeprint\', function () {',
    I + '      var all = document.querySelectorAll(\'details.rotation-block\');',
    I + '      for (var i = 0; i < all.length; i++) all[i].open = true;',
    I + '    });',
    I + '  })();',
    I + '</script>'
  ].join('\n');
}

// The /serve-receive summary: one table row and one diagram (rotation 1) per system.
function summaryBlock(list) {
  const front = r => r.hitters;
  const rows = list.map(s => {
    const who = s.cfg.passers === 'same' ? cap(s.names) + ', in all six rotations' : 'The three back-row players, the setter included';
    const groups = {};
    s.rots.forEach(r => { (groups[front(r)] = groups[front(r)] || []).push(r.key); });
    const counts = Object.keys(groups).sort((a, b) => b - a);
    const attackers = counts.length === 1
      ? counts[0] + ' in every rotation'
      : counts.map(n => n + ' in rotations ' + groups[n].join(', ')).join('; ');
    return I + '    <tr><td><a href="' + pageUrl(s.cfg) + '">' + esc(s.cfg.system) + '</a></td><td>' + esc(who) + '</td><td>' + esc(attackers) + '</td></tr>';
  });
  const figures = list.map(s => [
    I + '  <figure class="summary-diagram">',
    I + '    ' + img(s.cfg, s.rots[0], svgFile(s.cfg.system, '1'), s.firstSvg),
    I + '    <figcaption><a href="' + pageUrl(s.cfg) + '#rotation-1">' + esc(s.cfg.system) + ', rotation 1: all six rotations &rarr;</a></figcaption>',
    I + '  </figure>'
  ].join('\n'));
  return [
    I + '<table class="pos-table">',
    I + '  <thead><tr><th>System</th><th>Who passes</th><th>Front-row attackers</th></tr></thead>',
    I + '  <tbody>',
    rows.join('\n'),
    I + '  </tbody>',
    I + '</table>',
    I + '<div class="summary-diagrams">',
    figures.join('\n'),
    I + '</div>'
  ].join('\n');
}

function replaceBetween(html, name, inner, pageFile) {
  const start = '<!-- build-guides:' + name + ' START -->';
  const end = '<!-- build-guides:' + name + ' END -->';
  const a = html.indexOf(start), b = html.indexOf(end);
  if (a < 0 || b < 0 || b < a) throw new Error(pageFile + ': markers for "' + name + '" not found, or END before START');
  if (html.indexOf(start, a + 1) >= 0 || html.indexOf(end, b + 1) >= 0) throw new Error(pageFile + ': markers for "' + name + '" appear twice');
  const lineStart = html.lastIndexOf('\n', b) + 1;   // keep the END marker's own indentation
  return html.slice(0, a + start.length) + '\n' + inner + '\n' + html.slice(lineStart);
}

// ---- build / check / write --------------------------------------------------------------------

// Returns { relativePath: content } for every generated file, all with LF line endings.
function build(root) {
  root = root || ROOT;
  const out = {};
  const systems = {};
  PAGES.forEach(cfg => {
    const data = JSON.parse(fs.readFileSync(path.join(root, cfg.data), 'utf8'));
    const lineup = Rules.readLineup(data.players, data.positions);
    if (!lineup) throw new Error(cfg.data + ': cannot read the lineup');
    const rots = PLAY_ORDER.map(key => rotation(cfg, data, lineup, key));

    // Who passes. 'same': the same three in every rotation, or the sentence is not true.
    // 'back-row': already checked per rotation in rotation().
    let names = '';
    if (cfg.passers === 'same') {
      const sets = rots.map(r => Object.values(r.passers).sort().join(','));
      if (sets.some(s => s !== sets[0])) throw new Error(cfg.data + ': the passers differ between rotations; rewrite passersSentence');
      names = listOf(sets[0].split(',').map(passerName));
    }

    const parts = [
      I + '<p>' + esc(cfg.passersSentence(names)) + '</p>',
      I + '<p class="pos-key">' + esc(cfg.key) + '</p>'
    ];
    rots.forEach((rot, i) => {
      const svgName = svgFile(cfg.system, rot.key);
      const svg = diagram(cfg, data, rot);
      out['assets/diagrams/' + svgName] = svg;
      parts.push(block(cfg, rot, svgName, svg, i === 0));
    });
    parts.push(foldScript());

    const html = fs.readFileSync(path.join(root, cfg.page), 'utf8').replace(/\r\n/g, '\n');
    out[cfg.page] = replaceBetween(html, cfg.system, parts.join('\n'), cfg.page);
    systems[cfg.system] = { cfg, rots, names, firstSvg: out['assets/diagrams/' + svgFile(cfg.system, '1')] };
  });

  if (SUMMARY.systems.length) {
    const html = (out[SUMMARY.page] || fs.readFileSync(path.join(root, SUMMARY.page), 'utf8')).replace(/\r\n/g, '\n');
    out[SUMMARY.page] = replaceBetween(html, 'summary', summaryBlock(SUMMARY.systems.map(s => {
      if (!systems[s]) throw new Error(SUMMARY.page + ': system ' + s + ' is not in PAGES');
      return systems[s];
    })), SUMMARY.page);
  }
  return out;
}

// Compares without carriage returns: git (core.autocrlf) may check files out with CRLF.
function read(root, rel) {
  try { return fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n'); } catch (e) { return null; }
}

function check(root) {
  root = root || ROOT;
  const files = build(root);
  return Object.keys(files).filter(rel => read(root, rel) !== files[rel]);
}

function write(root) {
  root = root || ROOT;
  const files = build(root);
  const written = [];
  Object.keys(files).forEach(rel => {
    if (read(root, rel) === files[rel]) return;
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    let content = files[rel];
    // Keep a page's own line endings, so git shows only the real change. SVGs are always LF.
    if (rel.endsWith('.html') && fs.readFileSync(abs, 'utf8').includes('\r\n')) content = content.replace(/\n/g, '\r\n');
    fs.writeFileSync(abs, content);
    written.push(rel);
  });
  return written;
}

module.exports = { build, check, write, PAGES, SUMMARY, ZONE_NAME, twoSetterHeading };

if (require.main === module) {
  try {
    if (process.argv.includes('--check')) {
      const stale = check();
      if (stale.length) {
        console.log('Out of date (run node tools/build-guides.js): ' + stale.join(', '));
        process.exit(1);
      }
      console.log('Guide pages match the rotation files.');
    } else {
      const written = write();
      console.log(written.length ? 'Wrote: ' + written.join(', ') : 'Nothing to change.');
    }
  } catch (e) {
    console.error('build-guides: ' + e.message);
    process.exit(1);
  }
}
