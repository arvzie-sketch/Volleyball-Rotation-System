/**
 * Rotation Editor (Redesigned UI)
 * A flexible tool for creating and editing volleyball rotation systems
 * Matches main app design system
 */

// Constants
const SCALE = 250 / 900;
const COURT_OFFSET_X = 25;
const COURT_OFFSET_Y = 32;
const PLAYER_RADIUS = 18;
const BENCH_X = 12;

// Token colours: dark token with a white ring; setter yellow, libero white.
// Yellow (#ffc93c = --accent) also marks the selected / dragged player, as a dashed ring.
const COLORS = {
  player: '#101316',
  setter: '#ffc93c',
  libero: '#ffffff',
  ring: '#ffffff',
  text: '#ffffff',
  textOnLight: '#101316',
  select: '#ffc93c'
};

// Nav grid: phase columns line up by meaning — Base | Serve/Pass | Set | Attack | Switch
const PHASE_SLOTS = { base: 0, serve: 1, pass: 1, set: 2, attack: 3, switch: 4 };
const NAV_SLOT_COUNT = 5;

// Default rotation template
const DEFAULT_ROTATION = {
  name: 'New Rotation',
  description: 'Custom rotation system',
  players: [
    { id: 's', label: 'S', role: 'setter' },
    { id: 'o', label: 'O', role: 'opposite' },
    { id: 'h1', label: 'H1', role: 'outside' },
    { id: 'h2', label: 'H2', role: 'outside' },
    { id: 'm1', label: 'M1', role: 'middle' },
    { id: 'm2', label: 'M2', role: 'middle' }
  ],
  phases: {
    serving: ['base', 'serve', 'switch'],
    receiving: ['base', 'pass', 'set', 'attack', 'switch']
  },
  positions: {}
};

// Available phases for each mode
const AVAILABLE_PHASES = ['base', 'serve', 'pass', 'set', 'attack', 'switch'];

// App state
const state = {
  rotation: null,
  currentMode: 'serving',
  currentPhase: 'base',
  currentSetter: 1,
  selectedPlayer: null,
  draggingPlayer: null,
  dragOffset: { x: 0, y: 0 },
  editingPlayer: null,
  completion: {}  // { "servingBase": { "1": true, ... }, ... }
};

// Player elements cache
let playerElements = {};

// ==========================================
// INITIALIZATION
// ==========================================

function init() {
  loadFromStorage();
  loadCompletionState();
  initEventHandlers();
  initMobileTabs();
  renderPlayerList();
  renderPhaseConfig();
  renderNavigation();
  renderCourtPlayers();
  updatePositionInfo();
}

// Load rotation from localStorage or use default
function loadFromStorage() {
  const saved = localStorage.getItem('rotation-editor-data');
  if (saved) {
    try {
      state.rotation = JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved data:', e);
      state.rotation = JSON.parse(JSON.stringify(DEFAULT_ROTATION));
    }
  } else {
    state.rotation = JSON.parse(JSON.stringify(DEFAULT_ROTATION));
  }

  // Ensure positions object exists
  if (!state.rotation.positions) {
    state.rotation.positions = {};
  }

  // Update header inputs
  document.getElementById('system-name').value = state.rotation.name;
  document.getElementById('system-desc').value = state.rotation.description;
}

// Save to localStorage
function saveToStorage() {
  state.rotation.name = document.getElementById('system-name').value;
  state.rotation.description = document.getElementById('system-desc').value;
  localStorage.setItem('rotation-editor-data', JSON.stringify(state.rotation));
}

// ==========================================
// COMPLETION TRACKING
// ==========================================

function loadCompletionState() {
  const saved = localStorage.getItem('rotation-editor-completion');
  if (saved) {
    try {
      state.completion = JSON.parse(saved);
    } catch (e) {
      state.completion = {};
    }
  } else {
    state.completion = {};
  }
}

function saveCompletionState() {
  localStorage.setItem('rotation-editor-completion', JSON.stringify(state.completion));
}

function clearCompletionState() {
  state.completion = {};
  saveCompletionState();
}

// Toggle completion for current mode+phase+setter
function toggleCompletion() {
  const key = getPhaseKey();
  if (!state.completion[key]) {
    state.completion[key] = {};
  }
  const setterStr = String(state.currentSetter);
  state.completion[key][setterStr] = !state.completion[key][setterStr];
  saveCompletionState();
  updateNavVisuals();
  renderPhaseConfig();
}

// Check if a specific zone is marked complete
function isZoneComplete(mode, phase, setter) {
  const key = mode + phase.charAt(0).toUpperCase() + phase.slice(1);
  return !!(state.completion[key] && state.completion[key][String(setter)]);
}

// Check if all 6 zones for a phase are complete
function isPhaseComplete(mode, phase) {
  for (let z = 1; z <= 6; z++) {
    if (!isZoneComplete(mode, phase, z)) return false;
  }
  return true;
}

// Get completion count: { done, total }
function getCompletionCount() {
  let done = 0;
  let total = 0;
  ['serving', 'receiving'].forEach(mode => {
    const phases = state.rotation.phases[mode] || [];
    phases.forEach(phase => {
      for (let z = 1; z <= 6; z++) {
        total++;
        if (isZoneComplete(mode, phase, z)) done++;
      }
    });
  });
  return { done, total };
}

// Remove completion entries for a specific phase
function removeCompletionForPhase(mode, phase) {
  const key = mode + phase.charAt(0).toUpperCase() + phase.slice(1);
  delete state.completion[key];
  saveCompletionState();
}

// ==========================================
// NAVIGATION (Phase Buttons + Zone Grid)
// ==========================================

// Place a mode's phases into the five nav columns; empty cells are null.
// A custom set that doesn't fit the standard columns falls back to plain order.
function layoutPhaseSlots(phases) {
  const slots = new Array(NAV_SLOT_COUNT).fill(null);
  for (const phase of phases) {
    const i = PHASE_SLOTS[phase];
    if (i === undefined || slots[i] !== null) {
      const seq = phases.slice();
      while (seq.length < NAV_SLOT_COUNT) seq.push(null);
      return seq;
    }
    slots[i] = phase;
  }
  return slots;
}

// Render the full navigation bar (phase buttons + zone grid)
function renderNavigation() {
  const container = document.getElementById('nav-phases');
  container.innerHTML = '';

  ['serving', 'receiving'].forEach(mode => {
    const group = document.createElement('div');
    group.className = 'nav-mode-group';
    if (state.currentMode === mode) {
      group.classList.add('active-mode');
    }

    const label = document.createElement('span');
    label.className = 'nav-mode-label';
    label.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);

    const btns = document.createElement('div');
    btns.className = 'nav-phase-btns';

    const phases = state.rotation.phases[mode] || [];
    const slots = layoutPhaseSlots(phases);
    if (slots.length > NAV_SLOT_COUNT) {
      btns.style.gridTemplateColumns = `repeat(${slots.length}, minmax(0, 1fr))`;
    }
    slots.forEach(phase => {
      if (!phase) {
        const empty = document.createElement('span');
        empty.className = 'nav-phase-empty';
        empty.setAttribute('aria-hidden', 'true');
        btns.appendChild(empty);
        return;
      }

      const btn = document.createElement('button');
      btn.className = 'phase-btn';
      btn.dataset.mode = mode;
      btn.dataset.phase = phase;
      btn.textContent = phase.charAt(0).toUpperCase() + phase.slice(1);

      // Set active/complete states
      if (state.currentMode === mode && state.currentPhase === phase) {
        btn.classList.add('active');
      }
      if (isPhaseComplete(mode, phase)) {
        btn.classList.add('complete');
      }

      btn.addEventListener('click', () => {
        state.currentMode = mode;
        state.currentPhase = phase;
        renderCourtPlayers();
        updatePositionInfo();
        updateNavVisuals();
      });

      btns.appendChild(btn);
    });

    group.appendChild(label);
    group.appendChild(btns);
    container.appendChild(group);
  });

  // Also update zone grid and progress
  updateNavVisuals();
}

// Update active/complete visual states on nav buttons without full re-render
function updateNavVisuals() {
  // Update mode group active state
  document.querySelectorAll('.nav-mode-group').forEach(group => {
    const label = group.querySelector('.nav-mode-label');
    if (label) {
      const mode = label.textContent.toLowerCase();
      group.classList.toggle('active-mode', state.currentMode === mode);
    }
  });

  // Update phase buttons
  document.querySelectorAll('.phase-btn').forEach(btn => {
    const mode = btn.dataset.mode;
    const phase = btn.dataset.phase;
    btn.classList.toggle('active', state.currentMode === mode && state.currentPhase === phase);
    btn.classList.toggle('complete', isPhaseComplete(mode, phase));
  });

  // Update zone buttons
  document.querySelectorAll('.zone-btn').forEach(btn => {
    const zone = parseInt(btn.dataset.zone);
    const isActive = zone === state.currentSetter;
    const isDone = isZoneComplete(state.currentMode, state.currentPhase, zone);
    btn.classList.toggle('active', isActive);
    btn.classList.toggle('complete', isDone);
    // Show checkmark for completed zones
    const zoneNum = btn.dataset.zone;
    btn.textContent = isDone ? '\u2713 ' + zoneNum : zoneNum;
  });

  // Update Mark Done button
  const markBtn = document.getElementById('btn-mark-done');
  const currentDone = isZoneComplete(state.currentMode, state.currentPhase, state.currentSetter);
  markBtn.classList.toggle('is-done', currentDone);
  markBtn.textContent = currentDone ? '\u2713' : '\u2713';

  // Update progress counter
  const { done, total } = getCompletionCount();
  const progressEl = document.getElementById('progress-text');
  const totalEl = document.createElement('span');
  totalEl.className = 'progress-total';
  totalEl.textContent = ` / ${total}`;
  progressEl.replaceChildren(String(done), totalEl);
  progressEl.classList.toggle('complete', done === total && total > 0);
  const fill = document.getElementById('progress-fill');
  if (fill) fill.style.width = total > 0 ? `${(done / total) * 100}%` : '0%';
}

// ==========================================
// POSITION HELPERS
// ==========================================

// Get phase key for position lookup
function getPhaseKey() {
  const prefix = state.currentMode;
  const phase = state.currentPhase.charAt(0).toUpperCase() + state.currentPhase.slice(1);
  return prefix + phase;
}

// Get positions for current state
function getCurrentPositions() {
  const key = getPhaseKey();
  if (!state.rotation.positions[key]) {
    state.rotation.positions[key] = {};
  }
  if (!state.rotation.positions[key][state.currentSetter]) {
    state.rotation.positions[key][state.currentSetter] = {};
  }
  return state.rotation.positions[key][state.currentSetter];
}

// Check if position is on bench
function isOnBench(pos) {
  return pos && pos[0] < 0;
}

// Scale position from SVG coordinates to 900-unit system
function unscalePos(x, y) {
  if (x < 25) {
    return [-64, Math.round((y - COURT_OFFSET_Y) / SCALE)];
  }
  return [
    Math.round((x - COURT_OFFSET_X) / SCALE),
    Math.round((y - COURT_OFFSET_Y) / SCALE)
  ];
}

// Scale position from 900-unit system to SVG coordinates
function scalePos(pos) {
  if (isOnBench(pos)) {
    const scaledY = COURT_OFFSET_Y + pos[1] * SCALE;
    return { x: BENCH_X, y: scaledY };
  }
  return {
    x: COURT_OFFSET_X + pos[0] * SCALE,
    y: COURT_OFFSET_Y + pos[1] * SCALE
  };
}

// ==========================================
// POSITION VALIDATION (FIVB Rule 7.4)
// ==========================================

// The rules live in js/rotation-rules.js (VRSRules), shared with the tools in
// tools/. This file only asks it about the slot on screen and draws the answer.
// If that script did not load (a network error, an old cached page), the editor
// still works, without validation.
const RULES_LOADED = typeof VRSRules !== 'undefined';

// Lineup (Z1..Z6 player ids for key 1), or null until the key-1 base is filled.
function currentLineup() {
  if (!RULES_LOADED) return null;
  return VRSRules.readLineup(state.rotation.players, state.rotation.positions);
}

// Check the slot on screen. While a player is being dragged, overridePlayer and
// overridePos say where it would land.
function validatePositions(overridePlayer, overridePos) {
  const lineup = currentLineup();
  if (!lineup) return [];

  let slot = getCurrentPositions();
  if (overridePlayer && overridePos) {
    slot = Object.assign({}, slot, { [overridePlayer]: overridePos });
  }
  const labelOf = id => state.rotation.players.find(p => p.id === id)?.label || id;

  return VRSRules.checkSlot({
    players: state.rotation.players,
    lineup,
    phase: getPhaseKey(),
    key: state.currentSetter,
    slot
  }).map(result => ({ level: result.level, rule: result.rule, message: VRSRules.describe(result, labelOf) }));
}

// Render validation panel
//
// The panel sits above the court. If it changed height while a player is being
// dragged, the court would move under the pointer and the player would jump.
// So from the start of a drag to the drop its box is frozen: 'shown' at the
// height it had, or 'hidden'. The full result is drawn at the drop.
let validationFrozen = null;

function freezeValidationPanel() {
  const panel = document.getElementById('validation-panel');
  if (!panel) return;
  if (getComputedStyle(panel).display === 'none') {
    validationFrozen = 'hidden';
    return;
  }
  panel.style.boxSizing = 'border-box';
  panel.style.height = panel.getBoundingClientRect().height + 'px';
  panel.style.overflow = 'hidden';
  validationFrozen = 'shown';
}

function releaseValidationPanel() {
  const panel = document.getElementById('validation-panel');
  if (panel) {
    panel.style.boxSizing = '';
    panel.style.height = '';
    panel.style.overflow = '';
  }
  validationFrozen = null;
}

function renderValidation(overridePlayer, overridePos) {
  const panel = document.getElementById('validation-panel');
  if (!panel) return;

  // A freeze only holds while a player is being dragged.
  if (validationFrozen && !state.draggingPlayer) releaseValidationPanel();

  const overlapPhase = RULES_LOADED && VRSRules.OVERLAP_PHASES.includes(getPhaseKey());
  const hasLineup = !!currentLineup();
  const results = hasLineup ? validatePositions(overridePlayer, overridePos) : [];
  const faults = results.filter(r => r.level === 'fault');
  const tight = results.filter(r => r.level === 'tight');

  // Outside the two overlap phases the panel only appears when there is a fault.
  // During a drag it stays as it was when the drag began.
  const nothingToShow = !overlapPhase && faults.length === 0;
  if (validationFrozen === 'hidden' || (nothingToShow && validationFrozen !== 'shown')) {
    panel.style.display = 'none';
    return;
  }

  // Build with createElement + textContent so imported player labels are
  // rendered as text, never parsed as HTML (prevents XSS via rotation files).
  panel.style.display = 'block';
  panel.textContent = '';

  if (!hasLineup) {
    panel.className = 'validation-panel info';
    panel.textContent = 'Define base positions (R1) to enable overlap validation';
    return;
  }

  if (faults.length === 0) {
    panel.className = 'validation-panel valid';
    const ok = document.createElement('div');
    ok.textContent = '✓ No positional faults';
    panel.appendChild(ok);
  } else {
    panel.className = 'validation-panel has-violations';
    for (const v of faults) {
      const item = document.createElement('div');
      item.className = 'validation-item';
      const rule = document.createElement('span');
      rule.className = 'validation-rule';
      rule.textContent = `FIVB ${v.rule}`;
      const msg = document.createElement('span');
      msg.className = 'validation-msg';
      msg.textContent = v.message;
      item.append(rule, msg);
      panel.appendChild(item);
    }
  }

  // Tight pairs are legal: one quiet line each, under whatever is shown above.
  for (const t of tight) {
    const note = document.createElement('div');
    note.className = 'validation-note';
    note.textContent = `Tight: ${t.message} (FIVB ${t.rule}).`;
    panel.appendChild(note);
  }
}

// Token fill + label colour by role (setter and libero are told apart by more than colour: their labels)
function getPlayerColors(playerId) {
  const player = state.rotation.players.find(p => p.id === playerId);
  if (player && player.role === 'setter') return { fill: COLORS.setter, text: COLORS.textOnLight };
  if (player && player.isLibero) return { fill: COLORS.libero, text: COLORS.textOnLight };
  return { fill: COLORS.player, text: COLORS.text };
}

// ==========================================
// PLAYER LIST (Left Panel)
// ==========================================

function renderPlayerList() {
  const container = document.getElementById('player-list');
  container.innerHTML = '';

  state.rotation.players.forEach(player => {
    const item = document.createElement('div');
    item.className = 'player-item';
    if (state.selectedPlayer === player.id) {
      item.classList.add('selected');
    }
    item.dataset.playerId = player.id;

    const color = document.createElement('div');
    color.className = 'player-color';
    color.style.background = getPlayerColors(player.id).fill;

    const info = document.createElement('div');
    info.className = 'player-info';

    const name = document.createElement('div');
    name.className = 'player-name';
    name.textContent = `${player.label} (${player.id})`;

    const role = document.createElement('div');
    role.className = 'player-role';
    role.textContent = player.role + (player.isLibero ? ' (Libero)' : '');

    info.appendChild(name);
    info.appendChild(role);

    const actions = document.createElement('div');
    actions.className = 'player-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.textContent = '\u270E';
    editBtn.title = 'Edit';
    editBtn.onclick = () => openPlayerModal(player.id);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'icon-btn delete';
    deleteBtn.textContent = '\u2715';
    deleteBtn.title = 'Delete';
    deleteBtn.onclick = () => deletePlayer(player.id);

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(color);
    item.appendChild(info);
    item.appendChild(actions);

    item.addEventListener('click', (e) => {
      if (e.target.closest('.icon-btn')) return;
      selectPlayer(player.id);
    });

    container.appendChild(item);
  });
}

// ==========================================
// PHASE CONFIGURATION (Right Panel)
// ==========================================

function renderPhaseConfig() {
  const container = document.getElementById('phase-config');
  container.innerHTML = '';

  ['serving', 'receiving'].forEach(mode => {
    const section = document.createElement('div');
    section.className = 'mode-section';

    const label = document.createElement('div');
    label.className = 'mode-label';
    label.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);

    const phaseList = document.createElement('div');
    phaseList.className = 'phase-tags';

    const phases = state.rotation.phases[mode] || [];

    phases.forEach(phase => {
      const tag = document.createElement('div');
      tag.className = 'phase-tag';

      const tagLabel = document.createElement('span');
      tagLabel.textContent = phase.charAt(0).toUpperCase() + phase.slice(1);

      // Completion dots: 6 tiny dots showing per-zone status
      const dots = document.createElement('span');
      dots.className = 'completion-dots';
      for (let z = 1; z <= 6; z++) {
        const dot = document.createElement('span');
        dot.className = 'completion-dot';
        if (isZoneComplete(mode, phase, z)) {
          dot.classList.add('done');
        }
        dots.appendChild(dot);
      }

      const removeBtn = document.createElement('button');
      removeBtn.textContent = '\u2715';
      removeBtn.title = 'Remove phase';
      removeBtn.onclick = () => removePhase(mode, phase);

      tag.appendChild(tagLabel);
      tag.appendChild(dots);
      tag.appendChild(removeBtn);
      phaseList.appendChild(tag);
    });

    const addBtn = document.createElement('button');
    addBtn.className = 'add-phase-btn';
    addBtn.textContent = '+ Add Phase';
    addBtn.onclick = () => addPhase(mode);

    phaseList.appendChild(addBtn);
    section.appendChild(label);
    section.appendChild(phaseList);
    container.appendChild(section);
  });
}

// ==========================================
// COURT RENDERING
// ==========================================

function renderCourtPlayers() {
  const container = document.getElementById('editor-players');
  container.innerHTML = '';
  playerElements = {};

  const positions = getCurrentPositions();

  state.rotation.players.forEach(player => {
    const pos = positions[player.id];

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.classList.add('draggable-player');
    g.dataset.playerId = player.id;

    const colors = getPlayerColors(player.id);

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.classList.add('player-token');
    circle.setAttribute('r', PLAYER_RADIUS);
    circle.setAttribute('fill', colors.fill);
    circle.setAttribute('stroke', COLORS.ring);
    circle.setAttribute('stroke-width', '1.5');

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('fill', colors.text);
    text.setAttribute('font-size', '13.5');
    text.setAttribute('font-weight', '700');
    text.setAttribute('letter-spacing', '0.3');
    text.textContent = player.label;

    // Larger touch target on mobile
    const hitArea = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    hitArea.setAttribute('r', PLAYER_RADIUS + 8); // 26px radius hit area
    hitArea.setAttribute('fill', 'transparent');
    hitArea.setAttribute('stroke', 'none');
    g.appendChild(hitArea);

    // Dashed selection ring: the selected player, including while being dragged
    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.setAttribute('r', PLAYER_RADIUS + 4);
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', COLORS.select);
    ring.setAttribute('stroke-width', '1.5');
    ring.setAttribute('stroke-dasharray', '3 3');
    ring.style.display = state.selectedPlayer === player.id ? '' : 'none';
    g.appendChild(ring);

    g.appendChild(circle);
    g.appendChild(text);

    if (pos) {
      const scaled = scalePos(pos);
      g.setAttribute('transform', `translate(${scaled.x}, ${scaled.y})`);
      g.style.opacity = isOnBench(pos) ? '0.5' : '1';
    } else {
      g.setAttribute('transform', 'translate(150, 157)');
      g.style.opacity = '0.5';
    }

    g.style.pointerEvents = 'all';
    g.style.cursor = 'grab';

    g.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      startDrag(e, player.id);
    });

    g.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      e.preventDefault();
      startDrag(e, player.id);
    }, { passive: false });

    // Selection already happened on mousedown/touchstart (startDrag). Selecting
    // again here would toggle it straight back off after a mouse click.
    g.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    container.appendChild(g);
    playerElements[player.id] = { group: g, circle, text, ring };
  });

  renderValidation();
}

// ==========================================
// POSITION INFO
// ==========================================

function updatePositionInfo() {
  document.getElementById('info-selected').textContent = state.selectedPlayer || 'None';

  if (state.selectedPlayer) {
    const positions = getCurrentPositions();
    const pos = positions[state.selectedPlayer];

    if (pos) {
      document.getElementById('info-x').textContent = pos[0];
      document.getElementById('info-y').textContent = pos[1];
      document.getElementById('btn-to-bench').disabled = isOnBench(pos);
    } else {
      document.getElementById('info-x').textContent = '-';
      document.getElementById('info-y').textContent = '-';
      document.getElementById('btn-to-bench').disabled = true;
    }
  } else {
    document.getElementById('info-x').textContent = '-';
    document.getElementById('info-y').textContent = '-';
    document.getElementById('btn-to-bench').disabled = true;
  }
}

// ==========================================
// PLAYER SELECTION
// ==========================================

function selectPlayer(playerId) {
  state.selectedPlayer = state.selectedPlayer === playerId ? null : playerId;

  Object.entries(playerElements).forEach(([id, elements]) => {
    elements.ring.style.display = state.selectedPlayer === id ? '' : 'none';
  });

  document.querySelectorAll('.player-item').forEach(item => {
    const itemId = item.dataset.playerId;
    item.classList.toggle('selected', itemId === state.selectedPlayer);
  });

  updatePositionInfo();
}

// ==========================================
// DRAG AND DROP
// ==========================================

function startDrag(e, playerId) {
  if (e.type === 'mousedown' && e.button !== 0) return;
  e.preventDefault();

  const event = e.touches ? e.touches[0] : e;
  const svg = document.getElementById('editor-court');
  const rect = svg.getBoundingClientRect();

  const viewBox = svg.viewBox.baseVal;
  const scaleX = viewBox.width / rect.width;
  const scaleY = viewBox.height / rect.height;

  state.draggingPlayer = playerId;
  // Pressing a player on the court selects it and never deselects it (the
  // player list toggles). selectPlayer() toggles, so only call it when needed.
  if (state.selectedPlayer !== playerId) selectPlayer(playerId);
  freezeValidationPanel();

  const elements = playerElements[playerId];
  if (elements) {
    elements.group.classList.add('dragging');

    const positions = getCurrentPositions();
    const pos = positions[playerId];
    let currentX, currentY;

    if (pos) {
      const scaled = scalePos(pos);
      currentX = scaled.x;
      currentY = scaled.y;
    } else {
      currentX = viewBox.width / 2;
      currentY = viewBox.height / 2;
    }

    const svgX = (event.clientX - rect.left) * scaleX;
    const svgY = (event.clientY - rect.top) * scaleY;

    state.dragOffset.x = svgX - currentX;
    state.dragOffset.y = svgY - currentY;
    state.dragScale = { x: scaleX, y: scaleY };
  }
}

function handleDrag(e) {
  if (!state.draggingPlayer) return;

  e.preventDefault();
  const event = e.touches ? e.touches[0] : e;
  const svg = document.getElementById('editor-court');
  const rect = svg.getBoundingClientRect();

  const svgX = (event.clientX - rect.left) * state.dragScale.x;
  const svgY = (event.clientY - rect.top) * state.dragScale.y;

  const x = svgX - state.dragOffset.x;
  const y = svgY - state.dragOffset.y;

  const elements = playerElements[state.draggingPlayer];
  if (elements) {
    elements.group.setAttribute('transform', `translate(${Math.round(x)}, ${Math.round(y)})`);

    const unscaled = unscalePos(x, y);
    document.getElementById('info-x').textContent = unscaled[0];
    document.getElementById('info-y').textContent = unscaled[1];

    // Real-time validation during drag
    renderValidation(state.draggingPlayer, unscaled);
  }
}

function endDrag(e) {
  if (!state.draggingPlayer) return;
  releaseValidationPanel();

  const elements = playerElements[state.draggingPlayer];
  if (elements) {
    elements.group.classList.remove('dragging');

    const transform = elements.group.getAttribute('transform');
    const match = transform ? transform.match(/translate\(([-\d.]+),\s*([-\d.]+)\)/) : null;

    if (match) {
      const x = parseFloat(match[1]);
      const y = parseFloat(match[2]);
      const pos = unscalePos(x, y);

      const positions = getCurrentPositions();
      positions[state.draggingPlayer] = pos;

      elements.group.style.opacity = isOnBench(pos) ? '0.5' : '1';

      saveToStorage();
      renderValidation();
    }
  }

  state.draggingPlayer = null;
  updatePositionInfo();
}

// ==========================================
// PLAYER CRUD
// ==========================================

function openPlayerModal(playerId = null) {
  state.editingPlayer = playerId;
  const modal = document.getElementById('player-modal');

  if (playerId) {
    const player = state.rotation.players.find(p => p.id === playerId);
    if (player) {
      document.getElementById('player-id').value = player.id;
      document.getElementById('player-id').disabled = true;
      document.getElementById('player-label').value = player.label;
      document.getElementById('player-role').value = player.role;
      document.getElementById('player-libero').checked = player.isLibero || false;
    }
  } else {
    document.getElementById('player-id').value = '';
    document.getElementById('player-id').disabled = false;
    document.getElementById('player-label').value = '';
    document.getElementById('player-role').value = 'setter';
    document.getElementById('player-libero').checked = false;
  }

  modal.classList.add('open');
}

function savePlayer() {
  const id = document.getElementById('player-id').value.trim();
  const label = document.getElementById('player-label').value.trim();
  const role = document.getElementById('player-role').value;
  const isLibero = document.getElementById('player-libero').checked;

  if (!id || !label) {
    alert('Please fill in all fields');
    return;
  }

  if (state.editingPlayer !== id) {
    const existing = state.rotation.players.find(p => p.id === id);
    if (existing) {
      alert('Player ID must be unique');
      return;
    }
  }

  const playerData = { id, label, role };
  if (isLibero) {
    playerData.isLibero = true;
  }

  if (state.editingPlayer) {
    const index = state.rotation.players.findIndex(p => p.id === state.editingPlayer);
    if (index !== -1) {
      state.rotation.players[index] = playerData;
    }
  } else {
    state.rotation.players.push(playerData);
  }

  saveToStorage();
  renderPlayerList();
  renderCourtPlayers();
  closeModal();
}

function deletePlayer(playerId) {
  if (!confirm('Are you sure you want to delete this player?')) return;

  state.rotation.players = state.rotation.players.filter(p => p.id !== playerId);

  Object.keys(state.rotation.positions).forEach(phaseKey => {
    Object.keys(state.rotation.positions[phaseKey]).forEach(setterPos => {
      delete state.rotation.positions[phaseKey][setterPos][playerId];
    });
  });

  if (state.selectedPlayer === playerId) {
    state.selectedPlayer = null;
  }

  saveToStorage();
  renderPlayerList();
  renderCourtPlayers();
  updatePositionInfo();
}

function closeModal() {
  document.getElementById('player-modal').classList.remove('open');
  state.editingPlayer = null;
}

// ==========================================
// PHASE MANAGEMENT
// ==========================================

function addPhase(mode) {
  const available = AVAILABLE_PHASES.filter(
    p => !state.rotation.phases[mode].includes(p)
  );

  if (available.length === 0) {
    alert('No more phases available');
    return;
  }

  const phase = available[0];
  state.rotation.phases[mode].push(phase);
  saveToStorage();
  renderPhaseConfig();
  renderNavigation();
}

function removePhase(mode, phase) {
  if (state.rotation.phases[mode].length <= 1) {
    alert('Cannot remove the last phase');
    return;
  }

  state.rotation.phases[mode] = state.rotation.phases[mode].filter(p => p !== phase);

  const phaseKey = mode + phase.charAt(0).toUpperCase() + phase.slice(1);
  delete state.rotation.positions[phaseKey];

  // Clear completion for removed phase
  removeCompletionForPhase(mode, phase);

  if (state.currentMode === mode && state.currentPhase === phase) {
    state.currentPhase = state.rotation.phases[mode][0];
  }

  saveToStorage();
  renderPhaseConfig();
  renderNavigation();
  renderCourtPlayers();
}

// ==========================================
// IMPORT / EXPORT / RESET
// ==========================================

function exportJSON() {
  saveToStorage();

  const json = buildRotationJSON(state.rotation);

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.rotation.name.replace(/\s+/g, '-').toLowerCase()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeJSON(str) {
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

function buildRotationJSON(rotation) {
  const nl = '\r\n';
  const indent = '  ';
  const indent2 = indent + indent;

  let json = '{' + nl;
  json += indent + `"name": "${escapeJSON(rotation.name)}",` + nl;
  json += indent + `"description": "${escapeJSON(rotation.description)}",` + nl;
  json += indent + '"players": [' + nl;

  rotation.players.forEach((player, index) => {
    json += indent2 + '{ ';
    json += `"id": "${escapeJSON(player.id)}", `;
    json += `"label": "${escapeJSON(player.label)}", `;
    json += `"role": "${escapeJSON(player.role)}"`;
    if (player.isLibero) {
      json += `, "isLibero": true`;
    }
    json += ' }';
    if (index < rotation.players.length - 1) {
      json += ',';
    }
    json += nl;
  });

  json += indent + '],' + nl;
  json += indent + '"phases": {' + nl;
  json += indent2 + `"serving": ${JSON.stringify(rotation.phases.serving)},` + nl;
  json += indent2 + `"receiving": ${JSON.stringify(rotation.phases.receiving)}` + nl;
  json += indent + '},' + nl;
  json += indent + '"positions": {' + nl;

  const phaseKeys = Object.keys(rotation.positions).sort();
  phaseKeys.forEach((phaseKey, phaseIndex) => {
    json += indent2 + `"${phaseKey}": {` + nl;
    const setterKeys = Object.keys(rotation.positions[phaseKey]).sort((a, b) => parseInt(a) - parseInt(b));
    setterKeys.forEach((setterKey, setterIndex) => {
      const positions = rotation.positions[phaseKey][setterKey];
      const playerEntries = Object.entries(positions);

      if (playerEntries.length === 0) {
        json += indent + indent2 + indent + `"${setterKey}": {}`;
      } else {
        const posEntries = playerEntries.map(([playerId, pos]) =>
          `"${playerId}": [${pos[0]}, ${pos[1]}]`
        ).join(', ');
        json += indent + indent2 + indent + `"${setterKey}": { ${posEntries} }`;
      }

      if (setterIndex < setterKeys.length - 1) {
        json += ',';
      }
      json += nl;
    });
    json += indent2 + '}';
    if (phaseIndex < phaseKeys.length - 1) {
      json += ',';
    }
    json += nl;
  });

  json += indent + '}' + nl;
  json += '}';

  return json;
}

function resetEditor() {
  if (!confirm('Are you sure you want to reset? All data will be lost.')) return;

  localStorage.removeItem('rotation-editor-data');
  state.rotation = JSON.parse(JSON.stringify(DEFAULT_ROTATION));
  state.selectedPlayer = null;
  state.currentMode = 'serving';
  state.currentPhase = 'base';
  state.currentSetter = 1;

  // Clear completion
  clearCompletionState();

  document.getElementById('system-name').value = state.rotation.name;
  document.getElementById('system-desc').value = state.rotation.description;

  renderPlayerList();
  renderPhaseConfig();
  renderNavigation();
  renderCourtPlayers();
  updatePositionInfo();
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);

      if (!imported.players || !Array.isArray(imported.players)) {
        throw new Error('Invalid rotation data: missing players array');
      }

      if (!imported.phases) {
        throw new Error('Invalid rotation data: missing phases');
      }

      if (!imported.positions) {
        imported.positions = {};
      }

      state.rotation = imported;
      state.selectedPlayer = null;
      state.currentMode = 'serving';
      state.currentPhase = imported.phases.serving?.[0] || 'base';
      state.currentSetter = 1;

      document.getElementById('system-name').value = imported.name || 'Imported Rotation';
      document.getElementById('system-desc').value = imported.description || '';

      saveToStorage();

      // Clear all completion on import
      clearCompletionState();

      renderPlayerList();
      renderPhaseConfig();
      renderNavigation();
      renderCourtPlayers();
      updatePositionInfo();

      alert(`Successfully imported: ${imported.name}`);

    } catch (error) {
      console.error('Import error:', error);
      alert('Error importing JSON: ' + error.message);
    }

    event.target.value = '';
  };

  reader.readAsText(file);
}

// ==========================================
// LIBRARY IMPORT (from /rotations/ folder)
// ==========================================

async function openLibraryModal() {
  const modal = document.getElementById('library-modal');
  const list = document.getElementById('library-list');
  list.innerHTML = '<p style="opacity: 0.5;">Loading...</p>';
  modal.classList.add('open');

  try {
    const response = await fetch('rotations/systems.json');
    if (!response.ok) throw new Error('Failed to load systems.json');
    const systems = await response.json();

    list.innerHTML = '';

    if (systems.length === 0) {
      list.innerHTML = '<p style="opacity: 0.5;">No rotation systems found.</p>';
      return;
    }

    // Fetch name/description for each system (in parallel)
    const details = await Promise.all(systems.map(async (name) => {
      try {
        const res = await fetch(`rotations/${name}.json`);
        if (!res.ok) return { name, displayName: name, description: '' };
        const data = await res.json();
        return {
          name,
          displayName: data.name || name,
          description: data.description || ''
        };
      } catch {
        return { name, displayName: name, description: '' };
      }
    }));

    details.forEach(system => {
      const item = document.createElement('div');
      item.className = 'library-item';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'library-item-name';
      nameDiv.textContent = system.displayName;

      item.appendChild(nameDiv);

      if (system.description) {
        const descDiv = document.createElement('div');
        descDiv.className = 'library-item-desc';
        descDiv.textContent = system.description;
        item.appendChild(descDiv);
      }

      item.addEventListener('click', () => importFromLibrary(system.name));
      list.appendChild(item);
    });

  } catch (error) {
    list.innerHTML = '<p style="color: var(--wrong-text);">Failed to load rotation library. Make sure the app is served via a web server (not opened as a local file).</p>';
    console.error('Library load error:', error);
  }
}

async function importFromLibrary(systemName) {
  try {
    const response = await fetch(`rotations/${systemName}.json`);
    if (!response.ok) throw new Error(`Failed to load ${systemName}.json`);
    const imported = await response.json();

    if (!imported.players || !Array.isArray(imported.players)) {
      throw new Error('Invalid rotation data: missing players array');
    }

    if (!imported.phases) {
      throw new Error('Invalid rotation data: missing phases');
    }

    if (!imported.positions) {
      imported.positions = {};
    }

    state.rotation = imported;
    state.selectedPlayer = null;
    state.currentMode = 'serving';
    state.currentPhase = imported.phases.serving?.[0] || 'base';
    state.currentSetter = 1;

    document.getElementById('system-name').value = imported.name || systemName;
    document.getElementById('system-desc').value = imported.description || '';

    saveToStorage();
    clearCompletionState();

    renderPlayerList();
    renderPhaseConfig();
    renderNavigation();
    renderCourtPlayers();
    updatePositionInfo();

    closeLibraryModal();
    alert(`Imported: ${imported.name || systemName}`);

  } catch (error) {
    console.error('Library import error:', error);
    alert('Error importing: ' + error.message);
  }
}

function closeLibraryModal() {
  document.getElementById('library-modal').classList.remove('open');
}

// ==========================================
// BENCH & COPY
// ==========================================

function sendToBench() {
  if (!state.selectedPlayer) return;

  const positions = getCurrentPositions();
  positions[state.selectedPlayer] = [-64, 700];

  const elements = playerElements[state.selectedPlayer];
  if (elements) {
    const scaled = scalePos(positions[state.selectedPlayer]);
    elements.group.setAttribute('transform', `translate(${scaled.x}, ${scaled.y})`);
    elements.group.style.opacity = '0.5';
  }

  saveToStorage();
  updatePositionInfo();
  renderValidation();
}

function openCopyModal() {
  const modal = document.getElementById('copy-modal');
  const phaseSelect = document.getElementById('copy-source-phase');
  const setterSelect = document.getElementById('copy-source-setter');

  // Populate with ALL phases from both modes
  phaseSelect.innerHTML = '';
  ['serving', 'receiving'].forEach(mode => {
    const phases = state.rotation.phases[mode] || [];
    phases.forEach(phase => {
      const option = document.createElement('option');
      const phaseKey = mode + phase.charAt(0).toUpperCase() + phase.slice(1);
      option.value = phaseKey;
      option.textContent = mode.charAt(0).toUpperCase() + mode.slice(1) + ' - ' + phase.charAt(0).toUpperCase() + phase.slice(1);
      phaseSelect.appendChild(option);
    });
  });

  setterSelect.innerHTML = '';
  for (let i = 1; i <= 6; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i;
    setterSelect.appendChild(option);
  }

  modal.classList.add('open');
}

function closeCopyModal() {
  document.getElementById('copy-modal').classList.remove('open');
}

function copyPositions() {
  const sourcePhaseKey = document.getElementById('copy-source-phase').value;
  const sourceSetter = parseInt(document.getElementById('copy-source-setter').value);

  if (!state.rotation.positions[sourcePhaseKey] || !state.rotation.positions[sourcePhaseKey][sourceSetter]) {
    alert('Source has no positions defined');
    return;
  }

  const sourcePositions = state.rotation.positions[sourcePhaseKey][sourceSetter];
  const targetPositions = getCurrentPositions();

  Object.keys(sourcePositions).forEach(playerId => {
    targetPositions[playerId] = [...sourcePositions[playerId]];
  });

  saveToStorage();
  renderCourtPlayers();
  closeCopyModal();
  renderValidation();
}

// ==========================================
// MOBILE TABS
// ==========================================

function initMobileTabs() {
  const tabs = document.querySelectorAll('.mobile-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Get the three panels
      const panels = document.querySelectorAll('.editor-workspace > *');
      const leftSidebar = panels[0];  // .sidebar-panel (players)
      const courtArea = panels[1];     // .court-area
      const rightSidebar = panels[2];  // .sidebar-panel (config)

      // Remove all mobile-visible
      leftSidebar.classList.remove('mobile-visible');
      courtArea.classList.remove('mobile-visible');
      rightSidebar.classList.remove('mobile-visible');

      // Show the target
      if (target === 'players') {
        leftSidebar.classList.add('mobile-visible');
      } else if (target === 'court') {
        courtArea.classList.add('mobile-visible');
      } else if (target === 'config') {
        rightSidebar.classList.add('mobile-visible');
      }
    });
  });

  // Set initial state: show court
  const courtArea = document.querySelector('.court-area');
  if (courtArea && window.innerWidth <= 900) {
    courtArea.classList.add('mobile-visible');
  }

  // Handle resize between desktop/mobile
  window.addEventListener('resize', () => {
    const isMobile = window.innerWidth <= 900;
    const panels = document.querySelectorAll('.editor-workspace > *');

    if (!isMobile) {
      // Desktop: remove all mobile-visible classes (desktop CSS doesn't use them)
      panels.forEach(p => p.classList.remove('mobile-visible'));
    } else {
      // Mobile: ensure at least one panel is visible
      const hasVisible = Array.from(panels).some(p => p.classList.contains('mobile-visible'));
      if (!hasVisible) {
        document.querySelector('.court-area').classList.add('mobile-visible');
        // Reset tab active state
        document.querySelectorAll('.mobile-tab').forEach(t => t.classList.remove('active'));
        const courtTab = document.querySelector('.mobile-tab[data-tab="court"]');
        if (courtTab) courtTab.classList.add('active');
      }
    }
  });
}

// ==========================================
// EVENT HANDLERS
// ==========================================

function initEventHandlers() {
  // Global drag events
  document.addEventListener('mousemove', handleDrag);
  document.addEventListener('touchmove', handleDrag, { passive: false });
  document.addEventListener('mouseup', endDrag);
  document.addEventListener('touchend', endDrag);

  // Zone grid buttons
  document.querySelectorAll('.zone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentSetter = parseInt(btn.dataset.zone);
      renderCourtPlayers();
      updatePositionInfo();
      updateNavVisuals();
    });
  });

  // Mark Done button
  document.getElementById('btn-mark-done').addEventListener('click', toggleCompletion);

  // Header inputs
  document.getElementById('system-name').addEventListener('input', saveToStorage);
  document.getElementById('system-desc').addEventListener('input', saveToStorage);

  // Action buttons
  document.getElementById('btn-add-player').addEventListener('click', () => openPlayerModal());
  document.getElementById('btn-import').addEventListener('click', () => {
    document.getElementById('import-file').click();
  });
  document.getElementById('import-file').addEventListener('change', importJSON);
  document.getElementById('btn-export').addEventListener('click', exportJSON);
  document.getElementById('btn-reset').addEventListener('click', resetEditor);
  document.getElementById('btn-to-bench').addEventListener('click', sendToBench);
  document.getElementById('btn-copy-positions').addEventListener('click', openCopyModal);

  // Player modal
  document.getElementById('btn-save-player').addEventListener('click', savePlayer);
  document.getElementById('btn-cancel-player').addEventListener('click', closeModal);

  // Copy modal
  document.getElementById('btn-confirm-copy').addEventListener('click', copyPositions);
  document.getElementById('btn-cancel-copy').addEventListener('click', closeCopyModal);

  // Library import
  document.getElementById('btn-import-library').addEventListener('click', openLibraryModal);
  document.getElementById('btn-cancel-library').addEventListener('click', closeLibraryModal);

  // Close modals on overlay click
  document.getElementById('player-modal').addEventListener('click', (e) => {
    if (e.target.id === 'player-modal') closeModal();
  });
  document.getElementById('copy-modal').addEventListener('click', (e) => {
    if (e.target.id === 'copy-modal') closeCopyModal();
  });
  document.getElementById('library-modal').addEventListener('click', (e) => {
    if (e.target.id === 'library-modal') closeLibraryModal();
  });

  // Overflow menu (mobile)
  const menuToggle = document.getElementById('menu-toggle');
  const menuDropdown = document.getElementById('menu-dropdown');
  if (menuToggle && menuDropdown) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menuDropdown.classList.toggle('open');
    });

    document.addEventListener('click', () => {
      menuDropdown.classList.remove('open');
    });

    menuDropdown.querySelectorAll('.menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        menuDropdown.classList.remove('open');
        const action = item.dataset.action;
        if (action === 'import') document.getElementById('import-file').click();
        else if (action === 'library') openLibraryModal();
        else if (action === 'copy') openCopyModal();
        else if (action === 'export') exportJSON();
        else if (action === 'reset') resetEditor();
      });
    });
  }
}

// Initialize help panel
(function initHelpPanel() {
  const trigger   = document.getElementById('help-trigger');
  const panel     = document.getElementById('help-panel');
  const backdrop  = document.getElementById('help-panel-backdrop');
  const closeBtn  = document.getElementById('help-panel-close');
  if (!trigger || !panel) return;

  const open = () => {
    panel.classList.add('open');
    backdrop.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  };
  const close = () => {
    panel.classList.remove('open');
    backdrop.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  };

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
