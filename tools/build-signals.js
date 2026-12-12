#!/usr/bin/env node
/**
 * Referee signals page builder
 * ============================
 * Writes the signal rows of referee-signals.html from data/referee-signals.json, between
 * <!-- build-signals START --> and <!-- build-signals END -->. Never edit between the markers.
 * The pictures are assets/referee-signals/<id>.webp (still) and <id>.mp4 (clip).
 *
 *   node tools/build-signals.js           write the page if it differs
 *   node tools/build-signals.js --check   change nothing; exit 1 if the page or a picture is out of step
 *
 * tools/check-rules.js calls check().
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = 'data/referee-signals.json';
const PAGE = 'referee-signals.html';
const MEDIA = 'assets/referee-signals/';
const START = '<!-- build-signals START -->';
const END = '<!-- build-signals END -->';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&rsquo;');

const WHO = {
  'yes yes': '1st and 2nd referee',
  'yes no': '1st referee',
  'yes special': '1st referee, in special cases the 2nd',
  'special yes': '2nd referee, in special cases the 1st',
  'special special': 'Either referee, in special cases'
};

function row(s) {
  const who = WHO[s.first + ' ' + s.second];
  if (!who) throw new Error(DATA + ': signal ' + s.no + ': no wording for first=' + s.first + ', second=' + s.second);
  const link = s.link ? ' &middot; <a href="' + esc(s.link.href) + '">' + esc(s.link.text) + '</a>' : '';
  return `        <article class="signal" id="signal-${s.no}">
          <button class="signal-pic" type="button" aria-label="Play the signal: ${esc(s.name)}" data-clip="${MEDIA}${s.id}.mp4">
            <img src="${MEDIA}${s.id}.webp" alt="Volleyball referee signal for ${esc(s.name.charAt(0).toLowerCase() + s.name.slice(1))}" width="480" height="440" loading="lazy" decoding="async">
            <span class="signal-play" aria-hidden="true"><svg viewBox="0 0 10 12" width="9" height="11"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg></span>
          </button>
          <div class="signal-text">
            <h3><span class="signal-no">${s.no}</span>${esc(s.name)}</h3>
            <p class="signal-meta">${who} &middot; Rule&nbsp;${esc(s.rule)}${link}</p>
            <p>${esc(s.when)}</p>
            <p><strong>Signal:</strong> ${esc(s.how)}</p>
          </div>
        </article>`;
}

function inner(data) {
  const nav = `    <nav class="signal-jump" aria-label="Signal groups">
${data.groups.map(g => `      <a href="#${g.id}">${esc(g.title)}</a>`).join('\n')}
      <a href="#referee-duties">1st and 2nd referee</a>
    </nav>`;
  const groups = data.groups.map(g => `    <section class="article-section signal-group" id="${g.id}">
      <h2>${esc(g.title)}</h2>
${g.signals.map(row).join('\n')}
    </section>`);
  return [nav].concat(groups).join('\n\n');
}

function build(root) {
  const data = JSON.parse(fs.readFileSync(path.join(root, DATA), 'utf8'));
  const html = fs.readFileSync(path.join(root, PAGE), 'utf8').replace(/\r\n/g, '\n');
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error(PAGE + ': markers not found');
  return html.slice(0, a + START.length) + '\n' + inner(data) + '\n    ' + html.slice(b);
}

// Names everything out of step: the page, a missing picture, a picture no signal uses, a repeated id.
function check(root) {
  root = root || ROOT;
  const out = [];
  const ids = [];
  JSON.parse(fs.readFileSync(path.join(root, DATA), 'utf8')).groups.forEach(g => g.signals.forEach(s => ids.push(s.id)));
  if (new Set(ids).size !== ids.length) out.push(DATA + ': repeated id');
  const want = new Set([].concat(...ids.map(i => [i + '.webp', i + '.mp4'])));
  const have = new Set(fs.readdirSync(path.join(root, MEDIA)));
  want.forEach(f => { if (!have.has(f)) out.push('missing ' + MEDIA + f); });
  have.forEach(f => { if (!want.has(f)) out.push('unused ' + MEDIA + f); });
  if (fs.readFileSync(path.join(root, PAGE), 'utf8').replace(/\r\n/g, '\n') !== build(root)) out.push(PAGE);
  return out;
}

function write(root) {
  root = root || ROOT;
  const file = path.join(root, PAGE);
  const old = fs.readFileSync(file, 'utf8');
  let html = build(root);
  if (old.includes('\r\n')) html = html.replace(/\n/g, '\r\n');   // keep the page's own line endings
  if (html === old) return false;
  fs.writeFileSync(file, html);
  return true;
}

module.exports = { build, check, write };

if (require.main === module) {
  try {
    if (!process.argv.includes('--check')) console.log(write() ? 'Wrote ' + PAGE : 'Nothing to change.');
    const stale = check();
    if (stale.length) { console.log('Out of step: ' + stale.join(', ')); process.exit(1); }
    console.log('Referee signals page matches its data.');
  } catch (e) {
    console.error('build-signals: ' + e.message);
    process.exit(1);
  }
}
