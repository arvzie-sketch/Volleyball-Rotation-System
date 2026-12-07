# 4-2: Position Analysis

Describes `rotations/4-2.json`, live in the viewer, and in the appendix the two libero variants that
are published but not listed in `systems.json`. Rules, coordinates, phases and the role spots common
to all systems are in [positioning-reference.md](positioning-reference.md). Every coordinate here
was checked against the files on 2026-12-07.

---

## 1. The system

Two setters line up opposite each other, so one is always in the front row. The **front-row setter
sets**; the back-row setter defends. There are two front-row attackers in every rotation and no
opposite. No setter ever runs up from the back row.

## 2. Lineup

Z1 → Z6 in key 1, which is also the service order: **S1, M1, H2, S2, M2, H1**.

| Key | Z1 | Z2 | Z3 | Z4 | Z5 | Z6 | Front row |
|---|---|---|---|---|---|---|---|
| 1 | S1 | M1 | H2 | S2 | M2 | H1 | S2, H2, M1 |
| 6 | M1 | H2 | S2 | M2 | H1 | S1 | M2, S2, H2 |
| 5 | H2 | S2 | M2 | H1 | S1 | M1 | H1, M2, S2 |
| 4 | S2 | M2 | H1 | S1 | M1 | H2 | S1, H1, M2 |
| 3 | M2 | H1 | S1 | M1 | H2 | S2 | M1, S1, H1 |
| 2 | H1 | S1 | M1 | H2 | S2 | M2 | H2, M1, S1 |

Front row is listed left to right (Z4, Z3, Z2). The Z1 player serves. S2 sets in keys 1, 6 and 5;
S1 sets in keys 4, 3 and 2.

The middle follows the setter here (S, M, H). The 5-1 and 6-2 files use the other order (S, H, M).

## 3. Libero

None in the live file. The two variant files are in the [appendix](#9-appendix-libero-variants).

## 4. Serving phases

**`servingBase`:** everyone on their zone spot.

**`servingServe`:** the shared drift. The back-row setter goes to right back `[780,580]`, the
back-row middle to left back `[200,620]`.

| Key | Front-row setter | Back-row setter | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S2 Z4 [594,100] | S1 Z1 serves | H2 Z3 [306,100] | H1 Z6 [468,720] | M1 Z2 [468,100] | M2 Z5 [200,620] |
| 6 | S2 Z3 [616,100] | S1 Z6 [780,580] | H2 Z2 [306,100] | H1 Z5 [468,720] | M2 Z4 [439,100] | M1 Z1 serves |
| 5 | S2 Z2 [580,100] | S1 Z5 [780,580] | H1 Z4 [320,100] | H2 Z1 serves | M2 Z3 [450,100] | M1 Z6 [200,620] |
| 4 | S1 Z4 [594,100] | S2 Z1 serves | H1 Z3 [306,100] | H2 Z6 [468,720] | M2 Z2 [468,100] | M1 Z5 [200,620] |
| 3 | S1 Z3 [616,100] | S2 Z6 [780,580] | H1 Z2 [306,100] | H2 Z5 [468,720] | M1 Z4 [439,100] | M2 Z1 serves |
| 2 | S1 Z2 [580,100] | S2 Z5 [780,580] | H2 Z4 [320,100] | H1 Z1 serves | M1 Z3 [450,100] | M2 Z6 [200,620] |

**`servingSwitch`:** the shared role spots, no exceptions. The back-row setter takes right back
`[700,600]`, the back-row middle left back `[200,600]`.

## 5. Receiving phases

**`receivingBase`:** everyone on their zone spot.

**`receivingPass`** (serve receive)

| Key | Front-row setter | Back-row setter | Front-row OH | Back-row OH | Front-row middle | Back-row middle |
|---|---|---|---|---|---|---|
| 1 | S2 Z4 [60,60] | S1 Z1 [700,600] | H2 Z3 [200,100] | H1 Z6 [450,700] | M1 Z2 [400,100] | M2 Z5 [200,600] |
| 6 | S2 Z3 [400,100] | S1 Z6 [450,700] | H2 Z2 [650,100] | H1 Z5 [200,600] | M2 Z4 [100,100] | M1 Z1 [700,600] |
| 5 | S2 Z2 [600,100] | S1 Z5 [200,600] | H1 Z4 [100,100] | H2 Z1 [700,600] | M2 Z3 [350,100] | M1 Z6 [450,700] |
| 4 | S1 Z4 [60,60] | S2 Z1 [700,600] | H1 Z3 [200,100] | H2 Z6 [450,700] | M2 Z2 [400,100] | M1 Z5 [200,600] |
| 3 | S1 Z3 [400,100] | S2 Z6 [450,700] | H1 Z2 [650,100] | H2 Z5 [200,600] | M1 Z4 [100,100] | M2 Z1 [700,600] |
| 2 | S1 Z2 [600,100] | S2 Z5 [200,600] | H2 Z4 [100,100] | H1 Z1 [700,600] | M1 Z3 [350,100] | M2 Z6 [450,700] |

- **Back row:** all three stay on their zone spots in every key and form the passing line, the
  back-row setter included.
- **Front row:** all three stay at the net. Their shape depends on where the front-row setter is:

| Front-row setter in | Keys | Setter | Other two | Shape |
|---|---|---|---|---|
| Z4 | 1, 4 | `[60,60]` | OH (Z3) `[200,100]`, middle (Z2) `[400,100]` | Left stack |
| Z3 | 6, 3 | `[400,100]` | Middle (Z4) `[100,100]`, OH (Z2) `[650,100]` | Spread |
| Z2 | 5, 2 | `[600,100]` | OH (Z4) `[100,100]`, middle (Z3) `[350,100]` | Spread, setter already right |

**`receivingSet`**

| Role | Spot | Exceptions |
|---|---|---|
| Front-row setter | `[600,100]` | |
| Front-row OH | `[0,300]` | |
| Front-row middle | `[450,300]` | |
| Back-row setter | `[700,600]` | |
| Back-row OH | `[450,600]` | Keys 6, 3: `[350,700]` |
| Back-row middle | `[200,600]` | Keys 6, 3: `[450,600]`. Keys 5, 2: `[200,650]` |

**`receivingAttack`:** the same in all six keys.

| Role | Spot |
|---|---|
| Front-row setter | `[600,100]` |
| Front-row OH | `[100,100]` (left pin) |
| Front-row middle | `[450,100]` |
| Back-row setter | `[840,300]` |
| Back-row OH | `[450,300]` (pipe) |
| Back-row middle | `[200,600]` |

**`receivingSwitch`:** identical to `servingSwitch` in all six keys.

## 6. Relation to the other systems

The role spots come from the 5-1, with these substitutions:

| 5-1 | 4-2 |
|---|---|
| Front-row setter | Front-row setter |
| Back-row opposite | Back-row setter (right back, then `[840,300]` in the attack) |
| Back-row middle or libero | Back-row middle (left back) |
| Front-row opposite, back-row setter | Do not exist |

Because no setter comes up from the back row, nothing blocks the front-row OH from crossing: the OH
is on the left pin `[100,100]` in `receivingAttack` in all six keys. The 5-1 exception in key 1 has
no equivalent here.

## 7. Open questions

Places where the data is uneven or differs from what the site says. Each is the owner's call.

1. **Serve receive is the simplest possible:** the back row passes from its zone spots and the
   back-row setter stands in the passing line; no front-row player leaves the net. Both ways are
   played, so `/4-2-rotation` now says the diagrams show the back row passing and that many teams
   also drop the two front-row hitters back (owner, 2026-12-07). The data is unchanged.
2. **Setter in Z3 (keys 6, 3)** stands at `[400,100]`, left of the zone spot and further from the
   setting spot `[600,100]`.
3. **`receivingSet`, back row:** keys 6 and 3 put the OH at `[350,700]` and the middle at
   `[450,600]`; keys 5 and 2 put the middle at `[200,650]`. The other keys use `[450,600]` and
   `[200,600]`.
4. **The two libero files** are still published although the viewer no longer lists them.

## 8. Verification

- `node tools/validate-rotation.js rotations/4-2.json`: all checks pass (2026-12-07). The same holds
  for `4-2-L-Setter.json` and `4-2-L-Middle.json`.
- `node tools/check-rules.js`: the rule self-test passes; it fails if any rotation file has a fault or a
  tight pair.
- `node tools/position-tables.js rotations/4-2.json`: prints the tables above plus the phases that
  are summarised by role here.

## 9. Appendix: libero variants

Both files keep the base lineup and the base front row. Only the back row changes. In both, the
libero is on in all six keys when receiving, and off when the player it replaces is in Z1 and has to
serve.

| | `4-2-L-Setter.json` | `4-2-L-Middle.json` |
|---|---|---|
| Libero replaces | Back-row setter | Back-row middle |
| Off when serving in | Keys 1, 4 | Keys 6, 3 |
| Base phases and `receivingPass` | Libero on the setter's spot | Libero on the middle's spot |
| `servingServe` | Libero `[175,620]`; a middle in Z6 stays at `[450,700]` (keys 5, 2) | Libero `[175,620]` |
| Switch phases | Libero left back `[200,600]`, **middle right back `[700,600]`** | Libero left back `[200,600]`, setter right back `[700,600]` |
| `receivingSet` | Libero `[200,600]`, middle `[700,600]` | Libero `[200,600]` in every key, setter `[700,600]` |
| `receivingAttack` | Libero `[200,600]`, middle `[700,600]`, nobody at `[840,300]` | Libero `[200,600]`, setter `[840,300]` |
| Back-row passers | Libero, OH, middle | Libero, OH, and the back-row setter still in the line |

When the libero is off (serving in the keys above), the three serving phases match the base file.

Replacing the setter takes the weakest passer out of the back row. Replacing the middle keeps the
habit teams already have from the 5-1.
