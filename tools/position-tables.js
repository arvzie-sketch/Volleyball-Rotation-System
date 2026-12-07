#!/usr/bin/env node
/**
 * Position tables
 * ===============
 * Prints a rotation file as markdown tables grouped by role (front-row OH,
 * back-row middle, ...) instead of by player id, so positional patterns are
 * easy to read. The tables in tools/*-analysis.md are this script's output.
 *
 * Usage: node tools/position-tables.js rotations/5-1.json
 *
 * Rows follow play order (key 1 -> 6 -> 5 -> 4 -> 3 -> 2). The key is the zone
 * of the first setter (S or S1). Each cell reads "<player> Z<zone> [x,y]",
 * where the zone is the player's rotational zone in that key.
 */

const fs = require('fs');

const ZONE_SPOT = { 1: [700, 600], 2: [700, 100], 3: [450, 100], 4: [200, 100], 5: [200, 600], 6: [450, 700] };
const PLAY_ORDER = ['1', '6', '5', '4', '3', '2'];
const MOVING_PHASES = ['servingServe', 'servingSwitch', 'receivingPass', 'receivingSet', 'receivingAttack', 'receivingSwitch'];
const FRONT = [2, 3, 4];

const file = process.argv[2];
if (!file) {
  console.error('Usage: node tools/position-tables.js <rotation-file.json>');
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const pos = data.positions;
const players = data.players;
const libero = players.find(p => p.isLibero);
const label = id => players.find(p => p.id === id).label;
const role = id => players.find(p => p.id === id).role;
const onCourt = xy => Array.isArray(xy) && xy[0] >= 0;
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

// Lineup = player ids in Z1..Z6 for key 1, read from servingBase.
function readLineup() {
  const base = pos.servingBase['1'];
  const fielders = players.filter(p => !p.isLibero).map(p => p.id);
  const benched = fielders.filter(id => !onCourt(base[id]));
  return [1, 2, 3, 4, 5, 6].map(z => {
    const here = fielders.find(id => same(base[id], ZONE_SPOT[z]));
    if (here) return here;
    if (benched.length === 1) return benched[0];
    throw new Error('Cannot read the lineup: nobody at zone ' + z + ' in servingBase key 1');
  });
}
const lineup = readLineup();

// Player id in zone z for a given key.
function playerAt(key, z) {
  const n = (7 - Number(key)) % 6;
  return lineup[(z - 1 + n) % 6];
}
function zoneOf(key, id) {
  return [1, 2, 3, 4, 5, 6].find(z => playerAt(key, z) === id);
}

// Who the libero stands in for in this phase/key (null when the libero is off).
function replacedBy(phase, key) {
  if (!libero || !onCourt(pos[phase][key][libero.id])) return null;
  const out = lineup.find(id => !onCourt(pos[phase][key][id]));
  return out || null;
}

function cell(phase, key, id) {
  const row = pos[phase][key];
  const z = zoneOf(key, id);
  if (onCourt(row[id])) {
    if (row[id][1] > 900) return label(id) + ' Z' + z + ' serves';
    return label(id) + ' Z' + z + ' [' + row[id].join(',') + ']';
  }
  if (replacedBy(phase, key) === id) {
    return libero.label + ' (for ' + label(id) + ') Z' + z + ' [' + row[libero.id].join(',') + ']';
  }
  return label(id) + ' off';
}

// Role columns. One setter: Setter + Opposite. Two setters: front-row + back-row setter.
const setters = lineup.filter(id => role(id) === 'setter');
const pick = (key, r, front) => lineup.find(id => role(id) === r && FRONT.includes(zoneOf(key, id)) === front);
const columns = [];
if (setters.length === 1) {
  columns.push(['Setter', key => setters[0]]);
  columns.push(['Opposite', key => lineup.find(id => role(id) === 'opposite')]);
} else {
  columns.push(['Front-row setter', key => pick(key, 'setter', true)]);
  columns.push(['Back-row setter', key => pick(key, 'setter', false)]);
}
columns.push(['Front-row OH', key => pick(key, 'outside', true)]);
columns.push(['Back-row OH', key => pick(key, 'outside', false)]);
columns.push(['Front-row middle', key => pick(key, 'middle', true)]);
columns.push(['Back-row middle', key => pick(key, 'middle', false)]);

function table(header, rows) {
  const out = ['| ' + header.join(' | ') + ' |', '|' + header.map(() => '---').join('|') + '|'];
  rows.forEach(r => out.push('| ' + r.join(' | ') + ' |'));
  return out.join('\n');
}

console.log('# ' + data.name + ' (' + file.replace(/\\/g, '/') + ')\n');

// --- Lineup -----------------------------------------------------------------
console.log('## Lineup\n');
const lineupHeader = ['Key', 'Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6', 'Front row'];
if (libero) lineupHeader.push('Libero when serving', 'Libero when receiving');
console.log(table(lineupHeader, PLAY_ORDER.map(key => {
  const r = [key].concat([1, 2, 3, 4, 5, 6].map(z => label(playerAt(key, z))));
  r.push(FRONT.map(z => label(playerAt(key, z))).reverse().join(', '));
  if (libero) {
    ['servingBase', 'receivingBase'].forEach(phase => {
      const out = replacedBy(phase, key);
      r.push(out ? 'for ' + label(out) + ' (Z' + zoneOf(key, out) + ')' : 'off');
    });
  }
  return r;
})));
console.log('\nFront row is listed left to right (Z4, Z3, Z2). The Z1 player serves.\n');

// --- Checks -----------------------------------------------------------------
console.log('## Checks\n');
['servingBase', 'receivingBase'].forEach(phase => {
  const off = [];
  PLAY_ORDER.forEach(key => lineup.forEach(id => {
    const row = pos[phase][key];
    const z = zoneOf(key, id);
    const xy = onCourt(row[id]) ? row[id] : (replacedBy(phase, key) === id ? row[libero.id] : null);
    if (!same(xy, ZONE_SPOT[z])) off.push('key ' + key + ' ' + label(id) + ' ' + JSON.stringify(xy));
  }));
  console.log('- ' + phase + ': ' + (off.length ? 'NOT at zone spots: ' + off.join('; ') : 'everyone on their zone spot in all six keys.'));
});
const diffs = [];
PLAY_ORDER.forEach(key => players.forEach(p => {
  const a = pos.servingSwitch[key][p.id];
  const b = pos.receivingSwitch[key][p.id];
  if (!same(a, b)) diffs.push('key ' + key + ' ' + p.label + ' ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
}));
console.log('- servingSwitch vs receivingSwitch: ' + (diffs.length ? diffs.length + ' differences: ' + diffs.join('; ') : 'identical in all six keys.'));
console.log('');

// --- Role tables ------------------------------------------------------------
MOVING_PHASES.forEach(phase => {
  console.log('## ' + phase + '\n');
  console.log(table(['Key'].concat(columns.map(c => c[0])),
    PLAY_ORDER.map(key => [key].concat(columns.map(c => cell(phase, key, c[1](key)))))));
  console.log('');
});
