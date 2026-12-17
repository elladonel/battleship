import assert from 'node:assert/strict';
import test from 'node:test';
import { adjacentCell } from '../src/board.js';
import { bindGridNavigation } from '../src/grid-navigation.js';

test('arrow navigation moves one cell without wrapping', () => {
  assert.equal(adjacentCell(22, 'ArrowLeft'), 21);
  assert.equal(adjacentCell(22, 'ArrowRight'), 23);
  assert.equal(adjacentCell(22, 'ArrowUp'), 12);
  assert.equal(adjacentCell(22, 'ArrowDown'), 32);
  assert.equal(adjacentCell(10, 'ArrowLeft'), 10);
  assert.equal(adjacentCell(9, 'ArrowRight'), 9);
  assert.equal(adjacentCell(0, 'ArrowUp'), 0);
  assert.equal(adjacentCell(99, 'ArrowDown'), 99);
  assert.equal(adjacentCell(22, 'Enter'), null);
  assert.equal(adjacentCell(22, ' '), null);
});

test('a focused grid consumes arrows locally and leaves activation keys alone', () => {
  const grid = new EventTarget();
  grid.position = 12;
  const focused = [];
  bindGridNavigation(grid, cell => focused.push(cell));
  const send = key => grid.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));
  assert.equal(send('ArrowRight'), false);
  grid.position = 13;
  assert.equal(send('ArrowDown'), false);
  assert.equal(send('Enter'), true);
  assert.equal(send(' '), true);
  assert.deepEqual(focused, [13, 23]);
});

test('an inactive grid sends arrows to the target grid’s last focused cell', () => {
  const grid = new EventTarget();
  grid.position = 25;
  const focused = [];
  let target = {
    grid: { position: 14 },
    focusCell: cell => focused.push(['opponent', cell]),
  };
  bindGridNavigation(grid, cell => focused.push(['player', cell]), () => target);
  const send = key => grid.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));
  assert.equal(send('Enter'), true);
  assert.equal(send('ArrowRight'), false);
  target = null;
  assert.equal(send('ArrowRight'), false);
  assert.deepEqual(focused, [['opponent', 14], ['player', 26]]);
});
