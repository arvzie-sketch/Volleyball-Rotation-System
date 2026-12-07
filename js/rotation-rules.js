/**
 * Rotation rules: the one copy of the position rules.
 *
 * Loaded by editor.html (global VRSRules) and by tools/*.js (require).
 * The written reference is tools/positioning-reference.md section 4; when a
 * rule changes, change it there and here, then run `node tools/check-rules.js`.
 *
 * No DOM, no state, no I/O: every function takes plain data and returns plain data.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VRSRules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---- Model: how the data represents a court ------------------------------
  // 900 x 900 units = 9 m x 9 m, so 1 unit = 1 cm. x: 0 left sideline, 900 right
  // sideline. y: 0 net, 900 end line. Any x < 0 means off court (bench).
  const COURT = 900;
  const ZONE_SPOT = { 1: [700, 600], 2: [700, 100], 3: [450, 100], 4: [200, 100], 5: [200, 600], 6: [450, 700] };
  const FRONT_ZONES = [4, 3, 2]; // left to right
  const BACK_ZONES = [5, 6, 1];  // left to right

  // ---- FIVB 7.4.2 and 7.4.3: the nine pairs --------------------------------
  // `a` must be nearer the net (axis y) or nearer the left sideline (axis x) than `b`.
  // Front to back: each front-row player and the player behind (7.4.3.1).
  // Sideways: a side player is compared with "the other players in that row"
  // (7.4.3.2), so the two side players of a row are a pair too (Z4-Z2, Z5-Z1).
  const OVERLAP_PAIRS = [
    { a: 4, b: 5, axis: 'y', rule: '7.4.2.1' },
    { a: 3, b: 6, axis: 'y', rule: '7.4.2.1' },
    { a: 2, b: 1, axis: 'y', rule: '7.4.2.1' },
    { a: 4, b: 3, axis: 'x', rule: '7.4.2.2' },
    { a: 3, b: 2, axis: 'x', rule: '7.4.2.2' },
    { a: 4, b: 2, axis: 'x', rule: '7.4.2.2' },
    { a: 5, b: 6, axis: 'x', rule: '7.4.2.2' },
    { a: 6, b: 1, axis: 'x', rule: '7.4.2.2' },
    { a: 5, b: 1, axis: 'x', rule: '7.4.2.2' }
  ];

  // Phases that show the receiving team at the service hit (FIVB 7.4).
  const OVERLAP_PHASES = ['receivingBase', 'receivingPass'];

  // Our convention, not FIVB. The rule judges feet and sets no distance: level
  // is legal (7.4.3.1, 7.4.3.2). The data has one point per player, so a gap
  // under about one foot length cannot be judged from the point alone. Such a
  // pair is reported as 'tight': legal, but worth a look.
  const TIGHT_MARGIN = 30;

  // Phases that show a team at the service hit, when every player except the
  // server must be inside the court (FIVB 7.4).
  const SERVICE_HIT_PHASES = ['servingBase', 'servingServe', 'receivingBase', 'receivingPass'];

  function onCourt(pos) { return Array.isArray(pos) && pos[0] >= 0; }
  function onBench(pos) { return Array.isArray(pos) && pos[0] < 0; }

  function liberoId(players) {
    const libero = players.find(p => p.isLibero);
    return libero ? libero.id : null;
  }

  /**
   * The lineup: player ids in Z1..Z6 for key 1, which is also the service order.
   * It is not stored in the data, so it is read from the key-1 base positions:
   * each zone spot takes the nearest player not yet used. The libero is never a
   * lineup player; if the libero is on court, the benched player takes the
   * libero's place for the reading.
   * Returns null when fewer than six players can be placed.
   */
  function readLineup(players, positions) {
    const libero = liberoId(players);
    for (const phase of ['servingBase', 'receivingBase']) {
      const slot = positions[phase] && positions[phase]['1'];
      if (!slot) continue;

      const entries = Object.entries(slot);
      const candidates = entries.filter(([id, pos]) => onCourt(pos) && id !== libero);
      if (libero && onCourt(slot[libero])) {
        const benched = entries.find(([id, pos]) => onBench(pos) && id !== libero);
        if (benched) candidates.push([benched[0], slot[libero]]);
      }
      if (candidates.length < 6) continue;

      const lineup = [];
      const used = new Set();
      for (let z = 1; z <= 6; z++) {
        const spot = ZONE_SPOT[z];
        let best = null;
        let bestDist = Infinity;
        candidates.forEach(([id, pos]) => {
          if (used.has(id)) return;
          const dist = Math.hypot(pos[0] - spot[0], pos[1] - spot[1]);
          if (dist < bestDist) { bestDist = dist; best = id; }
        });
        if (best === null) break;
        lineup.push(best);
        used.add(best);
      }
      if (lineup.length === 6) return lineup;
    }
    return null;
  }

  /**
   * Who is in which zone for a key. The key is the zone of the first lineup
   * player (the first setter), so in key k that player is in zone k.
   * Returns { 1: id, ..., 6: id }.
   */
  function zoneMap(lineup, key) {
    const k = Number(key);
    const map = {};
    for (let z = 1; z <= 6; z++) map[z] = lineup[((z - k) % 6 + 6) % 6];
    return map;
  }

  function zoneOf(lineup, key, id) {
    const map = zoneMap(lineup, key);
    for (let z = 1; z <= 6; z++) if (map[z] === id) return z;
    return null;
  }

  /**
   * The lineup player the libero is standing in for in this slot, or null.
   * Certain only when the libero is on court and exactly one lineup player is
   * off it (on the bench, or missing from the slot). In every other case the
   * answer is null: no guessing.
   */
  function replacedByLibero(players, lineup, slot) {
    const libero = liberoId(players);
    if (!libero || !onCourt(slot[libero])) return null;
    const off = lineup.filter(id => !onCourt(slot[id]));
    return off.length === 1 ? off[0] : null;
  }

  /**
   * Who actually stands in each zone in this slot.
   * Returns { 1: { zone, lineupId, id, pos }, ... }. `id` is the lineup player,
   * the libero standing in for them, or null when nobody is there.
   */
  function occupants(players, lineup, key, slot) {
    const libero = liberoId(players);
    const replaced = replacedByLibero(players, lineup, slot);
    const map = zoneMap(lineup, key);
    const out = {};
    for (let z = 1; z <= 6; z++) {
      const lineupId = map[z];
      if (onCourt(slot[lineupId])) out[z] = { zone: z, lineupId, id: lineupId, pos: slot[lineupId] };
      else if (lineupId === replaced) out[z] = { zone: z, lineupId, id: libero, pos: slot[libero] };
      else out[z] = { zone: z, lineupId, id: null, pos: null };
    }
    return out;
  }

  /**
   * FIVB 7.4.2 and 7.4.3 on one slot, whatever the phase. A pair with an empty
   * zone is skipped. Wrong side is a fault; level or closer than TIGHT_MARGIN on
   * the correct side is 'tight'. With all six on court the two side-player
   * pairs follow from the others; they matter when the centre zone is empty.
   */
  function overlapResults(input) {
    const occ = occupants(input.players, input.lineup, input.key, input.slot);
    const results = [];
    OVERLAP_PAIRS.forEach(pair => {
      const a = occ[pair.a];
      const b = occ[pair.b];
      if (!a.id || !b.id) return;
      const i = pair.axis === 'x' ? 0 : 1;
      const gap = b.pos[i] - a.pos[i];
      if (gap < 0) {
        results.push({ level: 'fault', code: 'overlap', rule: pair.rule, axis: pair.axis, a, b, gap });
      } else if (gap < TIGHT_MARGIN) {
        const rule = pair.axis === 'y' ? '7.4.3.1' : '7.4.3.2';
        results.push({ level: 'tight', code: 'tight', rule, axis: pair.axis, a, b, gap });
      }
    });
    return results;
  }

  /**
   * FIVB 7.4: at the service hit every player except the server is inside the
   * court. The lines are part of the court (side and end lines 1.3.2, centre
   * line 1.3.3), so 0 and 900 are inside.
   * Left of the left sideline cannot occur: any x < 0 means bench.
   * Limits: the server's own spot is not judged here (service zone, 12.4.3),
   * and a libero with no certain zone (see replacedByLibero) is not judged.
   */
  function courtResults(input) {
    const occ = occupants(input.players, input.lineup, input.key, input.slot);
    const serving = String(input.phase).startsWith('serving');
    const results = [];
    for (let z = 1; z <= 6; z++) {
      const who = occ[z];
      if (!who.id) continue;
      if (serving && z === 1) continue; // the server
      if (who.pos[0] > COURT || who.pos[1] < 0 || who.pos[1] > COURT) {
        results.push({ level: 'fault', code: 'outside-court', rule: '7.4', a: who });
      }
    }
    return results;
  }

  /**
   * FIVB 19.3.1.1: the libero replaces a back-row player only.
   * FIVB 19.3.1.3: the libero may not serve, so in a serving phase the libero
   * is never in for the zone 1 player.
   * Silent when it is not certain who the libero replaced.
   */
  function liberoResults(input) {
    const replaced = replacedByLibero(input.players, input.lineup, input.slot);
    if (!replaced) return [];
    const libero = liberoId(input.players);
    const zone = zoneOf(input.lineup, input.key, replaced);
    const who = { zone, lineupId: replaced, id: libero, pos: input.slot[libero] };
    if (FRONT_ZONES.includes(zone)) {
      return [{ level: 'fault', code: 'libero-front-row', rule: '19.3.1.1', a: who }];
    }
    if (zone === 1 && String(input.phase).startsWith('serving')) {
      return [{ level: 'fault', code: 'libero-serves', rule: '19.3.1.3', a: who }];
    }
    return [];
  }

  /**
   * FIVB 7.3.1: six players in play. Kept apart from checkSlot because a
   * half-built rotation in the editor would trigger it constantly; the
   * validator asks for it explicitly.
   */
  function countResults(input) {
    const count = input.players.filter(p => onCourt(input.slot[p.id])).length;
    return count === 6 ? [] : [{ level: 'fault', code: 'not-six', rule: '7.3.1', count }];
  }

  /**
   * Every check that applies to one slot.
   * input: { players, lineup, phase, key, slot }
   *   players: the file's players array      lineup: from readLineup()
   *   phase:   e.g. 'receivingPass'          key:    1..6
   *   slot:    { playerId: [x, y] } for that phase and key
   * Returns a list of results; an empty list means nothing to report.
   */
  function checkSlot(input) {
    if (!input.lineup || !input.slot) return [];
    let results = [];
    if (OVERLAP_PHASES.includes(input.phase)) results = results.concat(overlapResults(input));
    if (SERVICE_HIT_PHASES.includes(input.phase)) results = results.concat(courtResults(input));
    return results.concat(liberoResults(input));
  }

  /**
   * One sentence for a result. `labelOf(id)` turns a player id into what the
   * reader should see; without it the id is used.
   */
  function describe(result, labelOf) {
    const label = labelOf || (id => id);
    if (result.code === 'overlap') {
      const i = result.axis === 'x' ? 0 : 1;
      const rel = result.axis === 'x' ? 'left of' : 'in front of';
      return `${label(result.a.id)} (Z${result.a.zone}) must be ${rel} ${label(result.b.id)} (Z${result.b.zone})` +
        ` — ${result.axis}: ${result.a.pos[i]} vs ${result.b.pos[i]}`;
    }
    if (result.code === 'tight') {
      const pair = `${label(result.a.id)} (Z${result.a.zone}) and ${label(result.b.id)} (Z${result.b.zone})`;
      let how;
      if (result.gap === 0) how = result.axis === 'x' ? 'are the same distance from the sideline' : 'are the same distance from the net';
      else how = `are ${result.gap} cm apart ` + (result.axis === 'x' ? 'side to side' : 'front to back');
      return `${pair} ${how}. Legal, judged by feet`;
    }
    if (result.code === 'outside-court') {
      return `${label(result.a.id)} (Z${result.a.zone}) is outside the court. Every player except the server must be inside at the service hit`;
    }
    if (result.code === 'libero-front-row') {
      return `${label(result.a.id)} is in for ${label(result.a.lineupId)}, who is in the front row (Z${result.a.zone}). The libero may only replace a back-row player`;
    }
    if (result.code === 'libero-serves') {
      return `${label(result.a.id)} is in for ${label(result.a.lineupId)}, who serves in this rotation (Z1). The libero may not serve`;
    }
    if (result.code === 'not-six') {
      return `${result.count} players on court. There must be six`;
    }
    return result.code;
  }

  return {
    COURT, ZONE_SPOT, FRONT_ZONES, BACK_ZONES, OVERLAP_PAIRS, OVERLAP_PHASES, TIGHT_MARGIN, SERVICE_HIT_PHASES,
    onCourt, onBench, liberoId, readLineup, zoneMap, zoneOf, replacedByLibero, occupants,
    overlapResults, courtResults, liberoResults, countResults, checkSlot, describe
  };
});
