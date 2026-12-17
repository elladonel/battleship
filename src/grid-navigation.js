import { adjacentCell } from './board.js';

export function moveGridFocus(event, from, focusCell) {
  if (from === null) return;
  const next = adjacentCell(from, event.key);
  if (next === null) return;
  event.preventDefault();
  focusCell(next);
}

export function bindGridNavigation(grid, focusCell, redirect) {
  grid.addEventListener('keydown', event => moveGridFocus(event, grid.position, next => {
    const target = redirect?.();
    if (target) target.focusCell(target.grid.position);
    else focusCell(next);
  }));
}
