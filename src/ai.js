import { CAL_FLEET, CELLS, SIZE, createBoard, placement, randomItem } from './board.js';

const emptyBoard = createBoard();
const placementsByLength = new Map();
for (const { name, length } of emptyBoard.fleet) {
  if (placementsByLength.has(length)) continue;
  const candidates = [];
  for (const cell of CELLS) {
    for (const vertical of [false, true]) {
      const { cells, valid } = placement(emptyBoard, name, cell, vertical);
      if (valid) candidates.push(cells);
    }
  }
  placementsByLength.set(length, candidates);
}

const HIT_WEIGHT = 1 + 2 * CAL_FLEET.reduce((total, ship) => total + ship.length, 0);
const NORMAL_FOLLOW_UP_SKIP_RATE = 0.7;

export function createAI(difficulty = 'normal') {
  return {
    difficulty,
    shots: new Set(),
    hits: new Set(),
    remaining: new Map(CAL_FLEET.map(({ name, length }) => [name, length])),
  };
}

export function recordShot(ai, result) {
  ai.shots.add(result.cell);
  if (result.kind === 'hit') ai.hits.add(result.cell);
  if (result.kind === 'sunk') {
    ai.remaining.delete(result.name);
    for (const cell of result.cells) ai.hits.delete(cell);
  }
}

function translate(cell, rowStep, colStep) {
  const row = Math.floor(cell / SIZE) + rowStep;
  const col = cell % SIZE + colStep;
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE ? row * SIZE + col : null;
}

function target(ai) {
  const lineEnds = new Set();
  const neighbors = new Set();
  for (const hit of ai.hits) {
    for (const [rowStep, colStep] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      let next = translate(hit, rowStep, colStep);
      if (next === null) continue;
      if (!ai.shots.has(next)) neighbors.add(next);
      if (!ai.hits.has(next)) continue;
      while (ai.hits.has(next)) next = translate(next, rowStep, colStep);
      if (next !== null && !ai.shots.has(next)) lineEnds.add(next);
    }
  }
  return [...(lineEnds.size ? lineEnds : neighbors)];
}

function densityTargets(ai, untried) {
  const scores = CELLS.map(() => 0);
  for (const length of ai.remaining.values()) {
    for (const cells of placementsByLength.get(length)) {
      if (cells.some(cell => ai.shots.has(cell) && !ai.hits.has(cell))) continue;
      const hits = cells.filter(cell => ai.hits.has(cell)).length;
      const weight = HIT_WEIGHT ** hits;
      for (const cell of cells) {
        if (!ai.shots.has(cell)) scores[cell] += weight;
      }
    }
  }
  const best = Math.max(...untried.map(cell => scores[cell]));
  return untried.filter(cell => scores[cell] === best);
}

export function chooseShot(ai, random = Math.random) {
  const untried = CELLS.filter(cell => !ai.shots.has(cell));
  if (ai.difficulty === 'easy' || !untried.length) return randomItem(untried, random);
  if (ai.difficulty === 'hard') return randomItem(densityTargets(ai, untried), random);
  const targets = target(ai);
  if (targets.length && random() >= NORMAL_FOLLOW_UP_SKIP_RATE) return randomItem(targets, random);
  const spacing = Math.min(...ai.remaining.values());
  const hunt = untried.filter(cell => (Math.floor(cell / SIZE) + cell % SIZE) % spacing === 0);
  return randomItem(hunt.length ? hunt : untried, random);
}
