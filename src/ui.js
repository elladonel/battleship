import { createAiTurnTimer } from './ai-turn-timer.js';
import { CELLS, SIZE, coordinate, createBoard, placeShip, placement, randomBoard, shipAt } from './board.js';
import { aiTurn, createGame, playerTurn, startGame } from './game.js';
import { bindGridNavigation, moveGridFocus } from './grid-navigation.js';
import { createPlacementPreview } from './placement-preview.js';
import { bindShotInput } from './shot-input.js';
import { describeLogEntry, describeShot } from './shot-report.js';

const find = id => document.getElementById(id);
const command = find('game-controls');
const controls = find('setup-controls');
const rotate = find('rotate');
const randomize = find('randomize');
const clear = find('clear');
const difficulty = find('difficulty');
const start = find('start');
const restart = find('restart');
const status = find('status');
const instruction = find('instruction');
const phaseLabel = find('phase-label');
const shotHint = find('shot-hint');

let game = createGame();
let vertical = false;
let placementError = '';
let shotHintTimeout;
const placementPreview = createPlacementPreview();
const aiTurnTimer = createAiTurnTimer();

function nextShip() {
  return game.player.fleet.find(({ name }) => !game.player.ships.has(name));
}

function setText(element, message) {
  if (element.textContent !== message) element.textContent = message;
}

function inBattle() {
  return game.phase === 'player' || game.phase === 'ai';
}

function buildGrid(id, onCell, preview) {
  const grid = find(id);
  const buttons = [];
  const inactive = () => preview && inBattle();
  let hoveredCell = null;
  function label(message) {
    const element = document.createElement('span');
    element.className = 'axis';
    element.textContent = message;
    element.setAttribute('aria-hidden', 'true');
    grid.append(element);
  }
  label('');
  for (let col = 0; col < SIZE; col++) label(coordinate(col)[0]);
  for (const cell of CELLS) {
    if (cell % SIZE === 0) label(Math.floor(cell / SIZE) + 1);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cell';
    button.dataset.cell = cell;
    button.tabIndex = -1;
    if (preview) {
      button.addEventListener('mousedown', event => {
        if (inactive()) event.preventDefault();
      });
      button.addEventListener('click', event => {
        if (inactive()) {
          if (!opponent.grid.contains(document.activeElement)) status.focus();
          return;
        }
        placementPreview.activate(event, cell);
        onCell(cell);
      });
    } else {
      bindShotInput(button, () => onCell(cell), blocked => explainIgnoredShot(cell, blocked));
    }
    button.addEventListener('focus', () => {
      if (inactive()) return;
      buttons[grid.position].tabIndex = -1;
      grid.position = cell;
      button.tabIndex = 0;
      if (preview && button.matches(':focus-visible')) updatePreview('keyboard', cell);
    });
    const pointAtCell = event => {
      if (event.pointerType === 'touch') return;
      hoveredCell = cell;
      if (preview) updatePreview('pointer', cell);
    };
    button.addEventListener('pointerenter', pointAtCell);
    button.addEventListener('pointermove', pointAtCell);
    button.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch') return;
      hoveredCell = null;
      if (preview) updatePreview('pointer', null);
    });
    buttons.push(button);
    grid.append(button);
  }
  grid.position = 0;
  if (preview) {
    grid.addEventListener('focusout', () => updatePreview('keyboard', null));
  }
  function focusCell(cell) {
    buttons[cell].focus();
    if (preview) updatePreview('keyboard', cell);
  }
  bindGridNavigation(grid, focusCell, () => inactive() ? opponent : null);
  return {
    grid,
    buttons,
    get hoveredCell() { return hoveredCell; },
    focusCell,
  };
}

function updatePreview(source, cell) {
  const previous = placementPreview.cell;
  placementPreview.update(source, cell);
  if (placementPreview.cell !== previous) paintPreview(placementPreview.cell);
}

function paintPreview(cell) {
  const ship = nextShip();
  const preview = game.phase === 'setup' && cell !== null && ship
    ? placement(game.player, ship.name, cell, vertical) : { cells: [] };
  for (const [index, button] of player.buttons.entries()) {
    const included = preview.cells.includes(index);
    button.classList.toggle('preview-ok', included && preview.valid === true);
    button.classList.toggle('preview-bad', included && preview.valid === false);
  }
}

function pickPlacement(cell) {
  const ship = nextShip();
  if (game.phase !== 'setup' || !ship) return;
  placementError = placeShip(game.player, ship.name, cell, vertical)
    ? '' : `Cannot place the ${ship.name} at ${coordinate(cell)}. Try a clear space or rotate.`;
  render();
}

function clearShotHint() {
  clearTimeout(shotHintTimeout);
  setText(shotHint, '');
}

function explainIgnoredShot(cell, startedWhileBlocked) {
  if (game.phase !== 'ai' && game.phase !== 'player') return;
  const message = game.opponent.shots.has(cell) ? 'Already shot there.'
    : game.phase === 'ai' ? '🤖 Devin is still reviewing…'
    : startedWhileBlocked ? 'That click started during Devin’s turn. Try again.'
    : '';
  if (!message) return;
  clearTimeout(shotHintTimeout);
  setText(shotHint, message);
  shotHintTimeout = setTimeout(clearShotHint, 4500);
}

function shoot(cell) {
  if (!playerTurn(game, cell)) return;
  clearShotHint();
  render();
  if (game.phase === 'ai') {
    aiTurnTimer.schedule(() => {
      aiTurn(game);
      render();
      if (game.phase === 'over') restart.focus();
    });
  } else {
    restart.focus();
  }
}

function renderGrid({ grid, buttons }, board, reveal, active, canUse) {
  for (const [cell, button] of buttons.entries()) {
    const shot = board.shots.has(cell);
    const ship = reveal || shot ? shipAt(board, cell) : undefined;
    const state = ship?.sunk ? 'sunk' : shot ? (ship ? 'hit' : 'miss') : ship ? 'ship' : 'water';
    button.dataset.state = state;
    button.setAttribute('aria-label', `${coordinate(cell)}: ${state}${ship && (reveal || ship.sunk) ? ` (${ship.name})` : ''}`);
    button.setAttribute('aria-disabled', String(!canUse || shot));
    button.tabIndex = active && cell === grid.position ? 0 : -1;
  }
}

function renderFleet(id, board, setup = false) {
  const tracker = find(id);
  if (!tracker.children.length) {
    for (const { name } of board.fleet) {
      const item = document.createElement('li');
      tracker.append(item);
      item.textContent = name;
    }
  }
  for (const [index, { name, length }] of board.fleet.entries()) {
    const ship = board.ships.get(name);
    const state = ship?.sunk ? 'sunk' : setup && !ship ? 'unplaced' : setup ? 'placed' : 'afloat';
    const item = tracker.children[index];
    item.dataset.state = state;
    item.setAttribute('aria-label', `${name}, ${length} cells, ${state}`);
  }
}

function renderShotLog(id, results, isPlayerShot) {
  const list = find(id);
  if (list.children.length !== results.length) {
    list.replaceChildren(...results.map(result => {
      const item = document.createElement('li');
      item.textContent = describeLogEntry(result, isPlayerShot);
      return item;
    }));
  }
  list.hidden = results.length === 0;
  find(`${id}-empty`).hidden = !list.hidden;
}

function render() {
  const setup = game.phase === 'setup';
  const over = game.phase === 'over';
  const pending = nextShip();
  controls.hidden = !setup;
  setText(restart, over ? 'Play again' : 'New game');
  start.disabled = Boolean(pending);
  rotate.disabled = !pending;
  clear.disabled = !game.player.ships.size;
  setText(rotate, `Rotate: ${vertical ? 'Vertical' : 'Horizontal'}`);
  setText(phaseLabel, setup ? '01 / FLEET SETUP' : over ? '03 / GAME OVER' : '02 / BATTLE');
  setText(status, setup ? (placementError || (pending ? 'Place Cal’s fleet' : 'Cal’s fleet is ready'))
    : over ? (game.winner === 'player' ? '🚀 All PRs merged. Cal ships to prod.' : '🔥 Devin merged every PR. Your fleet is deprecated.')
    : game.phase === 'player' ? '💻 Your commit' : '🤖 Devin is reviewing...');
  setText(instruction, setup ? (pending
    ? `Select a cell to position your ${pending.name} (${pending.length}).`
    : 'All five ships are positioned. Start the game to open your first PR.')
    : over ? (game.winner === 'player' ? 'Cal sank all five Devin ships.' : 'Devin’s surviving ships are now visible.')
    : game.phase === 'player' ? 'Choose a target in Devin waters.' : 'Devin is lining up a shot…');
  setText(find('last-ai'), describeShot(game.lastAI, false));
  setText(find('last-player'), describeShot(game.lastPlayer, true));
  renderShotLog('player-shots', game.playerShots, true);
  renderShotLog('devin-shots', game.aiShots, false);
  renderGrid(player, game.player, true, setup, setup && Boolean(pending));
  renderGrid(opponent, game.opponent, over, !setup && !over, game.phase === 'player');
  renderFleet('player-fleet', game.player, setup);
  renderFleet('opponent-fleet', game.opponent, setup);
  paintPreview(placementPreview.cell);
}

function rotateShip() {
  if (game.phase === 'setup' && nextShip()) toggleOrientation();
}

function toggleOrientation() {
  vertical = !vertical;
  placementError = '';
  render();
}

function randomizeFleet() {
  game.player = randomBoard();
  placementError = '';
  render();
}

const player = buildGrid('player-grid', pickPlacement, true);
const opponent = buildGrid('opponent-grid', shoot, false);

rotate.addEventListener('click', rotateShip);
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'r' && !event.repeat && !event.ctrlKey
    && !event.metaKey && !event.altKey && event.target !== difficulty) rotateShip();
  if (event.defaultPrevented || event.target === difficulty || game.phase === 'over') return;
  const board = game.phase === 'setup' ? player : opponent;
  const from = event.target === status ? (board.hoveredCell ?? board.grid.position)
    : event.target === document.body || controls.contains(event.target) ? board.hoveredCell
    : null;
  moveGridFocus(event, from, board.focusCell);
});
randomize.addEventListener('click', randomizeFleet);
clear.addEventListener('click', () => {
  game.player = createBoard();
  placementError = '';
  render();
  player.buttons[player.grid.position].focus();
});
start.addEventListener('click', () => {
  if (!startGame(game, difficulty.value)) return;
  render();
  status.focus();
});
restart.addEventListener('click', () => {
  aiTurnTimer.cancel();
  clearShotHint();
  game = createGame();
  vertical = false;
  placementError = '';
  difficulty.value = 'normal';
  player.grid.position = 0;
  opponent.grid.position = 0;
  render();
  player.buttons[0].focus();
});
command.removeAttribute('onclick');
const queuedActions = command.dataset.queuedActions?.trim();
delete command.dataset.queuedActions;
difficulty.disabled = false;
render();
if (queuedActions) {
  for (const id of queuedActions.split(' ')) {
    if (id === rotate.id) toggleOrientation();
    else find(id).click();
  }
}
