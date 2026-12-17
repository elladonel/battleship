import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseShot, createAI, recordShot } from '../src/ai.js';
import { CELLS, createBoard, FLEET, fire, fleetSunk, placeShip, randomBoard } from '../src/board.js';
import { aiTurn, createGame, playerTurn, startGame } from '../src/game.js';

test('placement rejects edges, overlaps and duplicates but allows touching', () => {
  const board = createBoard();
  assert.equal(placeShip(board, 'Carrier', 8), false);
  assert.equal(placeShip(board, 'Carrier', 60, true), false);
  assert.equal(placeShip(board, 'Carrier', -1), false);
  assert.equal(placeShip(board, 'Carrier', 0), true);
  assert.equal(placeShip(board, 'Carrier', 10), false);
  assert.equal(placeShip(board, 'Destroyer', 4, true), false);
  assert.equal(placeShip(board, 'Destroyer', 5, true), true);
  assert.deepEqual(board.ships.get('Destroyer').cells, [5, 15]);
});

test('random placement produces complete fleets without overlaps', () => {
  for (const random of [() => 0, () => 0.999, Math.random]) {
    const ships = [...randomBoard(random).ships.values()];
    assert.equal(ships.length, FLEET.length);
    assert.equal(new Set(ships.flatMap(ship => ship.cells)).size, 17);
  }
});

test('shots report misses, hits and each sunk ship once', () => {
  const board = randomBoard(() => 0);
  const occupied = [...board.ships.values()].flatMap(ship => ship.cells);
  const miss = CELLS.find(cell => !occupied.includes(cell));
  assert.deepEqual(fire(board, miss), { cell: miss, kind: 'miss' });
  assert.equal(fire(board, miss), null);
  assert.equal(fire(board, 100), null);
  for (const { name, cells } of board.ships.values()) {
    assert.equal(fleetSunk(board), false);
    for (const cell of cells.slice(0, -1)) {
      assert.deepEqual(fire(board, cell), { cell, kind: 'hit' });
    }
    const cell = cells.at(-1);
    assert.deepEqual(fire(board, cell), { cell, kind: 'sunk', name, cells });
    assert.equal(fire(board, cell), null);
  }
  assert.equal(fleetSunk(board), true);
});

test('both AI levels can exhaust the grid without firing twice', () => {
  for (const difficulty of ['easy', 'normal']) {
    const ai = createAI(difficulty);
    for (const _ of CELLS) {
      const cell = chooseShot(ai, () => 0);
      assert.ok(CELLS.includes(cell));
      assert.equal(ai.shots.has(cell), false);
      recordShot(ai, { cell, kind: 'miss' });
    }
    assert.equal(chooseShot(ai), undefined);
  }
});

test('Normal hunts by parity, extends hits in line, and preserves unrelated hits', () => {
  const ai = createAI();
  const board = createBoard();
  placeShip(board, 'Cruiser', 33);
  placeShip(board, 'Destroyer', 9, true);
  assert.equal(chooseShot(ai, () => 0.025), 2);
  recordShot(ai, fire(board, 9));
  recordShot(ai, fire(board, 33));
  assert.equal(chooseShot(ai, () => 0.34), 34);
  recordShot(ai, fire(board, 34));
  assert.equal(chooseShot(ai, () => 0.999), 32);
  recordShot(ai, fire(board, 32));
  assert.equal(chooseShot(ai, () => 0.999), 35);
  recordShot(ai, fire(board, 35));
  assert.deepEqual([...ai.hits], [9]);
  assert.equal(ai.remaining.has('Cruiser'), false);
  assert.equal(chooseShot(ai, () => 0), 8);
});

test('turn guards reject repeat and out-of-phase actions; player can win', () => {
  const game = createGame();
  assert.equal(startGame(game, 'easy'), false);
  assert.equal(playerTurn(game, 0), null);
  game.player = randomBoard(() => 0.999);
  assert.equal(startGame(game, 'easy', () => 0), true);
  assert.equal(startGame(game, 'easy'), false);
  assert.equal(aiTurn(game), null);
  const cells = [...game.opponent.ships.values()].flatMap(ship => ship.cells);
  for (const cell of cells) {
    assert.ok(playerTurn(game, cell));
    assert.equal(playerTurn(game, cells.at(-1)), null);
    if (game.phase === 'over') break;
    assert.ok(aiTurn(game, () => 0));
    assert.equal(playerTurn(game, cell), null);
    assert.equal(game.phase, 'player');
  }
  assert.equal(game.winner, 'player');
  assert.equal(game.player.shots.size, 16);
  assert.equal(aiTurn(game), null);
});

test('AI can win, and a fresh game has no boards, messages or AI memory from it', () => {
  const game = createGame();
  game.player = randomBoard(() => 0);
  startGame(game, 'easy', () => 0);
  const occupied = [...game.opponent.ships.values()].flatMap(ship => ship.cells);
  for (const cell of CELLS.filter(cell => !occupied.includes(cell))) {
    assert.ok(playerTurn(game, cell));
    assert.ok(aiTurn(game, () => 0));
    if (game.phase === 'over') break;
  }
  assert.equal(game.winner, 'ai');
  const fresh = createGame();
  assert.equal(fresh.phase, 'setup');
  assert.equal(fresh.player.ships.size, 0);
  assert.equal(fresh.opponent.shots.size, 0);
  assert.equal(fresh.lastPlayer, null);
  assert.equal(fresh.lastAI, null);
  assert.equal(fresh.ai, null);
});
