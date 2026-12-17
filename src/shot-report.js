import { coordinate } from './board.js';

function shotOutcome(result, isPlayerShot) {
  const detail = {
    miss: '✅ Tests passing.',
    hit: '🐛 Bug found!',
    sunk: `🔀 PR merged. ${isPlayerShot ? "Devin's" : 'Your'} ${result.name} is gone.`,
  };
  return detail[result.kind];
}

export function describeShot(result, isPlayerShot) {
  const team = isPlayerShot ? 'Cal' : 'Devin';
  if (!result) return `${team} hasn’t fired yet.`;
  return `${team} · ${coordinate(result.cell)} · ${shotOutcome(result, isPlayerShot)}`;
}

export function describeLogEntry(result, isPlayerShot) {
  const team = isPlayerShot ? 'You' : 'Devin';
  return `${team}: ${coordinate(result.cell)} ${shotOutcome(result, isPlayerShot)}`;
}
