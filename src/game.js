import { chooseShot, createAI, recordShot } from './ai.js';
import { createBoard, DEVIN_FLEET, fire, fleetSunk, randomBoard } from './board.js';

export function createGame() {
  return {
    phase: 'setup',
    player: createBoard(),
    opponent: createBoard(DEVIN_FLEET),
    ai: null,
    winner: null,
    playerShots: [],
    aiShots: [],
    get lastPlayer() { return this.playerShots[0] ?? null; },
    get lastAI() { return this.aiShots[0] ?? null; },
  };
}

export function startGame(game, difficulty, random = Math.random) {
  if (game.phase !== 'setup' || game.player.ships.size !== game.player.fleet.length) return false;
  game.opponent = randomBoard(random, DEVIN_FLEET);
  game.ai = createAI(difficulty);
  game.phase = 'player';
  return true;
}

export function playerTurn(game, cell) {
  if (game.phase !== 'player') return null;
  const result = fire(game.opponent, cell);
  if (!result) return null;
  game.playerShots.unshift(result);
  if (fleetSunk(game.opponent)) {
    game.phase = 'over';
    game.winner = 'player';
  } else {
    game.phase = 'ai';
  }
  return result;
}

export function aiTurn(game, random = Math.random) {
  if (game.phase !== 'ai') return null;
  const result = fire(game.player, chooseShot(game.ai, random));
  recordShot(game.ai, result);
  game.aiShots.unshift(result);
  if (fleetSunk(game.player)) {
    game.phase = 'over';
    game.winner = 'ai';
  } else {
    game.phase = 'player';
  }
  return result;
}
