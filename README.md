# Volleyball Rotation System

A visual tool for viewing and editing volleyball player rotations across different offensive systems. Designed for coaches, players, and analysts who need to plan, review, or teach court positioning for every phase of play.

**Live demo:**
- **Viewer:** [https://volleyball-rotations.com](https://volleyball-rotations.com)
- **Editor:** [https://volleyball-rotations.com/editor](https://volleyball-rotations.com/editor)
- **Learn:** [https://volleyball-rotations.com/learn](https://volleyball-rotations.com/learn)
- **Quiz:** [https://volleyball-rotations.com/quiz](https://volleyball-rotations.com/quiz)

## Overview

The app has four parts, plus guide pages:

- **Viewer** (`index.html`) - Interactive court display for reviewing rotations during practice or games, with an optional 3D court
- **Editor** (`editor.html`) - Drag-and-drop editor for creating and modifying rotation files
- **Learn** (`learn.html`) - Hub for volleyball rotations, player roles, court zones, overlap rules (FIVB 7.4), and the libero — verified against the FIVB 2025-2028 rulebook. It links to the guide pages: `5-1-rotation.html`, `4-2-rotation.html`, `6-2-rotation.html`, `serve-receive.html` and `overlap-rules.html`
- **Quiz** (`quiz.html`) - Interactive rules quiz with 117 questions across General Rules and Rotations categories. Randomised per session, answer locking with FIVB rule references, score tiers (Bronze/Silver/Gold), and downloadable PDF diploma

All pages run entirely in the browser with no server or dependencies required. Just open the HTML files directly or host them on any static server (GitHub Pages, etc.).

## Viewer

The viewer displays player positions on a volleyball court for any combination of:

- **System** - The offensive system. Available systems: 5-1, 4-2, 6-2. Select from the dropdown at the top.
- **Mode** - Serving or Receiving
- **Phase** - The stage of play (Base, Serve/Pass, Set, Attack, Switch). Available phases vary by mode and system.
- **Setter position** - Which rotation the team is in (zones 1-6). The 2x3 grid at the bottom mirrors the court layout.

### Controls

| Control | Location | Description |
|---------|----------|-------------|
| System dropdown | Title row | Switch between rotation systems |
| Serving / Receiving | Below the court | Toggle between modes |
| Phase buttons | Below the court | Select the phase of play |
| Zone grid (1-6) | Bottom bar | Select which rotation (setter position) |
| Settings button | Top left of the court | Zone numbers, bench, movement arrows (Off / From Base / Previous), arrow style and opacity. Saved on the device. |
| Play | Bottom left of the court | Steps through the phases of the current mode |
| 2D / 3D | Top right of the court | Switches between the flat court and an optional 3D court (drag to look around, pinch to zoom) |
| `?` | Title row | Opens the help panel |
| PDF | Beside the system name | Downloads the printable cheat sheet (5-1 and 6-2) |

Click any player to follow them: the other players dim and only that player's movement arrow is shown. Click the player again, or the floor, to clear.

### Sharing a view

The address bar keeps the current view, so a link opens the court exactly as you see it, for example `https://volleyball-rotations.com/?system=5-1&zone=3&mode=receiving&phase=pass`. Add `&view=3d` to open it on the 3D court.

## Editor

The editor lets you create rotation data from scratch or modify existing files. Open `editor.html` in a browser.

### Recommended workflow

The fastest way to get started is to **import an existing system from the library** and adapt it rather than building from scratch. The built-in systems (5-1, 4-2, 6-2) provide a complete set of players, phases, and positions — change what you need and export.

### Getting started

1. **Import from library** - Click **Library** to load any existing rotation from the `/rotations` folder as a starting point
2. **Import from file** - Click **Import** to upload a `.json` rotation file from your device
3. **Start fresh** - The editor opens with a blank template. Add players in the right sidebar, configure phases, then drag players into position for each combination.

All imports reset completion tracking so you can review everything from scratch.

### Mobile editing

On mobile devices (screens < 900px), the editor uses a **tab-based layout** for better usability:

- Three tabs at the top: **Court**, **Players**, **Config**
- Only one panel is visible at a time, giving the court full screen width
- Larger touch targets on player circles for easier dragging
- Tap a tab to switch between panels

This mobile layout makes it practical to create and edit rotations on phones and tablets.

### Navigation

The editor uses a navigation bar above the court with two **phase bubbles** side-by-side:

```
┌─ SERVING ─────────────┐  ┌─ RECEIVING ──────────────────────────┐
│ [Base] [Serve] [Switch]│  │ [Base] [Pass] [Set] [Attack] [Switch]│
└────────────────────────┘  └──────────────────────────────────────┘
```

Click any phase button to select it. The mode is set automatically based on which group you click. The active mode's bubble gets a highlighted border.

Below the phases is a **zone grid** (2x3, matching the court layout) for selecting the setter rotation, with a compact **checkmark button** beside it to mark the current slot as done:

```
SETTER  [4] [3] [2]  [✓]    0 / 48
        [5] [6] [1]
```

Each unique combination of mode + phase + setter zone is one "slot" that needs player positions defined.

### Editing positions

- **Drag players** on the court to set their positions
- **Right sidebar** shows the player roster - add, remove, or edit players (name, label, role, libero flag)
- The **bench area** (left side of court) is for substituted-out players. Drag a player there to bench them.

### Completion tracking

Since there are many combinations to fill in (e.g., 8 phases x 6 zones = 48 slots for a typical 5-1), the editor includes a completion tracker to help you keep track of your progress:

1. Set up positions for a mode + phase + zone combination
2. Click the **✓** button to mark that slot as complete
3. The zone button turns green with a checkmark
4. When all 6 zones in a phase are done, the phase button turns green
5. The **progress counter** shows how many slots are done out of the total

Completion state is saved in your browser's localStorage and persists across page reloads. It is editor-only metadata and is not included in exported files.

### FIVB position checks

The editor checks player positions against the FIVB rules as you drag:

- **Overlap (Rule 7.4).** In the receiving Base and Pass phases, a player on the wrong side of the player in front of or behind them, or of another player in the same row, is listed as a fault with its rule number.
- **Tight.** Two players who are legal but level or within 30 cm get one grey "Tight" line. The rule judges feet and sets no distance; the editor only knows one point per player.
- **Inside the court (Rule 7.4).** At the service hit every player except the server must be inside the court.
- **Libero (Rules 19.3.1.1 and 19.3.1.3).** In any phase, a libero standing in for a front-row player or for the server is a fault.

The same rules run from the command line (`node tools/validate-rotation.js rotations/5-1.json`). They live in one file, `js/rotation-rules.js`, and are written out in `tools/positioning-reference.md`.

### Copy positions

Click **Copy From...** in the top bar to copy all player positions from one phase/zone to another. This is useful when consecutive phases share similar positioning - copy first, then make adjustments.

### Phase configuration

In the right sidebar under **Phases**, you can add or remove phases for each mode. Click the `+` button next to a mode to add a phase, or click `x` on a phase tag to remove it. Small completion dots next to each phase tag show per-zone completion status at a glance.

### Export

Click **Export** in the top bar to download the rotation data as a `.json` file. The exported file can be:
- Loaded back into the editor later for further editing
- Placed in the `rotations/` folder and registered in `systems.json` for the viewer to use

### Reset

Click **Reset** to clear all data and start over. This also clears all completion tracking.

## Quiz

The quiz tests knowledge of volleyball rules based on the FIVB Official Volleyball Rules 2025-2028. Open `quiz.html` in a browser.

### Categories

| Category | Pool | Questions per quiz |
|----------|------|--------------------|
| General Rules | 89 questions | 20 (randomised) |
| Rotations & Positioning | 28 questions | 10 (randomised) |
| Full Exam | All 117 questions | 25 (randomised) |

### How it works

1. Pick a category — questions are randomised from the pool each session
2. Select an answer and click **Submit** — the question locks and shows the correct answer, explanation, and FIVB rule reference
3. Navigate freely with Prev/Next or the question grid — locked answers can be reviewed but not changed
4. When all questions are answered, click **See Results**
5. Results show your score, a tier badge, and (if you pass) a downloadable PDF diploma

### Diploma tiers

| Tier | Threshold |
|------|-----------|
| Bronze | 70%+ |
| Silver | 80%+ |
| Gold | 90%+ |

The diploma is generated entirely client-side (no server) using jsPDF. It includes your name, score, tier, date, and a FIVB rules attribution.

### Adding or editing questions

Questions are stored in `data/quiz-questions.json`. Each question follows this structure:

```json
{ "id": 1, "type": "multiple", "category": "general",
  "question": "What is the official net height for men's volleyball?",
  "options": ["2.24 m", "2.35 m", "2.43 m", "2.50 m"],
  "correct": 2,
  "explanation": "The net height for men is 2.43 m.",
  "rule": "FIVB Rule 2.1.1" }
```

- `type`: `"multiple"` (4 options) or `"truefalse"`
- `category`: `"general"` or `"rotations"`
- `correct`: index into `options` array (for multiple), or `true`/`false` (for truefalse)

## Rotation data format

Rotation files are JSON with this structure:

```json
{
  "name": "5-1",
  "description": "5-1 rotation system with 1 setter and 5 hitters",
  "players": [
    { "id": "s", "label": "S", "role": "setter" },
    { "id": "h1", "label": "H1", "role": "outside" },
    { "id": "l", "label": "L", "role": "libero", "isLibero": true }
  ],
  "phases": {
    "serving": ["base", "serve", "switch"],
    "receiving": ["base", "pass", "set", "attack", "switch"]
  },
  "positions": {
    "servingBase": {
      "1": { "s": [700, 600], "h1": [200, 100] },
      "2": { "s": [700, 100], "h1": [450, 100] }
    }
  }
}
```

- **Coordinate system** - Positions use a 900x900 unit grid. `[0, 0]` is the top-left of the court (net side, left edge). Use `x = -64` to place a player on the bench.
- **Position keys** follow the pattern `[mode][Phase]`, e.g., `servingBase`, `receivingAttack`.
- **Setter zone keys** (`"1"` through `"6"`) represent which zone the setter occupies in that rotation.

## Adding a new system to the viewer

1. Create your rotation JSON file using the editor or by hand
2. Save it in the `rotations/` folder (e.g., `rotations/my-system.json`)
3. Add the filename (without `.json`) to `rotations/systems.json`:
   ```json
   ["5-1", "4-2", "my-system"]
   ```
4. The viewer will pick it up automatically on next load

## Local development

If opening the files directly doesn't work (some browsers block local `fetch` requests), use a local server:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve
```

Then open `http://localhost:8000`. The live site serves pages without the `.html` extension (`/editor`); on a simple local server, use the file names (`/editor.html`).

## Project structure

```
index.html              Viewer app
editor.html             Editor app
learn.html              Learn hub
5-1-rotation.html       Guide pages (5-1, 4-2, 6-2, serve receive, overlap rules)
4-2-rotation.html
6-2-rotation.html
serve-receive.html
overlap-rules.html
quiz.html               Rules quiz with diploma generation
llms.txt                Site summary and links for AI tools
_config.yml             GitHub Pages (Jekyll) site name, description and URL
css/glass-shared.css    Shared design tokens and components
css/styles.css          Viewer styles
css/content.css         Guide page styles
js/app.js               Viewer logic
js/court-floor.js       Hardwood 2D court (viewer and editor)
js/arrow-routing.js     Movement arrow routing
js/court3d.js           Optional 3D court (loaded only when 3D is opened)
js/editor.js            Editor logic
js/rotation-rules.js    Position rules (FIVB 7.4, libero), shared by the editor and the tools
js/quiz.js              Quiz logic
assets/
  vendor/               three.js r128 for the 3D court
  fonts/                Certificate fonts
  logo/                 Logo and icons
  diagrams/             Serve-receive diagrams for the guide pages (written by tools/build-guides.js)
  *-cheat-sheet.pdf     Printable 5-1 and 6-2 cheat sheets
data/
  quiz-questions.json   117 quiz questions (General Rules + Rotations)
rotations/
  systems.json          List of rotation systems shown in the viewer
  5-1.json              5-1 system rotation data
  4-2.json              4-2 system rotation data
  6-2.json              6-2 system rotation data
  4-2-L-Setter.json     4-2 with libero replacing back-row setter (not listed in systems.json)
  4-2-L-Middle.json     4-2 with libero replacing back-row middle (not listed in systems.json)
tools/
  validate-rotation.js  Checks a rotation file against the position rules
  check-rules.js        Self-test for the position rules and the rotation files
  position-tables.js    Prints a rotation file as role-grouped position tables
  build-guides.js       Writes the guide pages' serve-receive diagrams and tables from the rotation files
  positioning-reference.md  Coordinates, phases, the position rules and role spots shared by all systems
  5-1-analysis.md       5-1 position analysis
  4-2-analysis.md       4-2 position analysis, plus the two libero variants
  6-2-analysis.md       6-2 position analysis and its derivation from the 5-1
```

## Credits

Position data derived from [VBRotations](https://github.com/monkeysppp/VBRotations) by monkeysppp, licensed under Apache License 2.0.

## License

Apache License 2.0
