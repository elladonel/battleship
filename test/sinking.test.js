import assert from 'node:assert/strict';
import test from 'node:test';
import { CELLS, randomBoard } from '../src/board.js';
import { aiTurn, createGame, playerTurn, startGame } from '../src/game.js';
import { describeShot } from '../src/shot-report.js';

test('adjacent ships sink independently on each board when the last unhit cell is in the middle', () => {
  const game = createGame();
  game.player = randomBoard(() => 0);
  assert.equal(startGame(game, 'easy', () => 0), true);
  const sunkShips = board => [...board.ships.values()].filter(ship => ship.sunk).map(ship => ship.name);
  const calShots = [4, 5, 0, 3, 1, 2];
  const devinShots = [9, 8, 5, 7, 6, 10];

  for (const [index, target] of calShots.entries()) {
    const result = playerTurn(game, target);
    if (index < 5) {
      assert.equal(result.kind, 'hit');
      assert.deepEqual(sunkShips(game.opponent), []);
    } else {
      assert.equal(describeShot(result, true), "Cal · C1 · 🔀 PR merged. Devin's Legacy COBOL is gone.");
      assert.deepEqual(sunkShips(game.opponent), ['Legacy COBOL']);
    }

    const available = CELLS.filter(cell => !game.player.shots.has(cell));
    const roll = (available.indexOf(devinShots[index]) + 0.5) / available.length;
    const response = aiTurn(game, () => roll);
    if (index < 4) {
      assert.equal(response.kind, 'hit');
      assert.deepEqual(sunkShips(game.player), []);
    } else {
      assert.deepEqual(sunkShips(game.player), ['Devin Desktop']);
      if (index === 4) {
        assert.equal(describeShot(response, false), 'Devin · G1 · 🔀 PR merged. Your Devin Desktop is gone.');
      }
    }
    assert.equal(game.phase, 'player');
    assert.equal(game.winner, null);
  }
  assert.equal(game.ai.remaining.has('Devin Desktop'), false);
  assert.equal(game.ai.remaining.has('Devin Bots'), true);
});
