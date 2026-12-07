# 5-1: Position Analysis

Describes `rotations/5-1.json`, live in the viewer. Rules, coordinates, phases and the role spots
common to all systems are in [positioning-reference.md](positioning-reference.md). Every coordinate
here was checked against the file on 2026-12-07.

---

## 1. The system

One setter (S) sets in all six rotations. The opposite (O) lines up across from the setter.

- **Setter in the back row** (keys 1, 6, 5): three front-row attackers; the setter runs up to the net.
- **Setter in the front row** (keys 4, 3, 2): two front-row attackers; the opposite attacks from the
  back row on the right.

## 2. Lineup

Z1 → Z6 in key 1, which is also the service order: **S, H1, M2, O, H2, M1**.

| Key | Z1 | Z2 | Z3 | Z4 | Z5 | Z6 | Front row | Libero when serving | Libero when receiving |
|---|---|---|---|---|---|---|---|---|---|
| 1 | S | H1 | M2 | O | H2 | M1 | O, M2, H1 | for M1 (Z6) | for M1 (Z6) |
| 6 | H1 | M2 | O | H2 | M1 | S | H2, O, M2 | for M1 (Z5) | for M1 (Z5) |
| 5 | M2 | O | H2 | M1 | S | H1 | M1, H2, O | off | for M2 (Z1) |
| 4 | O | H2 | M1 | S | H1 | M2 | S, M1, H2 | for M2 (Z6) | for M2 (Z6) |
| 3 | H2 | M1 | S | H1 | M2 | O | H1, S, M1 | for M2 (Z5) | for M2 (Z5) |
| 2 | M1 | S | H1 | M2 | O | H2 | M2, H1, S | off | for M1 (Z1) |

Front row is listed left to right (Z4, Z3, Z2). The Z1 player serves.

## 3. Libero

The libero replaces the **back-row middle**.

- **Serving, keys 5 and 2:** that middle is in Z1 and serves, so the libero is off for all three
  serving phases.
- **Receiving:** the libero is on in all six keys, including for the Z1 middle in keys 5 and 2.

## 4. Serving phases

**`servingBase`:** everyone on their zone spot.

**`servingServe`:** the shared drift (OH left, middle centre, setter or opposite right). In keys 5
and 2 nobody covers left back until the serving middle arrives.

| Key | Setter | Opposite | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S Z1 serves | O Z4 [598,101] | H1 Z2 [306,97] | H2 Z5 [468,724] | M2 Z3 [450,100] | L (for M1) Z6 [155,626] |
| 6 | S Z6 [792,457] | O Z3 [608,108] | H2 Z4 [320,100] | H1 Z1 serves | M2 Z2 [464,104] | L (for M1) Z5 [173,637] |
| 5 | S Z5 [781,425] | O Z2 [580,100] | H2 Z3 [292,104] | H1 Z6 [450,700] | M1 Z4 [439,101] | M2 Z1 serves |
| 4 | S Z4 [594,101] | O Z1 serves | H2 Z2 [306,104] | H1 Z5 [468,706] | M1 Z3 [450,100] | L (for M2) Z6 [158,576] |
| 3 | S Z3 [616,97] | O Z6 [796,587] | H1 Z4 [320,100] | H2 Z1 serves | M1 Z2 [468,97] | L (for M2) Z5 [200,600] |
| 2 | S Z2 [580,100] | O Z5 [803,662] | H1 Z3 [295,101] | H2 Z6 [450,700] | M2 Z4 [439,101] | M1 Z1 serves |

**`servingSwitch`:** the shared role spots, no exceptions. In keys 5 and 2 the middle who served
takes left back `[200,600]`.

## 5. Receiving phases

**`receivingBase`:** everyone on their zone spot.

**`receivingPass`** (serve receive)

| Key | Setter | Opposite | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S Z1 [840,700] | O Z4 [54,100] | H1 Z2 [700,600] | H2 Z5 [200,600] | M2 Z3 [150,60] | L (for M1) Z6 [450,700] |
| 6 | S Z6 [510,170] | O Z3 [560,60] | H2 Z4 [200,600] | H1 Z1 [700,600] | M2 Z2 [700,140] | L (for M1) Z5 [450,700] |
| 5 | S Z5 [350,140] | O Z2 [840,100] | H2 Z3 [200,600] | H1 Z6 [450,700] | M1 Z4 [60,60] | L (for M2) Z1 [700,600] |
| 4 | S Z4 [60,60] | O Z1 [760,820] | H2 Z2 [200,600] | H1 Z5 [450,700] | M1 Z3 [140,140] | L (for M2) Z6 [700,600] |
| 3 | S Z3 [600,100] | O Z6 [560,820] | H1 Z4 [200,600] | H2 Z1 [700,600] | M1 Z2 [740,140] | L (for M2) Z5 [450,700] |
| 2 | S Z2 [700,100] | O Z5 [260,840] | H1 Z3 [200,600] | H2 Z6 [450,700] | M2 Z4 [40,160] | L (for M1) Z1 [700,600] |

Three passers in every rotation: **H1, H2 and the libero**, in the lanes left `[200,600]`,
middle-deep `[450,700]` and right `[700,600]`.

| Key | Left | Middle-deep | Right |
|---|---|---|---|
| 1 | H2 | L | H1 |
| 6 | H2 | L | H1 |
| 5 | H2 | H1 | L |
| 4 | H2 | H1 | L |
| 3 | H1 | L | H2 |
| 2 | H1 | H2 | L |

- **Front-row OH** drops back to pass and takes the left lane, except in key 1 where H1 is in Z2 and
  takes the right lane. Legal because they stay in front of their back-row neighbour.
- **Setter** never passes. Back row: from Z1 deep right `[840,700]`, from Z6 tucked behind the
  opposite `[510,170]`, from Z5 behind the Z4 middle `[350,140]`. Front row: Z4 far-left corner
  `[60,60]`, Z3 `[600,100]`, Z2 `[700,100]`.
- **Opposite** never passes. Front row: at the net, wherever the rotation puts them. Back row
  (keys 4, 3, 2): deep behind the passing line at `y` 820-840.
- **Front-row middle** stays at the net, out of the lanes.

**`receivingSet`**

| Role | Spot | Exceptions |
|---|---|---|
| Setter | `[600,100]` | |
| Front-row OH | `[0,300]` | Key 1: `[900,300]` |
| Front-row middle | `[450,300]` | |
| Opposite, front row (keys 1, 6, 5) | `[900,300]` | Key 1: `[0,300]` |
| Opposite, back row (keys 4, 3, 2) | `[850,600]` | |
| Back-row OH | `[450,600]` | Key 4: `[450,700]`. Key 2: `[430,600]` |
| Libero | `[400,700]` after passing middle (keys 1, 6, 3); `[700,600]` after passing right (keys 5, 4, 2) | |

**`receivingAttack`**

| Role | Spot | Exceptions |
|---|---|---|
| Setter | `[600,100]` | |
| Front-row OH | `[100,100]` (left pin) | Key 1: `[800,100]` (right pin) |
| Front-row middle | `[450,100]` | |
| Opposite, front row (keys 1, 6, 5) | `[800,100]` (right pin) | Key 1: `[100,100]` (left pin) |
| Opposite, back row (keys 4, 3, 2) | `[840,300]` | |
| Back-row OH | `[450,300]` (pipe) | Key 4: `[450,700]`. Key 2: `[440,300]` |
| Libero | `[400,700]` (keys 1, 6); `[700,600]` (keys 5, 4, 2) | Key 3: `[450,700]` |

Key 1 is the standing exception from the reference: H1 (Z2) and O (Z4) attack from the side they
start on. In key 4 the setter is the one in Z4 and moves right to set, which clears the left side,
so H2 crosses from Z2 to the left pin.

**`receivingSwitch`:** the same as `servingSwitch`, with two differences.

- Key 1: the front row is still not switched (O left `[200,100]`, H1 right `[700,100]`).
- Keys 5 and 2: the libero is on for the Z1 middle and takes left back.

## 6. Relation to the other systems

- The **6-2** is generated from keys 1, 6 and 5 of this file ([6-2-analysis.md](6-2-analysis.md)).
- The **4-2** uses the same role spots but its own lineup order and a simpler serve receive
  ([4-2-analysis.md](4-2-analysis.md)).

## 7. Open questions

Places where the data is uneven. None breaks a rule; each is the owner's call.

1. **Key 1 serve receive, front-row middle:** M2 stands far left at `[150,60]`. The 6-2 file moved
   the same player to the centre of the net `[450,80]`.
2. **Key 4, back-row OH:** H1 stays deep at `[450,700]` through set and attack. In every other key
   the back-row OH goes `[450,600]` → `[450,300]`.
3. **Key 2, back-row OH:** H2 is 10-20 off the usual spot (`[430,600]`, then `[440,300]`).
4. **Libero in `receivingAttack`:** `[400,700]` in keys 1 and 6 but `[450,700]` in key 3, for the
   same situation.
5. **Key 1 `receivingSwitch`:** O and H1 never switch sides, while `servingSwitch` key 1 has them
   switched. The 6-2 inherits this in its keys 1 and 4.

## 8. Verification

- `node tools/validate-rotation.js rotations/5-1.json`: all checks pass (2026-12-07).
- `node tools/check-rules.js`: the rule self-test passes; it fails if any rotation file has a fault or a
  tight pair.
- `node tools/position-tables.js rotations/5-1.json`: prints the tables above plus the four phases
  that are summarised by role here.
