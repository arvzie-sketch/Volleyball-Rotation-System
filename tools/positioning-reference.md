# Positioning Reference (all systems)

Rules, coordinates, phases and naming shared by every file in `rotations/` and by the three system
analyses: [5-1](5-1-analysis.md), [4-2](4-2-analysis.md), [6-2](6-2-analysis.md). Read this first.
The system files only hold what is specific to that system.

Every statement about the rules in this file is one of three kinds, and says which:

- **FIVB**: the Official Volleyball Rules 2025-2028, quoted with the rule number.
- **Model**: how our data represents the court. A consequence of storing one point per player.
- **Convention**: our own choice. Not an FIVB rule.

---

## 1. Court and coordinates

Seen from behind your own end line, looking at the net.

```
NET (y = 0)
┌───────────────────────────────────────────────┐
│  Z4 [200,100]    Z3 [450,100]    Z2 [700,100]  │  front row
│                                               │
│  Z5 [200,600]                    Z1 [700,600]  │  back row
│                  Z6 [450,700]                  │
└───────────────────────────────────────────────┘
END LINE (y = 900)                    server [700,940]
```

- `x`: 0 = left sideline, 900 = right sideline. `y`: 0 = net, 900 = end line.
- The court is 9 m by 9 m and 900 by 900 units, so **1 unit = 1 cm**.
- The six **zone spots** above are where players stand in the two base phases. Z6 sits 100 deeper
  than Z5 and Z1.
- Server: `[700,940]`. Off court (bench): `[-64,700]`. Any `x < 0` means off court.

## 2. Naming

| Term | Meaning |
|---|---|
| S, S1, S2 | Setter (one in the 5-1, two in the 4-2 and 6-2) |
| O | Opposite (5-1 only) |
| H1, H2 | Outside hitters (OH) |
| M1, M2 | Middle blockers |
| L | Libero |
| Front row / back row | Z4, Z3, Z2 / Z5, Z6, Z1 |
| Key | The rotation's name in the data: the zone of the first setter (S or S1). Key 4 is "Rotation 4" on the site. |
| Lineup | Players listed Z1 → Z6 in key 1. It is also the service order. |
| Slot | One phase in one key: the positions of every player at that moment. |

Teams rotate clockwise when they win back the serve, so the first setter moves Z1 → Z6 → Z5 → Z4 →
Z3 → Z2. **Every table lists the keys in that play order: 1, 6, 5, 4, 3, 2.** The Z1 player serves;
the Z2 player serves next.

## 3. Phases

| Phase | What it shows | Overlap pairs judged (§4.1) | Inside the court required (§4.3) |
|---|---|---|---|
| `servingBase` | Serving team on its zone spots | No | Yes, except the server |
| `servingServe` | The service hit: server behind the end line, the rest already shifted | No | Yes, except the server |
| `servingSwitch` | Ball in play: preferred defensive spots | No | No |
| `receivingBase` | Receiving team on its zone spots | **Yes** | Yes |
| `receivingPass` | Serve-receive formation at the service hit | **Yes** | Yes |
| `receivingSet` | After the pass: setter at the net, hitters starting their approach | No | No |
| `receivingAttack` | Hitters at their attack spots | No | No |
| `receivingSwitch` | After the attack: preferred defensive spots | No | No |

`receivingPass` is where players stand when the serve is hit, so every stack in it has to be legal.
All movement comes after it.

## 4. The position rules

Source for every quote: FIVB Official Volleyball Rules 2025-2028 (a local copy of the PDF sits in
`tools/`, gitignored). https://www.fivb.com/volleyball/the-game/official-volleyball-rules/

The code that checks these rules is one file, `js/rotation-rules.js`, loaded by the editor and by
the tools. §4.6 maps each rule to its check.

### 4.1 Rotational order at the service hit (FIVB 7.4)

**FIVB** (printed page 25):

> **7.4** At the moment the ball is hit by the server, each team must be positioned within its own
> court (except the server). The players of the receiving team must be in the rotational order at
> the service hit. The players of the serving team, however, are free to occupy any position at the
> service hit.
>
> **7.4.2.1** each back-row player must be positioned further back from the centre line than the
> corresponding front-row player;
>
> **7.4.2.2** the front-row players and the back-row players, respectively, must be positioned
> laterally in the order indicated in Rule 7.4.1.
>
> **7.4.3** The positions of players are determined and controlled according to the positions of
> their feet contacting the ground (the last contact with the floor fixes the player's position)
>
> **7.4.3.1** each back-row player must be level with or have at least a part of one foot further
> from the centre line than the front foot of the corresponding front-row player;
>
> **7.4.3.2** each right (left) side player must be level with or have at least a part of one foot
> closer to the right (left) sideline than the foot further from the right (left) side line of the
> other players in that row.
>
> **7.4.4** After the service hit, the players of both teams may move around and occupy any
> position on their court and the free zone.

That gives the receiving team nine pairs to keep at the service hit: each front-row player with
the player behind (three), and every two players of the same row (three per row).

| # | Rule | Pair | In coordinates, the correct side is |
|---|---|---|---|
| 1 | 7.4.2.1 | Z4 in front of Z5 | `Z4.y <= Z5.y` |
| 2 | 7.4.2.1 | Z3 in front of Z6 | `Z3.y <= Z6.y` |
| 3 | 7.4.2.1 | Z2 in front of Z1 | `Z2.y <= Z1.y` |
| 4 | 7.4.2.2 | Z4 left of Z3 | `Z4.x <= Z3.x` |
| 5 | 7.4.2.2 | Z3 left of Z2 | `Z3.x <= Z2.x` |
| 6 | 7.4.2.2 | Z4 left of Z2 | `Z4.x <= Z2.x` |
| 7 | 7.4.2.2 | Z5 left of Z6 | `Z5.x <= Z6.x` |
| 8 | 7.4.2.2 | Z6 left of Z1 | `Z6.x <= Z1.x` |
| 9 | 7.4.2.2 | Z5 left of Z1 | `Z5.x <= Z1.x` |

**Our reading of the foot wording** (7.4.3.1 and 7.4.3.2):

| Direction | Who is compared | Legal when | A fault only when |
|---|---|---|---|
| Front to back | The back-row player against the front-row player's **front foot** (the one nearest the net) | Level, or any part of one foot is further from the net than that front foot | The back-row player is completely nearer the net than that front foot |
| Sideways | The side player against each other player in the row: that player's **far foot** (the one furthest from the side player's sideline) | Level, or any part of one foot is nearer the sideline than that far foot | The side player is completely on the wrong side of that far foot |

- **Level is legal**, in both directions. "Part of one foot on the correct side" is a second way to
  be legal, not an extra condition.
- **There is no minimum distance.** The rule names feet, not a gap. Two players can overlap by about
  a foot length and still be legal; whether they are is the referee's call.
- **No diagonal rule.** A front-row player is tied to the back-row player directly behind and to the
  players in the same row, and to nobody else. Z4 has no rule against Z6 or Z1: Z4 may stand behind
  either, or to the right of Z6.
- **The two side players of a row are a pair too** (pairs 6 and 9). 7.4.3.2 compares a side player
  with "the other players in that row", not only the centre one. So "only your adjacent neighbours"
  is not quite the rule: Z4 must not be right of Z2, and Z5 must not be right of Z1. With one point
  per player and all six on court these two follow from the pairs beside them. With real feet they
  do not always: a centre player in a wide stance can be legal against both side players while the
  side players have crossed. The code checks them directly.
- **The serving team is free** at the service hit, inside its own court (7.4, §4.3). After the hit
  both teams are free (7.4.4).
- Breaking this is a **positional fault** (7.5): the other team gets a point and the serve.

### 4.2 How the data models it

- **Model: one point per player.** The data has no feet and no stance. The point is where the
  player stands.
- **Model: wrong side is a fault.** A point on the wrong side of a player it is paired with, by any
  distance, is reported as a fault. On a real court some of those would still be legal (a staggered stance can
  cover about a foot length), but a diagram cannot show a stance, so the data may not rely on one.
- **Convention: tight.** Level, or on the correct side by less than **30 cm**, is reported as
  *tight*: legal, but closer than a point can judge. 30 cm is about one foot length. The editor
  shows a tight pair as one grey line under a still-green panel. Our own rotation files keep at
  least 30 cm on every pair; the smallest gap in them is 60 cm.
- **Model: which phases.** The pairs are judged in `receivingBase` and `receivingPass`, the two
  phases that show the receiving team at the service hit (§3).

### 4.3 Inside the court (FIVB 7.4, 1.3.2, 1.3.3)

- **FIVB:** "each team must be positioned within its own court (except the server)" at the service
  hit (7.4). This holds for the serving team too: free to occupy any position, but on its own
  court. "Both side lines and end lines are drawn inside the dimensions of the playing court"
  (1.3.2) and the centre line belongs "to both courts equally" (1.3.3), so a player on a line is
  inside.
- **Model:** inside means `0 <= x <= 900` and `0 <= y <= 900`. It is checked in the four phases
  that show a team at or before the service hit (§3). The Z1 player of the serving team is the
  server and is exempt.
- **Model:** a player left of the left sideline cannot be expressed, because any `x < 0` means
  bench.
- **Convention:** the server is drawn at `[700,940]` in `servingServe`. FIVB requires the server to
  be behind the end line and inside the 9 m wide service zone (12.4.3, 1.4.2).
- **Limit:** the server's own spot is not judged by the rules file. `validate-rotation.js` warns
  when the server is not behind the end line in `servingServe`, and nothing checks the service
  zone's width. A libero with no certain zone (§4.4) is not judged either.

### 4.4 The libero (FIVB 19.3.1)

**FIVB** (printed page 42):

> **19.3.1.1** The Libero is allowed to replace any player in a back row position.
>
> **19.3.1.3** He/she may not serve, block or attempt to block.

- **Model:** the libero is on court when its `x >= 0`; the lineup player it replaced is the one
  lineup player who is off the court (on the bench, or missing from the slot). The libero then
  counts as standing in that player's zone for every check in this section.
- **Check:** that zone must be 5, 6 or 1 (19.3.1.1). In a serving phase it must not be zone 1,
  because that player serves (19.3.1.3). So when a middle rotates to Z1 and serves, the libero is
  off for all three serving phases.
- **Model: when unsure, silent.** If the libero is on court and no lineup player, or more than one,
  is off the court, the data does not say who was replaced. The libero then has no zone: the libero
  checks report nothing, and no pair and no court check includes the libero. Such a slot does not
  have six players on court, so `validate-rotation.js` still reports it (§4.5).

### 4.5 Rotation and the lineup (FIVB 7.3.1, 7.6.2)

**FIVB** (printed pages 24 and 26):

> **7.3.1** There must always be six players per team in play. The team's starting line-up
> indicates the rotational order of the players on the court. This order must be maintained
> throughout the set.
>
> **7.6.2** When the receiving team has gained the right to serve, its players rotate one position
> clock-wise: the player in position 2 rotates to position 1 to serve, the player in position 1
> rotates to position 6, etc.

- **Model: the lineup is not stored.** It is read from the key-1 base positions: each zone spot
  takes the nearest player not yet used. The libero is never a lineup player; if the libero is on
  court in that slot, the benched player takes the libero's place for the reading.
- **Model: zones.** In key `k` the first lineup player is in zone `k`, and the player in zone `z` is
  `lineup[(z - k) mod 6]`.
- **Limit of the reading.** It assumes the key-1 base positions are near the zone spots, and that at
  most one non-libero player is on the bench there. A file that breaks either can be read wrongly.
  Storing the lineup in the file would remove the guess; it is not done yet.

### 4.6 Rule, check, proof

Each rule is enforced by one function in `js/rotation-rules.js` and proved by named cases in
`tools/check-rules.js`. `checkSlot()` runs the first five rows on one slot.

| Rule | Function | Result | Shown in the editor | Cases in `check-rules.js` |
|---|---|---|---|---|
| 7.4.2.1, 7.4.2.2: the nine pairs | `overlapResults()` | fault `overlap` | Red line with the rule number | "overlap, wrong side", "the two side players of a row" |
| 7.4.3.1, 7.4.3.2: level and close | `overlapResults()` | `tight` (legal) | One grey line | "overlap, level and margin" |
| 7.4: inside the court | `courtResults()` | fault `outside-court` | Red line | "inside the court at the service hit" |
| 19.3.1.1: libero in the back row only | `liberoResults()` | fault `libero-front-row` | Red line, in any phase | "the libero" |
| 19.3.1.3: libero may not serve | `liberoResults()` | fault `libero-serves` | Red line, serving phases | "the libero" |
| 7.3.1: six in play | `countResults()` | fault `not-six` | Not shown (a half-built rotation would trigger it) | "six on court" |
| 7.6.2: clockwise rotation | `zoneMap()` | (used by every check) | | "zone maths" |

To change a rule: change this section, then `js/rotation-rules.js`, then the cases, and run
`node tools/check-rules.js`.

### 4.7 Our conventions (not FIVB)

| Convention | Where it is checked |
|---|---|
| Tight margin of 30 cm (§4.2), in `receivingBase` and `receivingPass` | `check-rules.js` fails if any of our files has a tight pair; `validate-rotation.js` prints `TIGHT` |
| Both base phases have everyone exactly on their zone spot | `position-tables.js`, "Checks" |
| `servingBase` shows the serving team in rotational order, although FIVB leaves it free (wrong side only; tight does not count there) | `validate-rotation.js` prints `CONVENTION`; `check-rules.js` fails on it |
| The server stands behind the end line in `servingServe` | `validate-rotation.js` warning |
| Bench is any `x < 0`, drawn at `[-64,700]` | (the meaning of the data) |

## 5. Role spots shared by all three systems

Checked against `5-1.json`, `4-2.json` and `6-2.json`. Each system file lists only its exceptions.

**After the switch** (`servingSwitch`, `receivingSwitch`)

| Row | Left | Centre | Right |
|---|---|---|---|
| Front | OH `[200,100]` | Middle `[450,100]` | Setter or opposite `[700,100]` |
| Back | Libero or middle `[200,600]` | OH `[450,700]` (pipe) | Setter or opposite `[700,600]` |

**Serving team at the service hit** (`servingServe`): players have already drifted most of the way
to those spots, which Rule 7.4 allows.

| Role | Front row | Back row |
|---|---|---|
| OH | `x` 292-320, `y` ≈ 100 | `[450-468, 700-724]` |
| Middle | `x` 439-468, `y` ≈ 100 | `[200,620]` (4-2), otherwise the libero |
| Setter or opposite | `x` 580-616, `y` ≈ 100 | `x` 780-803, `y` 425-662 |
| Libero | | `[155-200, 576-637]` |

**Receiving team after the pass**

| Role | `receivingSet` | `receivingAttack` |
|---|---|---|
| The setter who sets | `[600,100]` | `[600,100]` |
| Front-row OH | `[0,300]` (wide left) | `[100,100]` (left pin) |
| Front-row middle | `[450,300]` | `[450,100]` |
| Front-row right-side hitter (5-1 opposite, 6-2 front-row setter) | `[900,300]` (wide right) | `[800,100]` (right pin) |
| Back-row OH | `[450,600]` | `[450,300]` (pipe) |
| Back-row right-side player (5-1 opposite, 4-2 back-row setter) | `[850,600]` (5-1), `[700,600]` (4-2) | `[840,300]` |

**The one standing exception:** when the back-row setter starts in Z1 (5-1 key 1; 6-2 keys 1 and 4)
the front-row OH is in Z2 and the right-side hitter in Z4. They attack from the side they start on
(OH right, right-side hitter left) instead of crossing each other and the setter coming up from Z1.

## 6. Tools

- `js/rotation-rules.js`: the rules of §4 as code. The editor and every tool below load this one
  file; nothing else in the project decides what is legal.
- `node tools/check-rules.js`: the self-test. One small formation per rule with the result it must
  give, then every rotation file, which must have no fault and no tight pair. Run it after any
  change to the rules file or to `rotations/*.json`.
- `node tools/validate-rotation.js rotations/<file>.json`: a report on one file. Structure first
  (every player present in every slot), then the rules of §4, then our conventions of §4.7.
- `node tools/position-tables.js rotations/<file>.json`: the lineup and every moving phase as
  role-grouped markdown tables. The tables in the system files are its output.
- `node tools/build-guides.js`: writes the serve-receive diagrams (`assets/diagrams/`) and the
  position tables on the guide pages from the rotation files, between `build-guides` marker
  comments. `--check` changes nothing and names any page or diagram that is out of date.
  `check-rules.js` runs that check, so re-run the builder after changing `rotations/*.json` or
  `js/arrow-routing.js`. The word rules are in the builder's `where()` and `then()`.
