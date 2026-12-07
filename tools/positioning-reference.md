# Positioning Reference (all systems)

Rules, coordinates, phases and naming shared by every file in `rotations/` and by the three system
analyses: [5-1](5-1-analysis.md), [4-2](4-2-analysis.md), [6-2](6-2-analysis.md). Read this first.
The system files only hold what is specific to that system.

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

Teams rotate clockwise when they win back the serve, so the first setter moves Z1 → Z6 → Z5 → Z4 →
Z3 → Z2. **Every table lists the keys in that play order: 1, 6, 5, 4, 3, 2.** The Z1 player serves;
the Z2 player serves next.

## 3. Phases

| Phase | What it shows | Overlap rule applies |
|---|---|---|
| `servingBase` | Serving team on its zone spots | No (kept on zone spots for reference) |
| `servingServe` | The service hit: server behind the end line, the rest already shifted | No |
| `servingSwitch` | Ball in play: preferred defensive spots | No |
| `receivingBase` | Receiving team on its zone spots | **Yes** |
| `receivingPass` | Serve-receive formation at the service hit | **Yes** |
| `receivingSet` | After the pass: setter at the net, hitters starting their approach | No |
| `receivingAttack` | Hitters at their attack spots | No |
| `receivingSwitch` | After the attack: preferred defensive spots | No |

`receivingPass` is where players stand when the serve is hit, so every stack in it has to be legal.
All movement comes after it.

## 4. FIVB Rule 7.4 (2025-2028)

> **7.4** At the moment the ball is hit by the server, each team must be positioned within its own
> court (except the server). The players of the receiving team must be in the rotational order at
> the service hit. The players of the serving team, however, are free to occupy any position at the
> service hit.

The receiving team has seven constraints at the service hit:

| # | Rule | Constraint | In coordinates |
|---|---|---|---|
| 1 | 7.4.2.1 | Z4 in front of Z5 | `Z4.y < Z5.y` |
| 2 | 7.4.2.1 | Z3 in front of Z6 | `Z3.y < Z6.y` |
| 3 | 7.4.2.1 | Z2 in front of Z1 | `Z2.y < Z1.y` |
| 4 | 7.4.2.2 | Z4 left of Z3 | `Z4.x < Z3.x` |
| 5 | 7.4.2.2 | Z3 left of Z2 | `Z3.x < Z2.x` |
| 6 | 7.4.2.2 | Z5 left of Z6 | `Z5.x < Z6.x` |
| 7 | 7.4.2.2 | Z6 left of Z1 | `Z6.x < Z1.x` |

- Only neighbours are compared. There is no diagonal overlap (Z4 and Z6 are unrelated).
- **7.4.3:** positions are judged by the feet on the floor. Level with the other player is legal;
  otherwise at least part of one foot must be on the correct side.
- **7.4.4:** after the service hit, both teams may move anywhere on their court and free zone.
- **Libero (19.3.1):** may replace any back-row player; may not serve, block or attempt to block.

Source: FIVB Official Volleyball Rules 2025-2028, Rule 7.4, printed page 25 (a local copy of the PDF
sits in `tools/`, gitignored). https://www.fivb.com/volleyball/the-game/official-volleyball-rules/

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

- `node tools/validate-rotation.js rotations/<file>.json`: overlap, libero and serving checks.
- `node tools/position-tables.js rotations/<file>.json`: the lineup and every moving phase as
  role-grouped markdown tables. The tables in the system files are its output.
