# 6-2: Position Analysis

Describes `rotations/6-2.json`, live in the viewer. Rules, coordinates, phases and the role spots
common to all systems are in [positioning-reference.md](positioning-reference.md). Every coordinate
here was checked against the file on 2026-12-07.

---

## 1. The system

Two setters line up opposite each other, so one is always in the front row and one in the back row.
The **back-row setter sets** and runs up to the net after the serve. The **front-row setter hits**
from the right side, in the opposite's role. That gives three front-row attackers in every rotation.
If the front-row setter set instead, it would be a 4-2.

"Sets from the back row" is about rotational position only. The setter still sets at the net
`[600,100]`, but as a back-row player may not block, or attack a ball that is entirely above the net
from in front of the attack line.

## 2. Lineup

Z1 → Z6 in key 1, which is also the service order: **S1, H1, M2, S2, H2, M1**. This is the 5-1
lineup with the opposite replaced by the second setter.

| Key | Z1 | Z2 | Z3 | Z4 | Z5 | Z6 | Front row | Libero when serving | Libero when receiving |
|---|---|---|---|---|---|---|---|---|---|
| 1 | S1 | H1 | M2 | S2 | H2 | M1 | S2, M2, H1 | for M1 (Z6) | for M1 (Z6) |
| 6 | H1 | M2 | S2 | H2 | M1 | S1 | H2, S2, M2 | for M1 (Z5) | for M1 (Z5) |
| 5 | M2 | S2 | H2 | M1 | S1 | H1 | M1, H2, S2 | off | for M2 (Z1) |
| 4 | S2 | H2 | M1 | S1 | H1 | M2 | S1, M1, H2 | for M2 (Z6) | for M2 (Z6) |
| 3 | H2 | M1 | S1 | H1 | M2 | S2 | H1, S1, M1 | for M2 (Z5) | for M2 (Z5) |
| 2 | M1 | S1 | H1 | M2 | S2 | H2 | M2, H1, S1 | off | for M1 (Z1) |

Front row is listed left to right (Z4, Z3, Z2). The Z1 player serves. S1 sets in keys 1, 6 and 5
(from Z1, Z6, Z5); S2 sets in keys 4, 3 and 2 (from Z1, Z6, Z5).

## 3. Libero

The libero replaces the **back-row middle**, as in the 5-1.

- **Serving, keys 5 and 2:** that middle is in Z1 and serves, so the libero is off for all three
  serving phases.
- **Receiving:** the libero is on in all six keys.

## 4. Serving phases

**`servingBase`:** everyone on their zone spot.

**`servingServe`:** the shared drift. The front-row setter drifts right like an opposite.

| Key | Front-row setter | Back-row setter | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S2 Z4 [598,101] | S1 Z1 serves | H1 Z2 [306,97] | H2 Z5 [468,724] | M2 Z3 [450,100] | L (for M1) Z6 [155,626] |
| 6 | S2 Z3 [608,108] | S1 Z6 [792,457] | H2 Z4 [320,100] | H1 Z1 serves | M2 Z2 [464,104] | L (for M1) Z5 [173,637] |
| 5 | S2 Z2 [580,100] | S1 Z5 [781,425] | H2 Z3 [292,104] | H1 Z6 [450,700] | M1 Z4 [439,101] | M2 Z1 serves |
| 4 | S1 Z4 [598,101] | S2 Z1 serves | H2 Z2 [306,97] | H1 Z5 [468,724] | M1 Z3 [450,100] | L (for M2) Z6 [155,626] |
| 3 | S1 Z3 [608,108] | S2 Z6 [792,457] | H1 Z4 [320,100] | H2 Z1 serves | M1 Z2 [464,104] | L (for M2) Z5 [173,637] |
| 2 | S1 Z2 [580,100] | S2 Z5 [781,425] | H1 Z3 [292,104] | H2 Z6 [450,700] | M2 Z4 [439,101] | M1 Z1 serves |

**`servingSwitch`:** the shared role spots, no exceptions. In keys 5 and 2 the middle who served
takes left back `[200,600]`.

## 5. Receiving phases

**`receivingBase`:** everyone on their zone spot.

**`receivingPass`** (serve receive)

| Key | Front-row setter | Back-row setter | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S2 Z4 [54,100] | S1 Z1 [840,700] | H1 Z2 [700,600] | H2 Z5 [200,600] | M2 Z3 [450,80] | L (for M1) Z6 [450,700] |
| 6 | S2 Z3 [560,60] | S1 Z6 [510,170] | H2 Z4 [200,600] | H1 Z1 [700,600] | M2 Z2 [700,140] | L (for M1) Z5 [450,700] |
| 5 | S2 Z2 [840,100] | S1 Z5 [350,140] | H2 Z3 [200,600] | H1 Z6 [450,700] | M1 Z4 [60,60] | L (for M2) Z1 [700,600] |
| 4 | S1 Z4 [54,100] | S2 Z1 [840,700] | H2 Z2 [700,600] | H1 Z5 [200,600] | M1 Z3 [450,80] | L (for M2) Z6 [450,700] |
| 3 | S1 Z3 [560,60] | S2 Z6 [510,170] | H1 Z4 [200,600] | H2 Z1 [700,600] | M1 Z2 [700,140] | L (for M2) Z5 [450,700] |
| 2 | S1 Z2 [840,100] | S2 Z5 [350,140] | H1 Z3 [200,600] | H2 Z6 [450,700] | M2 Z4 [60,60] | L (for M1) Z1 [700,600] |

Three passers in every rotation: **both outside hitters and the libero**, in the lanes left
`[200,600]`, middle-deep `[450,700]` and right `[700,600]`. The front-row OH drops back to pass,
which is legal while they stay in front of their back-row neighbour. Neither setter passes; the
front-row setter and the front-row middle stay at the net.

| Back-row setter starts in | Keys | Back-row setter | Front-row setter | Front-row middle |
|---|---|---|---|---|
| Z1 | 1, 4 | Deep right `[840,700]` | Far left `[54,100]` | Centre `[450,80]` |
| Z6 | 6, 3 | `[510,170]`, behind the front-row setter | `[560,60]` | Right `[700,140]` |
| Z5 | 5, 2 | Forward-left `[350,140]` | Right `[840,100]` | Far left `[60,60]` |

**`receivingSet`**

| Role | Spot | Exceptions |
|---|---|---|
| Back-row setter | `[600,100]` | |
| Front-row setter | `[900,300]` | Keys 1, 4: `[0,300]` |
| Front-row OH | `[0,300]` | Keys 1, 4: `[900,300]` |
| Front-row middle | `[450,300]` | |
| Back-row OH | `[450,600]` | |
| Libero | `[400,700]` after passing middle (keys 1, 6, 4, 3); `[700,600]` after passing right (keys 5, 2) | |

**`receivingAttack`**

| Role | Spot | Exceptions |
|---|---|---|
| Back-row setter | `[600,100]` | |
| Front-row setter | `[800,100]` (right pin) | Keys 1, 4: `[100,100]` (left pin) |
| Front-row OH | `[100,100]` (left pin) | Keys 1, 4: `[800,100]` (right pin) |
| Front-row middle | `[450,100]` | |
| Back-row OH | `[450,300]` (pipe) | |
| Libero | `[400,700]` (keys 1, 6, 4, 3); `[700,600]` (keys 5, 2) | |

Keys 1 and 4 are the standing exception from the reference: the setter comes up from Z1, so the
front-row OH (Z2) and the front-row setter (Z4) attack from the side they start on.

**`receivingSwitch`:** the same as `servingSwitch`, with two differences.

- Keys 1 and 4: the front row is still not switched (front-row setter left `[200,100]`, OH right
  `[700,100]`).
- Keys 5 and 2: the libero is on for the Z1 middle and takes left back.

## 6. Relation to the other systems

Every phase is generated from `rotations/5-1.json`, because a 6-2 is a 5-1 whose setter is always
the back-row one.

| 6-2 keys | Taken from 5-1 keys | Renaming |
|---|---|---|
| 1, 6, 5 (S1 in the back row) | 1, 6, 5 | `s → s1`, `o → s2` |
| 4, 3, 2 (S2 in the back row) | 1, 6, 5 | `s → s2`, `o → s1`, `h1 ↔ h2`, `m1 ↔ m2` |

5-1 keys 4, 3 and 2 (front-row setter sets) are never used; that would be 4-2 behaviour.

**One deliberate change from the 5-1 data:** in `receivingPass` keys 1 and 4 the front-row middle
stands at the centre of the net `[450,80]` instead of the 5-1's `[150,60]`.

## 7. Open questions

1. **Keys 1 and 4 `receivingSwitch`:** the front-row setter and the OH never switch sides, while
   `servingSwitch` has them switched. Inherited from 5-1 key 1.

The uneven spots in 5-1 keys 4 and 2 do not carry over, because those keys are not used.

## 8. Verification

- `node tools/validate-rotation.js rotations/6-2.json`: all checks pass (2026-12-07).
- `node tools/check-rules.js`: the rule self-test passes; it fails if any rotation file has a fault or a
  tight pair.
- `node tools/position-tables.js rotations/6-2.json`: prints the tables above plus the phases that
  are summarised by role here.
