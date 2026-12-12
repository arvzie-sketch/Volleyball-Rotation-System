#!/usr/bin/env node
/**
 * Self-test for js/rotation-rules.js.
 *
 * Part 1: one small formation per rule, each with the result it must give.
 * Part 2: the rotation files in rotations/, which must be clean.
 *
 * Usage: node tools/check-rules.js      (exit 0 = everything passes)
 * Run it after any change to js/rotation-rules.js or to rotations/*.json.
 * The rules are written out in tools/positioning-reference.md, section 4.
 */

const fs = require('fs');
const path = require('path');
const Rules = require('../js/rotation-rules.js');

// A plain team: p1..p6 stand in Z1..Z6 in key 1, the libero is on the bench.
const PLAYERS = [1, 2, 3, 4, 5, 6]
  .map(n => ({ id: 'p' + n, label: 'P' + n, role: 'outside' }))
  .concat([{ id: 'l', label: 'L', role: 'libero', isLibero: true }]);
const LINEUP = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const BENCH = [-64, 700];

// Key 1 with everyone on their zone spot, then the listed changes.
function slot(changes) {
  const s = { l: BENCH };
  LINEUP.forEach((id, i) => { s[id] = Rules.ZONE_SPOT[i + 1]; });
  return Object.assign(s, changes || {});
}

// How a result is written in the expectations: "fault overlap 7.4.2.1 Z4:p4 Z5:p5".
function show(results) {
  return results.map(r => {
    let text = `${r.level} ${r.code} ${r.rule}`;
    if (r.a) text += ` Z${r.a.zone}:${r.a.id}`;
    if (r.b) text += ` Z${r.b.zone}:${r.b.id}`;
    return text;
  }).sort();
}

// [what it proves, phase, key, changes to the zone-spot formation, expected results]
const CASES = [
  // --- everyone on their zone spot ---
  ['zone spots are legal', 'receivingPass', 1, {}, []],
  ['zone spots are legal in receivingBase', 'receivingBase', 1, {}, []],

  // --- overlap, wrong side: one case per pair (FIVB 7.4.2.1, 7.4.2.2) ---
  ['Z5 nearer the net than Z4', 'receivingPass', 1, { p5: [200, 99] }, ['fault overlap 7.4.2.1 Z4:p4 Z5:p5']],
  ['Z6 nearer the net than Z3', 'receivingPass', 1, { p6: [450, 99] }, ['fault overlap 7.4.2.1 Z3:p3 Z6:p6']],
  ['Z1 nearer the net than Z2', 'receivingPass', 1, { p1: [700, 99] }, ['fault overlap 7.4.2.1 Z2:p2 Z1:p1']],
  ['Z4 right of Z3', 'receivingPass', 1, { p4: [451, 100] }, ['fault overlap 7.4.2.2 Z4:p4 Z3:p3']],
  ['Z3 right of Z2', 'receivingPass', 1, { p3: [701, 100] }, ['fault overlap 7.4.2.2 Z3:p3 Z2:p2']],
  ['Z5 right of Z6', 'receivingPass', 1, { p5: [451, 600] }, ['fault overlap 7.4.2.2 Z5:p5 Z6:p6']],
  ['Z6 right of Z1', 'receivingPass', 1, { p6: [701, 700] }, ['fault overlap 7.4.2.2 Z6:p6 Z1:p1']],
  ['the same fault is found in receivingBase', 'receivingBase', 1, { p5: [200, 99] }, ['fault overlap 7.4.2.1 Z4:p4 Z5:p5']],

  // --- the two side players of a row are a pair too ("the other players in that row", 7.4.3.2) ---
  ['Z4 right of Z3 and of Z2: both are reported', 'receivingPass', 1, { p4: [701, 100] },
    ['fault overlap 7.4.2.2 Z4:p4 Z2:p2', 'fault overlap 7.4.2.2 Z4:p4 Z3:p3']],
  ['Z5 right of Z6 and of Z1: both are reported', 'receivingPass', 1, { p5: [701, 600] },
    ['fault overlap 7.4.2.2 Z5:p5 Z1:p1', 'fault overlap 7.4.2.2 Z5:p5 Z6:p6']],
  ['Z4 right of Z2 with nobody in Z3', 'receivingPass', 1, { p3: BENCH, p4: [701, 100] }, ['fault overlap 7.4.2.2 Z4:p4 Z2:p2']],
  ['Z5 right of Z1 with nobody in Z6', 'receivingPass', 1, { p6: BENCH, p5: [701, 600] }, ['fault overlap 7.4.2.2 Z5:p5 Z1:p1']],

  // --- overlap, level and margin (FIVB 7.4.3.1, 7.4.3.2; the 30 cm margin is ours) ---
  ['level front to back is legal, reported as tight', 'receivingPass', 1, { p5: [200, 100] }, ['tight tight 7.4.3.1 Z4:p4 Z5:p5']],
  ['level side to side is legal, reported as tight', 'receivingPass', 1, { p4: [450, 100] }, ['tight tight 7.4.3.2 Z4:p4 Z3:p3']],
  ['29 cm on the correct side is tight', 'receivingPass', 1, { p5: [200, 129] }, ['tight tight 7.4.3.1 Z4:p4 Z5:p5']],
  ['30 cm on the correct side is clear', 'receivingPass', 1, { p5: [200, 130] }, []],
  ['29 cm side to side is tight', 'receivingPass', 1, { p4: [421, 100] }, ['tight tight 7.4.3.2 Z4:p4 Z3:p3']],

  // --- only the nine pairs are compared: never a diagonal ---
  ['Z4 may stand behind Z6: no diagonal rule', 'receivingPass', 1, { p6: [450, 300], p4: [300, 500] }, []],
  ['Z2 may stand left of Z6 and behind it', 'receivingPass', 1, { p6: [600, 300], p2: [550, 400], p1: [800, 600] }, []],

  // --- phases: the receiving team is judged at the service hit only ---
  ['no overlap rule after the service hit', 'receivingSet', 1, { p5: [200, 99] }, []],
  ['no overlap rule after the attack', 'receivingSwitch', 1, { p5: [200, 99] }, []],
  ['the serving team is free at the service hit', 'servingServe', 1, { p5: [200, 99], p1: [700, 940] }, []],
  ['the serving team is free in servingBase', 'servingBase', 1, { p5: [200, 99] }, []],

  // --- the libero takes the zone of the player replaced ---
  ['libero in for Z5 on the zone spot', 'receivingPass', 1, { p5: BENCH, l: [200, 600] }, []],
  ['libero in for Z5 is the one compared with Z4', 'receivingPass', 1, { p5: BENCH, l: [200, 99] }, ['fault overlap 7.4.2.1 Z4:p4 Z5:l']],
  ['libero in for Z6 is the one compared with Z1', 'receivingPass', 1, { p6: BENCH, l: [701, 700] }, ['fault overlap 7.4.2.2 Z6:l Z1:p1']],
  ['a benched player with no libero on: that zone is skipped', 'receivingPass', 1, { p5: BENCH }, []],
  ['two benched players: not certain who the libero replaced, so silent', 'receivingPass', 1, { p5: BENCH, p6: BENCH, l: [200, 99] }, []],
  ['one benched and one missing from the slot: still not certain, so silent', 'receivingPass', 1, { p3: BENCH, p5: undefined, l: [200, 600] }, []],
  ['one missing from the slot and the libero on: the libero takes that zone', 'receivingPass', 1, { p5: undefined, l: [200, 99] }, ['fault overlap 7.4.2.1 Z4:p4 Z5:l']],
  ['seven on court: the libero has no zone and is not judged', 'receivingPass', 1, { l: [950, 600] }, []],

  // --- inside the court at the service hit (FIVB 7.4; lines are in: 1.3.2, 1.3.3) ---
  ['on the end line is inside', 'receivingPass', 1, { p1: [700, 900] }, []],
  ['behind the end line', 'receivingPass', 1, { p1: [700, 901] }, ['fault outside-court 7.4 Z1:p1']],
  ['past the right sideline', 'receivingPass', 1, { p1: [901, 600] }, ['fault outside-court 7.4 Z1:p1']],
  ['on the right sideline is inside', 'receivingPass', 1, { p1: [900, 600] }, []],
  ['across the net', 'receivingBase', 1, { p3: [450, -1] }, ['fault outside-court 7.4 Z3:p3']],
  ['the server is exempt', 'servingServe', 1, { p1: [700, 940] }, []],
  ['the server is exempt in servingBase too', 'servingBase', 1, { p1: [700, 940] }, []],
  ['a serving-team player who is not the server', 'servingServe', 1, { p1: [700, 940], p6: [450, 940] }, ['fault outside-court 7.4 Z6:p6']],
  ['after the service hit the free zone is allowed (7.4.4)', 'receivingSet', 1, { p4: [0, 300], p1: [950, 600] }, []],

  // --- the libero (FIVB 19.3.1.1, 19.3.1.3) ---
  ['libero in for a front-row player', 'receivingPass', 1, { p3: BENCH, l: [450, 100] }, ['fault libero-front-row 19.3.1.1 Z3:l']],
  ['libero in for a front-row player, any phase', 'receivingAttack', 1, { p4: BENCH, l: [200, 100] }, ['fault libero-front-row 19.3.1.1 Z4:l']],
  ['libero in for the server', 'servingBase', 1, { p1: BENCH, l: [700, 600] }, ['fault libero-serves 19.3.1.3 Z1:l']],
  ['libero in for the server, after the serve', 'servingSwitch', 1, { p1: BENCH, l: [700, 600] }, ['fault libero-serves 19.3.1.3 Z1:l']],
  ['libero in for the Z1 player when receiving is legal', 'receivingPass', 1, { p1: BENCH, l: [700, 600] }, []],
  ['libero in for Z5 when serving is legal', 'servingSwitch', 1, { p5: BENCH, l: [200, 600] }, []],
  ['key 4: p1 is now front row, so the libero may not replace p1', 'receivingPass', 4,
    { p1: BENCH, p2: [200, 600], p3: [450, 700], p4: [700, 600], p5: [700, 100], p6: [450, 100], l: [200, 100] },
    ['fault libero-front-row 19.3.1.1 Z4:l']],
];

let failed = 0;
function check(name, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) return;
  failed++;
  console.log(`FAIL: ${name}\n  expected ${e}\n  got      ${a}`);
}

// ---- Part 1: the cases --------------------------------------------------------
for (const [name, phase, key, changes, expected] of CASES) {
  const results = Rules.checkSlot({ players: PLAYERS, lineup: LINEUP, phase, key, slot: slot(changes) });
  check(name, show(results), expected.slice().sort());
}

// Zone maths: the key is the zone of the first lineup player, and the team
// rotates clockwise (FIVB 7.6.2), so the Z2 player serves next.
check('key 1: lineup order is Z1..Z6', Rules.zoneMap(LINEUP, 1), { 1: 'p1', 2: 'p2', 3: 'p3', 4: 'p4', 5: 'p5', 6: 'p6' });
check('key 6: p1 moved Z1 to Z6, p2 serves', Rules.zoneMap(LINEUP, 6), { 1: 'p2', 2: 'p3', 3: 'p4', 4: 'p5', 5: 'p6', 6: 'p1' });
check('key 4: p1 in Z4, p4 serves', Rules.zoneMap(LINEUP, 4), { 1: 'p4', 2: 'p5', 3: 'p6', 4: 'p1', 5: 'p2', 6: 'p3' });
check('zoneOf agrees with zoneMap', Rules.zoneOf(LINEUP, 4, 'p1'), 4);

// Six in play (FIVB 7.3.1): asked for separately, see countResults().
check('six on court', show(Rules.countResults({ players: PLAYERS, slot: slot() })), []);
check('seven on court', show(Rules.countResults({ players: PLAYERS, slot: slot({ l: [300, 300] }) })), ['fault not-six 7.3.1']);
check('five on court', show(Rules.countResults({ players: PLAYERS, slot: slot({ p5: BENCH }) })), ['fault not-six 7.3.1']);

// Reading the lineup: the libero is never a lineup player. With the libero on
// court in the key-1 base, the benched player takes that zone (the bug fixed
// on 2026-02-17 was the libero being read as a lineup player).
const liberoOnInBase = { servingBase: { 1: slot({ p6: BENCH, l: Rules.ZONE_SPOT[6] }) } };
check('lineup read with the libero on court', Rules.readLineup(PLAYERS, liberoOnInBase), LINEUP);
check('lineup not readable with five players', Rules.readLineup(PLAYERS, { servingBase: { 1: { p1: [700, 600] } } }), null);

// ---- Part 2: the rotation files -------------------------------------------------
const EXPECTED_LINEUPS = {
  '5-1': ['s', 'h1', 'm2', 'o', 'h2', 'm1'],
  '4-2': ['s1', 'm1', 'h2', 's2', 'm2', 'h1'],
  '6-2': ['s1', 'h1', 'm2', 's2', 'h2', 'm1'],
  '4-2-L-Setter': ['s1', 'm1', 'h2', 's2', 'm2', 'h1'],
  '4-2-L-Middle': ['s1', 'm1', 'h2', 's2', 'm2', 'h1']
};
const rotationsDir = path.join(__dirname, '..', 'rotations');
let slots = 0;
for (const [name, expectedLineup] of Object.entries(EXPECTED_LINEUPS)) {
  const data = JSON.parse(fs.readFileSync(path.join(rotationsDir, name + '.json'), 'utf8'));
  const lineup = Rules.readLineup(data.players, data.positions);
  check(`${name}: lineup`, lineup, expectedLineup);
  if (!lineup) continue;
  for (const phase of Object.keys(data.positions)) {
    for (let key = 1; key <= 6; key++) {
      const input = { players: data.players, lineup, phase, key, slot: data.positions[phase][key] };
      slots++;
      // No fault and nothing tight in any slot.
      check(`${name} ${phase} key ${key}`, show(Rules.checkSlot(input)), []);
      check(`${name} ${phase} key ${key}: six on court`, show(Rules.countResults(input)), []);
      // Our convention: the serving team is drawn in rotational order in servingBase
      // (wrong side only; FIVB leaves the serving team free, so tight does not matter there).
      if (phase === 'servingBase') {
        const wrongSide = Rules.overlapResults(input).filter(r => r.level === 'fault');
        check(`${name} servingBase key ${key}: rotational order`, show(wrongSide), []);
      }
    }
  }
}

// Part 3: the guide pages carry tables and diagrams generated from these files (tools/build-guides.js).
let stale;
try { stale = require('./build-guides.js').check(); } catch (e) { stale = ['build-guides: ' + e.message]; }
check('guide pages match the rotation files (run node tools/build-guides.js)', stale, []);

// Part 4: the referee signals page matches data/referee-signals.json and has every picture.
let signals;
try { signals = require('./build-signals.js').check(); } catch (e) { signals = ['build-signals: ' + e.message]; }
check('referee signals page matches its data (run node tools/build-signals.js)', signals, []);

if (failed) {
  console.log(`\n${failed} check(s) FAILED.`);
  process.exit(1);
}
console.log(`All rule checks passed: ${CASES.length} cases, ${Object.keys(EXPECTED_LINEUPS).length} rotation files (${slots} slots), guide pages in step.`);
