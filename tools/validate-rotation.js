#!/usr/bin/env node
/**
 * Volleyball Rotation Validator
 * =============================
 * Checks a rotation JSON file: its structure first, then the position rules.
 *
 * The rules themselves live in js/rotation-rules.js (the same file the editor
 * loads) and are written out in tools/positioning-reference.md, section 4.
 * Nothing about the rules is restated here.
 *
 * Usage: node tools/validate-rotation.js <rotation-file.json> [lineup]
 *
 * The lineup is optional: player ids in Z1..Z6 order for key 1, comma
 * separated. If omitted it is read from the key-1 base positions.
 *
 * Example: node tools/validate-rotation.js rotations/4-2.json "s1,m1,h2,s2,m2,h1"
 */

const fs = require('fs');
const path = require('path');
const Rules = require('../js/rotation-rules.js');

/** Behind the end line: where the server stands in servingServe. */
function isServingPosition(pos) {
    return pos[1] > 900;
}

function validateFile(filePath, lineupArg) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);
    const positions = data.positions;

    console.log(`\n${'='.repeat(60)}`);
    console.log(`Validating: ${data.name || path.basename(filePath)}`);
    console.log(`Description: ${data.description || 'N/A'}`);
    console.log(`Players: ${data.players.map(p => p.label).join(', ')}`);
    console.log(`${'='.repeat(60)}\n`);

    // Determine lineup
    let lineup;
    if (lineupArg) {
        lineup = lineupArg.split(',').map(s => s.trim());
    } else {
        lineup = Rules.readLineup(data.players, positions);
        if (!lineup) {
            console.error('Cannot read the lineup: fewer than six players on court in the key-1 base positions.');
            process.exit(1);
        }
    }

    const liberoPlayer = data.players.find(p => p.isLibero);
    const allPlayerIds = data.players.map(p => p.id);
    const labelOf = id => (data.players.find(p => p.id === id) || {}).label || id;

    console.log(`Lineup (Z1→Z6 in R1): ${lineup.join(', ')}`);
    if (liberoPlayer) console.log(`Libero: ${liberoPlayer.label} (${liberoPlayer.id})`);
    console.log();

    // Print zone assignment table
    console.log('Zone Assignments per Rotation:');
    console.log('Rot  | Z1   Z2   Z3   Z4   Z5   Z6   | Front Row        | Setter');
    console.log('-----|-------------------------------|------------------|-------');
    for (let r = 1; r <= 6; r++) {
        const zones = Rules.zoneMap(lineup, r);
        const frontRow = [zones[2], zones[3], zones[4]];
        const setters = data.players.filter(p => p.role === 'setter').map(p => p.id);
        const frontSetter = frontRow.find(p => setters.includes(p));
        const zoneStr = [1,2,3,4,5,6].map(z => zones[z].padEnd(4)).join(' ');
        const frontStr = frontRow.join(', ');
        console.log(`  ${r}  | ${zoneStr}| ${frontStr.padEnd(17)}| ${frontSetter || 'none'}`);
    }
    console.log();

    let totalErrors = 0;
    let totalWarnings = 0;

    // Validate each phase and rotation
    const allPhases = Object.keys(positions);
    for (const phase of allPhases) {
        for (let r = 1; r <= 6; r++) {
            const rotKey = String(r);
            const posData = positions[phase]?.[rotKey];
            if (!posData) {
                console.log(`  MISSING: ${phase} rotation ${r}`);
                totalErrors++;
                continue;
            }

            const errors = [];
            const warnings = [];

            // --- Structural checks ---

            // Check all players present
            const presentPlayers = Object.keys(posData);
            for (const pid of allPlayerIds) {
                if (!presentPlayers.includes(pid)) {
                    errors.push(`Player ${pid} missing`);
                }
            }

            // Check for duplicate positions
            const posStrings = {};
            for (const [pid, pos] of Object.entries(posData)) {
                const key = `${pos[0]},${pos[1]}`;
                if (posStrings[key] && !Rules.onBench(pos)) {
                    warnings.push(`${pid} and ${posStrings[key]} at same position [${pos}]`);
                }
                posStrings[key] = pid;
            }

            // Check coordinate ranges
            for (const [pid, pos] of Object.entries(posData)) {
                if (Rules.onBench(pos)) continue;
                if (isServingPosition(pos)) continue;
                if (pos[0] < -10 || pos[0] > 910 || pos[1] < -10 || pos[1] > 910) {
                    warnings.push(`${pid} at unusual position [${pos}]`);
                }
            }

            // --- Position rules (js/rotation-rules.js) ---
            // A fault breaks an FIVB rule. 'Tight' is legal: our own files keep a margin.
            const input = { players: data.players, lineup, phase, key: r, slot: posData };
            for (const result of Rules.checkSlot(input).concat(Rules.countResults(input))) {
                const text = `FIVB ${result.rule}: ${Rules.describe(result, labelOf)}`;
                if (result.level === 'fault') errors.push(text);
                else warnings.push(`TIGHT: ${text}`);
            }

            // --- Our conventions (not FIVB) ---

            // The serving team is drawn in rotational order in servingBase,
            // although Rule 7.4 leaves the serving team free.
            if (phase === 'servingBase') {
                Rules.overlapResults(input).filter(result => result.level === 'fault')
                    .forEach(result => warnings.push(`CONVENTION: servingBase is not in rotational order: ${Rules.describe(result, labelOf)}`));
            }

            // The server is drawn behind the end line in servingServe
            if (phase === 'servingServe') {
                const server = Rules.occupants(data.players, lineup, r, posData)[1];
                if (server.id && !isServingPosition(server.pos)) {
                    warnings.push(`Server ${server.id} not at serving position (y=${server.pos[1]}, expected y>900)`);
                }
            }

            // Report
            if (errors.length > 0 || warnings.length > 0) {
                console.log(`  ${phase} R${r}:`);
                for (const e of errors) {
                    console.log(`    ❌ ERROR: ${e}`);
                    totalErrors++;
                }
                for (const w of warnings) {
                    console.log(`    ⚠️  WARN: ${w}`);
                    totalWarnings++;
                }
            }
        }
    }

    // Summary
    console.log(`\n${'─'.repeat(60)}`);
    if (totalErrors === 0 && totalWarnings === 0) {
        console.log('✅ All checks passed! No errors or warnings.');
    } else {
        console.log(`Results: ${totalErrors} error(s), ${totalWarnings} warning(s)`);
        if (totalErrors > 0) {
            console.log('❌ Validation FAILED — rule or structural errors found.');
        } else {
            console.log('⚠️  Validation passed with warnings.');
        }
    }
    console.log();

    return totalErrors;
}

// ============================================================
// MAIN
// ============================================================
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log('Usage: node tools/validate-rotation.js <rotation-file.json> [lineup]');
    console.log('  lineup: comma-separated player IDs in Z1-Z6 order for key 1');
    console.log('  If omitted, the lineup is read from the key-1 base positions.');
    console.log();
    console.log('Example: node tools/validate-rotation.js rotations/4-2.json "s1,m1,h2,s2,m2,h1"');
    process.exit(0);
}

const filePath = path.resolve(args[0]);
if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
}

const lineupArg = args[1] || null;
const errorCount = validateFile(filePath, lineupArg);
process.exit(errorCount > 0 ? 1 : 0);
