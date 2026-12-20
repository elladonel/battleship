import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseShot, createAI, recordShot } from '../src/ai.js';
import { CAL_FLEET, CELLS, createBoard, DEVIN_FLEET, fire, fleetSunk, placeShip, randomBoard } from '../src/board.js';
import { aiTurn, createGame, playerTurn, startGame } from '../src/game.js';

test('placement rejects edges, overlaps and duplicates but allows touching', () => {
  const board = createBoard();
  assert.equal(placeShip(board, 'Devin Cloud', 8), false);
  assert.equal(placeShip(board, 'Devin Cloud', 60, true), false);
  assert.equal(placeShip(board, 'Devin Cloud', -1), false);
  assert.equal(placeShip(board, 'Devin Cloud', 0), true);
  assert.equal(placeShip(board, 'Devin Cloud', 10), false);
  assert.equal(placeShip(board, 'Devin Review', 4, true), false);
  assert.equal(placeShip(board, 'Devin Review', 5, true), true);
  assert.deepEqual(board.ships.get('Devin Review').cells, [5, 15]);
});

test('random placement produces complete fleets without overlaps', () => {
  for (const fleet of [CAL_FLEET, DEVIN_FLEET]) {
    for (const random of [() => 0, () => 0.999, Math.random]) {
      const ships = [...randomBoard(random, fleet).ships.values()];
      assert.deepEqual(ships.map(({ name, cells }) => ({ name, length: cells.length })), fleet);
      assert.equal(new Set(ships.flatMap(ship => ship.cells)).size, 17);
    }
  }
});

test('Cal and Devin have distinct themed fleets with matching lengths', () => {
  const game = createGame();
  assert.deepEqual(game.player.fleet.map(ship => ship.name), [
    'Devin Cloud', 'Devin Desktop', 'Devin Bots', 'Devin Security', 'Devin Review',
  ]);
  assert.deepEqual(game.opponent.fleet.map(ship => ship.name), [
    'Legacy COBOL', 'Dead Code', 'Merge Conflict', 'Flaky Test', 'Null Pointer',
  ]);
  for (const board of [game.player, game.opponent]) {
    assert.deepEqual(board.fleet.map(ship => ship.length), [5, 4, 3, 3, 2]);
  }
  assert.equal(placeShip(game.player, 'Legacy COBOL', 0), false);
  assert.equal(placeShip(game.opponent, 'Devin Cloud', 0), false);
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

test('all AI levels can exhaust the grid without firing twice', () => {
  for (const difficulty of ['easy', 'normal', 'hard']) {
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

test('Normal can keep hunting after a hit, extend hits in line, and preserve unrelated hits', () => {
  const ai = createAI();
  const board = createBoard();
  const followUp = pick => {
    const draws = [0.999, pick];
    return () => draws.shift();
  };
  placeShip(board, 'Devin Bots', 33);
  placeShip(board, 'Devin Review', 9, true);
  assert.equal(chooseShot(ai, () => 0.025), 2);
  recordShot(ai, fire(board, 9));
  recordShot(ai, fire(board, 33));
  assert.equal(chooseShot(ai, () => 0), 0);
  assert.equal(chooseShot(ai, followUp(0.34)), 34);
  recordShot(ai, fire(board, 34));
  assert.equal(chooseShot(ai, () => 0.999), 32);
  recordShot(ai, fire(board, 32));
  assert.equal(chooseShot(ai, () => 0.999), 35);
  recordShot(ai, fire(board, 35));
  assert.deepEqual([...ai.hits], [9]);
  assert.equal(ai.remaining.has('Devin Bots'), false);
  assert.equal(chooseShot(ai, followUp(0)), 8);
});

test('Hard favors aligned hits and finishes a ship without crossing sunk cells or misses', () => {
  const ai = createAI('hard');
  const board = createBoard();
  placeShip(board, 'Devin Review', 30, true);
  placeShip(board, 'Devin Bots', 41);
  for (const cell of [30, 40, 44, 41, 42]) recordShot(ai, fire(board, cell));

  assert.equal(chooseShot(ai, () => 0), 43);
  assert.equal(chooseShot(ai, () => 0.999), 43);
  const result = fire(board, 43);
  assert.equal(result.kind, 'sunk');
  assert.equal(result.name, 'Devin Bots');
  recordShot(ai, result);
  assert.equal(ai.hits.size, 0);
});

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function shotsToSinkFleet(difficulty, boardSeed, shotSeed) {
  const board = randomBoard(seededRandom(boardSeed));
  const ai = createAI(difficulty);
  const random = seededRandom(shotSeed);
  for (let shots = 1; shots <= CELLS.length; shots++) {
    const result = fire(board, chooseShot(ai, random));
    assert.ok(result, `${difficulty} fired an invalid or repeated shot`);
    recordShot(ai, result);
    if (fleetSunk(board)) return shots;
  }
  assert.fail(`${difficulty} did not sink the fleet`);
}

test('seeded matches keep Normal near 60 shots, between unchanged Hard and Easy', t => {
  const seeds = seededRandom(2026);
  const games = 128;
  let hard = 0;
  let normal = 0;
  let easy = 0;
  for (let index = 0; index < games; index++) {
    const boardSeed = seeds() * 2 ** 32;
    const shotSeed = seeds() * 2 ** 32;
    hard += shotsToSinkFleet('hard', boardSeed, shotSeed);
    normal += shotsToSinkFleet('normal', boardSeed, shotSeed);
    easy += shotsToSinkFleet('easy', boardSeed, shotSeed);
  }
  t.diagnostic(`Average shots: Hard ${(hard / games).toFixed(2)}; Normal ${(normal / games).toFixed(2)}; Easy ${(easy / games).toFixed(2)}`);
  assert.equal(hard, 5530);
  assert.equal(easy, 12262);
  assert.ok(hard < normal && normal < easy);
  assert.ok(normal / games >= 57 && normal / games <= 63);
});

test('turn guards reject repeat and out-of-phase actions; player can win', () => {
  const game = createGame();
  assert.equal(startGame(game, 'easy'), false);
  assert.equal(playerTurn(game, 0), null);
  game.player = randomBoard(() => 0.999);
  assert.equal(startGame(game, 'easy', () => 0), true);
  assert.deepEqual([...game.opponent.ships.keys()], DEVIN_FLEET.map(ship => ship.name));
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
  assert.equal(game.lastPlayer.name, 'Null Pointer');
  assert.deepEqual(game.playerShots.map(({ cell }) => cell), cells.toReversed());
  assert.deepEqual(game.aiShots.map(({ cell }) => cell), CELLS.slice(0, cells.length - 1).reverse());
  assert.equal(game.player.shots.size, 16);
  assert.equal(aiTurn(game), null);
});

test('AI can win, and a fresh game has no boards, messages or AI memory from it', () => {
  const game = createGame();
  game.player = randomBoard(() => 0);
  startGame(game, 'easy', () => 0);
  assert.deepEqual([...game.ai.remaining.keys()], CAL_FLEET.map(ship => ship.name));
  const occupied = [...game.opponent.ships.values()].flatMap(ship => ship.cells);
  for (const cell of CELLS.filter(cell => !occupied.includes(cell))) {
    assert.ok(playerTurn(game, cell));
    assert.ok(aiTurn(game, () => 0));
    if (game.phase === 'over') break;
  }
  assert.equal(game.winner, 'ai');
  assert.equal(game.ai.remaining.size, 0);
  const fresh = createGame();
  assert.equal(fresh.phase, 'setup');
  assert.equal(fresh.player.ships.size, 0);
  assert.equal(fresh.opponent.shots.size, 0);
  assert.equal(fresh.lastPlayer, null);
  assert.equal(fresh.lastAI, null);
  assert.deepEqual(fresh.playerShots, []);
  assert.deepEqual(fresh.aiShots, []);
  assert.equal(fresh.ai, null);
});
