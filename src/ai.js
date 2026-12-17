import { CELLS, FLEET, SIZE, randomItem } from './board.js';

export function createAI(difficulty = 'normal') {
  return {
    difficulty,
    shots: new Set(),
    hits: new Set(),
    remaining: new Map(FLEET.map(({ name, length }) => [name, length])),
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

export function chooseShot(ai, random = Math.random) {
  const untried = CELLS.filter(cell => !ai.shots.has(cell));
  if (ai.difficulty === 'easy' || !untried.length) return randomItem(untried, random);
  const targets = target(ai);
  if (targets.length) return randomItem(targets, random);
  const spacing = Math.min(...ai.remaining.values());
  const hunt = untried.filter(cell => (Math.floor(cell / SIZE) + cell % SIZE) % spacing === 0);
  return randomItem(hunt.length ? hunt : untried, random);
}
