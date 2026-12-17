import { coordinate } from './board.js';

export function describeShot(result, isPlayerShot) {
  const team = isPlayerShot ? 'Cal' : 'Devin';
  if (!result) return `${team} hasn’t fired yet.`;
  const detail = {
    miss: '✅ Tests passing.',
    hit: '🐛 Bug found!',
    sunk: `🔀 PR merged. ${isPlayerShot ? "Devin's" : 'Your'} ${result.name} is gone.`,
  };
  return `${team} · ${coordinate(result.cell)} · ${detail[result.kind]}`;
}
